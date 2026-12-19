import { json, Router } from 'express';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import config from './config/config';
import { appMeta, clientCompatibility } from './common/app-meta';

async function bootstrap() {
  if (!config().jwt.secret) {
    throw new Error(
      'JWT_SECRET must be configured before starting the server.',
    );
  }

  const meta = appMeta();
  const app = await NestFactory.create(AppModule);
  app.use(clientCompatibility(meta));
  // A mock exam includes question snapshots and answers.
  // Nest detects a top-level jsonParser by name and would skip its global parser.
  const sessions = Router();
  sessions.post('/', json({ limit: '8mb' }));
  app.use('/api/learning/sessions', sessions);

  app.setGlobalPrefix('api', { exclude: ['internal/oj/{*path}'] });

  await app.listen(config().port);
}
bootstrap();
