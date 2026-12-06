import type { Request, Response, NextFunction } from 'express';
import { validateDownloadUrl } from '../lib/security/validateUrl';

/**
 * Rejects download/analyze requests before any upstream fetch happens.
 * The rejection reason stays server-side; the client only gets a generic 400.
 */
export async function requireValidDownloadUrl(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const raw = typeof req.body?.url === 'string' ? req.body.url : '';
  const result = await validateDownloadUrl(raw);

  if (!result.ok) {
    res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_URL',
        message: 'URL no válida o no permitida.',
      },
    });
    return;
  }

  next();
}
