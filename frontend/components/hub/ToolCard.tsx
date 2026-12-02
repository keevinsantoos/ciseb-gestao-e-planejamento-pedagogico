import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  status: 'available' | 'development';
  onClick: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  title,
  description,
  icon: Icon,
  status,
  onClick,
}) => {
  const isAvailable = status === 'available';

  return (
    <button
      onClick={onClick}
      className={`group flex h-full min-h-48 w-full flex-col items-start rounded-2xl border bg-slate-200/55 p-5 text-left shadow-sm shadow-slate-900/5 backdrop-blur-md transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 cursor-pointer dark:bg-slate-900/75 dark:shadow-black/20
        ${
          isAvailable
            ? 'border-slate-300 dark:border-slate-800/90 hover:border-sky-500/60 hover:bg-slate-200/80 dark:hover:bg-slate-900/90'
            : 'border-slate-300 dark:border-slate-800/90 hover:border-amber-500/50 hover:bg-slate-200/80 dark:hover:bg-slate-900/85'
        }
      `}
      aria-label={`${title}. Status: ${isAvailable ? 'Disponível' : 'Em desenvolvimento'}. Clique para acessar.`}
    >
      <div className="mb-4 flex w-full items-center justify-between">
        <Icon
          className={`h-5 w-5 ${
            isAvailable
              ? 'text-slate-500 dark:text-slate-400 group-hover:text-sky-500'
              : 'text-slate-400 dark:text-slate-500'
          }`}
          aria-hidden="true"
        />
        <span
          className={`text-xs font-bold tracking-wider uppercase ${
            isAvailable
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-amber-700 dark:text-amber-400'
          }`}
        >
          {isAvailable ? 'Disponível' : 'Em desenvolvimento'}
        </span>
      </div>

      <h3 className="mb-2 text-lg font-black text-slate-900 dark:text-white sm:text-xl">
        {title}
      </h3>
      <p className="text-base leading-relaxed text-slate-700 dark:text-slate-400">
        {description}
      </p>

      <div className="mt-auto flex w-full items-center justify-between pt-5">
        <span
          className={`text-sm font-bold uppercase tracking-wider transition-colors ${
            isAvailable
              ? 'text-sky-700 dark:text-sky-400'
              : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {isAvailable ? 'Acessar ferramenta' : 'Saiba mais'}
        </span>
        <span
          className="text-sm text-slate-400 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        >
          &rarr;
        </span>
      </div>
    </button>
  );
};
