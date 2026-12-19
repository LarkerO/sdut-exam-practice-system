// src/app.module

import { Module } from '@nestjs/common';
import { EventsModule } from './common/events';
import { LearningModule } from './learning/learning.module';
import { OjModule } from './oj/oj.module';

import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { resolve } from 'node:path';

import config from './config/config';

import { databaseOptions, entities } from './database/database.config';
import { RedisModule } from './redis/redis.module';

import { ExportModule } from './export/export.module';
import { PeersModule } from './peers/peers.module';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { QuestionModule } from './question/question.module';
import { HealthController } from './health.controller';
import { AppMetaController } from './app-meta.controller';

@Module({
  imports: [
    EventsModule,
    LearningModule,
    OjModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        resolve(process.cwd(), '.env'),
        resolve(process.cwd(), '../.env'),
      ],
      load: [config],
    }),
    RedisModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async () => databaseOptions(),
    }),
    TypeOrmModule.forFeature(entities),
    AuthModule,
    UserModule,
    QuestionModule,
    AdminModule,
    ExportModule,
    PeersModule,
  ],
  controllers: [HealthController, AppMetaController],
})
export class AppModule {}
