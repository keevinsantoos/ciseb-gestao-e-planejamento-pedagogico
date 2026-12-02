/**
 * CISEB - Mapa Centralizado de Rotas e Contratos HTTP (Front-end <-> Back-end)
 * Fonte única da verdade para todos os caminhos /api/* da aplicação.
 */

export const API_ROUTES = {
  HEALTH: '/api/health',
  GEMINI: {
    GENERATE_PLAN: '/api/gemini/generate-plan',
    CHAT: '/api/gemini/chat',
  },
  ADMIN: {
    ACCOUNTS: '/api/admin/accounts',
    ACCOUNT_BY_ID: (id: string) => `/api/admin/accounts/${encodeURIComponent(id)}`,
    RESET_PASSWORD: (id: string) => `/api/admin/accounts/${encodeURIComponent(id)}/reset-password`,
  },
} as const;

export interface ApiBaseResponse {
  success: boolean;
  error?: string;
  message?: string;
}

export interface HealthApiResponse {
  status: 'ok';
  timestamp: string;
  hasGeminiKey: boolean;
  hasFirebaseAdmin: boolean;
}

export interface GeneratePlanApiRequest {
  prompt?: string;
  currentPlan?: Record<string, any>;
}

export interface GeneratePlanApiResponse extends ApiBaseResponse {
  plan?: Record<string, any>;
  data?: Record<string, any>;
  isFallback?: boolean;
  fallbackReason?: string;
  notice?: string;
}

export interface MagChatMessagePayload {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface MagChatApiRequest {
  messages: MagChatMessagePayload[];
  currentPlan?: Record<string, any>;
}

export interface MagChatApiResponse extends ApiBaseResponse {
  reply: string;
  isFallback?: boolean;
  fallbackReason?: string;
}

export interface AdminCreateAccountApiRequest {
  nome: string;
  email: string;
  unidadeCiseb: string;
  escolaId?: string;
  role?: 'formador' | 'coordenador' | 'monitoramento';
}

export interface AdminAccountDto {
  id: string;
  uid?: string;
  nome: string;
  email: string;
  escolaId: string;
  escolaNome?: string;
  unidadeCiseb: string;
  dre?: string;
  role: 'formador' | 'coordenador' | 'monitoramento';
  status: 'ativo' | 'inativo';
  cadastradoPor?: string;
  dataCadastro: string;
}

export interface AdminCreateAccountApiResponse extends ApiBaseResponse {
  account?: AdminAccountDto;
}

export interface AdminUpdateAccountApiRequest {
  nome?: string;
  escolaId?: string;
  unidadeCiseb?: string;
  role?: 'formador' | 'coordenador' | 'monitoramento';
  status?: 'ativo' | 'inativo';
}

export interface AdminResetPasswordApiResponse extends ApiBaseResponse {
  tempPassword?: string;
  resetLink?: string;
}
