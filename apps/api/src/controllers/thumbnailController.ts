import type { Request, Response, NextFunction } from 'express';
import https from 'https';
import { logger } from '../utils/logger';
import { validateThumbnailUrl } from '../lib/security/validateUrl';

const MAX_REDIRECTS = 2;

async function fetchWithRedirects(
  url: string,
  res: Response,
  redirects: number = 0
): Promise<void> {
  if (redirects > MAX_REDIRECTS) {
    logger.warn('Thumbnail proxy: too many redirects');
    if (!res.headersSent) {
      res.status(502).json({ success: false, error: { code: 'PROXY_ERROR', message: 'Demasiadas redirecciones al obtener la imagen' } });
    }
    return;
  }

  const validation = await validateThumbnailUrl(url);
  if (!validation.ok) {
    logger.warn(`Thumbnail proxy: rejected URL (${validation.reason})`);
    if (!res.headersSent) {
      res.status(400).json({ success: false, error: { code: 'INVALID_URL', message: 'URL inválida o no permitida' } });
    }
    return;
  }

  const parsedUrl = validation.url;

  https.get(parsedUrl, (upstreamRes) => {
    const status = upstreamRes.statusCode ?? 500;

    // Follow a limited number of redirects; each hop is revalidated above.
    if (status >= 300 && status < 400 && upstreamRes.headers.location) {
      let nextUrl: string;
      try {
        nextUrl = new URL(upstreamRes.headers.location, parsedUrl).href;
      } catch {
        upstreamRes.resume();
        if (!res.headersSent) {
          res.status(502).json({ success: false, error: { code: 'PROXY_ERROR', message: 'Redirección inválida' } });
        }
        return;
      }
      upstreamRes.resume();
      void fetchWithRedirects(nextUrl, res, redirects + 1);
      return;
    }

    if (status >= 400) {
      logger.warn(`Thumbnail proxy: upstream ${status}`);
      if (!res.headersSent) {
        res.status(502).json({ success: false, error: { code: 'PROXY_ERROR', message: 'El servidor de imágenes respondió con un error' } });
      }
      upstreamRes.resume();
      return;
    }

    const contentType = String(upstreamRes.headers['content-type'] || '');
    if (!contentType.startsWith('image/')) {
      logger.warn('Thumbnail proxy: upstream did not return an image');
      if (!res.headersSent) {
        res.status(502).json({ success: false, error: { code: 'PROXY_ERROR', message: 'El recurso solicitado no es una imagen' } });
      }
      upstreamRes.resume();
      return;
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    upstreamRes.pipe(res);
  }).on('error', (err) => {
    logger.error(`Thumbnail proxy error: ${err.message}`);
    if (!res.headersSent) {
      res.status(502).json({ success: false, error: { code: 'PROXY_ERROR', message: 'Error al obtener la imagen' } });
    }
  });
}

export async function thumbnailController(
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> {
  const imageUrl = req.query.url as string | undefined;

  if (!imageUrl) {
    res.status(400).json({ success: false, error: { code: 'INVALID_URL', message: 'URL de imagen requerida' } });
    return;
  }

  await fetchWithRedirects(imageUrl, res);
}
