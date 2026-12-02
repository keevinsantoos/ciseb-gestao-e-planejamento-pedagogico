import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import {
  DEFAULT_PLANNER_FORM_CONFIG,
  PLANNER_FORM_FIELD_DEFINITIONS,
  PlannerFormConfig,
  PlannerFormFieldKey,
} from '@/types';

const CONFIG_COLLECTION = 'app_config';
const CONFIG_DOCUMENT = 'planner_form';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function normalizePlannerFormConfig(value: unknown): PlannerFormConfig {
  if (!isRecord(value) || !isRecord(value.fields)) {
    throw new Error('A configuração do formulário está em um formato inválido.');
  }

  const fields = {} as PlannerFormConfig['fields'];

  for (const definition of PLANNER_FORM_FIELD_DEFINITIONS) {
    const key: PlannerFormFieldKey = definition.key;
    const rawField = value.fields[key];
    if (!isRecord(rawField)) {
      throw new Error(`A configuração do campo "${definition.title}" está inválida.`);
    }

    const label = typeof rawField.label === 'string' ? rawField.label.trim() : '';
    if (!label || label.length > 120) {
      throw new Error(`O rótulo de "${definition.title}" deve ter entre 1 e 120 caracteres.`);
    }

    if (!Array.isArray(rawField.options) || rawField.options.length === 0 || rawField.options.length > 80) {
      throw new Error(`"${definition.title}" deve ter entre 1 e 80 opções.`);
    }

    const options = rawField.options.map((option, index) => {
      if (typeof option !== 'string') {
        throw new Error(`A opção ${index + 1} de "${definition.title}" não é válida.`);
      }
      const cleanOption = option.trim();
      if (!cleanOption || cleanOption.length > 120) {
        throw new Error(`As opções de "${definition.title}" devem ter entre 1 e 120 caracteres.`);
      }
      return cleanOption;
    });

    const uniqueOptions = new Set(options.map((option) => option.toLocaleLowerCase('pt-BR')));
    if (uniqueOptions.size !== options.length) {
      throw new Error(`Remova opções repetidas em "${definition.title}".`);
    }

    fields[key] = { label, options };
  }

  return { fields };
}

export function subscribePlannerFormConfig(
  onChange: (config: PlannerFormConfig) => void,
  onError: (error: Error) => void
): () => void {
  const configRef = doc(db, CONFIG_COLLECTION, CONFIG_DOCUMENT);

  return onSnapshot(
    configRef,
    (snapshot) => {
      try {
        onChange(
          snapshot.exists()
            ? normalizePlannerFormConfig(snapshot.data())
            : DEFAULT_PLANNER_FORM_CONFIG
        );
      } catch (error) {
        onError(error instanceof Error ? error : new Error('Não foi possível ler a configuração do formulário.'));
      }
    },
    (error) => onError(error)
  );
}

export async function savePlannerFormConfig(
  config: PlannerFormConfig,
  updatedBy: string
): Promise<void> {
  const cleanConfig = normalizePlannerFormConfig(config);
  const cleanUpdatedBy = updatedBy.trim();
  if (!cleanUpdatedBy) {
    throw new Error('Não foi possível identificar o administrador que está salvando a configuração.');
  }

  await setDoc(doc(db, CONFIG_COLLECTION, CONFIG_DOCUMENT), {
    ...cleanConfig,
    updatedAt: new Date().toISOString(),
    updatedBy: cleanUpdatedBy,
  });
}
