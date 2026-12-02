import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import { FIRESTORE_COLLECTIONS, STORAGE_KEYS } from '@/config/env';
import { AuthUser, CisebRegisteredAccount } from '@/types';
import {
  getRegisteredAccounts,
  CISEB_ACCOUNTS_STORAGE_KEY,
} from '@/data/cisebAccounts';
import { findEscolaByNameOrUnit, CANONICAL_ESCOLAS } from './escolas.service';
import {
  createAdminAccountApi,
  updateAdminAccountApi,
  deleteAdminAccountApi,
} from '@/services/api/adminAuthApi';

export const ACCOUNTS_COLLECTION = FIRESTORE_COLLECTIONS.ACCOUNTS;
export const AUTH_STORAGE_KEY = STORAGE_KEYS.AUTH_USER;

/**
 * Mensagens amigáveis de autenticação Firebase / Google
 */
export function getFriendlyAuthErrorMessage(error: any): string {
  const code = error?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'A janela de autenticação Google foi fechada antes de concluir o acesso.';
    case 'auth/cancelled-popup-request':
      return 'Solicitação de autenticação cancelada.';
    case 'auth/popup-blocked':
      return 'A janela pop-up do Google foi bloqueada pelo navegador. Permita pop-ups para este site.';
    case 'auth/user-disabled':
      return 'Esta conta institucional foi desativada pelo monitoramento central do CISEB.';
    case 'auth/network-request-failed':
      return 'Erro de conexão com o servidor. Verifique sua conexão à internet.';
    case 'auth/unauthorized-domain':
      return 'Domínio não autorizado no Firebase Console para autenticação Google.';
    default:
      return error?.message || 'Ocorreu um erro na autenticação institucional. Tente novamente.';
  }
}

/**
 * Autenticação via Credencial Google (Pop-up Institucional SEDUC)
 */
export async function signInGoogleCredential(): Promise<{
  fbUser: FirebaseUser;
  profile: AuthUser | null;
}> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account',
  });

  const userCredential = await signInWithPopup(auth, provider);
  const fbUser = userCredential.user;
  const cleanEmail = (fbUser.email || '').trim().toLowerCase();

  const profile = await fetchUserProfile(fbUser.uid, cleanEmail);
  return { fbUser, profile };
}

/**
 * Login Exclusivo Google CISEB com Vínculo Automático à Escola (Zero-Trust)
 */
export async function loginWithGoogle(): Promise<AuthUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: 'select_account',
  });

  const userCredential = await signInWithPopup(auth, provider);
  const fbUser = userCredential.user;
  const cleanEmail = (fbUser.email || '').trim().toLowerCase();

  if (!cleanEmail.endsWith('@escola.seduc.pa.gov.br') && !cleanEmail.endsWith('@seduc.pa.gov.br')) {
    await signOut(auth);
    throw new Error('Acesso exclusivo: utilize sua conta Google institucional da SEDUC (@escola.seduc.pa.gov.br ou @seduc.pa.gov.br).');
  }

  return fetchOrCreateGoogleUserProfile(fbUser);
}

/**
 * Localiza a conta do professor no Firestore ou estabelece o vínculo automático oficial
 */
