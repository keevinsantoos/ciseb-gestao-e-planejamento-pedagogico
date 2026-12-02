import React from 'react';
import {
  Building2,
  BookMarked,
  Cpu,
  Compass,
  Wrench,
  Check,
  ChevronRight,
} from 'lucide-react';

export interface FormStepItem {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  isComplete: boolean;
}

interface FormStepperProps {
  currentStep: number;
  onSelectStep: (stepNumber: number) => void;
  steps: FormStepItem[];
  completionPercentage: number;
}

export const FormStepper: React.FC<FormStepperProps> = ({
  currentStep,
  onSelectStep,
  steps,
  completionPercentage,
}) => {
  const currentStepData = steps.find((s) => s.id === currentStep) || steps[0];

  return (
    <div className="sticky top-[78px] z-20 rounded-md border border-slate-200 bg-white/95 px-3 py-3 shadow-sm backdrop-blur-md transition-all dark:border-slate-700 dark:bg-slate-950/80 sm:top-[105px] sm:px-5 lg:top-[109px] xl:top-[123px]">
      {/* Top row: Context header with Stage Counter and Progress */}
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#005BAC] dark:text-sky-300">
            <span>Etapa {currentStep} de 5</span>
          </div>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800 dark:text-slate-100 sm:text-base">
            {currentStepData.title}
          </span>
        </div>

        {/* Global Progress indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs uppercase font-semibold text-slate-500 dark:text-slate-400">
              Progresso
            </span>
            <span className="text-sm font-bold text-[#16a34a] dark:text-emerald-400">
              {completionPercentage}% Concluído
            </span>
          </div>
          <div className="h-1 w-16 overflow-hidden bg-slate-200 dark:bg-slate-700 sm:w-24">
            <div
              className="h-full bg-[#005BAC] transition-all duration-500 ease-out dark:bg-sky-400"
              style={{ width: `${Math.min(100, Math.max(4, completionPercentage))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main 5-Stage Stepper: 1 ───── 2 ───── 3 ───── 4 ───── 5 */}
      <nav aria-label="Progresso das etapas do formulário" className="w-full overflow-hidden">
        <ol className="flex flex-nowrap sm:grid sm:grid-cols-5 gap-1 sm:gap-2 items-center overflow-x-auto pb-1 sm:pb-0 snap-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {steps.map((step, index) => {
            const isCurrent = currentStep === step.id;
            const isCompleted = step.isComplete;
            const isPast = step.id < currentStep;

            return (
              <li key={step.id} className="relative flex-none w-[72px] sm:w-auto snap-center">
                {/* Connecting Line to next step */}
                {index < steps.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-[17px] z-0 h-[2px] w-full transition-colors duration-300 sm:top-[19px] ${
                      isCompleted && steps[index + 1]?.isComplete
                        ? 'bg-emerald-500'
                        : isPast
                        ? 'bg-[#005BAC]'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                )}

                {/* Step Button */}
                <button
                  type="button"
                  onClick={() => onSelectStep(step.id)}
                  className={`group relative z-10 flex w-full flex-col items-center rounded-md p-1 text-center transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] sm:p-2 ${
                    isCurrent
                      ? 'text-[#005BAC] dark:text-sky-300'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                  aria-current={isCurrent ? 'step' : undefined}
                  title={`Ir para Etapa ${step.id}: ${step.title}`}
                >
                  {/* Step Circle / Badge */}
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 sm:h-10 sm:w-10 ${
                      isCurrent
                        ? 'bg-[#005BAC] text-white shadow-sm ring-4 ring-[#005BAC]/15'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4 stroke-[3]" />
                    ) : (
                      <span>{step.id}</span>
                    )}
                  </div>

                  {/* Step Title */}
                  <div className="mt-1.5 hidden sm:flex flex-col items-center">
                    <span
                      className={`text-sm leading-tight font-semibold transition-colors line-clamp-1 ${
                        isCurrent
                          ? 'text-[#005BAC] dark:text-sky-300'
                          : isCompleted
                          ? 'text-[#16a34a] dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {step.shortTitle}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {isCompleted ? 'Concluído' : isCurrent ? 'Em edição' : 'Pendente'}
                    </span>
                  </div>

                  {/* Mobile compact title */}
                  <span
                    className={`sm:hidden text-xs font-semibold mt-1 truncate max-w-full ${
                      isCurrent
                        ? 'text-[#005BAC] dark:text-sky-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {step.shortTitle.split(' ')[0]}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};
