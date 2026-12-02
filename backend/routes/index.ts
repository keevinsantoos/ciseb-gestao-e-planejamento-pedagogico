import { Router } from 'express';
import { healthRouter } from './health.routes';
import { adminRouter } from './admin.routes';
import { geminiRouter } from './gemini.routes';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/gemini', geminiRouter);

// Handler 404 explícito em JSON para qualquer sub-rota /api/* não mapeada
apiRouter.all('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint de API não encontrado: ${req.method} ${req.originalUrl}`,
  });
});
