/**
 * Motor Pedagógico de Contingência Offline (CISEB / SEDUC-PA)
 * Ativado automaticamente quando a API Gemini está indisponível ou sem chave/cota.
 */

export function buildPedagogicalFallbackPlan(currentPlan: any, _prompt: string) {
  const unidade = currentPlan?.unidadeCiseb || 'CISEB Regional';
  const tema =
    currentPlan?.temaImersao ||
    currentPlan?.tituloSuporte ||
    'Inovação e Sustentabilidade na Educação Básica';
  const turma = currentPlan?.turmaParticipante || 'Ensino Fundamental / Médio';
  const ods =
    currentPlan?.odsAplicada && currentPlan.odsAplicada.length > 0
      ? currentPlan.odsAplicada.join(', ')
      : 'ODS 4 (Educação de Qualidade), ODS 11 (Cidades Sustentáveis)';
  const bncc =
    currentPlan?.bnccHabilidadesEixo && currentPlan.bnccHabilidadesEixo.length > 0
      ? currentPlan.bnccHabilidadesEixo.join('; ')
      : 'Pensamento Computacional, Cultura Digital e Mundo Digital';
  const trilha = currentPlan?.trilhaImersao || 'Trilha de Prototipagem Amazônica';

  return {
    tituloSuporte: currentPlan?.tituloSuporte || `Suporte Maker: ${tema}`,
    temaImersao: currentPlan?.temaImersao || tema,
    cargaHorariaAulas: currentPlan?.cargaHorariaAulas || '4 Aulas (Sessão de Imersão Maker)',
    turmaParticipante: turma,
    fase1Empatia: `[Fase 1 - Empatia e Diagnóstico Local]: Investigação de desafios reais na comunidade escolar vinculada ao ${unidade}. Os estudantes exploram o tema "${tema}" com foco em ${ods}. Levantamento de evidências por meio de mapas de empatia, entrevistas qualitativas e observação direta do território escolar para identificação de dores e oportunidades socioambientais.`,
    fase2TempestadeIdeias: `[Fase 2 - Ideação e Modelagem Conceitual]: Brainstorming colaborativo mediado por metodologias ativas e computação criativa (${bncc}). Formulação de hipóteses de solução integradas à ${trilha}, seleção de tecnologias adequadas (sensores, placas programáveis ou materiais recicláveis regionais) e elaboração de fluxogramas e esboços conceituais da solução.`,
    fase3PrototipagemSolucao: `[Fase 3 - Prototipagem e Testes Práticos]: Construção física e lógica do protótipo no laboratório do ${unidade}. Integração de circuitos eletrônicos, blocos de programação e modelagem com reaproveitamento de materiais. Testes de usabilidade e bancada, validação em ciclos de iteração e apresentação dos resultados pelos estudantes.`,
    recursosDidaticosTecnologicos:
      currentPlan?.recursosDidaticosTecnologicos ||
      'Kit de Prototipagem Eletrônica/Robótica, Placas microcontroladoras, Ferramental Maker, Materiais recicláveis regionais, Computadores com ambiente de programação em blocos.',
    roteiroPedagógico:
      currentPlan?.roteiroPedagógico ||
      '1. Acolhimento e contextualização do problema (15min); 2. Dinâmica de Empatia e levantamento de hipóteses (25min); 3. Tempestade de ideias e desenho do protótipo (30min); 4. Construção prática e programação mão na massa (80min); 5. Apresentação em banca de compartilhamento e reflexão formativa (30min).',
    expectativaAprendizagem:
      currentPlan?.expectativaAprendizagem ||
      `Desenvolver a autonomia investigativa, o raciocínio algorítmico e a consciência socioambiental dos estudantes de ${turma}, capacitando-os a projetar soluções tecnológicas alinhadas às diretrizes curriculares do Pará (DCE-PA / PEDIP-PA).`,
    publicoAlvoDetalhamento:
      currentPlan?.publicoAlvoDetalhamento ||
      `Estudantes e professores da rede estadual participantes das ações formativas no ${unidade}.`,
  };
}

