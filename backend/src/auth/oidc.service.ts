import { Injectable } from '@nestjs/common';
import {
  createHash,
  createPublicKey,
  randomBytes,
  timingSafeEqual,
  JsonWebKey,
} from 'node:crypto';
import * as jwt from 'jsonwebtoken';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { accountLabel, OidcProfileClaims } from './oidc-profile';

export type OidcFailureCode =
  | 'session_store_unavailable'
  | 'provider_unavailable'
  | 'configuration'
  | 'invalid_callback'
  | 'state_expired'
  | 'browser_mismatch'
  | 'token_exchange'
  | 'id_token_invalid';
export class OidcError extends Error {
  constructor(readonly code: OidcFailureCode) {
    super(code);
  }
}

interface Discovery {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
  userinfo_endpoint?: string;
}
interface LoginTransaction {
  frontendOrigin: string;
  nonce: string;
  verifier: string;
  binding: string;
  redirectUri: string;
  returnTo: string;
}
export interface OidcIdentity {
  issuer: string;
  subject: string;
  nickname: string;
  accountLabel: string | null;
}

@Injectable()
export class OidcService {
  constructor(@InjectRedis() private readonly redis: Redis) {}
  private async consumeValue(key: string): Promise<string | null> {
    try {
      // Atomic one-time consumption, including Redis 6.0 installations where
      // GETDEL is unavailable. Separate GET/DEL calls would allow replay races.
      return (await this.redis.eval(
        "local value = redis.call('GET', KEYS[1]); if value then redis.call('DEL', KEYS[1]); end; return value",
        1,
        key,
      )) as string | null;
    } catch {
      throw new OidcError('session_store_unavailable');
    }
  }
  private discovery?: { value: Discovery; expires: number };
  get configured(): boolean {
    return Boolean(
      process.env.AUTHING_APP_URL &&
      process.env.AUTHING_CLIENT_ID &&
      process.env.AUTHING_CLIENT_SECRET,
    );
  }
  private validateUrl(value: string): URL {
    const url = new URL(value);
    if (
      url.username ||
      url.password ||
      (url.protocol !== 'https:' &&
        !(
          url.protocol === 'http:' &&
          ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
        ))
    )
      throw new OidcError('configuration');
    return url;
  }
  siteUrl(requestOrigin: string): string {
    const value = process.env.PUBLIC_URL || requestOrigin;
    const url = this.validateUrl(value);
    if (
      !process.env.PUBLIC_URL &&
      !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    )
      throw new OidcError('configuration');
    // A direct visit to the local API must still return to the Vite frontend.
    // Proxied requests retain their original frontend Host (see vite.config.ts).
    if (!process.env.PUBLIC_URL && url.port === (process.env.PORT || '3000'))
      url.port = '5173';
    return url.origin;
  }
  private issuer(): string {
    if (!this.configured) throw new OidcError('configuration');
    const app = this.validateUrl(process.env.AUTHING_APP_URL!);
    return (process.env.AUTHING_ISSUER || `${app.origin}/oidc`).replace(
      /\/$/,
      '',
    );
  }
  private async json<T>(
    url: string,
    init?: RequestInit,
    failure: OidcFailureCode = 'provider_unavailable',
  ): Promise<T> {
    this.validateUrl(url);
    try {
      const response = await fetch(url, {
        ...init,
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new OidcError(failure);
      return (await response.json()) as T;
    } catch {
      throw new OidcError(failure);
    }
  }
  private async metadata(): Promise<Discovery> {
    if (this.discovery && this.discovery.expires > Date.now())
      return this.discovery.value;
    const issuer = this.issuer();
    const value = await this.json<Discovery>(
      `${issuer}/.well-known/openid-configuration`,
    );
    if (value.issuer !== issuer) throw new OidcError('configuration');
    for (const endpoint of [
      value.authorization_endpoint,
      value.token_endpoint,
      value.jwks_uri,
    ])
      this.validateUrl(endpoint);
    this.discovery = { value, expires: Date.now() + 300000 };
    return value;
  }
  async begin(
    site: string,
    returnTo: string,
  ): Promise<{ url: string; binding: string }> {
    const metadata = await this.metadata();
    const state = randomBytes(32).toString('base64url');
    const binding = randomBytes(32).toString('base64url');
    const verifier = randomBytes(48).toString('base64url');
    const redirectUri =
      process.env.AUTHING_REDIRECT_URI || `${site}/api/auth/callback`;
    const callback = this.validateUrl(redirectUri);
    const frontend = new URL(site);
    // Ports may differ locally; cookies are shared by hostname, not port.
    // A different hostname/scheme would lose the browser binding and ticket.
    if (
      callback.hostname !== frontend.hostname ||
      callback.protocol !== frontend.protocol ||
      callback.pathname !== '/api/auth/callback' ||
      callback.search ||
      callback.hash
    )
      throw new OidcError('configuration');
    const transaction: LoginTransaction = {
      frontendOrigin: site,
      nonce: randomBytes(32).toString('base64url'),
      verifier,
      binding,
      redirectUri,
      returnTo:
        returnTo.startsWith('/') &&
        !returnTo.startsWith('//') &&
        !/[\\\r\n]/.test(returnTo)
          ? returnTo
          : '/',
    };
    await this.redis.set(
      `oidc:state:${state}`,
      JSON.stringify(transaction),
      'EX',
      600,
    );
    const url = new URL(metadata.authorization_endpoint);
    url.search = new URLSearchParams({
      client_id: process.env.AUTHING_CLIENT_ID!,
      response_type: 'code',
      response_mode: 'query',
      prompt: 'login',
      scope: 'openid profile email phone',
      redirect_uri: transaction.redirectUri,
      state,
      nonce: transaction.nonce,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
    }).toString();
    return { url: url.toString(), binding };
  }
  async complete(
    code: string,
    state: string,
    binding: string,
  ): Promise<{
    identity: OidcIdentity;
    providerCredential: { idToken: string; expiresAt: number };
    returnTo: string;
    frontendOrigin: string;
  }> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(state) || !code || code.length > 4096)
      throw new OidcError('invalid_callback');
    const raw = await this.consumeValue(`oidc:state:${state}`);
    if (!raw) throw new OidcError('state_expired');
    const transaction: LoginTransaction = JSON.parse(raw);
    if (
      binding.length !== transaction.binding.length ||
      !timingSafeEqual(Buffer.from(binding), Buffer.from(transaction.binding))
    )
      throw new OidcError('browser_mismatch');
    const metadata = await this.metadata();
    const parameters = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: transaction.redirectUri,
      code_verifier: transaction.verifier,
    });
    const authMethod =
      process.env.AUTHING_TOKEN_AUTH_METHOD || 'client_secret_post';
    const headers: Record<string, string> = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };
    if (authMethod === 'client_secret_basic')
      headers.Authorization = `Basic ${Buffer.from(`${encodeURIComponent(process.env.AUTHING_CLIENT_ID!)}:${encodeURIComponent(process.env.AUTHING_CLIENT_SECRET!)}`).toString('base64')}`;
    else if (authMethod === 'client_secret_post') {
      parameters.set('client_id', process.env.AUTHING_CLIENT_ID!);
      parameters.set('client_secret', process.env.AUTHING_CLIENT_SECRET!);
    } else throw new OidcError('configuration');
    const tokens = await this.json<{ id_token: string; access_token: string }>(
      metadata.token_endpoint,
      { method: 'POST', headers, body: parameters.toString() },
      'token_exchange',
    );
    let claims: jwt.JwtPayload;
    try {
      const decoded = jwt.decode(tokens.id_token, { complete: true });
      if (!decoded || !['HS256', 'RS256'].includes(decoded.header.alg))
        throw new OidcError('id_token_invalid');
      const options = {
        issuer: metadata.issuer,
        audience: process.env.AUTHING_CLIENT_ID!,
        clockTolerance: 30,
      };
      if (decoded.header.alg === 'HS256') {
        // Authing's default ID token uses the application secret. Never use a
        // JWKS/public key as an HMAC secret, and never accept an unsigned token.
        claims = jwt.verify(
          tokens.id_token,
          process.env.AUTHING_CLIENT_SECRET!,
          { ...options, algorithms: ['HS256'] },
        ) as jwt.JwtPayload;
      } else {
        const keys = await this.json<{
          keys: (JsonWebKey & { kid?: string; use?: string; alg?: string })[];
        }>(metadata.jwks_uri);
        const key = keys.keys.find(
          (key) =>
            key.kid === decoded.header.kid &&
            key.kty === 'RSA' &&
            (!key.use || key.use === 'sig') &&
            (!key.alg || key.alg === 'RS256'),
        );
        if (!key) throw new OidcError('id_token_invalid');
        claims = jwt.verify(
          tokens.id_token,
          createPublicKey({ key, format: 'jwk' }),
          { ...options, algorithms: ['RS256'] },
        ) as jwt.JwtPayload;
      }
    } catch (error) {
      if (error instanceof OidcError) throw error;
      throw new OidcError('id_token_invalid');
    }
    if (
      claims.nonce !== transaction.nonce ||
      typeof claims.sub !== 'string' ||
      !claims.sub ||
      claims.sub.length > 255 ||
      typeof claims.exp !== 'number' ||
      typeof claims.iat !== 'number' ||
      claims.iat > Date.now() / 1000 + 30 ||
      (Array.isArray(claims.aud) &&
        claims.aud.length > 1 &&
        claims.azp !== process.env.AUTHING_CLIENT_ID) ||
      (claims.azp && claims.azp !== process.env.AUTHING_CLIENT_ID)
    )
      throw new OidcError('id_token_invalid');
    let profile: OidcProfileClaims = claims;
    if (metadata.userinfo_endpoint && tokens.access_token) {
      let userinfo: OidcProfileClaims | undefined;
      try {
        userinfo = await this.json<OidcProfileClaims>(
          metadata.userinfo_endpoint,
          {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
          },
        );
      } catch {
        // Optional display information must not prevent a valid login.
      }
      if (userinfo) {
        if (userinfo.sub !== claims.sub)
          throw new OidcError('id_token_invalid');
        profile = { ...claims, ...userinfo };
      }
    }
    return {
      providerCredential: { idToken: tokens.id_token, expiresAt: claims.exp },
      identity: {
        issuer: metadata.issuer,
        subject: claims.sub,
        accountLabel: accountLabel(profile),
        nickname:
          typeof profile.nickname === 'string'
            ? profile.nickname.slice(0, 100)
            : typeof profile.preferred_username === 'string'
              ? profile.preferred_username.slice(0, 100)
              : '同学',
      },
      returnTo: transaction.returnTo,
      frontendOrigin:
        transaction.frontendOrigin ||
        this.siteUrl(new URL(transaction.redirectUri).origin),
    };
  }
  async createTicket(tokens: {
    access_token: string;
    refresh_token: string;
  }): Promise<string> {
    const ticket = randomBytes(32).toString('base64url');
    await this.redis.set(
      `oidc:ticket:${ticket}`,
      JSON.stringify(tokens),
      'EX',
      60,
    );
    return ticket;
  }
  async consumeTicket(
    ticket: string,
  ): Promise<{ access_token: string; refresh_token: string }> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(ticket))
      throw new Error('Invalid login ticket');
    const result = await this.consumeValue(`oidc:ticket:${ticket}`);
    if (!result) throw new Error('Login ticket expired');
    return JSON.parse(result);
  }
}
