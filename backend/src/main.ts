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

  app.setGlobalPrefix('api', { exclude: ['internal/oj/{*path}'] });

  await app.listen(config().port);
}
bootstrap();
