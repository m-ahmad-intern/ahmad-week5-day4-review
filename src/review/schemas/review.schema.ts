import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ReviewDocument = Review & Document;

@Schema()
export class Reply {
  @Prop({ type: { userId: String, username: String }, required: true })
  author: { userId: string; username: string };

  @Prop({ required: true })
  text: string;

  @Prop()
  createdAt: Date;
}

export const ReplySchema = SchemaFactory.createForClass(Reply);

@Schema({ timestamps: true })
export class Review {
  @Prop({ required: true })
  productId: string;

  // explicitly declare author as an object with defined fields
  @Prop({ type: { userId: String, username: String }, required: true })
  author: { userId: string; username: string };

  @Prop()
  rating: number;

  @Prop()
  text: string;

  @Prop({ type: [String], default: [] })
  likes: string[];

  @Prop({ type: [ReplySchema], default: [] })
  replies: Reply[];
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
