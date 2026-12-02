import fs from 'fs';
import { initializeApp, cert, getApps, App } from 'firebase-admin/app';

let firebaseAdminApp: App | null = null;
let hasAttemptedAdminInit = false;

/**
 * Interpreta credenciais de Service Account em múltiplos formatos:
 * - JSON direto (com ou sem quebras de linha escapadas)
 * - JSON codificado em Base64
 * - Caminho de arquivo .json no sistema de arquivos
 * - Variável de ambiente envolta em aspas
 */
export function parseServiceAccountCredentials(raw: string | undefined): any | null {
  if (!raw || typeof raw !== 'string') return null;

  let cleaned = raw.trim();
  if (!cleaned || cleaned === '""' || cleaned === "''" || cleaned === '{}') return null;

  if (cleaned.charCodeAt(0) === 0xfeff) {
    cleaned = cleaned.slice(1);
  }

  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // 1. Caminho de arquivo
  try {
    if ((cleaned.endsWith('.json') || cleaned.startsWith('/') || cleaned.startsWith('./')) && fs.existsSync(cleaned)) {
      const fileContent = fs.readFileSync(cleaned, 'utf-8');
      const parsed = JSON.parse(fileContent);
      if (parsed?.project_id && parsed?.client_email) {
        return parsed;
      }
    }
  } catch {}

  // 2. JSON direto
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && (parsed.project_id || parsed.client_email)) {
      if (parsed.private_key && typeof parsed.private_key === 'string') {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      return parsed;
    }
  } catch {}

  // 3. Base64
  try {
    const decoded = Buffer.from(cleaned, 'base64').toString('utf-8').trim();
    if (decoded.startsWith('{') && decoded.endsWith('}')) {
      const parsed = JSON.parse(decoded);
      if (parsed && typeof parsed === 'object' && (parsed.project_id || parsed.client_email)) {
        if (parsed.private_key && typeof parsed.private_key === 'string') {
          parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
        }
        return parsed;
      }
    }
  } catch {}

  // 4. Desescapando quebras de linha e aspas
  try {
    const unescaped = cleaned
      .replace(/\\r\\n/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"');
    const parsed = JSON.parse(unescaped);
    if (parsed && typeof parsed === 'object' && (parsed.project_id || parsed.client_email)) {
      if (parsed.private_key && typeof parsed.private_key === 'string') {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      return parsed;
    }
  } catch {}

  return null;
}

/**
 * Inicialização preguiçosa e resiliente do Firebase Admin SDK
 */
export function getFirebaseAdmin(): App | null {
  if (firebaseAdminApp) return firebaseAdminApp;

  const existingApps = getApps();
  if (existingApps.length > 0) {
    firebaseAdminApp = existingApps[0];
    return firebaseAdminApp;
  }

  if (hasAttemptedAdminInit) {
    return firebaseAdminApp;
  }
  hasAttemptedAdminInit = true;

  try {
    const rawKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (rawKey && rawKey.trim().length > 5) {
      const parsedCreds = parseServiceAccountCredentials(rawKey);

      if (parsedCreds) {
        firebaseAdminApp = initializeApp({
          credential: cert(parsedCreds),
        });
        console.log(`[Firebase Admin] Inicializado com sucesso para o projeto "${parsedCreds.project_id}".`);
        return firebaseAdminApp;
      } else {
        console.warn(
          '[Firebase Admin] Formato de chave em FIREBASE_SERVICE_ACCOUNT_KEY não reconhecido como JSON válido. As operações administrativas funcionarão em modo Firestore direto.'
        );
      }
    }

    if (process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIREBASE_CONFIG) {
      firebaseAdminApp = initializeApp();
      console.log('[Firebase Admin] Inicializado com credenciais padrão do ambiente GCP.');
      return firebaseAdminApp;
    }
  } catch (err: any) {
    console.warn('[Firebase Admin] Aviso na inicialização do Firebase Admin SDK:', err?.message || err);
  }

  return null;
}

/**
 * Gera senha temporária forte para provisionamento/redefinição administrativa
 */
export function generateServerSecurePassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';

  let pwd = '';
  pwd += upper.charAt(Math.floor(Math.random() * upper.length));
  pwd += lower.charAt(Math.floor(Math.random() * lower.length));
  pwd += digits.charAt(Math.floor(Math.random() * digits.length));
  pwd += symbols.charAt(Math.floor(Math.random() * symbols.length));

  const all = upper + lower + digits + symbols;
  for (let i = 4; i < length; i++) {
    pwd += all.charAt(Math.floor(Math.random() * all.length));
  }

  return pwd.split('').sort(() => Math.random() - 0.5).join('');
}
