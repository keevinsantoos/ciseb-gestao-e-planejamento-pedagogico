import React, { useState, useEffect } from 'react';
import {
  CisebSessionPlan,
  AuthUser,
  PlannerFormConfig,
} from '@/types';
import {
  Building2,
  UserCheck,
  BookMarked,
  Clock,
  Compass,
  Cpu,
  Check,
  Wrench,
  Bot,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Save,
  Printer,
  HelpCircle,
} from 'lucide-react';
import { FormStepper, FormStepItem } from './FormStepper';

interface SessionFormProps {
  plan: CisebSessionPlan;
  formConfig: PlannerFormConfig;
  currentUser?: AuthUser | null;
  formConfigError?: string | null;
  onChange: (updated: CisebSessionPlan) => void;
  onAiAutoFillSection: (sectionKey: string) => void;
  isAiLoading: boolean;
  onSave: () => void;
  onGenerateReport: () => void;
  onOpenAiDrawer?: () => void;
}

export const SessionForm: React.FC<SessionFormProps> = ({
  plan,
  formConfig,
  currentUser,
  formConfigError,
  onChange,
  onSave,
  onGenerateReport,
  onOpenAiDrawer,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [showQuickGuide, setShowQuickGuide] = useState<boolean>(false);

  // Sincroniza unidade e formador a partir da sessão autenticada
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

  // Indicadores de conclusão por etapa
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

  const areOptions123Ready = isStep1Complete && isStep2Complete && isStep3Complete;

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

  const formSteps: FormStepItem[] = [
    {
      id: 1,
      title: 'Identificação do atendimento',
      shortTitle: 'Identificação',
      description: 'Modalidade, Unidade CISEB e Formador',
      icon: Building2,
      isComplete: isStep1Complete,
    },
    {
      id: 2,
      title: 'Planejamento e tema',
      shortTitle: 'Planejamento',
      description: 'Tema, Título, Carga Horária e Público',
      icon: BookMarked,
      isComplete: isStep2Complete,
    },
    {
      id: 3,
      title: 'Alinhamento pedagógico',
      shortTitle: 'BNCC & ODS',
      description: 'Competências, Eixos, ODS e Trilha',
      icon: Cpu,
      isComplete: isStep3Complete,
    },
    {
      id: 4,
      title: 'Metodologia Design Thinking',
      shortTitle: 'Metodologia',
      description: 'Empatia, Ideação e Prototipagem',
      icon: Compass,
      isComplete: isStep4Complete,
    },
    {
      id: 5,
      title: 'Execução técnica e roteiro',
      shortTitle: 'Execução',
      description: 'Protótipo, Recursos e Aprendizagem',
      icon: Wrench,
      isComplete: isStep5Complete,
    },
  ];

  const handleChange = (field: keyof CisebSessionPlan, value: any) => {
    onChange({
      ...plan,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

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

  const stepSurfaceClass =
    'relative flex-1 flex flex-col justify-between gap-6 overflow-hidden rounded-xl border border-slate-300 bg-slate-200/55 p-5 sm:p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/75 shadow-[0px_1px_0px_0px_hsla(0,0%,0%,0.02)_inset,0px_0px_0px_1px_hsla(0,0%,0%,0.02)_inset,0px_0px_0px_1px_rgba(255,255,255,0.06)]';

  const glassSubtleSurface =
    'border-slate-300 bg-slate-300/40 backdrop-blur-xs dark:border-slate-800/90 dark:bg-slate-950/35';

  return (
    <div className="relative isolate flex-1 flex flex-col w-full max-w-none px-4 py-4 sm:px-6 sm:py-5 lg:px-8 gap-4 sm:gap-5 overflow-hidden">
      {/* Iluminação Superior Sutil (Textura Quadrada Global vem do App.tsx) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(0,91,172,0.07),transparent)] dark:bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(56,189,248,0.07),transparent)]"
      />

      {/* 1. Cabeçalho Minimalista Fluido */}
      {formConfigError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          Não foi possível carregar as configurações atualizadas do formulário. Os valores padrão estão sendo exibidos.
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="space-y-0.5">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Plano de Trabalho Docente
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Planejamento e registro pedagógico alinhado à BNCC Computação, ODS e diretrizes SEDUC/PA.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowQuickGuide((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
              showQuickGuide
                ? 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
                : 'border-slate-200/90 text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Como preencher</span>
          </button>

          {onOpenAiDrawer && (
            <button
              type="button"
              onClick={onOpenAiDrawer}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#005BAC]/30 px-3 py-2 text-sm font-semibold text-[#005BAC] transition-colors hover:bg-[#005BAC]/5 dark:border-sky-400/30 dark:text-sky-300 dark:hover:bg-sky-400/10 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>Mentoria MAG</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-70" />
            </button>
          )}
        </div>
      </div>

      {/* Guia rápido sob demanda */}
      {showQuickGuide && (
        <div className="rounded-xl border border-slate-300 bg-slate-200/55 p-4 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/75 shadow-[0px_1px_0px_0px_hsla(0,0%,0%,0.02)_inset,0px_0px_0px_1px_rgba(255,255,255,0.06)]">
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 text-sm">
            {[
              { step: '01', name: 'Identificação', desc: 'Escolha a modalidade e confirme unidade e formador.' },
              { step: '02', name: 'Planejamento', desc: 'Defina tema de imersão, título, carga horária e público.' },
              { step: '03', name: 'BNCC & ODS', desc: 'Vincule competências, eixos, ODS e trilha amazônica.' },
              { step: '04', name: 'Metodologia', desc: 'Estruture as etapas de empatia, ideação e protótipo.' },
              { step: '05', name: 'Execução', desc: 'Registre tipo de produto, recursos, roteiro e metas.' },
            ].map((item) => (
              <li key={item.step} className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-semibold text-[#005BAC] dark:text-sky-400">
                    {item.step}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{item.name}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 2. Barra Segmentada de Etapas */}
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
        className={activeStep === 1 ? stepSurfaceClass : 'hidden'}
      >
        <div className="space-y-6">
          {/* Cabeçalho da Etapa */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-300 dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold uppercase tracking-widest text-[#005BAC] dark:text-sky-400">
                  Etapa 01
                </span>
                {isStep1Complete && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3 w-3 stroke-[2.5]" /> Preenchida
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Identificação do atendimento
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Escolha a modalidade da ação e confira os dados institucionais vinculados à sua conta.
              </p>
            </div>
          </div>

          {/* 1. Modalidade de Atendimento (6 opções em grade responsiva total) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                {formConfig.fields.modalidade.label}
              </label>
              <span className="text-xs text-slate-500 dark:text-slate-500">Obrigatório</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
              {formConfig.fields.modalidade.options.map((mod) => {
                const isSelected = plan.modalidade === mod;
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => handleChange('modalidade', mod)}
                    className={`flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left text-base transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#005BAC] bg-[#005BAC] font-semibold text-white shadow-xs'
                        : 'border-slate-300 bg-slate-300/40 backdrop-blur-xs font-medium text-slate-800 hover:border-slate-400 hover:bg-slate-200/70 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="truncate">{mod}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-white/40 bg-white/20 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2 & 3. Dados Vinculados ao Login */}
          <div className="space-y-2.5">
            <label className="text-sm font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 block">
              Vínculo Institucional Autenticado
            </label>
            <div className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800 rounded-xl border overflow-hidden ${glassSubtleSurface}`}>
              <div className="p-4 flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#005BAC] dark:text-sky-400 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-500">
                    Unidade CISEB
                  </span>
                  <p className="text-base font-medium text-slate-900 dark:text-slate-100 truncate">
                    {plan.unidadeCiseb || currentUser?.unidadeCiseb || 'Unidade CISEB'}
                  </p>
                </div>
              </div>

              <div className="p-4 flex items-start gap-3">
                <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-500">
                    Professor(a) Formador(a)
                  </span>
                  <p className="text-base font-medium text-slate-900 dark:text-slate-100 truncate">
                    {plan.professorFormador || currentUser?.nome || 'Professor(a) Formador(a)'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navegação Inferior ancorada na base da tela */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={() => handleSelectStep(2)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#005BAC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#004e96] cursor-pointer"
          >
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 2: Planejamento do Suporte & Tema */}
      {/* ========================================================================= */}
      <section
        id="secao-2-tema"
        className={activeStep === 2 ? stepSurfaceClass : 'hidden'}
      >
        <div className="space-y-6">
          {/* Cabeçalho da Etapa */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#005BAC] dark:text-sky-400">
                  Etapa 02
                </span>
                {isStep2Complete && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3 w-3 stroke-[2.5]" /> Preenchida
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Planejamento e tema
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Defina o eixo temático da imersão, o título do suporte, a duração e o perfil da turma.
              </p>
            </div>
          </div>

          {/* Tema de Imersão adaptável à largura da tela */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {formConfig.fields.temaImersao.label}
              </label>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">Seleção única</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2">
              {formConfig.fields.temaImersao.options.map((tema) => {
                const isSelected = plan.temaImersao === tema;
                return (
                  <button
                    key={tema}
                    type="button"
                    onClick={() => handleChange('temaImersao', tema)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#005BAC] bg-[#005BAC] text-white shadow-xs'
                        : 'border-slate-200/80 bg-white/45 backdrop-blur-xs text-slate-700 hover:border-slate-300 hover:bg-white/75 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="leading-snug">{tema}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-white/40 bg-white/20 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linha Única Fluida no Desktop: Título + Carga Horária + Turma */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-5 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Título do Suporte
              </label>
              <input
                type="text"
                placeholder="Ex: Sistema de irrigação automatizada com sensores de umidade"
                value={plan.tituloSuporte}
                onChange={(e) => handleChange('tituloSuporte', e.target.value)}
                className="w-full rounded-lg border border-slate-200/80 bg-white/45 backdrop-blur-xs px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>

            <div className="lg:col-span-3 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Carga Horária / Aulas
              </label>
              <div className="relative flex items-center">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Ex: 4 aulas (4h)"
                  value={plan.cargaHorariaAulas}
                  onChange={(e) => handleChange('cargaHorariaAulas', e.target.value)}
                  className="w-full rounded-lg border border-slate-200/80 bg-white/45 backdrop-blur-xs pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
                />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                {formConfig.fields.turmaParticipante.label}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {formConfig.fields.turmaParticipante.options.map((tp) => {
                  const isSelected = plan.turmaParticipante === tp;
                  return (
                    <button
                      key={tp}
                      type="button"
                      onClick={() => handleChange('turmaParticipante', tp)}
                      className={`flex items-center justify-center rounded-lg border px-2.5 py-2.5 text-xs sm:text-sm transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#005BAC] bg-[#005BAC] font-semibold text-white shadow-xs'
                          : 'border-slate-200/80 bg-white/45 backdrop-blur-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-white/75 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate">{tp}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Navegação Inferior */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectStep(1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStep(3)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#005BAC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#004e96] cursor-pointer"
          >
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 3: Alinhamento Pedagógico (BNCC, ODS & Trilhas) */}
      {/* ========================================================================= */}
      <section
        id="secao-3-bncc"
        className={activeStep === 3 ? stepSurfaceClass : 'hidden'}
      >
        <div className="space-y-5">
          {/* Cabeçalho da Etapa */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#005BAC] dark:text-sky-400">
                  Etapa 03
                </span>
                {isStep3Complete && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3 w-3 stroke-[2.5]" /> Preenchida
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Alinhamento pedagógico
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Selecione as competências da BNCC Computação, objetivos sustentáveis e a trilha temática.
              </p>
            </div>
          </div>

          {/* Competências BNCC (5 colunas proporcionais à tela) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {formConfig.fields.bnccCompetencias.label}
              </label>
              {(plan.bnccCompetencias?.length || 0) > 0 && (
                <span className="text-xs font-medium text-[#005BAC] dark:text-sky-400">
                  {plan.bnccCompetencias.length} selecionada{plan.bnccCompetencias.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {formConfig.fields.bnccCompetencias.options.map((comp) => {
                const isSelected = (plan.bnccCompetencias || []).includes(comp);
                return (
                  <button
                    key={comp}
                    type="button"
                    onClick={() => handleToggleArrayItem('bnccCompetencias', comp)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#005BAC] bg-[#005BAC] text-white shadow-xs'
                        : 'border-slate-200/80 bg-white/45 backdrop-blur-xs text-slate-700 hover:border-slate-300 hover:bg-white/75 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="leading-snug">{comp}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-white/40 bg-white/20 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Eixos de Habilidade BNCC (3 colunas proporcionais à tela) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {formConfig.fields.bnccEixosHabilidades.label}
              </label>
              {(plan.bnccHabilidadesEixo?.length || 0) > 0 && (
                <span className="text-xs font-medium text-[#005BAC] dark:text-sky-400">
                  {plan.bnccHabilidadesEixo.length} selecionado{plan.bnccHabilidadesEixo.length > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {formConfig.fields.bnccEixosHabilidades.options.map((eixo) => {
                const isSelected = (plan.bnccHabilidadesEixo || []).includes(eixo);
                return (
                  <button
                    key={eixo}
                    type="button"
                    onClick={() => handleToggleArrayItem('bnccHabilidadesEixo', eixo)}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#005BAC] bg-[#005BAC] text-white shadow-xs'
                        : 'border-slate-200/80 bg-white/45 backdrop-blur-xs text-slate-700 hover:border-slate-300 hover:bg-white/75 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="leading-snug">{eixo}</span>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-white/40 bg-white/20 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Listas Minimalistas Agrupadas (ODS & Trilha — 2 Colunas Iguais de 5 Linhas) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* ODS Aplicada */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {formConfig.fields.odsAplicada.label}
                </label>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Múltipla escolha
                </span>
              </div>
              <div className={`divide-y divide-slate-200/70 dark:divide-slate-800 rounded-xl border overflow-hidden ${glassSubtleSurface}`}>
                {formConfig.fields.odsAplicada.options.map((ods) => {
                  const isSelected = (plan.odsAplicada || []).includes(ods);
                  const [odsCode, ...odsTitleParts] = ods.split(' - ');
                  const odsTitle = odsTitleParts.join(' - ') || ods;
                  const dotColor =
                    ods.includes('11') || ods.includes('12') || ods.includes('13')
                      ? 'bg-emerald-500'
                      : ods.includes('04')
                      ? 'bg-sky-500'
                      : 'bg-amber-500';

                  return (
                    <button
                      key={ods}
                      type="button"
                      onClick={() => handleToggleArrayItem('odsAplicada', ods)}
                      className={`w-full px-3.5 py-2.5 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#005BAC]/[0.07] dark:bg-sky-400/[0.09]'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
                        <span className="text-xs font-semibold tracking-wide text-slate-400 dark:text-slate-500 shrink-0">
                          {odsCode}
                        </span>
                        <span
                          className={`text-sm truncate ${
                            isSelected
                              ? 'font-semibold text-slate-900 dark:text-white'
                              : 'font-normal text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {odsTitle}
                        </span>
                      </div>

                      <div
                        className={`h-4 w-4 rounded border shrink-0 flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-[#005BAC] border-[#005BAC] text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trilha das Imersões (Contexto Amazônia) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {formConfig.fields.trilhaImersao.label}
                </label>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Seleção única
                </span>
              </div>
              <div className={`divide-y divide-slate-200/70 dark:divide-slate-800 rounded-xl border overflow-hidden ${glassSubtleSurface}`}>
                {formConfig.fields.trilhaImersao.options.map((trilha) => {
                  const isSelected = plan.trilhaImersao === trilha;
                  return (
                    <button
                      key={trilha}
                      type="button"
                      onClick={() =>
                        handleChange('trilhaImersao', isSelected ? '' : trilha)
                      }
                      className={`w-full px-3.5 py-2.5 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#005BAC]/[0.07] dark:bg-sky-400/[0.09]'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span
                        className={`text-sm truncate ${
                          isSelected
                            ? 'font-semibold text-slate-900 dark:text-white'
                            : 'font-normal text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {trilha}
                      </span>

                      <div
                        className={`h-4 w-4 rounded-full border shrink-0 flex items-center justify-center transition-all ${
                          isSelected
                            ? 'border-[#005BAC] bg-[#005BAC]'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Navegação Inferior */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectStep(2)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStep(4)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#005BAC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#004e96] cursor-pointer"
          >
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 4: Metodologia (Design Thinking) */}
      {/* ========================================================================= */}
      <section
        id="secao-4-metodologia"
        className={activeStep === 4 ? stepSurfaceClass : 'hidden'}
      >
        <div className="flex-1 flex flex-col gap-5">
          {/* Cabeçalho da Etapa */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#005BAC] dark:text-sky-400">
                  Etapa 04
                </span>
                {isStep4Complete && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3 w-3 stroke-[2.5]" /> Preenchida
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Metodologia Design Thinking
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Descreva de forma objetiva cada etapa da condução metodológica com a turma.
              </p>
            </div>

            {onOpenAiDrawer && (
              <button
                type="button"
                onClick={onOpenAiDrawer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-[#005BAC]/40 hover:text-[#005BAC] dark:border-slate-800 dark:text-slate-300 dark:hover:border-sky-400/40 dark:hover:text-sky-300 transition-colors cursor-pointer"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    areOptions123Ready ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
                <span>{areOptions123Ready ? 'Pedir alternativas à MAG' : 'Abrir apoio da MAG'}</span>
              </button>
            )}
          </div>

          {/* 3 Fases expandindo conforme a tela */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span>Fase 1 · Empatia</span>
                </label>
                <span className="font-mono text-[11px] text-slate-400">4.1</span>
              </div>
              <textarea
                rows={6}
                placeholder="Diagnóstico local, investigação do problema e escuta da realidade escolar..."
                value={plan.fase1Empatia}
                onChange={(e) => handleChange('fase1Empatia', e.target.value)}
                className="min-h-[180px] w-full flex-1 resize-y rounded-xl border border-slate-200/80 bg-white/45 backdrop-blur-xs p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Fase 2 · Ideação</span>
                </label>
                <span className="font-mono text-[11px] text-slate-400">4.2</span>
              </div>
              <textarea
                rows={6}
                placeholder="Tempestade de ideias, seleção de hipóteses, lógica e desenho conceitual..."
                value={plan.fase2TempestadeIdeias}
                onChange={(e) => handleChange('fase2TempestadeIdeias', e.target.value)}
                className="min-h-[180px] w-full flex-1 resize-y rounded-xl border border-slate-200/80 bg-white/45 backdrop-blur-xs p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Fase 3 · Protótipo</span>
                </label>
                <span className="font-mono text-[11px] text-slate-400">4.3</span>
              </div>
              <textarea
                rows={6}
                placeholder="Construção prática maker/digital, circuitos, programação e validação..."
                value={plan.fase3PrototipagemSolucao}
                onChange={(e) => handleChange('fase3PrototipagemSolucao', e.target.value)}
                className="min-h-[180px] w-full flex-1 resize-y rounded-xl border border-slate-200/80 bg-white/45 backdrop-blur-xs p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>
          </div>
        </div>

        {/* Navegação Inferior */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleSelectStep(3)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectStep(5)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#005BAC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#004e96] cursor-pointer"
          >
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ETAPA 5: Execução Técnica e Roteiro */}
      {/* ========================================================================= */}
      <section
        id="secao-5-recursos"
        className={activeStep === 5 ? stepSurfaceClass : 'hidden'}
      >
        <div className="flex-1 flex flex-col gap-5">
          {/* Cabeçalho da Etapa */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#005BAC] dark:text-sky-400">
                  Etapa 05
                </span>
                {isStep5Complete && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3 w-3 stroke-[2.5]" /> Preenchida
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Execução técnica e roteiro
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Especifique o formato do protótipo, os materiais utilizados, o roteiro e os objetivos esperados.
              </p>
            </div>
          </div>

          {/* Tipo de Produto / Protótipo & Recursos distribuídos na tela */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-5 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                {formConfig.fields.tipoPrototipo.label}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {formConfig.fields.tipoPrototipo.options.map((tipo) => {
                  const isSelected = plan.tipoPrototipo === tipo;
                  return (
                    <button
                      key={tipo}
                      type="button"
                      onClick={() => handleChange('tipoPrototipo', tipo)}
                      className={`flex items-center justify-center rounded-lg border px-3 py-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#005BAC] bg-[#005BAC] text-white shadow-xs'
                          : 'border-slate-200/80 bg-white/45 backdrop-blur-xs text-slate-700 hover:border-slate-300 hover:bg-white/75 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{tipo}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Recursos Didáticos e Tecnológicos
              </label>
              <input
                type="text"
                placeholder="Ex: Arduino, sensores, protoboard, materiais recicláveis, notebooks..."
                value={plan.recursosDidaticosTecnologicos}
                onChange={(e) => handleChange('recursosDidaticosTecnologicos', e.target.value)}
                className="w-full rounded-lg border border-slate-200/80 bg-white/45 backdrop-blur-xs px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>
          </div>

          {/* Roteiro Pedagógico & Expectativa de Aprendizagem expandindo verticalmente */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="flex flex-col space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Roteiro Pedagógico · Passo a Passo
              </label>
              <textarea
                rows={5}
                placeholder="1. Acolhimento e desafio; 2. Experimentação; 3. Montagem e programação; 4. Socialização..."
                value={plan.roteiroPedagógico}
                onChange={(e) => handleChange('roteiroPedagógico', e.target.value)}
                className="min-h-[160px] w-full flex-1 resize-y rounded-xl border border-slate-200/80 bg-white/45 backdrop-blur-xs p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Expectativa de Aprendizagem
              </label>
              <textarea
                rows={5}
                placeholder="Competências, conhecimentos e atitudes que se espera desenvolver nos participantes..."
                value={plan.expectativaAprendizagem}
                onChange={(e) => handleChange('expectativaAprendizagem', e.target.value)}
                className="min-h-[160px] w-full flex-1 resize-y rounded-xl border border-slate-200/80 bg-white/45 backdrop-blur-xs p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#005BAC] focus:bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-800/90 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:bg-slate-900/70"
              />
            </div>
          </div>
        </div>

        {/* Navegação e Ações Finais */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelectStep(4)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200/90 px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onSave}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg border border-slate-200/90 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#005BAC] dark:text-sky-400" />
              <span>Salvar plano</span>
            </button>

            <button
              type="button"
              onClick={onGenerateReport}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-[#005BAC] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#004e96] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Gerar relatório</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