export async function fetchOrCreateGoogleUserProfile(fbUser: FirebaseUser): Promise<AuthUser> {
  const cleanEmail = (fbUser.email || '').trim().toLowerCase();
  const cleanNome = (fbUser.displayName || cleanEmail.split('@')[0]).trim().toUpperCase();

  const isOfficialAdmin = cleanEmail === 'ciseb.adm@escola.seduc.pa.gov.br';

  let accountData: CisebRegisteredAccount | null = null;
  let preRegDocId: string | null = null;

  // 1. Consulta pelo UID real do Firebase Auth
  try {
    const docRef = doc(db, ACCOUNTS_COLLECTION, fbUser.uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      accountData = snap.data() as CisebRegisteredAccount;
    }
  } catch (err) {
    console.warn('[AuthService] Aviso ao buscar conta por UID:', err);
  }

  // 2. Busca por e-mail no Firestore (pré-cadastro pelo administrador)
  if (!accountData && !isOfficialAdmin) {
    try {
      const colRef = collection(db, ACCOUNTS_COLLECTION);
      const qEmail = query(colRef, where('email', '==', cleanEmail));
      const snapEmail = await getDocs(qEmail);
      if (!snapEmail.empty) {
        const foundDoc = snapEmail.docs[0];
        preRegDocId = foundDoc.id;
        accountData = foundDoc.data() as CisebRegisteredAccount;
      }
    } catch (err) {
      console.warn('[AuthService] Aviso ao buscar conta por e-mail no Firestore:', err);
    }
  }

  // 3. Lista inicial oficial de migração
  if (!accountData && !isOfficialAdmin) {
    const allRegistered = getRegisteredAccounts();
    const foundByEmail = allRegistered.find(
      (a) => a.email.toLowerCase() === cleanEmail
    );
    if (foundByEmail) {
      accountData = foundByEmail;
    }
  }

  // 4. Sem cadastro prévio e não sendo admin oficial -> bloqueia acesso
  if (!accountData && !isOfficialAdmin) {
    await signOut(auth);
    throw new Error(
      `Acesso não autorizado: O e-mail institucional "${cleanEmail}" não foi localizado no cadastro oficial do CISEB. ` +
      `Solicite o cadastro prévio da sua unidade à Equipe de Monitoramento (ciseb.adm@escola.seduc.pa.gov.br).`
    );
  }

  // 5. Conta inativa
  if (accountData && accountData.status === 'inativo' && !isOfficialAdmin) {
    await signOut(auth);
    throw new Error(
      `Acesso suspenso: Esta conta institucional foi inativada pelo monitoramento do CISEB. ` +
      `Entre em contato com ciseb.adm@escola.seduc.pa.gov.br para solicitar a reativação.`
    );
  }

  // 6. Papel e escola canônica oficial
  let role: 'formador' | 'coordenador' | 'monitoramento' = 'formador';
  let escola = CANONICAL_ESCOLAS[0];

  if (isOfficialAdmin) {
    role = 'monitoramento';
    escola = findEscolaByNameOrUnit('CISEB - COORDENAÇÃO GERAL SEDUC/PA');
  } else if (accountData) {
    role = accountData.role || 'formador';
    escola = findEscolaByNameOrUnit(accountData.escolaId || accountData.unidadeCiseb || '');
  }

  const finalNome = accountData?.nome || cleanNome;
  const nowIso = new Date().toISOString();
  const finalDre = accountData?.dre || escola.dre || '';
  const finalAvatarUrl =
    fbUser.photoURL ||
    fbUser.providerData?.find((p) => p.photoURL)?.photoURL ||
    accountData?.avatarUrl ||
    undefined;

  const finalAccount: CisebRegisteredAccount = {
    id: fbUser.uid,
    uid: fbUser.uid,
    nome: finalNome,
    email: cleanEmail,
    ...(finalAvatarUrl ? { avatarUrl: finalAvatarUrl } : {}),
    escolaId: escola.id,
    escolaNome: escola.nome,
    unidadeCiseb: escola.nome,
    dre: finalDre,
    role,
    status: 'ativo',
    cadastradoPor: accountData?.cadastradoPor || (isOfficialAdmin ? 'Sistema CISEB' : 'Administração CISEB'),
    dataCadastro: accountData?.dataCadastro || nowIso.split('T')[0],
    criadoPor: accountData?.criadoPor || 'Cadastro CISEB',
    criadoEm: accountData?.criadoEm || nowIso,
    atualizadoPor: accountData?.atualizadoPor,
    atualizadoEm: accountData?.atualizadoEm,
    primeiroAcessoEm: accountData?.primeiroAcessoEm || nowIso,
    ultimoAcessoEm: nowIso,
  };

  try {
    const docRef = doc(db, ACCOUNTS_COLLECTION, fbUser.uid);
    await setDoc(docRef, finalAccount, { merge: true });
    await updateProfile(fbUser, { displayName: finalNome }).catch(() => {});

    if (preRegDocId && preRegDocId !== fbUser.uid) {
      try {
        await deleteDoc(doc(db, ACCOUNTS_COLLECTION, preRegDocId));
      } catch (errDelete) {
        console.warn('[AuthService] Aviso ao remover documento temporário de pré-cadastro:', errDelete);
      }
    }
  } catch (err) {
    console.warn('[AuthService] Aviso ao persistir vínculo professor-escola no Firestore:', err);
  }

  const profile: AuthUser = {
    id: fbUser.uid,
    uid: fbUser.uid,
    nome: finalNome,
    email: cleanEmail,
    avatarUrl: finalAvatarUrl,
    role,
    escolaId: escola.id,
    escolaNome: escola.nome,
    unidadeCiseb: escola.nome,
    dre: finalDre,
    ultimoAcesso: nowIso,
  };

  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
  } catch {}

  return profile;
}

/**
 * Consulta perfil do usuário no Firestore com resolução automática de escola
 */
