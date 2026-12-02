# Documentação Técnica — CISEB · Gestão e Planejamento Pedagógico

Guia arquitetural e operacional da plataforma web **CISEB (Centro de Inovação e Sustentabilidade da Educação Básica — SEDUC/PA)**, organizada com separação estrita entre **Back-end**, **Front-end** e **Contratos Compartilhados**.

---

## 1. Metodologia Arquitetural (O que é o quê)

O código-fonte está dividido em **4 camadas claras** na raiz do projeto:

| Diretório / Arquivo | Camada | Papel na Arquitetura |
|---|---|---|
| `backend/` | **Back-end (Node.js + Express)** | Fonte única da verdade para todas as rotas `/api/*`, integração com Google Gemini IA, Firebase Admin SDK, autenticação de token (`Bearer`) e motor pedagógico de contingência offline. |
| `frontend/` | **Front-end (React 19 + Vite + Tailwind v4)** | Interface do usuário dividida por domínio (`auth`, `hub`, `planner`, `monitoring`, `admin`, `modals`, `layout`, `ui`) e serviços separados entre API HTTP (`services/api/`) e Firebase BaaS (`services/firebase/`). |
| `shared/` | **Contratos Compartilhados** | Mapa oficial de rotas (`API_ROUTES`) e tipagens TypeScript de Request/Response consumidos simultaneamente pelo `frontend/` e pelo `backend/`. |
| `server.ts` & `api/index.ts` | **Adaptadores de Execução** | `server.ts` executa o servidor Express + Vite localmente/container; `api/index.ts` expõe o mesmo `backend/app.ts` como Serverless Function na Vercel (`vercel.json`). Zero duplicação de rotas. |

---

## 2. Árvore Completa do Projeto

```text
ciseb-gestao-e-planejamento-pedagogico/
├── backend/                              # [BACK-END] Servidor Express Unificado
│   ├── app.ts                            # Instância central Express (monta /api + tratamento JSON 404/500)
│   ├── config/
│   │   ├── firebaseAdmin.ts              # Inicialização resiliente do Firebase Admin SDK
│   │   └── gemini.ts                     # Cliente Google Gemini (@google/genai) + fallback de modelos
│   ├── middlewares/
│   │   └── requireAdminAuth.ts           # Validação de ID Token Firebase e perfil administrativo
│   ├── routes/
│   │   ├── index.ts                      # Roteador raiz de /api/*
│   │   ├── health.routes.ts              # GET /api/health
│   │   ├── admin.routes.ts               # POST/PATCH/DELETE /api/admin/accounts e reset-password
│   │   └── gemini.routes.ts              # POST /api/gemini/generate-plan e POST /api/gemini/chat
│   └── services/
│       └── pedagogicalFallback.service.ts # Contingência offline para Planos e Mentora MAG
│
├── shared/                               # [COMPARTILHADO] Contratos Front <-> Back
│   └── apiRoutes.ts                      # Constantes API_ROUTES e DTOs de requisição/resposta
│
├── frontend/                             # [FRONT-END] Aplicação Cliente React
│   ├── main.tsx                          # Bootstrap React DOM + filtros globais de erro WebGL/ResizeObserver
│   ├── App.tsx                           # Estado global de sessão, tema e navegação de telas (activeView)
│   ├── styles/
│   │   └── index.css                     # Tokens visuais CISEB, Tailwind CSS v4, Dark Mode e @media print
│   ├── config/
│   │   ├── env.ts                        # URLs públicas, chaves de localStorage e nomes de coleções
│   │   └── firebase.ts                   # Inicialização do Firebase Client SDK (Auth + Firestore)
│   ├── types/
│   │   └── index.ts                      # Modelos CisebSessionPlan, AuthUser, CisebEscola, constantes BNCC/ODS
│   ├── data/
│   │   ├── dres.ts                       # Diretorias Regionais de Educação (SEDUC/PA)
│   │   ├── cisebAccounts.ts              # Conta semente de monitoramento e helpers locais
│   │   └── unitSlides.ts                 # Slides de unidades do carrossel da tela de entrada
│   ├── services/
│   │   ├── api/                          # Comunicação HTTP Front-end -> Back-end (/api/*)
│   │   │   ├── httpClient.ts             # Wrapper seguro safeJsonFetch
│   │   │   ├── geminiApi.ts              # Chamadas para /api/gemini/generate-plan e /api/gemini/chat
│   │   │   └── adminAuthApi.ts           # Chamadas autenticadas para /api/admin/accounts/*
│   │   └── firebase/                     # Comunicação BaaS Front-end -> Firebase Auth & Firestore
│   │       ├── auth.service.ts           # Login Google SEDUC, vínculo com escola, perfil e logout
│   │       ├── firestore.service.ts      # Planos (CRUD em tempo real e histórico permanente), contas e dúvidas
│   │       ├── escolas.service.ts        # Catálogo canônico e sincronização da coleção escolas
│   │       └── admin.service.ts          # CRUD administrativo de professores e unidades + anti-duplicidade
│   ├── hooks/
│   │   └── useAuth.ts                    # Hook React de sessão autenticada
│   ├── lib/
│   │   └── utils.ts                      # Utilitário cn() de composição de classes
│   ├── components/
│   │   ├── layout/                       # Header.tsx, CisebLogo.tsx
│   │   ├── auth/                         # LoginScreen.tsx, LoginForm.tsx, CisebVisualCarousel.tsx, PasswordStrengthMeter.tsx
│   │   ├── hub/                          # Hub.tsx, ToolCard.tsx, DevelopmentModal.tsx
│   │   ├── planner/                      # SessionForm.tsx, FormStepper.tsx, ReportView.tsx
│   │   ├── monitoring/                   # MonitoringDashboard.tsx
│   │   ├── admin/                        # AdminManagementPanel.tsx
│   │   ├── modals/                       # AiCopilotDrawer, CurriculumGuideModal, HistoryDrawer, UnitSelectorModal, AccountManagerModal, ChangePasswordModal
│   │   └── ui/                           # bg-animate-button, direction-aware-tabs, edge-blur, ExpandableScreen, popover, texture-card
│   ├── assets/
│   │   └── images/                       # Avatar da MAG e diretório de fotos das unidades
│   └── legacy/                           # Componentes preservados desconectados do fluxo ativo (prontos para avaliação/design)
│
├── api/
│   └── index.ts                          # Adaptador Serverless da Vercel (reexporta backend/app.ts)
├── server.ts                             # Entrada Node local/produção (acopla backend/app.ts + Vite/dist)
├── firestore.rules                       # Regras de segurança do Cloud Firestore
├── firebase-applet-config.json           # Configuração pública do projeto Firebase Client
├── firebase-blueprint.json               # Esquema documental das entidades do Firestore
├── vercel.json                           # Rewrite de /api/* para /api/index.ts na Vercel
├── vite.config.ts                        # Aliases Vite (@ -> frontend, @shared -> shared, @backend -> backend)
└── tsconfig.json                         # Configuração TypeScript cobrindo todas as camadas
```

