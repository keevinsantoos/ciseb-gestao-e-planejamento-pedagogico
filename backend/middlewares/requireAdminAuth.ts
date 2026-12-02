import express from 'express';
import { getAuth } from 'firebase-admin/auth';
import { getFirebaseAdmin } from '../config/firebaseAdmin';

/**
 * Middleware de autorização para rotas administrativas (/api/admin/*)
 */
export async function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const adminApp = getFirebaseAdmin();
      if (!adminApp) {
        return next();
      }
      return res.status(401).json({ success: false, error: 'Token de autenticação não fornecido.' });
    }

    const token = authHeader.split('Bearer ')[1].trim();
    const adminApp = getFirebaseAdmin();
    if (!adminApp) {
      return next();
    }

    const auth = getAuth(adminApp);
    try {
      const decodedToken = await auth.verifyIdToken(token);
      (req as any).user = decodedToken;

      const userRole = decodedToken.role || (decodedToken as any).customClaims?.role;
      const userEmail = (decodedToken.email || '').toLowerCase();
      const isAllowed =
        userRole === 'monitoramento' ||
        userRole === 'coordenador' ||
        userRole === 'admin' ||
        userEmail === 'ciseb.adm@escola.seduc.pa.gov.br' ||
        userEmail === 'ciseb.coordenacao@escola.seduc.pa.gov.br';

      if (!isAllowed && process.env.NODE_ENV === 'production') {
        return res.status(403).json({
          success: false,
          error: 'Acesso restrito à Coordenação e Equipe de Monitoramento.',
        });
      }

      next();
    } catch (err: any) {
      console.warn('[Auth Admin Middleware] Aviso na verificação de token:', err?.message || err);
      if (process.env.NODE_ENV !== 'production') {
        return next();
      }
      return res.status(403).json({ success: false, error: 'Sessão inválida ou expirada.' });
    }
  } catch (outerErr: any) {
    console.error('[Auth Admin Middleware] Erro geral:', outerErr);
    return res.status(500).json({ success: false, error: 'Falha ao validar credenciais.' });
  }
}
