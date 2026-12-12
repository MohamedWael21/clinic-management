import { StandardSchemaValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { environment } from './config/environment.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());

  if (environment.NODE_ENV !== 'production') {
    app.enableCors({ origin: true, credentials: true });
  }

  app.enableShutdownHooks();
  await app.listen(environment.PORT, '0.0.0.0');
}
await bootstrap();
