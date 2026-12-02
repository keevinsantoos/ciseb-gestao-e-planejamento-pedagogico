import { Router } from 'express';
import { getAuth } from 'firebase-admin/auth';
import { getFirebaseAdmin, generateServerSecurePassword } from '../config/firebaseAdmin';
import { requireAdminAuth } from '../middlewares/requireAdminAuth';

export const adminRouter = Router();

/**
 * POST /api/admin/accounts - Cria ou provisiona conta institucional no Firebase Auth + Custom Claims
 */
adminRouter.post('/accounts', requireAdminAuth, async (req, res) => {
  try {
    const { nome, email, unidadeCiseb, escolaId, role } = req.body;
    if (!nome || !email || (!unidadeCiseb && !escolaId)) {
      return res
        .status(400)
        .json({ success: false, error: 'Nome, e-mail e unidade CISEB são obrigatórios.' });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    if (
      !cleanEmail.endsWith('@escola.seduc.pa.gov.br') &&
      !cleanEmail.endsWith('@seduc.pa.gov.br')
    ) {
      return res
        .status(400)
        .json({ success: false, error: 'O e-mail deve pertencer ao domínio institucional SEDUC/PA.' });
    }

    const accountRole = role || 'formador';
    const accountId = `ciseb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const adminApp = getFirebaseAdmin();
    let uid = accountId;

    if (adminApp) {
      const auth = getAuth(adminApp);
      try {
        const existing = await auth.getUserByEmail(cleanEmail).catch(() => null);
        if (existing) {
          uid = existing.uid;
        } else {
          const userRecord = await auth.createUser({
            email: cleanEmail,
            displayName: String(nome).toUpperCase(),
          });
          uid = userRecord.uid;
        }

        await auth.setCustomUserClaims(uid, {
          role: accountRole,
          unidadeCiseb: unidadeCiseb || '',
          escolaId: escolaId || '',
        });
      } catch (authErr: any) {
        console.warn('[Admin API] Aviso ao provisionar no Firebase Auth:', authErr?.message);
      }
    }

    return res.json({
      success: true,
      account: {
        id: uid,
        uid,
        nome: String(nome).toUpperCase(),
        email: cleanEmail,
        escolaId: escolaId || '',
        unidadeCiseb: unidadeCiseb || '',
        role: accountRole,
        status: 'ativo',
        dataCadastro: new Date().toISOString(),
      },
    });
  } catch (error: any) {
    console.error('[Admin API] Erro ao criar conta:', error);
    return res
      .status(500)
      .json({ success: false, error: error.message || 'Erro ao processar criação de conta no servidor.' });
  }
});

/**
 * PATCH /api/admin/accounts/:id - Atualiza perfil, unidade ou papel institucional
 */
adminRouter.patch('/accounts/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, unidadeCiseb, escolaId, role } = req.body;

    const adminApp = getFirebaseAdmin();
    if (adminApp) {
      const auth = getAuth(adminApp);
      try {
        await auth
          .updateUser(id, {
            displayName: nome ? String(nome).toUpperCase() : undefined,
          })
          .catch(() => {});

        if (role || unidadeCiseb || escolaId) {
          const user = await auth.getUser(id).catch(() => null);
          if (user) {
            const currentClaims = user.customClaims || {};
            await auth.setCustomUserClaims(id, {
              ...currentClaims,
              ...(role ? { role } : {}),
              ...(unidadeCiseb ? { unidadeCiseb } : {}),
              ...(escolaId ? { escolaId } : {}),
            });
          }
        }
      } catch (e) {
        console.warn('[Admin API] Aviso ao sincronizar com Auth:', e);
      }
    }

    return res.json({ success: true, message: 'Conta atualizada com sucesso.' });
  } catch (error: any) {
    console.error('[Admin API] Erro ao atualizar conta:', error);
    return res
      .status(500)
      .json({ success: false, error: error.message || 'Erro ao atualizar dados da conta.' });
  }
});

/**
 * POST /api/admin/accounts/:id/reset-password - Redefine senha temporária (compatibilidade legada)
 */
adminRouter.post('/accounts/:id/reset-password', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;
    const tempPassword = generateServerSecurePassword(14);

    const adminApp = getFirebaseAdmin();
    let resetLink: string | undefined = undefined;

    if (adminApp) {
      const auth = getAuth(adminApp);
      try {
        await auth.updateUser(id, {
          password: tempPassword,
        });

        const user = await auth.getUser(id);
        const currentClaims = user.customClaims || {};
        await auth.setCustomUserClaims(id, {
          ...currentClaims,
          mustChangePassword: true,
        });

        if (email || user.email) {
          resetLink = await auth.generatePasswordResetLink(email || user.email!);
        }
      } catch (err: any) {
        console.warn('[Admin API] Aviso ao redefinir no Firebase Auth:', err?.message || err);
      }
    }

    return res.json({
      success: true,
      tempPassword,
      resetLink,
      message: 'Senha redefinida com sucesso. O educador deverá alterá-la no próximo acesso.',
    });
  } catch (error: any) {
    console.error('[Admin API] Erro ao redefinir senha:', error);
    return res
      .status(500)
      .json({ success: false, error: error.message || 'Erro ao redefinir senha do usuário.' });
  }
});

/**
 * DELETE /api/admin/accounts/:id - Remove usuário do Firebase Auth protegendo contas centrais
 */
adminRouter.delete('/accounts/:id', requireAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const adminApp = getFirebaseAdmin();
    if (adminApp) {
      const auth = getAuth(adminApp);
      try {
        const user = await auth.getUser(id).catch(() => null);
        if (
          user?.email === 'ciseb.adm@escola.seduc.pa.gov.br' ||
          user?.email === 'ciseb.coordenacao@escola.seduc.pa.gov.br'
        ) {
          return res.status(403).json({
            success: false,
            error: 'As contas centrais de monitoramento e coordenação não podem ser excluídas.',
          });
        }
        await auth.deleteUser(id);
      } catch (err: any) {
        console.warn('[Admin API] Aviso ao excluir usuário do Firebase Auth:', err?.message || err);
      }
    }

    return res.json({ success: true, message: 'Usuário removido com sucesso.' });
  } catch (error: any) {
    console.error('[Admin API] Erro ao excluir conta:', error);
    return res
      .status(500)
      .json({ success: false, error: error.message || 'Erro ao excluir conta do sistema.' });
  }
});
