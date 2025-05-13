import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PostgresConnectionService } from './postgres-connection.service';
import { join } from 'path';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('postgres.host'),
        port: configService.getOrThrow<number>('postgres.port'),
        username: configService.getOrThrow<string>('postgres.username'),
        password: configService.getOrThrow<string>('postgres.password'),
        database: configService.getOrThrow<string>('postgres.database'),
        autoLoadEntities: true,
        synchronize: false, // Set to false in production
        entities: [
          join(__dirname, '../../modules/**/entities/*.entity{.ts,.js}'),
        ],
        migrations: ['dist/database/migrations/*.js'],
        migrationsTableName: 'migrations',
        migrationsRun: false,
        cli: {
          migrationsDir: 'src/database/migrations',
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [PostgresConnectionService],
})
export class PostgresModule {}