export async function fetchUserProfile(uid: string, emailFallback?: string): Promise<AuthUser | null> {
  const fbUser = auth.currentUser;
  let profileData: Partial<CisebRegisteredAccount> | null = null;

  try {
    const docRef = doc(db, ACCOUNTS_COLLECTION, uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      profileData = snap.data() as CisebRegisteredAccount;
    } else {
      const cleanEmail = (emailFallback || fbUser?.email || '').toLowerCase();
      const staticAcc = getRegisteredAccounts().find((a) => a.email.toLowerCase() === cleanEmail);
      if (staticAcc) {
        profileData = staticAcc;
      }
    }
  } catch (err) {
    console.warn('[AuthService] Erro ao buscar perfil no Firestore:', err);
  }

  if (!profileData) {
    return null;
  }

  const email = (profileData.email || emailFallback || fbUser?.email || '').toLowerCase();
  let role = profileData.role || 'formador';
  if (email === 'ciseb.adm@escola.seduc.pa.gov.br') {
    role = 'monitoramento';
  } else if (email === 'ciseb.coordenacao@escola.seduc.pa.gov.br') {
    role = 'coordenador';
  }

  const escola = findEscolaByNameOrUnit(profileData.escolaId || profileData.unidadeCiseb || '');
  const finalDre = profileData.dre || escola.dre || '';
  const finalAvatarUrl =
    fbUser?.photoURL ||
    fbUser?.providerData?.find((p) => p.photoURL)?.photoURL ||
    profileData.avatarUrl ||
    undefined;

  return {
    id: uid,
    uid,
    nome: profileData.nome || fbUser?.displayName || email.split('@')[0].toUpperCase(),
    email,
    avatarUrl: finalAvatarUrl,
    role,
    escolaId: escola.id,
    escolaNome: escola.nome,
    unidadeCiseb: escola.nome,
    dre: finalDre,
    ultimoAcesso: new Date().toISOString(),
  };
}

/**
 * Desconectar da sessão
 */
export async function signOutUser(): Promise<void> {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {}
  await signOut(auth);
}

// ----------------------------------------------------
// CHAMADAS ADMINISTRATIVAS AO BACK-END (/api/admin/*)
// ----------------------------------------------------

export async function adminCreateAccount(payload: {
  nome: string;
  escolaId?: string;
  unidadeCiseb: string;
  email: string;
  role: 'formador' | 'coordenador' | 'monitoramento';
}): Promise<{ success: boolean; account?: CisebRegisteredAccount; error?: string }> {
  try {
    const escola = findEscolaByNameOrUnit(payload.escolaId || payload.unidadeCiseb);
    const result = await createAdminAccountApi({
      ...payload,
      escolaId: escola.id,
      unidadeCiseb: escola.nome,
    });

    if (!result.ok || !result.data?.success) {
      return { success: false, error: result.error || result.data?.error || 'Erro ao criar conta no servidor.' };
    }

    return {
      success: true,
      account: result.data.account as CisebRegisteredAccount | undefined,
    };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Falha de comunicação com o servidor administrativo.' };
  }
}

export async function adminUpdateAccount(
  id: string,
  payload: {
    nome?: string;
    escolaId?: string;
    unidadeCiseb?: string;
    role?: 'formador' | 'coordenador' | 'monitoramento';
    status?: 'ativo' | 'inativo';
  }
): Promise<{ success: boolean; error?: string; account?: CisebRegisteredAccount }> {
  try {
    let finalEscolaId = payload.escolaId;
    let finalUnidadeCiseb = payload.unidadeCiseb;

    if (payload.escolaId || payload.unidadeCiseb) {
      const esc = findEscolaByNameOrUnit(payload.escolaId || payload.unidadeCiseb || '');
      finalEscolaId = esc.id;
      finalUnidadeCiseb = esc.nome;
    }

    const cleanPayload = {
      ...payload,
      ...(finalEscolaId ? { escolaId: finalEscolaId } : {}),
      ...(finalUnidadeCiseb ? { unidadeCiseb: finalUnidadeCiseb } : {}),
    };

    try {
      const accRef = doc(db, ACCOUNTS_COLLECTION, id);
      await setDoc(accRef, cleanPayload, { merge: true });
    } catch (fsErr) {
      console.warn('[Admin Update] Aviso ao salvar no Firestore:', fsErr);
    }

    try {
      const raw = localStorage.getItem(CISEB_ACCOUNTS_STORAGE_KEY);
      if (raw) {
        const list: CisebRegisteredAccount[] = JSON.parse(raw);
        const idx = list.findIndex((a) => a.id === id);
        if (idx >= 0) {
          list[idx] = { ...list[idx], ...cleanPayload };
          localStorage.setItem(CISEB_ACCOUNTS_STORAGE_KEY, JSON.stringify(list));
        }
      }
    } catch {}

    await updateAdminAccountApi(id, cleanPayload).catch(() => {});

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Falha ao atualizar conta no servidor.' };
  }
}

