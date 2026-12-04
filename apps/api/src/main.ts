import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app/app.module';

/** Origens que podem chamar a API (o front local e o site publicado). */
const ORIGENS_PADRAO = [
  'http://localhost:4200',
  'https://orbetelli.gg',
  'https://www.orbetelli.gg',
];

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // No Render/Vercel a API fica atrás de um proxy: sem isso, o limite por IP
  // veria todo mundo com o mesmo IP.
  app.set('trust proxy', 1);

  const extras = (process.env['CORS_ORIGINS'] ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: [...ORIGENS_PADRAO, ...extras], methods: ['GET', 'POST'] });

  app.setGlobalPrefix('api');

  const porta = Number(process.env['PORT'] ?? 3000);
  await app.listen(porta);
  Logger.log(`🗺️  API do Reino do ABC em http://localhost:${porta}/api`);
  if (!process.env['GROQ_API_KEY']) {
    Logger.warn('GROQ_API_KEY não definida: o Guia vai responder com as respostas prontas do front.');
  }
}

bootstrap();
