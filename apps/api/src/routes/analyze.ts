import { Router } from 'express';
import { analyzeController } from '../controllers/analyzeController';
import { analyzeLimiter } from '../middlewares/rateLimiter';
import { validateRequest, analyzeSchema } from '../middlewares/validateRequest';
import { requireValidDownloadUrl } from '../middlewares/validateUrl';

export const analyzeRouter = Router();

analyzeRouter.post(
  '/',
  analyzeLimiter,
  validateRequest(analyzeSchema),
  requireValidDownloadUrl,
  analyzeController
);
