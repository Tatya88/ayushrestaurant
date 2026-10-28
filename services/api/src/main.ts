import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const port = Number(process.env.PORT || 3000);
  const host = '127.0.0.1';

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174',
    ],
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'x-restaurant-id',
    ],
  });

  await app.listen(port, host);

  console.log('======================================');
  console.log(' EBIZ RestaurantOS API');
  console.log(` Server: http://${host}:${port}`);
  console.log(' Local React CORS: Enabled');
  console.log('======================================');
}

void bootstrap();