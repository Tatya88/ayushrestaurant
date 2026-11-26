import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  const port = Number(process.env.PORT || 3000);
  const host = '0.0.0.0';

  app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'x-restaurant-id',
    ],
    credentials: true,
  });

  await app.listen(port, host);

  console.log('======================================');
  console.log(' EBIZ RestaurantOS API');
  console.log(` Server: http://${host}:${port}`);
  console.log(' Local React CORS: Enabled with Authorization');
  console.log('======================================');
}

void bootstrap();
