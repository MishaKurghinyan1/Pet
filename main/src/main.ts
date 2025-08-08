import 'dotenv/config';
import * as cookieParser from 'cookie-parser';
import * as morgan from 'morgan';
import { setupSwagger } from './common/utils/swagger.util';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.use(morgan(':method :url :status - :response-time ms'));
  app.useGlobalPipes(new ValidationPipe());
  setupSwagger(app);
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });
  
  await app.listen(8001);
  console.log('Server started on port 8001');
}
bootstrap();
