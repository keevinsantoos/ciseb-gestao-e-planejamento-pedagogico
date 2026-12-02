import React, { useState } from 'react';
import { AuthUser } from '@/types';
import { MIRI_ASSISTANT_URL } from '@/config/env';
import { ToolCard } from './ToolCard';
import { DevelopmentModal } from './DevelopmentModal';
import {
  FileText,
  FolderKanban,
  BarChart3,
  LayoutDashboard,
  Bot,
} from 'lucide-react';

interface HubProps {
  currentUser: AuthUser;
  onSelectTool: (tool: 'edit' | 'report' | 'monitoring') => void;
}

export const Hub: React.FC<HubProps> = ({
  currentUser,
  onSelectTool,
}) => {
  const [devModalTitle, setDevModalTitle] = useState<string | null>(null);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <div className="flex-1 w-full bg-slate-50 dark:bg-slate-900 flex flex-col font-sans transition-colors duration-300">
      {/* MAIN HUB CONTENT */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col">
        {/* Welcome Section */}
        <div className="mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
            {getGreeting()}, {currentUser.nome?.split(' ')[0]}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {currentUser.unidadeCiseb || currentUser.escolaNome || 'CISEB'}
            </span>
            {currentUser.dre && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-xs">
                  {currentUser.dre}
                </span>
              </>
            )}
          </div>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
            Escolha uma ferramenta para continuar seu trabalho.
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* ── FERRAMENTAS DOS FORMADORES (VISÍVEIS A TODOS OS PERFIS) ── */}
          <ToolCard
            title="Plano de Trabalho"
            description="Planeje e organize suas atividades pedagógicas com base na BNCC Computação, Cultura Maker e Design Thinking."
            icon={FileText}
            status="available"
            onClick={() => onSelectTool('edit')}
          />

          <ToolCard
            title="Assistente Pedagógico MIRI"
            description="Acesse o bot assistente pedagógico MIRI para apoio interativo no planejamento, trilhas e metodologias do CISEB."
            icon={Bot}
            status="available"
            onClick={() => window.open(MIRI_ASSISTANT_URL, '_blank', 'noopener,noreferrer')}
          />

          <ToolCard
            title="Cadastro de Projetos"
            description="Cadastre, estruture e organize projetos pedagógicos desenvolvidos nas unidades CISEB."
            icon={FolderKanban}
            status="development"
            onClick={() => setDevModalTitle("Cadastro de Projetos")}
          />

          <ToolCard
            title="Avaliação Pedagógica"
            description="Acompanhe, mensure e desenvolva processos de avaliação pedagógica dos estudantes."
            icon={BarChart3}
            status="development"
            onClick={() => setDevModalTitle("Avaliação Pedagógica")}
          />

          {/* ── ABAS EXCLUSIVAS DA ADMINISTRAÇÃO / MONITORAMENTO ── */}
          {(currentUser?.role === 'monitoramento' || currentUser?.role === 'coordenador') && (
            <ToolCard
              title="Painel de Monitoramento"
              description="Acompanhe métricas, relatórios de atendimentos e indicadores das unidades CISEB de todo o Pará."
              icon={LayoutDashboard}
              status="available"
              onClick={() => onSelectTool('monitoring')}
            />
          )}

        </div>
      </main>

      {/* Modals */}
      <DevelopmentModal
        isOpen={!!devModalTitle}
        title={devModalTitle || ''}
        onClose={() => setDevModalTitle(null)}
      />
    </div>
  );
};
