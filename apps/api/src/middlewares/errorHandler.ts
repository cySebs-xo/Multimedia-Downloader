import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

const ERROR_STATUS: Record<string, number> = {
  INVALID_URL: 400,
  UNSUPPORTED_PLATFORM: 422,
  PRIVATE_CONTENT: 403,
  GEO_RESTRICTED: 451,
  CONTENT_NOT_FOUND: 404,
  DOWNLOAD_FAILED: 502,
  CONVERSION_FAILED: 502,
  PROXY_ERROR: 502,
  YTDLP_NOT_INSTALLED: 500,
  RATE_LIMIT: 429,
};

export function errorHandler(
  err: Error & { code?: string; status?: number; type?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const isBodyParseError = err.type === 'entity.parse.failed';
  const code = isBodyParseError ? 'INVALID_REQUEST' : err.code || 'INTERNAL_ERROR';
  const status = isBodyParseError ? 400 : err.status || ERROR_STATUS[code] || 500;
  const rawMessage = err.message || 'Error interno del servidor';

  if (status >= 500) {
    logger.error(`[${code}] ${rawMessage}`);
  } else {
    logger.warn(`[${code}] ${rawMessage}`);
  }

  // Never leak internal/upstream details in production responses.
  const exposeDetails = !isProduction || status < 500;
  const responseBody = {
    success: false,
    error: {
      code: exposeDetails ? code : 'INTERNAL_ERROR',
      message: exposeDetails
        ? (isBodyParseError ? 'Solicitud inválida.' : rawMessage)
        : 'No se pudo procesar la solicitud.',
    },
  };

  res.status(status).json(responseBody);
}
