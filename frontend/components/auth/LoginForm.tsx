import React, { useState } from 'react';
import { AuthUser } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import {
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface LoginFormProps {
  onLoginSuccess: (user: AuthUser) => void;
  theme?: 'light' | 'dark';
  onSwitchToRegister?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  theme = 'light',
}) => {
  const { loginGoogle } = useAuth();
  const isDark = theme === 'dark';

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsGoogleLoading(true);

    try {
      const user = await loginGoogle();
      setSuccessMsg(`Bem-vindo(a), ${user.nome}! Vínculo confirmado: ${user.unidadeCiseb}.`);
      setTimeout(() => {
        onLoginSuccess(user);
      }, 500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao autenticar com a conta Google institucional.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Mensagem de Feedback de Erro */}
      {errorMsg && (
        <div
          role="alert"
          className={`border-l-2 border-red-500 pl-3 py-2 text-xs sm:text-sm flex flex-col items-center text-center gap-2 transition-colors ${
            isDark ? 'text-red-300' : 'text-red-700'
          }`}
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <div className="leading-relaxed">
            <span className="font-semibold block mb-0.5">Acesso Não Autorizado</span>
            {errorMsg}
          </div>
        </div>
      )}

      {/* Mensagem de Feedback de Sucesso */}
      {successMsg && (
        <div
          role="status"
          className={`border-l-2 border-emerald-500 pl-3 py-2 text-xs sm:text-sm flex flex-col items-center text-center gap-2 transition-colors ${
            isDark ? 'text-emerald-300' : 'text-emerald-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
          <div className="leading-relaxed">
            <span className="font-semibold block mb-0.5">Autenticado com Sucesso</span>
            {successMsg}
          </div>
        </div>
      )}

      {/* Botão de Login Exclusivo Google */}
      <button
        id="ciseb-btn-google-login"
        type="button"
        onClick={handleGoogleLogin}
        disabled={isGoogleLoading}
        className={`w-full flex items-center justify-center gap-3 py-3 px-4 rounded-lg border text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/30 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          isDark
            ? 'border-slate-600 bg-transparent text-slate-100 hover:bg-white/5'
            : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
        }`}
      >
        {isGoogleLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin shrink-0 text-[#005BAC]" />
            <span>Autenticando com Google SEDUC...</span>
          </>
        ) : (
          <>
            {/* Ícone Oficial do Google */}
            <div className="flex h-5 w-5 shrink-0 items-center justify-center">
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <span>Entrar com sua conta Google</span>
          </>
        )}
      </button>

      <div className={`border-t pt-4 ${
        isDark ? 'border-slate-700' : 'border-slate-100'
      }`}>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="space-y-1">
            <span className={`block text-xs font-bold ${
              isDark ? 'text-slate-200' : 'text-slate-800'
            }`}>
              16 Unidades
            </span>
            <span className={`text-[10px] ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              Unidades CISEB
            </span>
          </div>
          <div className="space-y-1">
            <span className={`block text-xs font-bold ${
              isDark ? 'text-slate-200' : 'text-slate-800'
            }`}>
              DINOV - CISEB
            </span>
            <span className={`text-[10px] ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}>
              Sistema de Monitoramento
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
