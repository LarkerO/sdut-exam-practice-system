import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash, randomBytes } from 'node:crypto';
import * as jwt from 'jsonwebtoken';
import { Token } from '../database/entities/token.entity';
import { User } from '../database/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { EventBus } from '../common/events';

export function hashAccessToken(accessToken: string): string {
  return createHash('sha256').update(accessToken).digest('hex');
}

export interface AuthenticatedUser {
  uuid: string;
  nick: string;
  account_label: string | null;
  permission: number;
  last_login: Date;
  reg_date: Date;
  profession_main_subject: number;
}
@Injectable()
export class TokenService {
  constructor(
    @InjectRepository(Token) private readonly tokens: Repository<Token>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly config: ConfigService,
    private readonly events: EventBus,
  ) {}
  private credentials(user: User) {
    const access_token_expiry = Date.now() + 3600000;
    const refresh_token_expiry = Date.now() + 7 * 86400000;
    return {
      access_token: jwt.sign(
        { uuid: user.uuid },
        this.config.getOrThrow<string>('jwt.secret'),
        {
          algorithm: 'HS256',
          expiresIn: '1h',
          issuer: 'study-system',
          audience: 'study-api',
        },
      ),
      refresh_token: randomBytes(48).toString('base64url'),
      access_token_expiry,
      refresh_token_expiry,
    };
  }
  async generateTokens(uuid: string) {
    const result = await this.tokens.manager.transaction(async (manager) => {
      const user = await manager.findOne(User, {
        where: { uuid },
        lock: { mode: 'pessimistic_write' },
      });
      if (!user?.auth_subject) throw new Error('Authing account required');
      const previous = await manager.find(Token, {
        where: { user: uuid },
        order: { access_token_expiry: 'ASC' },
      });
      const evictedHashes: string[] = [];
      if (previous.length >= 5) {
        const evicted = previous.slice(0, previous.length - 4);
        evictedHashes.push(
          ...evicted.map((item) => hashAccessToken(item.access_token)),
        );
        await manager.remove(Token, evicted);
      }
      const credentials = this.credentials(user);
      await manager.save(Token, { user: uuid, ...credentials });
      return {
        access_token: credentials.access_token,
        refresh_token: credentials.refresh_token,
        evictedHashes,
      };
    });
    if (result.evictedHashes.length) {
      await this.events.publish('account.session-revoked', {
        userUuid: uuid,
        tokenHashes: result.evictedHashes,
      });
    }
    return {
      access_token: result.access_token,
      refresh_token: result.refresh_token,
    };
  }
  async refreshTokens(refresh_token: string) {
    const result = await this.tokens.manager.transaction(async (manager) => {
      const token = await manager.findOne(Token, {
        where: { refresh_token },
        lock: { mode: 'pessimistic_write' },
      });
      if (!token || Date.now() > Number(token.refresh_token_expiry))
        throw new UnauthorizedException('Session expired');
      const user = await manager.findOneBy(User, { uuid: token.user });
      if (!user?.auth_subject)
        throw new UnauthorizedException('Account not available');
      const previousHash = hashAccessToken(token.access_token);
      const credentials = this.credentials(user);
      await manager.update(Token, token.uuid, credentials);
      return {
        userUuid: user.uuid,
        previousHash,
        access_token: credentials.access_token,
        refresh_token: credentials.refresh_token,
      };
    });
    await this.events.publish('account.session-revoked', {
      userUuid: result.userUuid,
      tokenHashes: [result.previousHash],
    });
    return {
      access_token: result.access_token,
      refresh_token: result.refresh_token,
    };
  }
  async validateAccessToken(access_token: string): Promise<{
    valid: boolean;
    reason: string;
    message: string;
    result?: AuthenticatedUser;
  }> {
    try {
      const token = await this.tokens.findOneBy({ access_token });
      if (!token)
        return { valid: false, reason: 'not_exist', message: '登录已失效' };
      if (Date.now() > Number(token.access_token_expiry))
        return { valid: false, reason: 'expiry', message: '登录已过期' };
      const claims = jwt.verify(
        access_token,
        this.config.getOrThrow<string>('jwt.secret'),
        {
          algorithms: ['HS256'],
          issuer: 'study-system',
          audience: 'study-api',
        },
      ) as jwt.JwtPayload;
      const user = await this.users.findOneBy({ uuid: token.user });
      if (!user?.auth_subject || claims.uuid !== user.uuid)
        throw new Error('Account not available');
      return {
        valid: true,
        reason: 'success',
        message: '登录有效',
        result: {
          uuid: user.uuid,
          nick: user.nick,
          account_label: user.account_label,
          permission: user.permission,
          last_login: user.last_login,
          reg_date: user.reg_date,
          profession_main_subject: user.profession_main_subject,
        },
      };
    } catch {
      return { valid: false, reason: 'not_exist', message: '登录已失效' };
    }
  }
  async getPermissionFromToken(token: string): Promise<number> {
    return (await this.validateAccessToken(token)).result?.permission ?? -1;
  }
  async revoke(access_token: string): Promise<void> {
    await this.tokens.delete({ access_token });
  }
}
