import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { OidcService } from './oidc.service';
import { TokenModule } from './token.module';
import { UserModule } from '../user/user.module';
import { RedisModule } from '../redis/redis.module';
@Module({
  imports: [TokenModule, UserModule, RedisModule],
  controllers: [AuthController],
  providers: [OidcService],
})
export class AuthModule {}