---

## 3. Mapa de Caminhos e Endpoints

### 3.1 Rotas HTTP do Back-end (`backend/routes/*` ↔ `shared/apiRoutes.ts`)

| Método | Caminho | Proteção | Arquivo Back-end | Consumidor Front-end |
|---|---|---|---|---|
| `GET` | `/api/health` | Pública | `backend/routes/health.routes.ts` | Diagnóstico de saúde |
| `POST` | `/api/gemini/generate-plan` | Pública | `backend/routes/gemini.routes.ts` | `frontend/services/api/geminiApi.ts` → `App.tsx` |
| `POST` | `/api/gemini/chat` | Pública | `backend/routes/gemini.routes.ts` | `frontend/services/api/geminiApi.ts` → `AiCopilotDrawer.tsx` |
| `POST` | `/api/admin/accounts` | `requireAdminAuth` | `backend/routes/admin.routes.ts` | `frontend/services/api/adminAuthApi.ts` → `auth.service.ts` |
| `PATCH` | `/api/admin/accounts/:id` | `requireAdminAuth` | `backend/routes/admin.routes.ts` | `frontend/services/api/adminAuthApi.ts` → `auth.service.ts` |
| `POST` | `/api/admin/accounts/:id/reset-password` | `requireAdminAuth` | `backend/routes/admin.routes.ts` | `frontend/services/api/adminAuthApi.ts` |
| `DELETE` | `/api/admin/accounts/:id` | `requireAdminAuth` | `backend/routes/admin.routes.ts` | `frontend/services/api/adminAuthApi.ts` → `auth.service.ts` |

### 3.2 Coleções Cloud Firestore (`firestore.rules` ↔ `frontend/services/firebase/*`)

| Coleção | Serviço Front-end | Finalidade |
|---|---|---|
| `escolas` | `escolas.service.ts` & `admin.service.ts` | Unidades escolares canônicas e cadastradas pela Administração |
| `accounts` | `auth.service.ts`, `admin.service.ts`, `firestore.service.ts` | Perfis institucionais SEDUC/PA vinculados às unidades (sem senhas) |
| `plans` | `firestore.service.ts` | Planos de Trabalho com histórico permanente no sistema |
| `perguntas` | `firestore.service.ts` | Registro de dúvidas e suporte enviadas pelos educadores |

---

## 4. Comandos e Execução

```bash
npm install        # Instala dependências e sincroniza package-lock.json
npm run lint       # Valida tipos e caminhos em todas as camadas (tsc --noEmit)
npm run dev        # Inicia Back-end Express + Front-end Vite em http://localhost:3000
npm run build      # Compila Front-end (dist/) + empacota servidor (dist/server.cjs)
npm run start      # Inicia o build de produção Node localmente
```

### Variáveis de Ambiente (`.env`)
Copie `.env.example` para `.env` e preencha conforme necessário:
- `GEMINI_API_KEY`: Chave da API Google Gemini no Back-end (caso ausente, o sistema opera automaticamente com o motor pedagógico de contingência offline).
- `FIREBASE_SERVICE_ACCOUNT_KEY`: JSON/Base64 da Service Account do Firebase Admin SDK para provisionamento no Firebase Auth.
- `VITE_MAG_EXTERNAL_URL`: Link externo opcional do botão flutuante "Conheça a MAG".
