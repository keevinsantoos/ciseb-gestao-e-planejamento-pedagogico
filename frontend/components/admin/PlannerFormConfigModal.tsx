import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Save, X } from 'lucide-react';
import {
  DEFAULT_PLANNER_FORM_CONFIG,
  PLANNER_FORM_FIELD_DEFINITIONS,
  PlannerFormConfig,
  PlannerFormFieldConfig,
  PlannerFormFieldKey,
} from '@/types';

interface PlannerFormConfigModalProps {
  config: PlannerFormConfig;
  onClose: () => void;
  onSave: (config: PlannerFormConfig) => Promise<void>;
}

function copyConfig(config: PlannerFormConfig): PlannerFormConfig {
  return {
    fields: {
      modalidade: { label: config.fields.modalidade.label, options: [...config.fields.modalidade.options] },
      temaImersao: { label: config.fields.temaImersao.label, options: [...config.fields.temaImersao.options] },
      turmaParticipante: { label: config.fields.turmaParticipante.label, options: [...config.fields.turmaParticipante.options] },
      bnccCompetencias: { label: config.fields.bnccCompetencias.label, options: [...config.fields.bnccCompetencias.options] },
      bnccEixosHabilidades: { label: config.fields.bnccEixosHabilidades.label, options: [...config.fields.bnccEixosHabilidades.options] },
      odsAplicada: { label: config.fields.odsAplicada.label, options: [...config.fields.odsAplicada.options] },
      trilhaImersao: { label: config.fields.trilhaImersao.label, options: [...config.fields.trilhaImersao.options] },
      tipoPrototipo: { label: config.fields.tipoPrototipo.label, options: [...config.fields.tipoPrototipo.options] },
    },
  };
}

export const PlannerFormConfigModal: React.FC<PlannerFormConfigModalProps> = ({
  config,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState(() => copyConfig(config));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const updateField = (
    key: PlannerFormFieldKey,
    update: Partial<PlannerFormFieldConfig>
  ) => {
    setDraft((current) => ({
      fields: {
        ...current.fields,
        [key]: { ...current.fields[key], ...update },
      },
    }));
    setErrorMessage(null);
    setIsSaved(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage(null);
    setIsSaved(false);
    try {
      await onSave(draft);
      setIsSaved(true);
    } catch (error) {
      console.error('[PlannerFormConfigModal] Falha ao salvar formulário:', error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar as alterações do formulário.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="planner-form-config-title"
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-300 bg-slate-200/70 px-5 py-4 dark:border-slate-700 dark:bg-slate-800 sm:px-6">
          <div>
            <h2 id="planner-form-config-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Configurar formulário de planejamento
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Edite os rótulos e as opções. As alterações serão aplicadas a todos os usuários.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Fechar configuração"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-300/70 hover:text-slate-900 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-slate-100 p-4 dark:bg-slate-950/50 sm:p-6">
          <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
            Um rótulo define o nome exibido no formulário. Informe uma opção por linha; opções repetidas ou linhas vazias não serão aceitas.
          </div>

          {PLANNER_FORM_FIELD_DEFINITIONS.map((definition) => {
            const field = draft.fields[definition.key];
            const labelId = `planner-config-label-${definition.key}`;
            const optionsId = `planner-config-options-${definition.key}`;

            return (
              <article
                key={definition.key}
                className="grid gap-4 rounded-2xl border border-slate-300 bg-slate-200/70 p-4 dark:border-slate-700 dark:bg-slate-800/80 md:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.2fr)] sm:p-5"
              >
                <div>
                  <h3 className="mb-3 text-sm font-bold text-slate-700 dark:text-slate-200">
                    {definition.title}
                  </h3>
                  <label htmlFor={labelId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                    Rótulo do campo
                  </label>
                  <input
                    id={labelId}
                    type="text"
                    maxLength={120}
                    value={field.label}
                    onChange={(event) => updateField(definition.key, { label: event.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor={optionsId} className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                    Opções do campo
                  </label>
                  <textarea
                    id={optionsId}
                    rows={Math.min(6, Math.max(3, field.options.length))}
                    value={field.options.join('\n')}
                    onChange={(event) =>
                      updateField(definition.key, { options: event.target.value.split('\n') })
                    }
                    className="w-full resize-y rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-[#005BAC] focus:ring-2 focus:ring-[#005BAC]/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {field.options.filter((option) => option.trim()).length} opções
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-slate-300 bg-slate-200/70 px-5 py-4 dark:border-slate-700 dark:bg-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-h-5 text-sm" aria-live="polite">
            {errorMessage && (
              <span className="inline-flex items-center gap-2 text-rose-700 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {errorMessage}
              </span>
            )}
            {isSaved && (
              <span className="inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Formulário atualizado para todos os usuários.
              </span>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDraft(copyConfig(DEFAULT_PLANNER_FORM_CONFIG));
                setErrorMessage(null);
                setIsSaved(false);
              }}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Restaurar padrão
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#005BAC] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#004e96] disabled:cursor-wait disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Salvando...' : 'Salvar para todos'}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
};