export function buildPedagogicalFallbackChat(messages: any[], currentPlan: any): string {
  const lastUserMsg = (messages[messages.length - 1]?.content || '').toLowerCase();
  const unidade = currentPlan?.unidadeCiseb || '';
  const tema = currentPlan?.temaImersao || currentPlan?.tituloSuporte || '';
  const turma = currentPlan?.turmaParticipante || '';
  const bncc = (currentPlan?.bnccHabilidadesEixo || []).join(', ');
  const ods = (currentPlan?.odsAplicada || []).join(', ');

  const hasBasicData = Boolean(tema && (unidade || turma || bncc || ods));
  const fase1 = currentPlan?.fase1Empatia?.trim();
  const fase2 = currentPlan?.fase2TempestadeIdeias?.trim();
  const fase3 = currentPlan?.fase3PrototipagemSolucao?.trim();

  if (lastUserMsg.includes('empatia') || (!fase1 && hasBasicData)) {
    return `Para a **Fase 1 (Empatia)** sobre **${tema || 'o tema escolhido'}**, preparei 2 alternativas alinhadas à realidade do Pará e à cultura maker:

1. **Cartografia Afetiva Socioambiental:** A turma mapeia o entorno da escola ou do território do ${unidade || 'CISEB'}, fotografando e registrando em post-its os pontos críticos de problemas socioambientais locais.
2. **Entrevistas Rápidas e Matriz CSD:** Grupos de estudantes entrevistam servidores da escola ou moradores para elencar Certezas, Suposições e Dúvidas sobre os desafios de "${tema}".

Qual dessas 2 alternativas você prefere para a sua turma, ou quer combinar elementos das duas?`;
  }

  if (lastUserMsg.includes('ideação') || lastUserMsg.includes('ideacao') || (fase1 && !fase2 && hasBasicData)) {
    return `Excelente! Com a etapa de Empatia definida, para a **Fase 2 (Ideação)** sugiro duas dinâmicas produtivas:

1. **Crazy 8s Maker:** Cada estudante desenha 8 ideias rápidas de solução em 8 minutos, priorizando o uso sustentável de recursos locais e tecnológicos.
2. **Matriz de Impacto com Fluxograma Lógico:** A turma elege as soluções mais viáveis e esquematiza o algoritmo/fluxo de funcionamento da ideia conectando à BNCC Computação.

Quais recursos maker (placas, sensores, reaproveitamento) você tem disponíveis na sua unidade para essa etapa?`;
  }

  if (lastUserMsg.includes('prototipagem') || lastUserMsg.includes('protótipo') || (fase1 && fase2 && !fase3 && hasBasicData)) {
    return `Perfeito! Chegamos na **Fase 3 (Prototipagem)**. Pensando no espaço maker do CISEB e no tema trabalhado, veja duas opções:

1. **Protótipo Automatizado em Bancada:** Montagem em blocos de programação e microcontroladores (ex: sensores de umidade, luz ou movimento) simulando o sistema real.
2. **Maquete Funcional com Materiais Regionais:** Criação de estrutura física com materiais de reaproveitamento amazônico e automação com circuitos simples.

Qual é o nível de familiaridade da turma com esses componentes e qual o tempo disponível para a montagem?`;
  }

  if (!hasBasicData) {
    if (tema) {
      return `Vi que você selecionou o tema **"${tema}"**.

Qual é o principal desafio real que você quer que os estudantes investiguem e resolvam nessa sessão?`;
    }
    return `Olá! Estou pronta para te apoiar como parceira de planejamento pedagógico no CISEB.

Para começarmos a desenhar essa experiência: qual é o tema central ou desafio da realidade paraense que você pretende trabalhar com sua turma?`;
  }

  if (fase1 && fase2 && fase3) {
    return `Seu roteiro das 3 fases do Design Thinking já está muito bem desenhado!

Você gostaria de sugestões para os **recursos didáticos e tecnológicos** no laboratório ou prefere definir a **estratégia de avaliação e compartilhamento (pitch)** dos estudantes?`;
  }

  return `Analisando seu plano para **${tema || 'a sessão'}**, como você gostaria de iniciar o diagnóstico da **Fase 1 (Empatia)**? Deseja que eu te apresente 2 alternativas de dinâmicas práticas?`;
}
