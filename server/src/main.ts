import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/exception-filters/http.exception-filter';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { setupSwagger } from './config/swagger.config';
import * as cookieParser from 'cookie-parser';
import { AllExceptionsFilter } from './common/exception-filters/all.exceptions-filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const apiBasePath = configService.get<string>('apiBasePath');
  app.setGlobalPrefix(apiBasePath);

  app.use(cookieParser());

  // Apply global pipes for validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      disableErrorMessages: false, // Set to true in production
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Apply global exception filters
  app.useGlobalFilters(new AllExceptionsFilter(), new HttpExceptionFilter());

  // Initialize Swagger
  setupSwagger(app);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  const port = configService.get<number>('port') || 3000;

  await app.listen(port);

  console.log('\x1b[36m%s\x1b[0m', '🚀 Server is running!');
  console.log(
    '\x1b[33m%s\x1b[0m',
    `🌐 API Documentation: http://localhost:${port}${apiBasePath}/api-docs`,
  );
  console.log(
    '\x1b[32m%s\x1b[0m',
    `🌍 Application: http://localhost:${port}${apiBasePath}`,
  );
  console.log(
    '\x1b[33m%s\x1b[0m',
    `🖼️  Images: http://localhost:${port}/uploads/originals/0a526c3b-3d2d-4790-bb8a-885e1db83b58.webp`,
  );
}

bootstrap();
