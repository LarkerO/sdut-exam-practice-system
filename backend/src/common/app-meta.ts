import { ApiResponseUtil } from './api.response';
import { Request, Response, NextFunction } from 'express';

export interface AppMeta {
  buildId: string;
  apiProtocol: number;
  minClientProtocol: number;
}

// Retain old contracts during rollout. Raise this only for incompatible changes.
export const apiProtocol = 1;
export function appMeta(): AppMeta {
  const minimum = Number(process.env.APP_MIN_CLIENT_PROTOCOL || 1);
  if (!Number.isSafeInteger(minimum) || minimum < 1 || minimum > apiProtocol)
    throw new Error('APP_MIN_CLIENT_PROTOCOL must be a supported API protocol');
  return {
    buildId: process.env.APP_BUILD_ID || 'unversioned',
    apiProtocol,
    minClientProtocol: minimum,
  };
}

export function clientCompatibility(meta: AppMeta) {
  return (request: Request, response: Response, next: NextFunction) => {
    if (!/^\/api(?:\/|$)/i.test(request.path)) return next();
    // Covers authenticated responses, redirects and errors, including guard errors.
    response.setHeader('Cache-Control', 'no-store');
    const path = request.path.toLowerCase().replace(/\/+$/, '');
    if (['/api/app-meta', '/api/health'].includes(path)) return next();
    const header = request.get('X-App-Protocol');
    // Existing browser clients have no header during this first rollout.
    if (header === undefined) return next();
    if (!/^[1-9]\d*$/.test(header) || !Number.isSafeInteger(Number(header)))
      return response
        .status(400)
        .json(
          ApiResponseUtil.error(
            400,
            'invalid_client_protocol',
            '客户端版本信息无效',
          ),
        );
    const protocol = Number(header);
    if (protocol < meta.minClientProtocol || protocol > meta.apiProtocol)
      return response
        .status(426)
        .json(
          ApiResponseUtil.error(
            426,
            'client_upgrade_required',
            '请更新应用后重试，本机记录无需清除',
          ),
        );
    return next();
  };
}
