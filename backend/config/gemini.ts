import { GoogleGenAI } from '@google/genai';

export function getGeminiApiKey(): string {
  const envVars = process.env;
  return (
    envVars.GEMINI_API_KEY ||
    envVars['GEMINI-KEY'] ||
    envVars['GEMINI_KEY'] ||
    envVars['gemini-key'] ||
    envVars.API_KEY ||
    Object.entries(envVars).find(
      ([k, v]) => k.toUpperCase().includes('GEMINI') && typeof v === 'string' && v.trim().length > 5
    )?.[1] ||
    ''
  ).trim();
}

export function hasGeminiApiKey(): boolean {
  return Boolean(getGeminiApiKey());
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    throw new Error('Chave da API Gemini não encontrada. Configure GEMINI_API_KEY nas variáveis de ambiente.');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function generateWithFallback(
  ai: GoogleGenAI,
  params: { contents: any; config?: any }
) {
  const candidateModels = ['gemini-2.5-flash-lite', 'gemini-2.5-flash'];
  let lastError: any = null;

  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      console.warn(`[Gemini] Tentativa com o modelo ${model} falhou:`, err?.message || err);
      lastError = err;
    }
  }

  throw lastError;
}
