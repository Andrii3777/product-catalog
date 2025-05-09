import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export function setupSwagger(app: INestApplication): void {
  const configService = app.get(ConfigService);
  const apiBasePath = configService.get<string>('apiBasePath') || 'api/v1';
  console.log('apiBasePath: ', apiBasePath);

  const config = new DocumentBuilder()
    .setTitle('NestJS Template Project')
    .setDescription('NestJS Template Project Description')
    .setVersion('1.0')
    .addCookieAuth('accessToken')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    ignoreGlobalPrefix: false,
  });

  SwaggerModule.setup(`${apiBasePath}/api-docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      withCredentials: true,
    },
  });
}
