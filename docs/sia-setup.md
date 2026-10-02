---
title: SIA · Setup técnico e dependências
last_updated: 2026-05-10
---

# SIA · Setup técnico

Documento de referência pra colocar a SIA em produção. Lista todas as variáveis de ambiente, integrações pendentes (LLM, transcrição, file upload, KB), pontos que são mock no MVP atual e checklist do que precisa antes do go-live.

> Para entender a UI/UX e decisões de produto, leia `.nutshell/components/sia.md`.
> Para detalhes do servidor Whisper, leia `docs/sia-transcribe-server.md`.

## Arquitetura · pacote vs produto

Desde 2026-05-10 (Fase 3 do sync com `@smartleader/ui`), a SIA está dividida em duas camadas:

| Camada | Onde vive | O que é |
|---|---|---|
| **Infra de UI** | `@smartleader/ui/specials/Sia/` | `<Sia />`, `<SiaProvider>`, `createWhisperTranscriber`, hooks (`useSia`, `useSiaActions`), helpers genéricos (`lookupSkill`, `combineInstalledSkills`...), types públicos. Atualizar = bump da lib |
| **Conteúdo de produto** | `src/config/siaSystemSkills.ts` | 5 skills Smartleader (PDI Builder, SmartCoach, Post Builder, FB Builder, Recognition Builder) + `MODULE_TO_SUGGESTED_SKILLS` + `SUGGESTED_PROMPTS`. Refinar = editar arquivo + deploy do Nutshell |
| **Bridge transcribe** | `src/config/siaTranscribe.ts` | Mock canned em dev · `createWhisperTranscriber({url, authToken})` quando `VITE_SIA_TRANSCRIBE_URL` setada |
| **Bridge Navigation** | `src/contexts/SiaBridge.tsx` | Wraps `SiaProvider` lendo `activeModuleId` do NavigationContext pra contextualizar welcome chips |

---

## 1 · O que está pronto (MVP)

Tudo abaixo já funciona com mocks · UI completa, persistência local, fluxos validados. Não precisa de backend pra testar local.

| Domínio | Status | Onde |
|---|---|---|
| Modal SIA completo · header, sidebar, chat, welcome, manager, edit/detail de skill | ✅ | `@smartleader/ui/specials/Sia/` |
| 5 system skills (PDI Builder, SmartCoach, Post Builder, FB Builder, Recognition Builder) com markdown rico de detalhes | ✅ | `src/config/siaSystemSkills.ts` (Nutshell) |
| Custom skills CRUD com KB (Arquivos, URLs, APIs · só metadata) | ✅ | pacote · `specials/Sia/components/skills/` |
| Slash menu `/skill` inline · completa o slug, mantém texto, multi-skill por mensagem | ✅ | pacote · `specials/Sia/components/input/` |
| Smart skill resolution · explicit + chat-history auto + decline persistido | ✅ | pacote · `specials/Sia/SiaProvider.tsx` |
| Auto-suggestion inline pra skills novas detectadas via keyword | ✅ | pacote · `specials/Sia/components/main/SiaSkillSuggestion.tsx` |
| Thinking steps animados durante geração | ✅ | pacote · `specials/Sia/components/main/SiaThinkingSteps.tsx` |
| Markdown rendering (h2/h3/h4, listas, bold, code inline, hr) com cursor de streaming | ✅ | pacote · `specials/Sia/components/main/SiaMarkdown.tsx` |
| Multi-skill messages · cada mensagem carrega skillIds próprio | ✅ | pacote · `specials/Sia/types.ts::SiaMessage` |
| Voice mode · MediaRecorder real, waveform real via AnalyserNode, append no input | ✅ | pacote · `specials/Sia/components/input/SiaInputRecording.tsx` |
| Attachments · file picker, metadata only (name/size/mime/kind) | ✅ | pacote · `specials/Sia/components/input/SiaInputAttachments.tsx` |
| Persistência localStorage (history v2, custom skills v1, prefs v1) | ✅ | pacote · `specials/Sia/utils/storage.ts` (override via prop `persist`) |
| Seed de demo (3 chats fake) na primeira abertura | ✅ | pacote · `specials/Sia/utils/seed.ts` (toggle via prop `seedOnFirstUse`) |
| Histórico · agrupar por data (Hoje/Ontem/7d/antigos), search, pin, delete | ✅ | pacote · `specials/Sia/components/sidebar/` |
| Sidebar collapse toggle · Cmd/Ctrl+B · 280px ↔ 60px com tooltip | ✅ | pacote · `specials/Sia/components/sidebar/` |
| Message actions hover · copy, regenerate, thumbs up/down, edit user msg | ✅ | pacote · `specials/Sia/components/main/SiaMessageActions.tsx` |
| Stop streaming via botão Stop pulse no input | ✅ | pacote · `specials/Sia/components/input/` |
| Smart auto-scroll · só segue se user está near-bottom (preserva leitura) | ✅ | pacote · `specials/Sia/components/main/SiaChat.tsx` |
| Dark + light mode em todos os surfaces | ✅ | pacote · `specials/Sia/styles/sia-tokens.css` (`--sl-sia-*`) |
| A11y · focus trap, ESC layered, aria-live, reduced-motion | ✅ | pacote · hooks `useFocusTrap`/`useEscapeKey` |
| Build + lint zero warnings | ✅ | `npm run build` + `npm run lint` |