export async function adminDeleteAccount(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await deleteAdminAccountApi(id);
    if (!result.ok || !result.data?.success) {
      return { success: false, error: result.error || result.data?.error || 'Erro ao remover conta no servidor.' };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Falha ao excluir conta no servidor.' };
  }
}

/**
 * Atualiza perfil e unidade CISEB do usuário atual no Firestore e cache local
 */
export async function updateUserProfile(
  uid: string,
  updates: { nome?: string; unidadeCiseb?: string; escolaId?: string }
): Promise<AuthUser> {
  const user = auth.currentUser;
  const targetUid = uid || user?.uid || '';
  if (!targetUid) {
    throw new Error('Nenhum usuário conectado para atualizar perfil.');
  }

  const cleanUpdates: Partial<CisebRegisteredAccount> = {
    atualizadoEm: new Date().toISOString(),
  };

  if (updates.nome) {
    cleanUpdates.nome = updates.nome.trim().toUpperCase();
    if (user) {
      await updateProfile(user, { displayName: cleanUpdates.nome }).catch(() => {});
    }
  }

  if (updates.escolaId || updates.unidadeCiseb) {
    const esc = findEscolaByNameOrUnit(updates.escolaId || updates.unidadeCiseb || '');
    cleanUpdates.escolaId = esc.id;
    cleanUpdates.escolaNome = esc.nome;
    cleanUpdates.unidadeCiseb = esc.nome;
    if (esc.dre) {
      cleanUpdates.dre = esc.dre;
    }
  }

  try {
    const accRef = doc(db, ACCOUNTS_COLLECTION, targetUid);
    await setDoc(accRef, cleanUpdates, { merge: true });
  } catch (err) {
    console.error('[AuthService] Erro ao atualizar perfil no Firestore:', err);
  }

  const updated = await fetchUserProfile(targetUid, user?.email || undefined);
  if (!updated) {
    const fallbackEscola = findEscolaByNameOrUnit(updates.escolaId || updates.unidadeCiseb || '');
    return {
      id: targetUid,
      uid: targetUid,
      nome: cleanUpdates.nome || user?.displayName || 'USUÁRIO',
      email: user?.email || '',
      role: 'formador',
      escolaId: fallbackEscola.id,
      escolaNome: fallbackEscola.nome,
      unidadeCiseb: fallbackEscola.nome,
      dre: fallbackEscola.dre,
      ultimoAcesso: new Date().toISOString(),
    };
  }
  return updated;
}

// ----------------------------------------------------
// MÉTODOS DE COMPATIBILIDADE LEGADA (STUBS SEGUROS)
// ----------------------------------------------------
export async function loginWithEmail(_email: string, _password: string): Promise<AuthUser> {
  throw new Error('O CISEB utiliza exclusivamente o login com Google Institucional (@escola.seduc.pa.gov.br). Clique no botão "Entrar com Google Institucional".');
}

export async function registerAccount(
  _nome: string,
  _unidadeCiseb: string,
  _email: string,
  _password: string
): Promise<AuthUser> {
  throw new Error('O cadastro é automático via login com Google Institucional (@escola.seduc.pa.gov.br).');
}

export async function registerGoogleAccount(
  fbUser: FirebaseUser,
  _nome?: string,
  _unidadeCiseb?: string
): Promise<AuthUser> {
  return fetchOrCreateGoogleUserProfile(fbUser);
}

export async function changeUserPassword(_currentPassword: string, _newPassword: string): Promise<void> {
  throw new Error('As contas institucionais do CISEB utilizam autenticação Google centralizada pela SEDUC.');
}

export async function sendResetPassword(_email: string): Promise<void> {
  throw new Error('As senhas de contas @escola.seduc.pa.gov.br são gerenciadas pela plataforma Google Workspace da SEDUC.');
}

export async function adminResetPassword(
  _id: string,
  _generateTempPassword = true
): Promise<{ success: boolean; tempPassword?: string; resetLink?: string; error?: string }> {
  return {
    success: true,
    message: 'As contas utilizam exclusivamente autenticação Google Workspace SEDUC. Não requerem redefinição manual de senha.',
  } as any;
}
