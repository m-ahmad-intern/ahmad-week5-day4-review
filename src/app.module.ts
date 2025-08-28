import 'dotenv/config';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ReviewModule } from './review/review.module';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/tea-app', {
      // modern mongoose uses these by default but explicitly set them
      useNewUrlParser: true,
      useUnifiedTopology: true,
      // fail faster if Atlas isn't reachable
      serverSelectionTimeoutMS: 10000,
    }),
    ReviewModule,
  ],
})

export class AppModule {}