---

## 2 · Dependências que precisam de backend

Itens que **funcionam em mock no dev** mas precisam de servidor real pra ir pra produção. Cada um tem env var configurável que o frontend já lê · zero código pra mudar quando o backend estiver no ar.

### 2.1 · Transcrição de voz (Whisper)

**Estado atual**: voz é gravada de verdade no browser via `MediaRecorder` + `AnalyserNode`, mas a transcrição faz mock (rotaciona 6 frases canned) se a env var não estiver configurada.

**Como ligar**:
```bash
# .env.local
VITE_SIA_TRANSCRIBE_URL=https://transcribe.smartleader.com/v1/audio/transcriptions
VITE_SIA_TRANSCRIBE_AUTH_TOKEN=seu-bearer-token  # opcional
```

**Servidor esperado**: API OpenAI-compat (multipart `file` + `model` + `language`, response `{ text: string }`). Implementações compatíveis prontas:
- `whisper.cpp` server · C++ leve, CPU-friendly
- `faster-whisper-server` · Python + Docker, GPU-ready, OpenAI-compat completo

Doc detalhada com setup step-by-step: **`docs/sia-transcribe-server.md`**

**Frontend**: bridge em `src/config/siaTranscribe.ts` (Nutshell) · usa o factory `createWhisperTranscriber({url, authToken})` exportado pelo `@smartleader/ui` quando a env var está definida, senão devolve um mock canned.

---

### 2.2 · LLM (geração de resposta) · ⚠️ PRINCIPAL TODO

**Estado atual**: respostas são **canned mock** · 3 variantes hardcoded em `getCannedResponse()` rotacionadas por número de skills (0/1/2+). Streaming token-by-token via `setInterval` simula latência.

**O que precisa pra produção**:
1. Endpoint LLM (próprio ou via OpenAI/Anthropic/Groq/Bedrock)
2. Env var `VITE_SIA_LLM_URL` + `VITE_SIA_LLM_AUTH_TOKEN` (a ser criada)
3. Endpoint de streaming compatível (SSE preferred · server-sent events)
4. Refactor de `runThinkingThenStream` pra `fetch` + ler stream em vez de `setInterval` mock
5. Passar contexto: histórico do chat + skills ativas + system prompts das skills + KB context (quando ingestion estiver pronto)

**Próximos passos sugeridos**:
- Definir provedor (Claude API, Groq Llama, self-hosted)
- Definir formato de stream (SSE com JSON chunks `{ delta: "..." }`)
- Definir como passar skill context · system prompt agregado a partir dos `systemPromptHint` das skills ativas + sumário dos detalhes em markdown
- Adicionar prop `generateResponse` no `SiaProvider` do pacote (`@smartleader/ui`) · consumer injeta a integração LLM, igual ao padrão de `transcribeAudio`
- Implementar a integração no Nutshell em `src/config/siaLLM.ts` (espelhando `siaTranscribe.ts`)

