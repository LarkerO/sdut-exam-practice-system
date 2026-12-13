import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { QrLoginService } from './qrcode.service';
import { QrLoginController } from './qrcode.controller';
import { QrLoginListener } from './qrcode.listener';
import { OidcService } from './oidc.service';
import { TokenModule } from './token.module';
import { UserModule } from '../user/user.module';
import { RedisModule } from '../redis/redis.module';
@Module({
  imports: [TokenModule, UserModule, RedisModule],
  controllers: [AuthController, QrLoginController],
  providers: [OidcService, QrLoginService, QrLoginListener],
})
export class AuthModule {}
