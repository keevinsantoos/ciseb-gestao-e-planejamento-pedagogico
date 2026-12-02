import express from 'express';
import dotenv from 'dotenv';
import { apiRouter } from './routes';

dotenv.config();

/**
 * Cria a instância unificada da API Express do Back-end CISEB.
 * Utilizada tanto pelo servidor Node/Vite (`server.ts`) quanto pela Serverless Function da Vercel (`api/index.ts`).
 */
export function createApiApp(): express.Express {
  const app = express();

  app.use(express.json({ limit: '10mb' }));

  // Todas as rotas de Back-end montadas sob /api
  app.use('/api', apiRouter);

  // Tratador global de erros da API garantindo respostas JSON padronizadas
  app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[CISEB Backend Error]', err);
    if (res.headersSent) {
      return next(err);
    }
    return res.status(err?.status || 500).json({
      success: false,
      error: err?.message || 'Ocorreu um erro interno no servidor.',
    });
  });

  return app;
}

const apiApp = createApiApp();
export default apiApp;
