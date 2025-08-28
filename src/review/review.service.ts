import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { ReviewGateway } from './review.gateway';

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    private gateway: ReviewGateway,
  ) {}

  async create(payload: any) {
    // Transform the payload to match the schema structure
    const reviewData = {
      productId: payload.productId,
      author: {
        userId: payload.userId,
        username: payload.username
      },
      rating: payload.rating,
      text: payload.text
    };
    
    const created = new this.reviewModel(reviewData);
    const saved = await created.save();
    // broadcast new review to all connected clients
    try {
      const obj = (saved as any).toObject ? (saved as any).toObject() : (saved as any);
      this.gateway.broadcastReviewCreated({
        reviewId: obj._id,
        productId: obj.productId,
        author: obj.author,
        rating: obj.rating,
        text: obj.text,
        createdAt: obj.createdAt,
      });
    } catch (err) {
      // non-fatal: gateway may not be ready in some environments
      console.warn('Failed to broadcast review created:', err?.message || err);
    }
    return saved;
  }

  async findByProduct(productId: string) {
    return this.reviewModel.find({ productId }).sort({ createdAt: -1 }).lean().exec();
  }

  async addReply(reviewId: string, reply: any) {
    const res = await this.reviewModel.findByIdAndUpdate(
      reviewId,
      { $push: { replies: { ...reply, createdAt: new Date() } } },
      { new: true },
    );
    
    if (res) {
      // Broadcast reply to all users for real-time updates
      this.gateway.broadcastReplyAdded({
        reviewId: res._id,
        productId: res.productId,
        reply: {
          ...reply,
          createdAt: new Date()
        }
      });
      
      // notify review owner if possible
      if (res.author && res.author.userId) {
        this.gateway.sendToUser(res.author.userId, 'review:reply', {
          reviewId: res._id,
          reply: reply,
        });
      }
    }
    return res;
  }

  async toggleLike(reviewId: string, userId: string) {
    const doc = await this.reviewModel.findById(reviewId).exec();
    if (!doc) return null;
    const has = doc.likes.includes(userId);
    if (has) {
      await this.reviewModel.findByIdAndUpdate(reviewId, { $pull: { likes: userId } }).exec();
    } else {
      await this.reviewModel.findByIdAndUpdate(reviewId, { $addToSet: { likes: userId } }).exec();
      // notify review owner about like
      if (doc.author && doc.author.userId) {
        this.gateway.sendToUser(doc.author.userId, 'review:liked', {
          reviewId: doc._id,
          likerId: userId,
        });
      }
    }
    
    const updatedReview = await this.reviewModel.findById(reviewId).lean().exec();
    
    // Broadcast like update to all users for real-time updates
    if (updatedReview) {
      this.gateway.broadcastLikeToggled({
        reviewId: updatedReview._id,
        productId: updatedReview.productId,
        likes: updatedReview.likes,
        isLiked: !has
      });
    }
    
    return updatedReview;
  }
}
