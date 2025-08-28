import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for all origins
  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  });
  
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const port = process.env.PORT || 3001;
  if (!process.env.MONGO_URI) {
    console.warn('Warning: MONGO_URI is not set in environment. If you rely on .env, ensure the file exists and contains MONGO_URI.');
  } else {
    console.log('MONGO_URI found in environment.');
  }
  await app.listen(port);
  console.log(`Reviews service listening on ${port}`);
}

bootstrap();
