import {
  API_ROUTES,
  GeneratePlanApiRequest,
  GeneratePlanApiResponse,
  MagChatApiRequest,
  MagChatApiResponse,
} from '@shared/apiRoutes';
import { safeJsonFetch, SafeFetchResult } from './httpClient';

/**
 * [FRONT-END -> BACK-END HTTP]
 * Solicita preenchimento ou refinamento de seção do Plano de Trabalho via motor Gemini/CISEB
 */
export async function generatePedagogicalPlanApi(
  payload: GeneratePlanApiRequest
): Promise<SafeFetchResult<GeneratePlanApiResponse>> {
  return safeJsonFetch<GeneratePlanApiResponse>(API_ROUTES.GEMINI.GENERATE_PLAN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

/**
 * [FRONT-END -> BACK-END HTTP]
 * Envia diálogo ao Copiloto Pedagógico MAG (Magda Soares)
 */
export async function sendMagChatApi(
  payload: MagChatApiRequest
): Promise<SafeFetchResult<MagChatApiResponse>> {
  return safeJsonFetch<MagChatApiResponse>(API_ROUTES.GEMINI.CHAT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}
