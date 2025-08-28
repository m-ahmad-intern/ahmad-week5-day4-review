import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { CreateReplyDto } from './dto/create-reply.dto';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Post()
  create(@Body() body: CreateReviewDto) {
    return this.reviewService.create(body);
  }

  @Get('product/:productId')
  findByProduct(@Param('productId') productId: string) {
    return this.reviewService.findByProduct(productId);
  }

  @Post(':id/replies')
  addReply(@Param('id') id: string, @Body() body: CreateReplyDto) {
    return this.reviewService.addReply(id, body);
  }

  @Post(':id/like')
  toggleLike(@Param('id') id: string, @Body() body: { userId: string }) {
    return this.reviewService.toggleLike(id, body.userId);
  }
}
