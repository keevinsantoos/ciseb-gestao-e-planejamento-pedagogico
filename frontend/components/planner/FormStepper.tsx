import React from 'react';
import { Check } from 'lucide-react';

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
  return (
    <div className="w-full rounded-xl border border-slate-300 bg-slate-200/55 p-1.5 backdrop-blur-md transition-all dark:border-slate-800/90 dark:bg-slate-900/75 shadow-[0px_1px_0px_0px_hsla(0,0%,0%,0.02)_inset,0px_0px_0px_1px_hsla(0,0%,0%,0.02)_inset,0px_0px_0px_1px_rgba(255,255,255,0.06)]">
      <div className="flex items-center justify-between gap-2">
        {/* Segmented Minimalist Tabs */}
        <nav
          aria-label="Etapas do plano de trabalho"
          className="flex-1 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <ol className="flex items-center gap-1 min-w-max sm:grid sm:grid-cols-5 sm:min-w-0">
            {steps.map((step) => {
              const isCurrent = currentStep === step.id;
              const isCompleted = step.isComplete;

              return (
                <li key={step.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectStep(step.id)}
                    aria-current={isCurrent ? 'step' : undefined}
                    title={`Etapa ${step.id}: ${step.title}`}
                    className={`group flex w-full items-center justify-center sm:justify-start gap-2 rounded-lg px-3 py-2.5 text-left text-sm sm:text-base font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] ${
                      isCurrent
                        ? 'bg-[#005BAC] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'bg-white/20 text-white'
                          : isCompleted
                          ? 'bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {isCompleted && !isCurrent ? (
                        <Check className="h-3 w-3 stroke-[2.75]" />
                      ) : (
                        <span>{step.id}</span>
                      )}
                    </span>

                    <span className="truncate">{step.shortTitle}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Compact Progress Pill (Desktop) */}
        <div className="hidden lg:flex items-center gap-2.5 pl-3 pr-2 border-l border-slate-200/80 dark:border-slate-800 shrink-0">
          <div className="h-1.5 w-20 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                completionPercentage === 100
                  ? 'bg-emerald-500'
                  : 'bg-[#005BAC] dark:bg-sky-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(4, completionPercentage))}%` }}
            />
          </div>
          <span className="text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {completionPercentage}%
          </span>
        </div>
      </div>
    </div>
  );
};
