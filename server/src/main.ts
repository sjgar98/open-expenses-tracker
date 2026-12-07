import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { parseTrustProxy } from './utils/trust-proxy.utils';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.useBodyParser('json', { limit: '3mb' });
  app.useGlobalPipes(new ValidationPipe());
  app.enableCors({ origin: ['http://localhost:5173'] });
  app.set('trust proxy', parseTrustProxy(app.get(ConfigService).getOrThrow<string>('TRUSTED_PROXIES')));

  const config = new DocumentBuilder()
    .setTitle('Open Expenses Tracker')
    .setVersion('1.0')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-API-KEY', in: 'header' })
    .build();
  const documentFactory = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