**Onde o mock vive hoje**:
- Pacote · `@smartleader/ui/specials/Sia/SiaProvider.tsx` · `getCannedResponse`, `tokenize`, `startStream` com `setInterval` 24ms
- Refactor pra LLM real é Fase 4 do sync · bump do pacote

---

### 2.3 · Upload + parse de arquivos (Knowledge Base)

**Estado atual**: o user clica "Selecionar arquivos" no modal de skill custom e o arquivo é selecionado · mas só armazenamos **metadata** (name, size, mime, kind). Nenhum byte de conteúdo sai do browser.

**O que precisa pra produção**:
1. Endpoint de upload (S3 presigned URL ou direto pro backend)
2. Worker de parse: PDF → texto, DOCX → texto, XLSX → tabela em texto, etc.
3. Embeddings (OpenAI/Voyage/local) + vector store (pgvector, Pinecone, Qdrant)
4. Endpoint de retrieval: dado o conteúdo da mensagem + skillId, retornar trechos relevantes pra injetar no prompt do LLM
5. Env var `VITE_SIA_UPLOAD_URL` + `VITE_SIA_RETRIEVAL_URL`

**Onde fazer hook** (refactor é Fase 4 do sync · bump do pacote):
- `@smartleader/ui/specials/Sia/components/skills/SiaSkillEditModal.tsx::handleFilesPicked` · adicionar upload depois de pegar metadata
- `@smartleader/ui/specials/Sia/SiaProvider.tsx::sendMessage` · antes de chamar LLM, fazer fetch de retrieval pra cada skill ativa (ou expor prop `retrieveContext` no SiaProvider e implementar no Nutshell)

---

### 2.4 · URLs e API endpoints (KB)

**Estado atual**: catalog only · user adiciona URL/API mas não há fetch/scrape/poll.

**Pra produção**:
1. Background job que faz scrape de URLs periodicamente, indexa
2. Connector framework pra APIs (config de auth, query, polling)
3. Mesmo retrieval endpoint da 2.3 cobre URLs+APIs depois de ingestão

---

### 2.5 · Sincronização cross-device (custom skills + history)

**Estado atual**: tudo em `localStorage` (`sl-sia-history-v1`, `sl-sia-custom-skills-v1`, `sl-sia-prefs-v1`). Cada browser/dispositivo do user tem dados separados.

**Pra produção**:
1. Backend de persistência (Postgres + RLS multi-tenant)
2. Sync pattern · last-write-wins inicialmente, CRDT se ficar problemático
3. Endpoint `GET/PUT /api/sia/history` + `/custom-skills` + `/prefs`
4. Estratégia de migração · primeira carga puxa do backend, depois fica local com sync background

**Onde fazer hook**:
- Sobrescrever via prop `persist` no `<SiaProvider>` (Nutshell · em `SiaBridge.tsx`) · passar 6 funções `loadHistory/saveHistory/loadSkills/saveSkills/loadPrefs/savePrefs` que chamam backend + cache local
- Estratégia recomendada · `loadX` retorna cache local imediato + dispara `pushFromBackend` async em background, próxima sessão fica com dados sincronizados

### 2.6 · Rotinas (automações agendadas)

**Estado atual**: frontend-first mock. A UI completa (criar/listar/editar/pausar/excluir/executar agora), a persistência (`localStorage` · `sl-sia-routines-v1`) e a detecção de intenção por palavra-chave no chat são reais. A **execução é mockada** · `executeRoutine` (Nutshell · `src/config/siaRoutines.ts` · `mockExecuteRoutine`) devolve um Resultado de exemplo em markdown; `nextRunAt` é calculado por `nextRun()` mas **nada roda sozinho** (não há scheduler). Catálogo de ações e destinatários são scoped por role via `useProfile` no `SiaBridge`.

