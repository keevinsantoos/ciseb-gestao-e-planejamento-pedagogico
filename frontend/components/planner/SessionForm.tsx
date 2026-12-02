import React, { useState, useEffect } from 'react';
import {
  CisebSessionPlan,
  AuthUser,
  MODALIDADES_OPTIONS,
  TEMAS_IMERSAO_OPTIONS,
  TURMA_PARTICIPANTE_OPTIONS,
  BNCC_COMPETENCIAS_OPTIONS,
  BNCC_EIXOS_HABILIDADES_OPTIONS,
  ODS_OPTIONS,
  TRILHAS_IMERSAO_OPTIONS,
  TIPO_PROTOTIPO_OPTIONS,
} from '@/types';
import {
  Sparkles,
  Building2,
  UserCheck,
  BookMarked,
  Clock,
  Compass,
  Lightbulb,
  Cpu,
  CheckCircle2,
  Check,
  ListChecks,
  Wrench,
  Bot,
  Layers,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Globe2,
  TreePine,
  Lightbulb as IdeaIcon,
  Hammer,
  HeartHandshake,
  Save,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  PopoverRoot,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverBody,
  PopoverButton,
} from '@/components/ui/popover';
import { FormStepper, FormStepItem } from './FormStepper';

interface SessionFormProps {
  plan: CisebSessionPlan;
  currentUser?: AuthUser | null;
  onChange: (updated: CisebSessionPlan) => void;
  onAiAutoFillSection: (sectionKey: string) => void;
  isAiLoading: boolean;
  onSave: () => void;
  onGenerateReport: () => void;
  onOpenAiDrawer?: () => void;
}

