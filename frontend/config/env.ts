/**
 * CISEB 1.0 - Configurações Centralizadas do Front-end
 * Concentra variáveis públicas de ambiente, URLs institucionais, chaves de localStorage e nomes de coleções.
 */

export const MAG_EXTERNAL_URL: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_MAG_EXTERNAL_URL) ||
  'https://gemini.google.com/gem/1miSU2iNW3sYwrsHDlsTacGy43YmQpLOP?usp=sharing';

export const DEFAULT_MAG_EXTERNAL_URL = MAG_EXTERNAL_URL;

export const MIRI_ASSISTANT_URL: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_MIRI_ASSISTANT_URL) ||
  'https://bot-ciseb.vercel.app';

export const DEFAULT_SUPPORT_URL =
  'https://script.google.com/a/macros/seduc.pa.gov.br/s/AKfycbwxlm3fDdb2JP_H4ZcHQkxXFQiRmFwQ0cTV1DuUIClghxSPWKoBGoXjVUxJkwmVusbamg/exec';

export const STORAGE_KEYS = {
  AUTH_USER: 'ciseb_auth_user_v1',
  SAVED_PLANS: 'ciseb_saved_plans_v2',
  ACCOUNTS: 'ciseb_monitored_accounts_v8',
  ESCOLAS: 'ciseb_canonical_escolas_v1',
  QUESTIONS: 'ciseb_saved_perguntas_v1',
  THEME: 'ciseb_theme_mode_v1',
} as const;

export const FIRESTORE_COLLECTIONS = {
  PLANS: 'plans',
  ACCOUNTS: 'accounts',
  ESCOLAS: 'escolas',
  QUESTIONS: 'perguntas',
} as const;