**Pra produção**:
1. **Scheduler/cron real** · serviço que dispara as rotinas no `nextRunAt` (cron por tenant ou fila tipo BullMQ/Temporal) e grava cada execução
2. **Executor contra dados reais** · substituir `executeRoutine` por chamada ao backend que consulta o módulo (metas/clima/feedback/...) e monta o Resultado (provavelmente com LLM pra sumarização)
3. **Entrega por email/notificação** · quando `recipient.kind` ≠ `me`, enviar via connector (Gmail/M365) ou central de notificações · hoje só registra o Resultado no histórico
4. **Parsing NL real** · trocar `detectRoutineIntent` (heurística por keyword) por extração via LLM (ação + agenda + destinatário a partir da frase livre)
5. **Audit + multi-tenant** · log server-side de quem criou/rodou o quê, RLS por empresa

**Onde fazer hook**:
- Props no `<SiaProvider>` (Nutshell · `SiaBridge.tsx`) · `routineActionCatalog` (catálogo filtrado por role), `executeRoutine` (troca o mock pelo executor real), `routineRecipientOptions`, `maxRoutinesSoftCap`
- Persistência das rotinas entra no mesmo `persist` override quando o backend existir (hoje usa o default localStorage)

---

## 3 · Variáveis de ambiente (consolidado)

Tudo configurável via `.env.local` (não comitado) ou `.env` em produção.

| Variável | Status | Uso |
|---|---|---|
| `VITE_STORYBOOK_URL` | Existente | Storybook do sml-ui (não relacionado a SIA) |
| `VITE_SIA_TRANSCRIBE_URL` | Pronta pra usar | Endpoint Whisper · doc em `docs/sia-transcribe-server.md` |
| `VITE_SIA_TRANSCRIBE_AUTH_TOKEN` | Pronta pra usar | Bearer token opcional pro Whisper server |
| `VITE_SIA_LLM_URL` | **TODO criar** | Endpoint LLM streaming (SSE) |
| `VITE_SIA_LLM_AUTH_TOKEN` | **TODO criar** | Bearer token LLM |
| `VITE_SIA_UPLOAD_URL` | **TODO criar** | Endpoint upload de arquivos KB |
| `VITE_SIA_RETRIEVAL_URL` | **TODO criar** | Endpoint retrieval (KB query) |
| `VITE_SIA_SYNC_URL` | **TODO criar** | Endpoint sync de custom skills + history |

Template completo está em `.env.example`.

---

## 4 · Checklist de produção

Antes de habilitar a SIA pra usuários reais, garantir todos os itens:

### Infraestrutura
- [ ] Servidor Whisper provisionado (whisper.cpp ou faster-whisper) com CORS pro domínio Smartleader
- [ ] Servidor LLM com streaming SSE configurado · provedor decidido
- [ ] Storage de arquivos (S3/equivalente) com lifecycle policy
- [ ] Vector store provisionado (pgvector ou managed)
- [ ] Worker de ingestão (parse + embed) rodando em fila
- [ ] Backend de sync (Postgres + endpoints) deployado

### Frontend (sem código novo, só env)
- [ ] `.env.production` com todas as VITE_SIA_* setadas
- [ ] Build de produção testado contra os endpoints reais
- [ ] Smoke test de fluxo completo: mic + skill + send + stream + persist
- [ ] Verify que o mock de Whisper desligou (env URL setada)
- [ ] Verify que o mock de LLM desligou (URL setada) · só após substituir mock em `SiaProvider`

### Segurança / LGPD
- [ ] Audio nunca sai do VPC Smartleader (Whisper hospedado interno)
- [ ] LLM provider tem DPA / contrato de não-treinamento (se externo) OU é self-hosted
- [ ] Custom skills custom KB · isolation por empresa garantida (RLS no Postgres + bucket separado)
- [ ] Audit log de queries SIA · quem perguntou o quê quando (compliance interno)
- [ ] Rate limiting · proteção contra abuse (por user/empresa)

### Qualidade
- [ ] Skill prompts testados com LLM real · respostas batem com persona
- [ ] Latência aceitável (P95 < 8s pra primeira resposta com retrieval)
- [ ] Custos por usuário estimados (~R$X/mês esperado)
- [ ] Fallback graceful · se LLM cair, mostrar erro claro · não quebrar app
- [ ] Telemetria · trackar uso de skills, satisfação (thumbs up/down já está no estado local · só precisa enviar pro backend)

