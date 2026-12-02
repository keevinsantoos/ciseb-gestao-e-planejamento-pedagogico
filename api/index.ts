/**
 * Ponto de Entrada Serverless (Vercel)
 * Reencaminha todas as chamadas /api/* configuradas em vercel.json
 * para a aplicação unificada em backend/app.ts, eliminando divergências entre dev e produção.
 */
import apiApp from '../backend/app';

export default apiApp;
