import React, { useState } from 'react';
import {
  BookOpen,
  Cpu,
  Globe,
  Layers,
  Leaf,
  Users,
  Wrench,
  X,
} from 'lucide-react';

interface CurriculumGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type GuideTab = 'principles' | 'axes' | 'labs' | 'modalities';
type GuideAccent = 'emerald' | 'sky' | 'amber' | 'violet' | 'blue';

interface GuideItem {
  title: string;
  description: string;
  example?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: GuideAccent;
}

const TABS: { id: GuideTab; label: string }[] = [
  { id: 'principles', label: 'Princípios Curriculares' },
  { id: 'axes', label: 'Eixos BNCC Computação' },
  { id: 'labs', label: 'Salas Tecnológicas CISEB' },
  { id: 'modalities', label: 'Modalidades Diversas' },
];

const ITEMS: Record<GuideTab, GuideItem[]> = {
  principles: [
    {
      title: '1. Respeito às Culturas Amazônicas',
      description:
        'Valorização dos saberes ancestrais, povos da floresta, águas e campos, utilizando a computação como meio de fortalecimento das identidades locais e enfrentamento das desigualdades regionais.',
      icon: Leaf,
      accent: 'emerald',
    },
    {
      title: '2. Educação para a Sustentabilidade',
      description:
        'Promoção da reflexão crítica e ação transformadora voltada para soluções tecnológicas sustentáveis, economia circular, conservação do bioma amazônico e ODS.',
      icon: Globe,
      accent: 'sky',
    },
    {
      title: '3. Interdisciplinaridade & Design Thinking',
      description:
        'Articulação dos saberes computacionais com as diversas áreas do conhecimento através de projetos práticos e investigação científica (Design Thinking: Empatia, Tempestade de Ideias e Prototipagem).',
      icon: Layers,
      accent: 'amber',
    },
  ],
  axes: [
    {
      title: '1. Pensamento Computacional',
      description:
        'Capacidade de criar e utilizar modelos para solucionar problemas usando conceitos como decomposição, reconhecimento de padrões, abstração e algoritmos.',
      example:
        'Algoritmos para estações de reciclagem, automação com robótica e lógica de programação em blocos.',
      icon: Cpu,
      accent: 'blue',
    },
    {
      title: '2. Mundo Digital',
      description:
        'Compreensão dos componentes físicos (hardware), redes de comunicação, arquitetura de computadores, internet das coisas e armazenamento de dados.',
      example:
        'Funcionamento dos Chromebooks, conectividade Starlink, sensores IoT de clima e rede de computadores.',
      icon: Globe,
      accent: 'sky',
    },
    {
      title: '3. Cultura Digital',
      description:
        'Uso ético, crítico e autoral das tecnologias da informação para comunicação, expressão, autoria de mídias e exercício pleno da cidadania.',
      example:
        'Campanhas antirracistas no Canva Edu, segurança em redes sociais, e-books e podcasting comunitário.',
      icon: Users,
      accent: 'violet',
    },
  ],
  labs: [
    {
      title: '1. Sala Maker',
      description: 'Ferramentas manuais, eletrônica básica, sucata reciclável e montagem física.',
      icon: Wrench,
      accent: 'emerald',
    },
    {
      title: '2. Sala RV/RA',
      description: 'Óculos de Realidade Virtual, tours 3D amazônicos e modelagem de ambientes imersivos.',
      icon: Cpu,
      accent: 'violet',
    },
    {
      title: '3. Sala de Programação',
      description: 'Chromebooks, Scratch, Python, HTML/CSS e desenvolvimento de jogos/apps.',
      icon: Cpu,
      accent: 'blue',
    },
    {
      title: '4. Sala de Robótica',
      description: 'Kits Micro:bit, Arduino, atuadores, servomotores e automação ambiental.',
      icon: Wrench,
      accent: 'amber',
    },
    {
      title: '5. Fabricação Digital',
      description: 'Impressoras 3D, cortadoras a laser e prototipagem em MDF/filamento biodegradável.',
      icon: Layers,
      accent: 'sky',
    },
    {
      title: '6. Sala de Inteligência Artificial',
      description: 'Visão computacional, Teachable Machine, prompts éticos e processamento de dados.',
      icon: Cpu,
      accent: 'violet',
    },
  ],
  modalities: [
    {
      title: 'EJA (Educação de Jovens e Adultos)',
      description:
        'Inclusão digital voltada para autonomia no mercado de trabalho e letramento no ecossistema de serviços do cidadão.',
      icon: Users,
      accent: 'blue',
    },
    {
      title: 'Educação Especial',
      description:
        'Uso de tecnologias assistivas (teclados adaptados, leitores de tela e comunicação alternativa) promovendo acessibilidade.',
      icon: Users,
      accent: 'violet',
    },
    {
      title: 'Educação do Campo, das Águas e Florestas (ECAF)',
      description:
        'Soluções desconectadas (desplugadas) ou resilientes para rios e marés, acervos e mídias comunitárias.',
      icon: Leaf,
      accent: 'emerald',
    },
    {
      title: 'Educação Indígena e Quilombola',
      description:
        'Registros em línguas maternas, fortalecimento intercultural, pedagogia antirracista e preservação do patrimônio imaterial.',
      icon: Globe,
      accent: 'amber',
    },
  ],
};

