import React, { useState, useRef, useEffect } from 'react';
import { CisebLogo } from './CisebLogo';
import { DinovLogo } from './DinovLogo';
import {
  FileText,
  BookOpen,
  History,
  PlusCircle,
  Download,
  Printer,
  LogOut,
  UserCheck,
  User,
  Users,
  KeyRound,
  Settings,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ShieldCheck,
  Headphones,
  Sun,
  Moon,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Building2,
  School,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';
import { AuthUser } from '@/types';
import { auth } from '@/config/firebase';

// URL de Suporte Oficial CISEB SEDUC/PA
export const DEFAULT_SUPPORT_URL =
  'https://script.google.com/a/macros/seduc.pa.gov.br/s/AKfycbwxlm3fDdb2JP_H4ZcHQkxXFQiRmFwQ0cTV1DuUIClghxSPWKoBGoXjVUxJkwmVusbamg/exec';

interface HeaderProps {
  onNewPlan: () => void;
  onOpenGuide: () => void;
  onOpenHistory: () => void;
  onToggleAiDrawer: () => void;
  onOpenPrint: () => void;
  onOpenAccountsModal?: () => void;
  onOpenPlannerFormConfig?: () => void;
  onOpenUnitModal?: () => void;
  onChangePassword?: () => void;
  onOpenSupport?: () => void;
  onBackToHub?: () => void;
  supportUrl?: string;
  activeView: 'edit' | 'report' | 'monitoring' | 'hub';
  setActiveView: (view: 'edit' | 'report' | 'monitoring' | 'hub') => void;
  monitoringSection?: 'overview' | 'administration';
  onMonitoringSectionChange?: (section: 'overview' | 'administration') => void;
  savedCount: number;
  completionPercentage: number;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  saveStatus?: 'idle' | 'saving' | 'saved' | 'error';
  onSavePlan?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNewPlan,
  onOpenGuide,
  onOpenHistory,
  onToggleAiDrawer,
  onOpenPrint,
  onOpenAccountsModal,
  onOpenPlannerFormConfig,
  onOpenUnitModal,
  onChangePassword,
  onOpenSupport,
  onBackToHub,
  supportUrl = DEFAULT_SUPPORT_URL,
  activeView,
  setActiveView,
  monitoringSection = 'overview',
  onMonitoringSectionChange,
  savedCount,
  completionPercentage,
  currentUser,
  onLogout,
  theme = 'light',
  onToggleTheme,
  saveStatus = 'idle',
  onSavePlan,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  const resolvedAvatarUrl =
    currentUser?.avatarUrl ||
    auth.currentUser?.photoURL ||
    auth.currentUser?.providerData?.find((p) => p.photoURL)?.photoURL ||
    undefined;

  const formatDisplayName = (name?: string) => {
    if (!name) return 'Usuário';
    const lowercaseParticles = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
    return name
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .map((word, index) =>
        index > 0 && lowercaseParticles.has(word)
          ? word
          : word.charAt(0).toUpperCase() + word.slice(1)
      )
      .join(' ');
  };

  useEffect(() => {
    setAvatarLoadError(false);
  }, [resolvedAvatarUrl, currentUser?.email]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    if (isSettingsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSettingsOpen]);

  const handleOpenSupport = () => {
    setIsSettingsOpen(false);
    if (onOpenSupport) {
      onOpenSupport();
    } else if (supportUrl) {
      window.open(supportUrl, '_blank', 'noopener,noreferrer');
    }
  };
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white text-slate-800 shadow-sm print:hidden transition-colors dark:border-white/10 dark:bg-[#0B1F33] dark:text-white">
      {/* Top Banner with Official CISEB / SEDUC PA Branding */}
      <div className="w-full px-2 sm:px-6 py-1 flex flex-row items-center justify-between gap-2 relative z-40">
        {/* Brand identity */}
        <div
          onClick={onBackToHub}
          className="flex items-center shrink-0 cursor-pointer group"
          title="CISEB - Início / Hub"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onBackToHub?.();
            }
          }}
        >
          <div
            className="flex w-[250px] shrink-0 items-center justify-center gap-2 transition-all group-hover:scale-105 sm:w-[400px] sm:gap-3 lg:w-[420px] lg:gap-4 xl:w-[500px]"
          >
            <DinovLogo
              className="h-[45px] w-auto sm:h-[72px] lg:h-[76px] xl:h-[90px]"
              variant={theme === 'dark' ? 'light' : 'dark'}
            />
            <div className="h-6 w-px shrink-0 bg-[#005BAC]/25 sm:h-12 lg:h-14 xl:h-16 dark:bg-white/25" aria-hidden="true" />
            <CisebLogo
              className="h-[45px] w-auto sm:h-[72px] lg:h-[76px] xl:h-[90px]"
              variant={theme === 'dark' ? 'light' : 'dark'}
            />
          </div>
        </div>

        {/* Hamburger Menu Toggle (Mobile) */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-200 active:bg-slate-300 transition-colors cursor-pointer dark:text-white dark:hover:bg-white/10 dark:active:bg-white/20"
          aria-label="Abrir menu mobile"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* Action Controls & Navigation (Desktop) */}
        <div className="hidden lg:flex flex-1 items-center justify-start flex-wrap gap-2 sm:gap-3 text-sm">
          {/* Main Controls Dock */}
          {activeView !== 'hub' && (
            <div className="ml-[clamp(1rem,8vw,8rem)] flex flex-wrap items-center justify-start gap-1">
              {/* Back to Hub (if available) */}
              <button
                onClick={onBackToHub}
                className="px-2.5 py-1.5 rounded-md text-lg font-semibold transition-all flex items-center gap-1.5 cursor-pointer text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/75 dark:hover:text-white dark:hover:bg-white/5"
                title="Voltar ao Início"
              >
                Início
              </button>

              {activeView !== 'monitoring' && (
                <button
                  type="button"
                  onClick={() => setActiveView('edit')}
                  aria-current={activeView === 'edit' || activeView === 'report' ? 'page' : undefined}
                  className={`px-2.5 py-1.5 rounded-md text-base font-semibold transition-all cursor-pointer ${
                    activeView === 'edit' || activeView === 'report'
                      ? 'text-[#005BAC] dark:text-[#D9A441]'
                      : 'text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/75 dark:hover:text-white dark:hover:bg-white/5'
                  }`}
                >
                  Plano de Trabalho
                </button>
              )}

              {(currentUser?.role === 'monitoramento' || currentUser?.role === 'coordenador') &&
                activeView !== 'edit' &&
                activeView !== 'report' && (
                <button
                  type="button"
                  onClick={() => {
                    onMonitoringSectionChange?.('overview');
                    setActiveView('monitoring');
                  }}
                  aria-current={activeView === 'monitoring' ? 'page' : undefined}
                  className={`px-2.5 py-1.5 rounded-md text-base font-semibold transition-all cursor-pointer ${
                    activeView === 'monitoring'
                      ? 'text-[#005BAC] dark:text-[#D9A441]'
                      : 'text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/75 dark:hover:text-white dark:hover:bg-white/5'
                  }`}
                >
                  Painel de Monitoramento
                </button>
              )}

              {activeView === 'monitoring' && currentUser?.role === 'monitoramento' && (
                <div className="flex items-center gap-0.5 ml-1">
                  <button
                    type="button"
                    aria-pressed={monitoringSection === 'overview'}
                    onClick={() => onMonitoringSectionChange?.('overview')}
                    className={`px-2.5 py-1.5 rounded-md text-base font-semibold transition-colors ${
                      monitoringSection === 'overview'
                        ? 'text-[#005BAC] dark:text-[#D9A441]'
                        : 'text-slate-500 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/65 dark:hover:text-white dark:hover:bg-white/5'
                    }`}
                  >
                    Visão geral
                  </button>
                  <button
                    type="button"
                    aria-pressed={monitoringSection === 'administration'}
                    onClick={() => onMonitoringSectionChange?.('administration')}
                    className={`px-2.5 py-1.5 rounded-md text-base font-semibold transition-colors ${
                      monitoringSection === 'administration'
                        ? 'text-[#005BAC] dark:text-[#D9A441]'
                        : 'text-slate-500 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/65 dark:hover:text-white dark:hover:bg-white/5'
                    }`}
                  >
                    Administração
                  </button>
                </div>
              )}

              {/* Plano de Aula Controls (Only visible when on Plano de Aula) */}
              {(activeView === 'edit' || activeView === 'report') && (
                <>
                  {/* View Toggle with DirectionAwareTabs */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-current={activeView === 'edit' ? 'page' : undefined}
                      onClick={() => setActiveView('edit')}
                      className={`px-2.5 py-1.5 rounded-md text-base font-semibold transition-colors ${
                        activeView === 'edit'
                          ? 'text-[#005BAC] dark:text-[#D9A441]'
                          : 'text-slate-500 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/65 dark:hover:text-white dark:hover:bg-white/5'
                      }`}
                    >
                      Formulário
                    </button>
                    <button
                      type="button"
                      aria-current={activeView === 'report' ? 'page' : undefined}
                      onClick={() => setActiveView('report')}
                      className={`px-2.5 py-1.5 rounded-md text-base font-semibold transition-colors ${
                        activeView === 'report'
                          ? 'text-[#005BAC] dark:text-[#D9A441]'
                          : 'text-slate-500 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/65 dark:hover:text-white dark:hover:bg-white/5'
                      }`}
                    >
                      Relatório
                    </button>
                  </div>

                  <div className="w-px h-4 bg-slate-300 dark:bg-white/15 mx-1 rounded-full" />

                  <button
                    onClick={onNewPlan}
                    className="px-3 py-2 rounded-md text-lg font-medium transition-colors flex items-center gap-1.5 cursor-pointer text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/75 dark:hover:text-white dark:hover:bg-white/5"
                    title="Iniciar novo plano"
                  >
                    <PlusCircle className="w-4 h-4 text-amber-700 dark:text-[#D9A441]" />
                    <span>Novo</span>
                  </button>

                  <button
                    onClick={onOpenHistory}
                    className="px-3 py-2 rounded-md text-lg font-medium transition-colors flex items-center gap-1.5 relative cursor-pointer text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/70 dark:hover:text-white dark:hover:bg-white/5"
                    title="Ver planos salvos"
                  >
                    <History className="w-4 h-4" />
                    Salvos
                    {savedCount > 0 && (
                      <span className="text-xs font-bold text-amber-700 dark:text-[#D9A441]">
                        {savedCount}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={onOpenGuide}
                    className="px-3 py-2 rounded-md text-lg font-medium transition-colors flex items-center gap-1.5 cursor-pointer text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 dark:text-white/70 dark:hover:text-white dark:hover:bg-white/5"
                    title="Consultar Referencial Curricular de Computação do Pará"
                  >
                    <BookOpen className="w-4 h-4" />
                    Referencial Pará
                  </button>
                </>
              )}

            </div>
          )}

          {/* Right Side Settings & User Profile */}
          <div className="ml-auto flex items-center gap-1.5">
            {onSavePlan && (activeView === 'edit' || activeView === 'report') && (
              <button
                type="button"
                onClick={onSavePlan}
                disabled={saveStatus === 'saving'}
                aria-label={
                  saveStatus === 'saving'
                    ? 'Salvando plano'
                    : saveStatus === 'saved'
                    ? 'Plano salvo'
                    : saveStatus === 'error'
                    ? 'Erro ao salvar plano'
                    : 'Salvar plano'
                }
                className="p-2 rounded-lg text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 disabled:opacity-50 transition-colors cursor-pointer dark:text-white/70 dark:hover:text-white dark:hover:bg-white/5"
                title={
                  saveStatus === 'saving'
                    ? 'Salvando...'
                    : saveStatus === 'saved'
                    ? 'Plano salvo'
                    : saveStatus === 'error'
                    ? 'Erro ao salvar'
                    : 'Salvar plano (Ctrl+S)'
                }
              >
                {saveStatus === 'saving' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-sky-700 dark:text-sky-300" />
                ) : saveStatus === 'saved' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                ) : saveStatus === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Quick Theme Toggle Button (Light/Dark Mode) */}
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-2 rounded-lg text-xs font-bold uppercase transition-all flex items-center justify-center cursor-pointer text-sky-700 hover:text-[#005BAC] hover:bg-slate-200/70 active:scale-95 dark:text-[#D9A441] dark:hover:text-white dark:hover:bg-white/5"
                title={theme === 'dark' ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
                aria-label="Alternar modo claro e escuro"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-300 transition-transform duration-300 hover:rotate-45" />
                ) : (
                  <Moon className="w-4 h-4 text-sky-700 transition-transform duration-300 hover:-rotate-12 dark:text-sky-200" />
                )}
              </button>
            )}

            {/* Settings Gear Dropdown Menu on the Right */}
            <div className="relative" ref={settingsRef}>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className={`p-2 rounded-lg text-xs font-bold uppercase transition-all flex items-center justify-center cursor-pointer ${
                  isSettingsOpen
                    ? 'bg-slate-200 text-[#005BAC] dark:bg-white/10 dark:text-[#D9A441]'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
                title="Configurações e Suporte"
                aria-expanded={isSettingsOpen}
                aria-haspopup="true"
              >
                <Settings
                  className={`w-4 h-4 transition-transform duration-300 ${
                    isSettingsOpen ? 'rotate-90 text-[#005BAC]' : 'text-amber-700 dark:text-amber-300'
                  }`}
                />
              </button>

              {/* Dropdown Box */}
              {isSettingsOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-50 dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 text-slate-800 dark:text-slate-100 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400">
                      Opções & Configurações
                    </p>
                    {currentUser && (
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate" title={currentUser.nome}>
                        {currentUser.nome}
                      </p>
                    )}
                  </div>

                  <div className="py-1">
                    {/* 0. Alternar Tema Claro / Escuro */}
                    {onToggleTheme && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleTheme();
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-[#005BAC] dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700/60 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                          </div>
                          <div className="flex flex-col">
                            <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-400 font-normal">
                              {theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {theme === 'dark' ? 'Escuro' : 'Claro'}
                        </span>
                      </button>
                    )}

                    {/* 1. Minha Unidade CISEB */}
                    {onOpenUnitModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onOpenUnitModal();
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-[#005BAC] dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700/60 transition-colors flex items-center gap-2.5 cursor-pointer"
                      >
                        <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          <Building2 className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span>Minha Unidade CISEB</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-400 font-normal truncate">
                            {currentUser?.unidadeCiseb || 'Selecionar unidade'}
                          </span>
                        </div>
                      </button>
                    )}

                    {/* 3. Suporte Técnico */}
                    <button
                      type="button"
                      onClick={handleOpenSupport}
                      className="w-full px-3.5 py-2 text-left text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-[#005BAC] dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-700/60 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-lg bg-sky-100 dark:bg-sky-900/40 text-[#005BAC] dark:text-sky-300 flex items-center justify-center shrink-0">
                          <Headphones className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col">
                          <span>Suporte Técnico</span>
                          <span className="text-[10px] text-slate-400 dark:text-slate-400 font-normal">Central de Ajuda CISEB</span>
                        </div>
                      </div>
                      <ExternalLink className="w-3 h-3 text-slate-400 dark:text-slate-400 shrink-0" />
                    </button>

                    {/* 4. Administração Central CISEB (Exclusivo Monitoramento) */}
                    {currentUser?.role === 'monitoramento' && (
                      <>
                        <div className="my-1 border-t border-slate-100 dark:border-slate-700" />
                        <button
                          type="button"
                          onClick={() => {
                            setIsSettingsOpen(false);
                            onOpenAccountsModal?.();
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors flex items-center gap-2.5 cursor-pointer"
                        >
                          <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex flex-col">
                            <span>Administração CISEB</span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-400 font-normal">
                              Professores & Unidades
                            </span>
                          </div>
                        </button>
                        {onOpenPlannerFormConfig && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsSettingsOpen(false);
                              onOpenPlannerFormConfig();
                            }}
                            className="w-full px-3.5 py-2 text-left text-sm font-bold text-slate-700 hover:bg-sky-50 hover:text-[#005BAC] dark:text-slate-200 dark:hover:bg-slate-700/60 dark:hover:text-sky-300 transition-colors flex items-center gap-2.5 cursor-pointer"
                          >
                            <div className="w-6 h-6 rounded-lg bg-sky-100 text-[#005BAC] dark:bg-sky-900/40 dark:text-sky-300 flex items-center justify-center shrink-0">
                              <FileText className="w-3.5 h-3.5" />
                            </div>
                            Configurar formulário
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Logged in User Profile & Logout */}
            {currentUser && (
              <div className="flex items-center gap-2 pl-2 ml-1 border-l border-slate-300 dark:border-white/10">
                <button
                  type="button"
                  onClick={onOpenUnitModal}
                  aria-label={`Perfil de ${formatDisplayName(currentUser.nome)}`}
                  className="flex items-center text-left hover:opacity-90 transition-opacity cursor-pointer group min-w-0"
                  title={`${formatDisplayName(currentUser.nome)} (${currentUser.email}) — Clique para ver ou alterar sua Unidade CISEB`}
                >
                  <div className="w-8 h-8 rounded-full bg-sky-400 text-[#021631] font-bold flex items-center justify-center text-xs shrink-0 overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
                    {resolvedAvatarUrl && !avatarLoadError ? (
                      <img
                        src={resolvedAvatarUrl}
                        alt={formatDisplayName(currentUser.nome)}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarLoadError(true)}
                      />
                    ) : (
                      <span className="text-[#021631] font-black">{currentUser.nome.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="hidden min-w-0 flex-1 leading-snug">
                    <div className="font-semibold text-slate-800 text-sm truncate group-hover:text-[#005BAC] transition-colors dark:text-white dark:group-hover:text-sky-100">
                      {formatDisplayName(currentUser.nome)}
                    </div>
                    <div className="text-[11px] text-sky-100/75 dark:text-slate-300/80 truncate lowercase font-normal">
                      {currentUser.email}
                    </div>
                  </div>
                </button>

                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="p-1.5 rounded-lg text-slate-600 hover:text-[#005BAC] hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0 dark:text-white/70 dark:hover:text-white dark:hover:bg-white/10"
                    title="Sair / Trocar de Usuário"
                    aria-label="Sair do sistema"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress sub-bar for form completeness */}
      {activeView === 'edit' && (
        <div className="bg-slate-200/80 border-t border-slate-300 px-4 sm:px-6 py-1.5 text-sm flex items-center justify-between gap-2 text-slate-700 overflow-hidden dark:bg-[#0B1F33] dark:border-white/10 dark:text-white/90">
          <div className="flex items-center gap-2 text-xs min-w-0 truncate">
            <span className="font-bold uppercase text-slate-700 truncate dark:text-white/85">
              <span className="hidden sm:inline">Preenchimento de Parâmetros:</span>
              <span className="sm:hidden">Progresso:</span>
            </span>
            <span className="font-black text-emerald-700 shrink-0 dark:text-[#78BC61]">{completionPercentage}%</span>
          </div>
          <div className="w-20 sm:w-44 bg-slate-300 rounded-full h-1.5 overflow-hidden border border-slate-400 shrink-0 dark:bg-black/30 dark:border-white/10">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                completionPercentage === 100
                  ? 'bg-[#78BC61]'
                  : completionPercentage > 60
                  ? 'bg-amber-400'
                  : 'bg-blue-300'
              }`}
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 w-full bg-slate-100 border-b border-slate-200 text-slate-800 z-50 animate-in slide-in-from-top-2 duration-200 dark:bg-[#0B1F33] dark:border-white/10 dark:text-white">
          <div className="flex flex-col py-4 px-4 gap-4">
            
            {/* Quick Actions / Navigation in Mobile */}
            {activeView !== 'hub' && (
              <>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => {
                      onBackToHub?.();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 p-3 rounded-lg text-base font-medium text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Início
                  </button>

                  {onSavePlan && (activeView === 'edit' || activeView === 'report') ? (
                    <button
                      onClick={() => {
                        onSavePlan();
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2 p-3 rounded-lg text-base font-semibold text-[#005BAC] hover:bg-slate-200/70 dark:text-[#D9A441] dark:hover:bg-white/5"
                    >
                      <Save className="w-4 h-4 shrink-0" />
                      Salvar Plano
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        onNewPlan();
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-2 p-3 rounded-lg text-base font-semibold text-[#005BAC] hover:bg-slate-200/70 dark:text-[#D9A441] dark:hover:bg-white/5"
                    >
                      <PlusCircle className="w-4 h-4 shrink-0" />
                      Novo Plano
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onOpenHistory();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 p-3 rounded-lg text-base font-medium text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    <History className="w-4 h-4 shrink-0" />
                    Planos Salvos
                  </button>

                  <button
                    onClick={() => {
                      onOpenGuide();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 p-3 rounded-lg text-base font-medium text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    Referencial
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1">
                  {activeView !== 'monitoring' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('edit');
                        setIsMobileMenuOpen(false);
                      }}
                      className={`p-3 rounded-lg text-left text-sm font-semibold transition-colors ${
                        activeView === 'edit' || activeView === 'report'
                          ? 'text-[#005BAC] dark:text-[#D9A441]'
                          : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white'
                      }`}
                    >
                      Plano de Trabalho
                    </button>
                  )}
                  {(currentUser?.role === 'monitoramento' || currentUser?.role === 'coordenador') &&
                    activeView !== 'edit' &&
                    activeView !== 'report' && (
                      <button
                        type="button"
                        onClick={() => {
                          onMonitoringSectionChange?.('overview');
                          setActiveView('monitoring');
                          setIsMobileMenuOpen(false);
                        }}
                        className={`p-3 rounded-lg text-left text-sm font-semibold transition-colors ${
                          activeView === 'monitoring'
                            ? 'text-[#005BAC] dark:text-[#D9A441]'
                            : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white'
                        }`}
                      >
                        Painel de Monitoramento
                      </button>
                    )}
                </div>

                <div className="h-px bg-slate-300 dark:bg-white/10 my-1" />
              </>
            )}

            {/* View Toggle (Only visible when on Plano de Aula) */}
            {(activeView === 'edit' || activeView === 'report') && (
              <div className="flex flex-col gap-1 mb-2">
                <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider px-1 dark:text-white/50">Visualização</span>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    onClick={() => {
                      setActiveView('edit');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-lg font-semibold text-sm transition-colors ${
                      activeView === 'edit' 
                        ? 'text-[#005BAC] dark:text-[#D9A441]'
                        : 'text-slate-500 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/65 dark:hover:bg-white/5 dark:hover:text-white'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    Formulário
                  </button>
                  <button
                    onClick={() => {
                      setActiveView('report');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-lg font-semibold text-sm transition-colors ${
                      activeView === 'report' 
                        ? 'text-[#005BAC] dark:text-[#D9A441]'
                        : 'text-slate-500 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/65 dark:hover:bg-white/5 dark:hover:text-white'
                    }`}
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    Relatório
                  </button>
                </div>
              </div>
            )}

            {activeView === 'monitoring' && currentUser?.role === 'monitoramento' && (
              <div className="flex flex-col gap-1 mb-2">
                <span className="text-xs font-semibold uppercase text-slate-500 tracking-wider px-1 dark:text-white/50">
                  Painel de Monitoramento
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { id: 'overview', label: 'Visão geral' },
                    { id: 'administration', label: 'Administração' },
                  ].map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      aria-pressed={monitoringSection === section.id}
                      onClick={() => {
                        onMonitoringSectionChange?.(section.id as 'overview' | 'administration');
                        setIsMobileMenuOpen(false);
                      }}
                      className={`p-3 rounded-lg font-semibold text-sm transition-colors ${
                        monitoringSection === section.id
                          ? 'text-[#005BAC] dark:text-[#D9A441]'
                          : 'text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white'
                      }`}
                    >
                      {section.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Profile & Settings in Mobile */}
            {currentUser && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between border-y border-slate-300 px-3 py-3 dark:border-white/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full border border-slate-300 text-[#005BAC] font-semibold flex items-center justify-center text-sm shrink-0 overflow-hidden dark:border-white/20 dark:text-[#D9A441]">
                      {resolvedAvatarUrl && !avatarLoadError ? (
                        <img
                          src={resolvedAvatarUrl}
                          alt={formatDisplayName(currentUser.nome)}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarLoadError(true)}
                        />
                      ) : (
                        currentUser.nome.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-slate-800 text-base truncate dark:text-white">
                        {formatDisplayName(currentUser.nome)}
                      </span>
                      <span className="text-sm text-slate-500 lowercase font-normal truncate dark:text-white/50">
                        {currentUser.email}
                      </span>
                    </div>
                  </div>
                  
                  {onToggleTheme && (
                    <button
                      type="button"
                      onClick={onToggleTheme}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] transition-colors dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white"
                      title="Alternar Tema"
                    >
                      {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-sky-700" />}
                    </button>
                  )}
                </div>

                {onOpenUnitModal && (
                  <button
                    onClick={() => {
                      onOpenUnitModal();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-3 p-3 text-left font-medium text-base text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] rounded-lg dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white"
                  >
                    <Building2 className="w-4 h-4 text-emerald-700 shrink-0 dark:text-emerald-300" />
                    Minha Unidade CISEB
                  </button>
                )}

                <button
                  onClick={handleOpenSupport}
                  className="flex items-center gap-3 p-3 text-left font-medium text-base text-slate-600 hover:bg-slate-200/70 hover:text-[#005BAC] rounded-lg dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white"
                >
                  <Headphones className="w-4 h-4 text-sky-700 shrink-0 dark:text-sky-300" />
                  Suporte Técnico
                </button>

                {currentUser.role === 'monitoramento' && (
                  <>
                    <button
                      onClick={() => {
                        onOpenAccountsModal?.();
                        setIsMobileMenuOpen(false);
                      }}
                      className="flex items-center gap-3 p-3 text-left font-medium text-base text-amber-800 hover:bg-amber-100 rounded-lg dark:text-amber-200 dark:hover:bg-white/5"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 dark:text-amber-300" />
                      Administração CISEB
                    </button>
                    {onOpenPlannerFormConfig && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenPlannerFormConfig();
                          setIsMobileMenuOpen(false);
                        }}
                        className="flex items-center gap-3 p-3 text-left font-medium text-base text-slate-700 hover:bg-sky-100 hover:text-[#005BAC] rounded-lg dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300"
                      >
                        <FileText className="w-4 h-4 text-[#005BAC] dark:text-sky-300" />
                        Configurar formulário
                      </button>
                    )}
                  </>
                )}

                {onLogout && (
                  <button
                    onClick={() => {
                      onLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-3 p-3 text-left font-medium text-base text-red-700 hover:bg-red-50 rounded-lg mt-1 dark:text-red-300 dark:hover:bg-white/5"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    Sair do Sistema
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

    </header>
  );
};
