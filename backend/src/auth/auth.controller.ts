import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Res,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseUtil } from '../common/api.response';
import { OidcService, OidcError } from './oidc.service';
import { hashAccessToken, TokenService } from './token.service';
import { EventBus } from '../common/events';
import { UserService } from '../user/user.service';

const cookie = (request: Request, name: string): string => {
  const value = request.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(name + '='));
  return value?.slice(name.length + 1) || '';
};

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);
  private redirectFrontend(
    request: Request,
    response: Response,
    query: Record<string, string>,
    origin?: string,
  ) {
    try {
      const site =
        origin ||
        this.oidc.siteUrl(request.protocol + '://' + request.get('host'));
      const target = new URL('/auth/callback', site);
      target.search = new URLSearchParams(query).toString();
      return response.redirect(target.toString());
    } catch {
      return response
        .status(503)
        .json(
          ApiResponseUtil.error(
            503,
            'oidc_configuration',
            '请将 PUBLIC_URL 配置为本站前端地址',
          ),
        );
    }
  }
  constructor(
    private readonly oidc: OidcService,
    private readonly tokens: TokenService,
    private readonly users: UserService,
    private readonly events: EventBus,
  ) {}
  @Get('config')
  config() {
    return ApiResponseUtil.success(200, {
      configured: this.oidc.configured,
      provider: 'Authing',
    });
  }
  @Get('login')
  async login(@Req() request: Request, @Res() response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    try {
      const site = this.oidc.siteUrl(
        request.protocol + '://' + request.get('host'),
      );
      const requestHost = new URL(
        request.protocol + '://' + request.get('host'),
      ).hostname;
      const siteHost = new URL(site).hostname;
      if (
        ['localhost', '127.0.0.1', '[::1]'].includes(requestHost) &&
        ['localhost', '127.0.0.1', '[::1]'].includes(siteHost) &&
        requestHost !== siteHost
      ) {
        const canonical = new URL('/api/auth/login', site);
        if (typeof request.query.return_to === 'string')
          canonical.searchParams.set('return_to', request.query.return_to);
        return response.redirect(canonical.toString());
      }
      const result = await this.oidc.begin(
        site,
        typeof request.query.return_to === 'string'
          ? request.query.return_to
          : '/',
      );
      response.cookie('oidc_binding', result.binding, {
        httpOnly: true,
        secure: site.startsWith('https:'),
        sameSite: 'lax',
        path: '/api/auth',
        maxAge: 600000,
      });
      return response.redirect(result.url);
    } catch (error) {
      const code =
        error instanceof OidcError ? error.code : 'provider_unavailable';
      this.logger.warn(`OIDC login failed: ${code}`);
      return this.redirectFrontend(request, response, { error: code });
    }
  }
  @Get('callback')
  async callback(@Req() request: Request, @Res() response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Referrer-Policy', 'no-referrer');
    let failure = 'invalid_callback';
    const binding = cookie(request, 'oidc_binding');
    // A cross-site iframe navigation can omit the Lax binding. Start a
    // same-site navigation before clearing the cookie or consuming state.
    if (
      !binding &&
      !request.query.error &&
      typeof request.query.code === 'string' &&
      request.query.code &&
      typeof request.query.state === 'string' &&
      request.query.state &&
      request.query.retry === undefined
    ) {
      const query = new URLSearchParams({
        code: request.query.code,
        state: request.query.state,
        retry: '1',
      });
      response.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; base-uri 'none'; frame-ancestors 'self'",
      );
      return response
        .type('html')
        .send(
          '<!doctype html><meta charset="utf-8">' +
            '<meta http-equiv="refresh" content="0;url=?' +
            query.toString().replace(/&/g, '&amp;') +
            '"><title>正在确认登录</title>正在确认登录…',
        );
    }
    response.clearCookie('oidc_binding', { path: '/api/auth' });
    try {
      if (typeof request.query.error === 'string') {
        const providerErrors: Record<string, string> = {
          access_denied: 'authorization_denied',
          invalid_request: 'authorization_invalid_request',
          invalid_scope: 'authorization_invalid_scope',
          unauthorized_client: 'authorization_client_denied',
          unsupported_response_type: 'authorization_response_type',
          login_required: 'authorization_login_required',
          consent_required: 'authorization_consent_required',
          interaction_required: 'authorization_interaction_required',
          server_error: 'provider_unavailable',
          temporarily_unavailable: 'provider_unavailable',
        };
        failure = providerErrors[request.query.error] || 'authorization_failed';
        throw new Error('Provider rejected authorization');
      }
      if (typeof request.query.code !== 'string' || !request.query.code) {
        failure = 'callback_missing_code';
        throw new Error('Missing authorization code');
      }
      if (typeof request.query.state !== 'string' || !request.query.state) {
        failure = 'callback_missing_state';
        throw new Error('Missing authorization state');
      }
      failure = 'callback_processing';
      const result = await this.oidc.complete(
        request.query.code,
        request.query.state,
        binding,
      );
      failure = 'account_failed';
      const user = await this.users.authenticateOidc(result.identity);
      failure = 'session_failed';
      const ticket = await this.oidc.createTicket(
        await this.tokens.generateTokens(user.uuid),
      );
      await this.events.publish('authing.credential-available', {
        userUuid: user.uuid,
        ...result.providerCredential,
      });
      const site = result.frontendOrigin;
      response.cookie('oidc_ticket', ticket, {
        httpOnly: true,
        secure: site.startsWith('https:'),
        sameSite: 'lax',
        path: '/api/auth/session',
        maxAge: 60000,
      });
      return this.redirectFrontend(
        request,
        response,
        { return_to: result.returnTo },
        result.frontendOrigin,
      );
    } catch (error) {
      const code = error instanceof OidcError ? error.code : failure;
      // Only a fixed diagnostic code is logged; never log codes, tokens or provider responses.
      this.logger.warn(`OIDC callback failed: ${code}`);
      return this.redirectFrontend(request, response, { error: code });
    }
  }
  @Post('session')
  async session(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const ticket = cookie(request, 'oidc_ticket');
    response.clearCookie('oidc_ticket', { path: '/api/auth/session' });
    try {
      return ApiResponseUtil.success(
        200,
        await this.oidc.consumeTicket(ticket),
      );
    } catch {
      return ApiResponseUtil.error(401, 'login_expired', '登录已失效，请重试');
    }
  }
  @Post('refresh')
  async refresh(@Body() body: { refresh_token?: string }) {
    try {
      if (
        typeof body.refresh_token !== 'string' ||
        body.refresh_token.length > 100
      )
        throw new UnauthorizedException('Invalid refresh token');
      return ApiResponseUtil.success(
        200,
        await this.tokens.refreshTokens(body.refresh_token),
      );
    } catch (error) {
      if (!(error instanceof UnauthorizedException))
        return ApiResponseUtil.error(
          503,
          'service_unavailable',
          '登录服务暂不可用，请稍后重试',
        );
      return ApiResponseUtil.error(
        401,
        'login_expired',
        '登录已失效，请重新登录',
      );
    }
  }
  @Post('logout')
  async logout(@Req() request: Request) {
    const token = request.headers.authorization?.split(' ')[1];
    if (token) {
      const validated = await this.tokens.validateAccessToken(token);
      await this.tokens.revoke(token);
      if (validated.valid && validated.result?.uuid) {
        await this.events.publish('account.logged-out', {
          userUuid: validated.result.uuid,
          tokenHash: hashAccessToken(token),
        });
      }
    }
    return ApiResponseUtil.success(200, { logged_out: true });
  }
}
