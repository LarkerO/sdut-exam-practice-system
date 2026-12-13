import { Injectable } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { randomBytes } from 'node:crypto';
import type { AuthingCredentialAvailableEvent } from '../common/events';

interface AppQrCode {
  scene: 'APP_AUTH';
  random: string;
  userPoolId: string;
  createdAt: string;
  expiresIn: number;
}
interface PendingScan {
  random: string;
  userPoolId: string;
}
interface AuthingResponse {
  code: number;
}
export class QrLoginError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

@Injectable()
export class QrLoginService {
  constructor(@InjectRedis() private readonly redis: Redis) {}
  get configured() {
    return /^[a-zA-Z0-9_-]{8,128}$/.test(process.env.AUTHING_USERPOOL_ID || '');
  }
  private credentialKey(userUuid: string) {
    return `authing:qr:credential:${userUuid}`;
  }
  async remember(event: AuthingCredentialAvailableEvent) {
    if (!this.configured) return;
    const ttl = Math.min(3600, Math.floor(event.expiresAt - Date.now() / 1000));
    if (ttl <= 0) return;
    await this.redis.set(
      this.credentialKey(event.userUuid),
      JSON.stringify({
        token: event.idToken,
        pool: process.env.AUTHING_USERPOOL_ID,
      }),
      'EX',
      ttl,
    );
  }
  async status(userUuid: string) {
    const raw = this.configured
      ? await this.redis.get(this.credentialKey(userUuid))
      : null;
    const saved = raw ? (JSON.parse(raw) as { pool: string }) : null;
    return {
      configured: this.configured,
      ready: Boolean(saved && saved.pool === process.env.AUTHING_USERPOOL_ID),
    };
  }
  private async credential(userUuid: string) {
    if (!this.configured)
      throw new QrLoginError(
        'qrcode_configuration',
        '扫码登录尚未配置，请联系管理员',
      );
    const raw = await this.redis.get(this.credentialKey(userUuid));
    const saved = raw
      ? (JSON.parse(raw) as { token: string; pool: string })
      : null;
    if (!saved?.token || saved.pool !== process.env.AUTHING_USERPOOL_ID)
      throw new QrLoginError(
        'qrcode_reauthenticate',
        '扫码授权凭证已过期，请重新登录磨磨号后再扫码',
      );
    return saved.token;
  }
  private parse(value: unknown): AppQrCode {
    if (typeof value !== 'string' || value.length > 4096)
      throw new QrLoginError('qrcode_invalid', '不是有效的磨磨号登录二维码');
    let code: Partial<AppQrCode>;
    try {
      code = JSON.parse(value);
    } catch {
      throw new QrLoginError('qrcode_invalid', '不是有效的磨磨号登录二维码');
    }
    if (
      !code ||
      code.scene !== 'APP_AUTH' ||
      code.userPoolId !== process.env.AUTHING_USERPOOL_ID ||
      typeof code.random !== 'string' ||
      !/^[A-Za-z0-9_-]{8,256}$/.test(code.random) ||
      typeof code.createdAt !== 'string' ||
      !Number.isFinite(Date.parse(code.createdAt)) ||
      !Number.isInteger(code.expiresIn) ||
      code.expiresIn! <= 0 ||
      code.expiresIn! > 86400
    )
      throw new QrLoginError(
        'qrcode_invalid',
        '二维码不属于当前磨磨号用户池或格式无效',
      );
    const created = Date.parse(code.createdAt);
    if (
      created > Date.now() + 30000 ||
      created + code.expiresIn! * 1000 <= Date.now()
    )
      throw new QrLoginError(
        'qrcode_expired',
        '二维码已过期，请在待登录设备刷新二维码',
      );
    return code as AppQrCode;
  }
  private async call(
    action: 'scanned' | 'confirm' | 'cancel',
    random: string,
    token: string,
  ) {
    let result: AuthingResponse;
    try {
      const response = await fetch(
        `https://core.authing.cn/api/v2/qrcode/${action}`,
        {
          method: 'POST',
          redirect: 'error',
          signal: AbortSignal.timeout(10000),
          headers: {
            'Content-Type': 'application/json',
            'x-authing-userpool-id': process.env.AUTHING_USERPOOL_ID!,
            Authorization: token,
          },
          body: JSON.stringify({ random }),
        },
      );
      if (!response.ok) throw new Error();
      result = (await response.json()) as AuthingResponse;
    } catch {
      throw new QrLoginError(
        'qrcode_provider_unavailable',
        '暂时无法完成扫码授权，请检查网络后重新扫码',
      );
    }
    if (result?.code !== 200)
      throw new QrLoginError(
        'qrcode_provider_rejected',
        '二维码已失效或授权被拒绝，请刷新二维码并重新扫码；若仍失败，请重新登录磨磨号',
      );
  }
  async scan(userUuid: string, value: unknown) {
    const code = this.parse(value);
    const token = await this.credential(userUuid);
    await this.call('scanned', code.random, token);
    const challenge = randomBytes(32).toString('base64url');
    const ttl = Math.max(
      1,
      Math.min(
        300,
        Math.floor(
          (Date.parse(code.createdAt) + code.expiresIn * 1000 - Date.now()) /
            1000,
        ),
      ),
    );
    await this.redis.set(
      `authing:qr:scan:${userUuid}:${challenge}`,
      JSON.stringify({
        random: code.random,
        userPoolId: code.userPoolId,
      } satisfies PendingScan),
      'EX',
      ttl,
    );
    return { challenge, expiresIn: ttl };
  }
  async decide(
    userUuid: string,
    challenge: unknown,
    action: 'confirm' | 'cancel',
  ) {
    if (typeof challenge !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(challenge))
      throw new QrLoginError('qrcode_invalid', '扫码会话无效，请重新扫码');
    const token = await this.credential(userUuid);
    // Redis 6.0-compatible atomic consumption: a decision cannot be replayed.
    const raw = (await this.redis.eval(
      "local value=redis.call('GET',KEYS[1]); if value then redis.call('DEL',KEYS[1]); end; return value",
      1,
      `authing:qr:scan:${userUuid}:${challenge}`,
    )) as string | null;
    if (!raw)
      throw new QrLoginError(
        'qrcode_expired',
        '扫码会话已过期或已处理，请重新扫码',
      );
    const pending = JSON.parse(raw) as PendingScan;
    if (pending.userPoolId !== process.env.AUTHING_USERPOOL_ID)
      throw new QrLoginError('qrcode_invalid', '扫码配置已变化，请重新扫码');
    await this.call(action, pending.random, token);
    return { confirmed: action === 'confirm' };
  }
}