export const SessionForm: React.FC<SessionFormProps> = ({
  plan,
  currentUser,
  onChange,
  onAiAutoFillSection,
  isAiLoading,
  onSave,
  onGenerateReport,
  onOpenAiDrawer,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);

  // Automatically sync unit and teacher name from logged in user if not filled
  useEffect(() => {
    if (currentUser) {
      let shouldUpdate = false;
      const updated = { ...plan };

      if (!plan.unidadeCiseb && currentUser.unidadeCiseb) {
        updated.unidadeCiseb = currentUser.unidadeCiseb;
        shouldUpdate = true;
      }
      if (!plan.professorFormador && currentUser.nome) {
        updated.professorFormador = currentUser.nome;
        shouldUpdate = true;
      }
      if (!plan.authorEmail && currentUser.email) {
        updated.authorEmail = currentUser.email;
        shouldUpdate = true;
      }
      if (!plan.authorNome && currentUser.nome) {
        updated.authorNome = currentUser.nome;
        shouldUpdate = true;
      }

      if (shouldUpdate) {
        onChange({
          ...updated,
          updatedAt: new Date().toISOString(),
        });
      }
    }
  }, [currentUser, plan.unidadeCiseb, plan.professorFormador]);

  // Step Completion Trackers
  const isStep1Complete = Boolean(
    plan.modalidade &&
      (plan.unidadeCiseb || currentUser?.unidadeCiseb) &&
      (plan.professorFormador || currentUser?.nome)
  );

  const isStep2Complete = Boolean(
    plan.temaImersao &&
      plan.tituloSuporte?.trim() &&
      plan.cargaHorariaAulas?.trim() &&
      plan.turmaParticipante
  );

  const isStep3Complete = Boolean(
    (plan.bnccCompetencias && plan.bnccCompetencias.length > 0) ||
      (plan.bnccHabilidadesEixo && plan.bnccHabilidadesEixo.length > 0) ||
      (plan.odsAplicada && plan.odsAplicada.length > 0) ||
      plan.trilhaImersao
  );

  const isStep4Complete = Boolean(
    plan.fase1Empatia?.trim() &&
      plan.fase2TempestadeIdeias?.trim() &&
      plan.fase3PrototipagemSolucao?.trim()
  );

  const isStep5Complete = Boolean(
    plan.tipoPrototipo &&
      plan.recursosDidaticosTecnologicos?.trim() &&
      plan.roteiroPedagógico?.trim() &&
      plan.expectativaAprendizagem?.trim()
  );

  // Helper to check completion of Options 1, 2 and 3 for MAG AI mentorship context
  const areOptions123Ready = isStep1Complete && isStep2Complete && isStep3Complete;

  // Calculate Overall Completion
  const calculateTotalProgress = () => {
    let score = 0;
    if (plan.modalidade) score += 1;
    if (plan.unidadeCiseb || currentUser?.unidadeCiseb) score += 1;
    if (plan.professorFormador || currentUser?.nome) score += 1;
    if (plan.temaImersao) score += 1;
    if (plan.tituloSuporte?.trim()) score += 1;
    if (plan.cargaHorariaAulas?.trim()) score += 1;
    if (plan.turmaParticipante) score += 1;
    if (plan.bnccCompetencias?.length > 0) score += 1;
    if (plan.bnccHabilidadesEixo?.length > 0) score += 1;
    if (plan.odsAplicada?.length > 0) score += 1;
    if (plan.trilhaImersao) score += 1;
    if (plan.fase1Empatia?.trim()) score += 1;
    if (plan.fase2TempestadeIdeias?.trim()) score += 1;
    if (plan.fase3PrototipagemSolucao?.trim()) score += 1;
    if (plan.tipoPrototipo) score += 1;
    if (plan.recursosDidaticosTecnologicos?.trim()) score += 1;
    if (plan.roteiroPedagógico?.trim()) score += 1;
    if (plan.expectativaAprendizagem?.trim()) score += 1;

    return Math.round((score / 18) * 100);
  };

  const completionPercentage = calculateTotalProgress();

  // 5 Real Stages Definition
  const formSteps: FormStepItem[] = [
    {
      id: 1,
      title: 'Identificação do Atendimento e Unidade',
      shortTitle: 'Identificação',
      description: 'Modalidade, Unidade CISEB e Formador Responsável',
      icon: Building2,
      isComplete: isStep1Complete,
    },
    {
      id: 2,
      title: 'Planejamento do Suporte e Tema',
      shortTitle: 'Planejamento',
      description: 'Tema de Imersão, Título do Suporte, Carga Horária e Turma',
      icon: BookMarked,
      isComplete: isStep2Complete,
    },
    {
      id: 3,
      title: 'Alinhamento Pedagógico (BNCC e ODS)',
      shortTitle: 'BNCC & ODS',
      description: 'Competências, Eixos, ODS Aplicada e Trilha Amazônica',
      icon: Cpu,
      isComplete: isStep3Complete,
    },
    {
      id: 4,
      title: 'Design Thinking Framework',
      shortTitle: 'Design Thinking',
      description: 'Fases Metodológicas: Empatizar, Idear e Prototipar',
      icon: Compass,
      isComplete: isStep4Complete,
    },
    {
      id: 5,
      title: 'Execução Técnica e Recursos',
      shortTitle: 'Execução',
      description: 'Tipo de Protótipo, Recursos, Roteiro e Aprendizagem',
      icon: Wrench,
      isComplete: isStep5Complete,
    },
  ];

  // Helper to handle text/select changes
  const handleChange = (field: keyof CisebSessionPlan, value: any) => {
    onChange({
      ...plan,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  // Helper for multi-select array fields
  const handleToggleArrayItem = (
    field: 'bnccCompetencias' | 'bnccHabilidadesEixo' | 'odsAplicada',
    item: string
  ) => {
    const current = plan[field] || [];
    const updated = current.includes(item)
      ? current.filter((i) => i !== item)
      : [...current, item];
    handleChange(field, updated);
  };

  const handleSelectStep = (stepNumber: number) => {
    setActiveStep(stepNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto w-full max-w-none space-y-3 px-4 py-4 sm:space-y-4 sm:px-6 sm:py-5 lg:px-8">
      {/* 1. Header Institucional CISEB - SEDUC Pará */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 md:flex-row md:items-end">
        <div className="max-w-4xl space-y-2">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Plano de Trabalho Docente e Monitoramento Pedagógico
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Instrumento oficial de planejamento, registro e monitoramento pedagógico para acompanhamento das ações formativas, experimentação científica e desenvolvimento de projetos práticos alinhados à BNCC Computação, aos Objetivos de Desenvolvimento Sustentável (ODS) e às diretrizes curriculares da SEDUC/PA.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <div>
            <span className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Status do Registro
            </span>
            <span className="text-sm font-medium">
              Sessão Institucional Ativa
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <details open className="group border border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/40">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            <ListChecks className="h-5 w-5 text-[#005BAC] dark:text-sky-400" />
            <span>Passo a passo para preencher o plano</span>
            <span className="ml-auto hidden text-sm font-medium text-slate-500 dark:text-slate-400 sm:inline">
              5 etapas
            </span>
            <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
          </summary>

          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <li className="border-l-2 border-[#005BAC] pl-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">1. Identificação</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Escolha a modalidade e confira unidade e professor responsável.
              </p>
            </li>
            <li className="border-l-2 border-[#005BAC] pl-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">2. Planejamento</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Defina tema, título do suporte, carga horária e turma.
              </p>
            </li>
            <li className="border-l-2 border-[#005BAC] pl-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">3. BNCC e ODS</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Relacione competências, habilidades, objetivos e trilha.
              </p>
            </li>
            <li className="border-l-2 border-[#005BAC] pl-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">4. Metodologia</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Descreva as fases de empatia, ideação e prototipagem.
              </p>
            </li>
            <li className="border-l-2 border-[#005BAC] pl-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">5. Execução</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Informe protótipo, recursos, roteiro e aprendizagem esperada.
              </p>
            </li>
          </ol>
        </details>

        <aside className="flex flex-col gap-3 border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Bot className="mt-0.5 h-5 w-5 shrink-0 text-[#005BAC] dark:text-sky-400" />
            <div>
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">Precisa de ajuda?</p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                A MAG, nossa assistente de IA, pode orientar você durante o preenchimento.
              </p>
            </div>
          </div>
          {onOpenAiDrawer && (
            <button
              type="button"
              onClick={onOpenAiDrawer}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-[#005BAC] px-4 py-2 text-sm font-semibold text-[#005BAC] transition-colors hover:bg-sky-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:border-sky-400 dark:text-sky-300 dark:hover:bg-slate-800"
            >
              Conversar com a MAG
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </aside>
      </div>

      {/* 2. Stepper Principal de 5 Etapas (Sticky & Interativo) */}
      <FormStepper
        currentStep={activeStep}
        onSelectStep={handleSelectStep}
        steps={formSteps}
        completionPercentage={completionPercentage}
      />

      {/* ========================================================================= */}
      {/* ETAPA 1: Identificação do Atendimento e Unidade */}
      {/* ========================================================================= */}
      <section
        id="secao-1-identificacao"
        hidden={activeStep !== 1}
        className="border-b border-slate-200 py-4 dark:border-slate-800 sm:py-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-sm font-bold text-[#005BAC] dark:border-blue-900/50 dark:bg-blue-950/60 dark:text-sky-400">
              1
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                Identificação do atendimento e unidade
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Defina o formato de atendimento e confirme a unidade vinculada
              </p>
            </div>
          </div>
          {isStep1Complete && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="w-3 h-3 stroke-[3]" /> Concluída
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Modalidade de Atendimento */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>1. Modalidade de Atendimento *</span>
            </label>
            <PopoverRoot>
              <PopoverTrigger className="rounded-md p-2.5 min-h-[44px] text-base bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#005BAC]">
                <Layers className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 shrink-0" />
                <span className="truncate">{plan.modalidade || 'Selecione a modalidade...'}</span>
              </PopoverTrigger>
              <PopoverContent className="w-full">
                <PopoverHeader>Modalidade de Atendimento</PopoverHeader>
                <PopoverBody>
                  {MODALIDADES_OPTIONS.map((m) => (
                    <PopoverButton
                      key={m}
                      isSelected={plan.modalidade === m}
                      onClick={() => handleChange('modalidade', m)}
                    >
                      <Layers className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 shrink-0" />
                      <span className="truncate">{m}</span>
                    </PopoverButton>
                  ))}
                </PopoverBody>
              </PopoverContent>
            </PopoverRoot>
          </div>

          {/* 2. Unidade CISEB - Vinculada ao Login */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>2. Unidade CISEB *</span>
              <span className="text-sm text-slate-500 font-normal dark:text-slate-400">Vinculada</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                readOnly
                value={plan.unidadeCiseb || currentUser?.unidadeCiseb || 'Unidade CISEB'}
                className="w-full p-2.5 min-h-[44px] pl-8 pr-3 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-800 dark:text-slate-200 select-none cursor-default focus:outline-none"
                title="Unidade vinculada automaticamente à sua conta de acesso"
              />
              <Building2 className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 absolute left-2.5 top-3" />
            </div>
          </div>

          {/* 3. Professor(a) Formador(a) - Vinculado ao Login */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>3. Professor(a) Formador(a) *</span>
              <span className="text-sm text-slate-500 font-normal dark:text-slate-400">Autenticado</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                readOnly
                value={plan.professorFormador || currentUser?.nome || 'Professor(a) Formador(a)'}
                className="w-full p-2.5 min-h-[44px] pl-8 pr-3 bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-800 dark:text-slate-200 select-none cursor-default focus:outline-none"
                title="Formador(a) autenticado(a) na sessão ativa"
              />
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute left-2.5 top-3" />
            </div>
          </div>
        </div>

        {/* Step Progression Button */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={() => handleSelectStep(2)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#005BAC] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#004e96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:px-5"
          >
            <span>Continuar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 2: Planejamento do Suporte & Tema */}
      {/* ========================================================================= */}
      <section
        id="secao-2-tema"
        hidden={activeStep !== 2}
        className="border-b border-slate-200 py-4 dark:border-slate-800 sm:py-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-sm font-bold text-[#005BAC] dark:border-blue-900/50 dark:bg-blue-950/60 dark:text-sky-400">
              2
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                Planejamento do suporte e tema
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Estruture a temática central, carga horária e o público participante
              </p>
            </div>
          </div>
          {isStep2Complete && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="w-3 h-3 stroke-[3]" /> Concluída
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 4. Tema de Imersão */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              4. Tema de Imersão *
            </label>
            <PopoverRoot>
              <PopoverTrigger className="rounded-md p-2.5 min-h-[44px] text-base bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#005BAC]">
                <BookMarked className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 shrink-0" />
                <span className="truncate">{plan.temaImersao || 'Selecione tema...'}</span>
              </PopoverTrigger>
              <PopoverContent className="w-full">
                <PopoverHeader>Temas de Imersão</PopoverHeader>
                <PopoverBody>
                  {TEMAS_IMERSAO_OPTIONS.map((t) => (
                    <PopoverButton
                      key={t}
                      isSelected={plan.temaImersao === t}
                      onClick={() => handleChange('temaImersao', t)}
                    >
                      <BookMarked className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 shrink-0" />
                      <span className="truncate">{t}</span>
                    </PopoverButton>
                  ))}
                </PopoverBody>
              </PopoverContent>
            </PopoverRoot>
          </div>

          {/* 5. Título do Suporte de Prototipagem */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              5. Título do Suporte *
            </label>
            <input
              type="text"
              placeholder="Ex: Irrigação com Arduino..."
              value={plan.tituloSuporte}
              onChange={(e) => handleChange('tituloSuporte', e.target.value)}
              className="w-full p-2.5 min-h-[44px] bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#005BAC] focus:border-[#005BAC] transition-all"
            />
          </div>

          {/* Carga Horária / Aulas */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Carga Horária / Aulas *
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Ex: 04 Horas-Aula..."
                value={plan.cargaHorariaAulas}
                onChange={(e) => handleChange('cargaHorariaAulas', e.target.value)}
                className="w-full p-2.5 min-h-[44px] pl-8 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#005BAC] focus:border-[#005BAC] transition-all"
              />
              <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            </div>
          </div>

          {/* Turma Participante */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Turma / Público *
            </label>
            <PopoverRoot>
              <PopoverTrigger className="rounded-md p-2.5 min-h-[44px] text-base bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-[#005BAC]">
                <GraduationCap className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 shrink-0" />
                <span className="truncate">{plan.turmaParticipante || 'Selecione turma...'}</span>
              </PopoverTrigger>
              <PopoverContent className="w-full">
                <PopoverHeader>Público / Turma Participante</PopoverHeader>
                <PopoverBody>
                  {TURMA_PARTICIPANTE_OPTIONS.map((tp) => (
                    <PopoverButton
                      key={tp}
                      isSelected={plan.turmaParticipante === tp}
                      onClick={() => handleChange('turmaParticipante', tp)}
                    >
                      <GraduationCap className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400 shrink-0" />
                      <span className="truncate">{tp}</span>
                    </PopoverButton>
                  ))}
                </PopoverBody>
              </PopoverContent>
            </PopoverRoot>
          </div>
        </div>

        {/* Step Progression Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectStep(1)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStep(3)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#005BAC] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#004e96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:px-5"
          >
            <span>Continuar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 3: Alinhamento Pedagógico (BNCC, ODS & Trilhas) */}
      {/* ========================================================================= */}
      <section
        id="secao-3-bncc"
        hidden={activeStep !== 3}
        className="border-b border-slate-200 py-4 dark:border-slate-800 sm:py-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-sm font-bold text-[#005BAC] dark:border-blue-900/50 dark:bg-blue-950/60 dark:text-sky-400">
              3
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                Alinhamento pedagógico (BNCC & ODS)
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Vincule competências computacionais, eixos formativos e objetivos sustentáveis
              </p>
            </div>
          </div>
          {isStep3Complete && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="w-3 h-3 stroke-[3]" /> Concluída
            </span>
          )}
        </div>

        <div className="space-y-5">
          {/* BNCC Computação - Competências */}
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Competências BNCC Computação
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-h-[44px]">
              {BNCC_COMPETENCIAS_OPTIONS.map((comp) => {
                const isSelected = (plan.bnccCompetencias || []).includes(comp);
                return (
                  <button
                    key={comp}
                    type="button"
                    onClick={() => handleToggleArrayItem('bnccCompetencias', comp)}
                    className={`p-3 rounded-md border text-base font-medium text-left transition-all flex items-start gap-2.5 min-h-[44px] cursor-pointer ${
                      isSelected
                        ? 'bg-[#005BAC] text-white border-[#005BAC] shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-sm border mt-0.5 shrink-0 flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-white text-[#005BAC] border-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="leading-snug">{comp}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* BNCC Computação - Eixos / Habilidades */}
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Eixo de Habilidade BNCC Computação
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 min-h-[44px]">
              {BNCC_EIXOS_HABILIDADES_OPTIONS.map((eixo) => {
                const isSelected = (plan.bnccHabilidadesEixo || []).includes(eixo);
                return (
                  <button
                    key={eixo}
                    type="button"
                    onClick={() => handleToggleArrayItem('bnccHabilidadesEixo', eixo)}
                    className={`p-3 rounded-md border text-base font-medium text-left transition-all flex items-start gap-2.5 min-h-[44px] cursor-pointer ${
                      isSelected
                        ? 'bg-[#004e96] text-white border-[#004e96] shadow-xs font-semibold'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-sm border mt-0.5 shrink-0 flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-white text-[#004e96] border-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="leading-snug">{eixo}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ODS e Trilha */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            {/* ODS Aplicada */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
                ODS Aplicada (Objetivos de Desenvolvimento Sustentável)
              </label>
              <div className="space-y-2">
                {ODS_OPTIONS.map((ods) => {
                  const isSelected = (plan.odsAplicada || []).includes(ods);
                  const isEnvironmental = ods.includes('11') || ods.includes('12') || ods.includes('13');
                  const isSocial = ods.includes('04');

                  return (
                    <button
                      key={ods}
                      type="button"
                      onClick={() => handleToggleArrayItem('odsAplicada', ods)}
                      className={`w-full p-2.5 min-h-[44px] rounded-md border text-base font-medium text-left transition-all flex items-center gap-2.5 min-h-[44px] cursor-pointer ${
                        isSelected
                          ? isEnvironmental
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : isSocial
                            ? 'bg-[#005BAC] text-white border-[#005BAC] shadow-xs'
                            : 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : isEnvironmental
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 text-slate-800 dark:text-slate-200 border-emerald-200/70 dark:border-emerald-800/40 hover:bg-emerald-100/60'
                          : isSocial
                          ? 'bg-sky-50/60 dark:bg-sky-950/20 text-slate-800 dark:text-slate-200 border-sky-200/70 dark:border-sky-800/40 hover:bg-sky-100/60'
                          : 'bg-amber-50/60 dark:bg-amber-950/20 text-slate-800 dark:text-slate-200 border-amber-200/70 dark:border-amber-800/40 hover:bg-amber-100/60'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-white text-slate-900 border-white'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="leading-snug">{ods}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trilha das Imersões (Contexto Amazônia) */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
                Trilha das Imersões (Contexto Amazônia)
              </label>
              <div className="space-y-2">
                {TRILHAS_IMERSAO_OPTIONS.map((trilha) => {
                  const isSelected = plan.trilhaImersao === trilha;
                  return (
                    <button
                      key={trilha}
                      type="button"
                      onClick={() => handleChange('trilhaImersao', trilha)}
                      className={`w-full p-2.5 min-h-[44px] rounded-md border text-base font-medium text-left transition-all flex items-center gap-2.5 min-h-[44px] cursor-pointer ${
                        isSelected
                          ? 'bg-[#005BAC] text-white border-[#005BAC] font-semibold shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                          isSelected
                            ? 'bg-emerald-400 border-emerald-400'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <span className="leading-snug">{trilha}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Step Progression Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectStep(2)}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStep(4)}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#005BAC] px-3 py-2.5 text-sm font-semibold leading-tight text-center text-white shadow-sm transition-colors hover:bg-[#004e96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:flex-none sm:px-5"
          >
            <span>Continuar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 4: Design Thinking Framework (Metodologia) */}
      {/* ========================================================================= */}
      <section
        id="secao-4-metodologia"
        hidden={activeStep !== 4}
        className="border-b border-slate-200 py-4 dark:border-slate-800 sm:py-5"
      >
        <div className="flex flex-wrap items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-sm font-bold text-[#005BAC] dark:border-blue-900/50 dark:bg-blue-950/60 dark:text-sky-400">
              4
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                Design Thinking Framework
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Subetapas pedagógicas: Empatizar, Idear e Prototipar
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isStep4Complete && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <Check className="w-3 h-3 stroke-[3]" /> Concluída
              </span>
            )}
          </div>
        </div>

        {/* Dynamic Context Banner for Options 1, 2 and 3 */}
        {areOptions123Ready ? (
          <div className="mb-4 border-l-2 border-emerald-500 py-2 pl-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1 text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" /> Opções 1, 2 e 3 Carregadas
                </span>
                <span className="text-sm font-semibold text-[#005BAC] dark:text-sky-300">
                  Pronto para construir as Fases com alternativas da MAG
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                A MAG utilizará como âncora a <strong>{plan.unidadeCiseb || 'Unidade CISEB'}</strong>, o tema <strong>{plan.temaImersao || plan.tituloSuporte || 'definido'}</strong> ({plan.turmaParticipante || 'Turma'}), articulando com <strong>{plan.odsAplicada?.[0] || 'ODS'}</strong> e <strong>{plan.bnccHabilidadesEixo?.[0] || 'BNCC'}</strong> para sugerir caminhos e alternativas pedagógicas.
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-4 space-y-1.5 border-l-2 border-amber-400 py-2 pl-3 text-sm text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-1.5 font-bold text-amber-950 dark:text-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Preencha as Opções 1, 2 e 3 para a MAG orientar e apresentar alternativas</span>
            </div>
            <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed">
              Para que a MAG sugira alternativas personalizadas para a Fase 1 (Empatia), Fase 2 (Ideação) e Fase 3 (Prototipagem), preencha:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span
                className={`text-sm font-medium ${
                  isStep1Complete
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                {isStep1Complete ? '✓' : '○'} 1. Identificação / Unidade
              </span>
              <span
                className={`text-sm font-medium ${
                  isStep2Complete
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                {isStep2Complete ? '✓' : '○'} 2. Planejamento / Tema
              </span>
              <span
                className={`text-sm font-medium ${
                  isStep3Complete
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                {isStep3Complete ? '✓' : '○'} 3. Alinhamento BNCC & ODS
              </span>
            </div>
          </div>
        )}

        {/* 3 Subetapas: Empatizar, Idear, Prototipar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Subetapa 1: Empatizar */}
          <div className="flex flex-col border-t border-slate-200 py-3 transition-colors dark:border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 px-1 py-2 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Fase 1: Empatia
                </span>
              </div>
              <span className="text-sm text-slate-500 font-medium dark:text-slate-400">Subetapa 4.1</span>
            </div>
            <div className="p-3 space-y-1.5 flex-1 flex flex-col">
              <textarea
                rows={5}
                placeholder="Levantamento de dados, contextualização do problema e investigação de dores da comunidade..."
                value={plan.fase1Empatia}
                onChange={(e) => handleChange('fase1Empatia', e.target.value)}
                className="min-h-[150px] w-full resize-y rounded-md border border-slate-200 bg-slate-50 p-3 text-base leading-relaxed text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Subetapa 2: Ideação */}
          <div className="flex flex-col border-t border-slate-200 py-3 transition-colors dark:border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 px-1 py-2 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <IdeaIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Fase 2: Ideação
                </span>
              </div>
              <span className="text-sm text-slate-500 font-medium dark:text-slate-400">Subetapa 4.2</span>
            </div>
            <div className="p-3 space-y-1.5 flex-1 flex flex-col">
              <textarea
                rows={5}
                placeholder="Brainstorming, definição de componentes, seleção de soluções e refinamento de hipóteses..."
                value={plan.fase2TempestadeIdeias}
                onChange={(e) => handleChange('fase2TempestadeIdeias', e.target.value)}
                className="min-h-[150px] w-full resize-y rounded-md border border-slate-200 bg-slate-50 p-3 text-base leading-relaxed text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Subetapa 3: Prototipagem */}
          <div className="flex flex-col border-t border-slate-200 py-3 transition-colors dark:border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-100 px-1 py-2 dark:border-slate-800">
              <div className="flex items-center gap-1.5">
                <Hammer className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Fase 3: Protótipo
                </span>
              </div>
              <span className="text-sm text-slate-500 font-medium dark:text-slate-400">Subetapa 4.3</span>
            </div>
            <div className="p-3 space-y-1.5 flex-1 flex flex-col">
              <textarea
                rows={5}
                placeholder="Montagem física/digital, circuitos eletrônicos, lógica em blocos e teste prático da solução..."
                value={plan.fase3PrototipagemSolucao}
                onChange={(e) => handleChange('fase3PrototipagemSolucao', e.target.value)}
                className="min-h-[150px] w-full resize-y rounded-md border border-slate-200 bg-slate-50 p-3 text-base leading-relaxed text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Step Progression Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectStep(3)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStep(5)}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md bg-[#005BAC] px-3 py-2.5 text-sm font-semibold leading-tight text-center text-white shadow-sm transition-colors hover:bg-[#004e96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:flex-none sm:px-5"
          >
            <span>Continuar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 5: Detalhes Técnicos & Execução */}
      {/* ========================================================================= */}
      <section
        id="secao-5-recursos"
        hidden={activeStep !== 5}
        className="border-b border-slate-200 py-4 dark:border-slate-800 sm:py-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-blue-100 bg-blue-50 text-sm font-bold text-[#005BAC] dark:border-blue-900/50 dark:bg-blue-950/60 dark:text-sky-400">
              5
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100 sm:text-lg">
                Detalhes de execução técnica e roteiro
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Defina o tipo de produto, recursos didáticos, passo a passo e expectativas
              </p>
            </div>
          </div>
          {isStep5Complete && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="w-3 h-3 stroke-[3]" /> Concluída
            </span>
          )}
        </div>

        <div className="space-y-4 text-sm">
          {/* Tipo de Protótipo */}
          <div>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              Tipo de Produto / Protótipo
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-h-[44px]">
              {TIPO_PROTOTIPO_OPTIONS.map((tipo) => {
                const isSelected = plan.tipoPrototipo === tipo;
                return (
                  <button
                    key={tipo}
                    type="button"
                    onClick={() => handleChange('tipoPrototipo', tipo)}
                    className={`py-2.5 px-3 rounded-md text-base font-semibold transition-all flex items-center justify-center text-center cursor-pointer border ${
                      isSelected
                        ? 'bg-[#005BAC] text-white border-[#005BAC] shadow-xs ring-2 ring-[#005BAC]/20'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tipo}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recursos Didáticos e Tecnológicos */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Recursos Didáticos e Tecnológicos Utilizados
            </label>
            <input
              type="text"
              placeholder="Ex: Arduino, Sensor HL-69, Jumper Wires, Chromebooks, Protoboard..."
              value={plan.recursosDidaticosTecnologicos}
              onChange={(e) => handleChange('recursosDidaticosTecnologicos', e.target.value)}
              className="w-full p-2.5 min-h-[44px] bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#005BAC] focus:border-[#005BAC]"
            />
          </div>

          {/* Roteiro Pedagógico */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Resumo do Roteiro Pedagógico (Passo a Passo)
            </label>
            <textarea
              rows={3}
              placeholder="1. Introdução à eletrônica; 2. Diagramação do circuito; 3. Lógica condicional; 4. Teste em campo real..."
              value={plan.roteiroPedagógico}
              onChange={(e) => handleChange('roteiroPedagógico', e.target.value)}
              className="w-full p-2.5 min-h-[44px] bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#005BAC] focus:border-[#005BAC]"
            />
          </div>

          {/* Expectativa de Aprendizagem */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Expectativa de Aprendizagem
            </label>
            <textarea
              rows={3}
              placeholder="Compreender o funcionamento de sensores e atuar na lógica de programação para sustentabilidade..."
              value={plan.expectativaAprendizagem}
              onChange={(e) => handleChange('expectativaAprendizagem', e.target.value)}
              className="w-full p-2.5 min-h-[44px] bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#005BAC] focus:border-[#005BAC]"
            />
          </div>
        </div>

        {/* Final Actions Dock */}
        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelectStep(4)}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Voltar para Design Thinking</span>
          </button>

          <div className="w-full sm:w-auto flex items-center gap-2.5 min-h-[44px]">
            <button
              type="button"
              onClick={onSave}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-base font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:flex-none"
            >
              <Save className="w-3.5 h-3.5 text-[#005BAC] dark:text-sky-400" />
              <span>Salvar Plano</span>
            </button>

            <button
              type="button"
              onClick={onGenerateReport}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#005BAC] px-5 py-2.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-[#004e96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:flex-none"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Gerar Relatório</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
