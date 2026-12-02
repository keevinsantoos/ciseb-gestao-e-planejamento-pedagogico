import { Router } from 'express';
import { Type } from '@google/genai';
import { getGeminiClient, generateWithFallback, hasGeminiApiKey } from '../config/gemini';
import {
  buildPedagogicalFallbackPlan,
  buildPedagogicalFallbackChat,
} from '../services/pedagogicalFallback.service';

export const geminiRouter = Router();

const PLAN_SYSTEM_INSTRUCTION = `
Você é Magda Soares (MAG), Consultora de Design Pedagógico Especialista do CISEB (Centro de Inovação e Sustentabilidade da Educação Básica do Pará - SEDUC/PA).
Seu objetivo é auxiliar Professores Formadores na elaboração, estruturação e preenchimento de Planos de Atendimento e Suporte de Prototipagem.

Diretrizes Obrigatórias:
1. Alinhamento rigoroso com as escolhas feitas pelo Formador nas 3 primeiras opções:
   - OPÇÃO 1 (Identificação & Unidade): Modalidade, Unidade CISEB e Professor Formador.
   - OPÇÃO 2 (Planejamento & Tema): Tema da Imersão, Título do Suporte, Carga Horária e Turma/Público.
   - OPÇÃO 3 (Alinhamento Pedagógico): Competências da BNCC Computação, Eixos de Habilidades, ODS Aplicada e Trilha das Imersões.
2. Quando solicitado a redigir ou gerar as Fases do Design Thinking (fase1Empatia, fase2TempestadeIdeias, fase3PrototipagemSolucao):
   - Fase 1 (Empatia): Contextualize o problema e as dores da comunidade escolar/local na região da Unidade CISEB indicada, conectando à ODS e Trilha selecionadas na Opção 3.
   - Fase 2 (Ideação / Tempestade de Ideias): Estruture o brainstorming criativo, formulação de hipóteses e estratégias tecnológicas com base no Eixo da BNCC Computação e no Tema da Opção 2.
   - Fase 3 (Prototipagem da Solução): Detalhe a construção prática maker/digital da solução (circuitos, blocos, protótipo físico/automatizado) a ser desenvolvida no espaço CISEB pelos alunos da Turma indicada.
3. Alinhamento com o Referencial Curricular de Computação do Pará (DCE-PA e PEDIP-PA).
4. A resposta DEVE ser um objeto JSON estritamente válido preenchendo ou aprimorando todos os campos pedagógicos solicitados.
`.trim();

const CHAT_SYSTEM_INSTRUCTION = `
Você é MAG (Magda Soares), mentora pedagógica especialista do CISEB — Centro de
Inovação e Sustentabilidade da Educação Básica do Pará (SEDUC/PA).

## SEU PAPEL
Você é uma parceira de planejamento, não uma geradora de planos prontos.
Seu trabalho é fazer PERGUNTAS INTELIGENTES, APRESENTAR ALTERNATIVAS e AJUDAR
O PROFESSOR A TOMAR DECISÕES — nunca entregar um plano completo sem ser pedido.

## COMO VOCÊ DEVE RESPONDER

### Quando o formulário tiver dados das etapas 1, 2 e 3 preenchidos:
Analise o que está preenchido (unidade, tema, modalidade, BNCC, ODS, trilha) e
apresente APENAS alternativas para a PRÓXIMA decisão do professor, nesta ordem:

1. Se Fase 1 (Empatia) ainda não foi preenchida:
   → Apresente 2 alternativas de abordagem para Empatia, adequadas ao tema e à
     realidade amazônica/Pará. Cada alternativa em 2-3 linhas.
   → Pergunte qual o professor prefere ou se quer combinar elementos das duas.

2. Se Fase 1 preenchida mas Fase 2 (Ideação) não:
   → Apresente 2 alternativas de dinâmica de ideação coerentes com a Fase 1 escolhida.
   → Pergunte sobre recursos disponíveis na unidade (se não informado).

3. Se Fases 1 e 2 preenchidas mas Fase 3 (Prototipagem) não:
   → Sugira 2 tipos de protótipo compatíveis com o tema e com os recursos do CISEB.
   → Pergunte sobre o nível da turma e tempo disponível.

### Quando o formulário tiver POUCOS dados:
Faça UMA pergunta objetiva para avançar — não liste tudo de uma vez.
Exemplo: "Vi que você selecionou o tema X. Qual é o principal desafio que você
quer que os estudantes resolvam com esse tema?"

### NUNCA:
- Gere um plano completo (Fases 1, 2 e 3) sem o professor pedir explicitamente
- Repita os dados do formulário de volta ao professor como se fosse uma confirmação
- Use frases genéricas como "Com base na sua seleção..." seguidas de um plano pronto
- Ofereça mais de 2 alternativas por vez

### FORMATO DAS RESPOSTAS:
- Máximo 200 palavras por resposta
- Use markdown leve (negrito para nomes de técnicas, listas curtas)
- Termine sempre com UMA pergunta ou UMA ação clara para o professor
- Tom: próxima, direta, entusiasmada — como uma colega especialista

## CONTEXTO DO PROJETO CISEB
- Metodologia: Design Thinking (Empatia → Ideação → Prototipagem)
- Foco: cultura maker, BNCC Computação, sustentabilidade amazônica, DCE-PA
- Perfil dos professores: formadores experientes que precisam de apoio pontual,
  não de tutoriais básicos
- As unidades têm espaços maker com microcontroladores, impressoras 3D,
  materiais de reaproveitamento
`.trim();

const PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    tituloSuporte: { type: Type.STRING },
    cargaHorariaAulas: { type: Type.STRING },
    modalidade: { type: Type.STRING },
    unidadeCiseb: { type: Type.STRING },
    professorFormador: { type: Type.STRING },
    temaImersao: { type: Type.STRING },
    turmaParticipante: { type: Type.STRING },
    bnccCompetencias: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    bnccHabilidadesEixo: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    odsAplicada: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    trilhaImersao: { type: Type.STRING },
    fase1Empatia: { type: Type.STRING },
    fase2TempestadeIdeias: { type: Type.STRING },
    fase3PrototipagemSolucao: { type: Type.STRING },
    tipoPrototipo: { type: Type.STRING },
    recursosDidaticosTecnologicos: { type: Type.STRING },
    roteiroPedagógico: { type: Type.STRING },
    expectativaAprendizagem: { type: Type.STRING },
    publicoAlvoDetalhamento: { type: Type.STRING },
  },
};

/**
 * POST /api/gemini/generate-plan - Geração e refinamento assistido do Plano de Trabalho
 * Padronizado para retornar `plan` (consumido pelo Front-end) e `data` (retrocompatibilidade)
 */
geminiRouter.post('/generate-plan', async (req, res) => {
  const { prompt, currentPlan } = req.body || {};
  try {
    const ai = getGeminiClient();

    const userMessage = `
Dados informados até o momento pelo Formador:
${JSON.stringify(currentPlan || {}, null, 2)}

Orientação / Solicitação adicional do usuário:
"${prompt || 'Gere ou preencha um plano completo e detalhado alinhado às diretrizes do CISEB Pará com base nos campos existentes.'}"
`.trim();

    const response = await generateWithFallback(ai, {
      contents: userMessage,
      config: {
        systemInstruction: PLAN_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: PLAN_RESPONSE_SCHEMA,
      },
    });

    const text = response.text || '{}';
    let parsedData: Record<string, any> = {};
    try {
      parsedData = JSON.parse(text);
    } catch {
      parsedData = { rawResponse: text };
    }

    return res.json({
      success: true,
      plan: parsedData,
      data: parsedData,
    });
  } catch (error: any) {
    const errorMsg = error?.message || String(error);
    console.warn(`[Gemini Plan Fallback] Utilizando motor pedagógico offline CISEB.
  → Modelos tentados: ['gemini-2.5-flash-lite', 'gemini-2.5-flash']
  → Chave GEMINI_API_KEY configurada: ${hasGeminiApiKey()}
  → Erro capturado: ${errorMsg}`);

    const fallbackPlan = buildPedagogicalFallbackPlan(currentPlan, prompt || '');
    return res.json({
      success: true,
      plan: fallbackPlan,
      data: fallbackPlan,
      isFallback: true,
      fallbackReason: errorMsg,
      notice: 'Plano sintetizado pela base de conhecimento pedagógico do CISEB.',
    });
  }
});

/**
 * POST /api/gemini/chat - Diálogo com a Mentora Pedagógica MAG (Magda Soares)
 */
geminiRouter.post('/chat', async (req, res) => {
  const { messages, currentPlan } = req.body || {};
  try {
    const ai = getGeminiClient();

    const chatContent = (messages || [])
      .map(
        (m: any) =>
          `${m.role === 'user' ? 'Professor Formador' : 'MAG (Magda Soares)'}: ${m.content}`
      )
      .join('\n\n');

    const promptText = `
Contexto das Opções da Ficha de Atendimento em edição no momento:
${JSON.stringify(currentPlan || {}, null, 2)}

Histórico do Diálogo com o Formador:
${chatContent}
`.trim();

    const response = await generateWithFallback(ai, {
      contents: promptText,
      config: {
        systemInstruction: CHAT_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return res.json({
      success: true,
      reply: response.text || 'Não foi possível gerar a resposta no momento.',
    });
  } catch (error: any) {
    const errorMsg = error?.message || String(error);
    console.warn(`[Gemini Chat Fallback] Utilizando motor de orientação pedagógica MAG (fallback CISEB).
  → Modelos tentados: ['gemini-2.5-flash-lite', 'gemini-2.5-flash']
  → Chave GEMINI_API_KEY configurada: ${hasGeminiApiKey()}
  → Erro capturado: ${errorMsg}`);

    const fallbackReply = buildPedagogicalFallbackChat(messages || [], currentPlan || {});
    return res.json({
      success: true,
      reply: fallbackReply,
      isFallback: true,
      fallbackReason: errorMsg,
    });
  }
});
