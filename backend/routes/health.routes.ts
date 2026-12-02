import { Router } from 'express';
import { hasGeminiApiKey } from '../config/gemini';
import { getFirebaseAdmin } from '../config/firebaseAdmin';
import { HealthApiResponse } from '../../shared/apiRoutes';

export const healthRouter = Router();

/**
 * GET /api/health - Diagnóstico de disponibilidade e variáveis do servidor
 */
healthRouter.get('/', (_req, res) => {
  const payload: HealthApiResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    hasGeminiKey: hasGeminiApiKey(),
    hasFirebaseAdmin: Boolean(getFirebaseAdmin()),
  };
  res.json(payload);
});