### UX
- [ ] Onboarding · primeira abertura mostra welcome chips contextualizados ao módulo ativo
- [ ] Custom skill creation tutorial · video curto ou tooltip cards
- [ ] Empty states · sem skills custom, sem chats, sem resultados de busca
- [ ] Mobile · validar (atualmente bloqueado em telas < 1024px · v2)

---

## 5 · Roadmap de evolução

Pendências organizadas por prioridade:

### P0 · Bloqueia produção
1. **LLM real** · substituir mock canned por endpoint streaming. Item 2.2 acima.
2. **Auth + multi-tenancy** · saber qual usuário/empresa está mandando a request
3. **Rate limiting + monitoring** · prevenção de abuse + observability básica

### P1 · Diferenciadores
1. **KB ingestion pipeline** · upload + parse + embed + retrieval. Item 2.3
2. **Citations / tool calls** · resposta cita "consultou skill X · dados de pesquisa Y" com link
3. **Sync cross-device** · skill custom criada no laptop aparece no celular. Item 2.5
4. **Telemetria de feedback** · thumbs up/down vai pro backend, alimenta avaliação de qualidade
5. **Mobile responsive** · atualmente bloqueia abaixo de 1024px

### P2 · Polimento
1. **Voice mode com transcript live** · stream parcial enquanto fala (não só após confirm)
2. **Markdown render com syntax highlight** · code blocks com cores via Shiki (lazy load)
3. **Cmd+K global** · search cross-chat, comandos rápidos
4. **Skill marketplace** · skills curadas pela comunidade Smartleader
5. **Pulso da Empresa** · welcome state com resumo proativo ("3 alertas pra você hoje")

### P3 · Futuro
1. **Voice mode contínuo** · "fala e escuta" sem botão
2. **Multi-modal** · imagens, screenshots → SIA descreve/analisa
3. **Agentic actions** · "crie a pesquisa pra mim" · SIA executa via APIs do produto

---

## 6 · Onde encontrar o quê

### Pacote `@smartleader/ui` (infra de UI)

```
specials/Sia/
├── Sia.tsx                   # Renderless wrapper · monta modal quando isOpen
├── SiaProvider.tsx           # Provider · aceita systemSkills, transcribeAudio, etc
├── SiaContext.ts             # Split state/actions/config contexts
├── siaReducer.ts             # Pure reducer
├── types.ts                  # Public types · SiaSkill, SiaMessage, etc
├── components/               # SiaModal, sidebar/, main/, input/, skills/, shared/
├── hooks/useSia.ts           # useSia, useSiaState, useSiaActions, useSiaConfig
├── utils/
│   ├── skills.ts             # lookupSkill, combineInstalledSkills, etc · operam sobre arrays
│   ├── whisper.ts            # createWhisperTranscriber factory
│   ├── audioCapture.ts       # MediaRecorder + AnalyserNode wrapper
│   ├── storage.ts            # localStorage persist (override via prop `persist`)
│   ├── seed.ts               # 3 chats fake (toggle via prop `seedOnFirstUse`)
│   ├── dateGroup.ts          # Group por Hoje/Ontem/7d/antigos
│   └── attachments.ts        # MIME → kind, format size, generateImageThumbnail
└── styles/sia-tokens.css     # Variáveis --sl-sia-* (light + dark) · injetadas via styles.css
```

### Nutshell (conteúdo de produto + bridges)

```
src/
├── config/
│   ├── siaSystemSkills.ts    # 5 system skills Smartleader + module mapping + prompts
│   └── siaTranscribe.ts      # Bridge transcribe · createWhisperTranscriber + mock dev
├── contexts/
│   └── SiaBridge.tsx         # Wraps SiaProvider lendo activeModuleId do NavigationContext
├── components/layout/
│   └── AppShellConnector.tsx # Consome useSiaActions do pacote · onSiaClick={open}
├── main.tsx                  # Monta <SiaBridge><App /></SiaBridge> dentro do NavigationProvider
└── App.tsx                   # <Sia /> top-level (renderless wrapper do pacote)

docs/
├── sia-setup.md              # Este arquivo
└── sia-transcribe-server.md  # Setup detalhado do servidor Whisper

.nutshell/
└── components/
    └── sia.md                # Memória do projeto · contexto, decisões, links
```