const ACCENT_STYLES: Record<GuideAccent, { icon: string; border: string; card: string }> = {
  emerald: {
    icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
    border: 'border-l-emerald-500',
    card: 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/35',
  },
  sky: {
    icon: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300',
    border: 'border-l-sky-500',
    card: 'border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950/35',
  },
  amber: {
    icon: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300',
    border: 'border-l-amber-500',
    card: 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/35',
  },
  violet: {
    icon: 'bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300',
    border: 'border-l-violet-500',
    card: 'border-violet-200 bg-violet-50 dark:border-violet-900 dark:bg-violet-950/35',
  },
  blue: {
    icon: 'bg-blue-100 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300',
    border: 'border-l-blue-500',
    card: 'border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/35',
  },
};

export const CurriculumGuideModal: React.FC<CurriculumGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('principles');

  if (!isOpen) return null;

  const isGrid = activeTab === 'labs' || activeTab === 'modalities';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="curriculum-guide-title"
        aria-describedby="curriculum-guide-description"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 shadow-2xl shadow-slate-950/30 dark:border-slate-700 dark:bg-slate-900"
      >
        <header className="flex items-center justify-between gap-4 bg-[#0B1F33] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-300/40 bg-sky-400/20">
              <BookOpen className="h-7 w-7 text-amber-300 stroke-[2.25]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="curriculum-guide-title" className="text-base font-bold sm:text-lg">
                Referencial Curricular de Computação do Pará
              </h2>
              <p id="curriculum-guide-description" className="mt-0.5 text-sm text-slate-300">
                Diretrizes DCE-PA, PEDIP-PA e BNCC Computação
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar guia curricular"
            className="shrink-0 rounded-lg p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <nav
          aria-label="Seções do guia curricular"
          role="tablist"
          className="flex gap-2 overflow-x-auto border-b border-slate-300 bg-slate-200/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/80 sm:px-6"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`curriculum-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls="curriculum-guide-panel"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] ${
                  isActive
                    ? 'bg-[#005BAC] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-300/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div
          id="curriculum-guide-panel"
          role="tabpanel"
          aria-labelledby={`curriculum-tab-${activeTab}`}
          className="min-h-0 flex-1 overflow-y-auto bg-slate-200 p-4 dark:bg-slate-950/50 sm:p-6"
        >
          <div className={isGrid ? 'grid gap-3 sm:grid-cols-2' : 'space-y-3'}>
            {ITEMS[activeTab].map((item) => {
              const Icon = item.icon;
              const accent = ACCENT_STYLES[item.accent];

              return (
                <article
                  key={item.title}
                  className={`rounded-2xl border border-l-4 p-4 shadow-sm dark:shadow-black/10 sm:p-5 ${accent.card} ${accent.border}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent.icon}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-slate-100">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {item.description}
                      </p>
                      {item.example && (
                        <div className="mt-4 rounded-xl border border-slate-300 bg-slate-100/80 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/50">
                          <p className="text-xs font-bold uppercase tracking-wide text-[#005BAC] dark:text-sky-300">
                            Na prática
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {item.example}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <footer className="flex justify-end border-t border-slate-300 bg-slate-200/70 px-5 py-3 dark:border-slate-700 dark:bg-slate-800/80 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#005BAC] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#004e96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005BAC] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800"
          >
            Fechar guia
          </button>
        </footer>
      </section>
    </div>
  );
};
