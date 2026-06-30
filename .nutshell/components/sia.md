---
title: SIA · Smartleader Inteligência Artificial
updated: 2026-05-10
author: Allan Mineiro
tags: [components, sia, ai, chat, modal, skills, specials, sml-ui]
related: [../../docs/sia-setup.md, ../../docs/sia-transcribe-server.md, ../conventions/sml-ui-sync.md]
---

# SIA · Smartleader IA

Modal de chat conversacional + ecossistema de skills · disparado pelo `onSiaClick` do TopMenu no `@smartleader/ui`. **Fase 3 do sync concluída em 2026-05-10** · a UI agora vive em `@smartleader/ui/specials/Sia/`. Nutshell mantém **só conteúdo de produto** (as 5 skills do Smartleader + bridge de transcribe).

> **Setup técnico e dependências de produção · [`docs/sia-setup.md`](../../docs/sia-setup.md)**
> **Servidor de transcrição (Whisper) · [`docs/sia-transcribe-server.md`](../../docs/sia-transcribe-server.md)**

## Visão geral

A SIA é uma persona única (não multi-agent) que ativa **skills** plugáveis · um modelo VS Code Extensions / ChatGPT GPTs adaptado pra gestão de pessoas. Cliente Smartleader tem 5 skills nativas curadas (Pesquisas Pulse, PDI Builder, Clima Analyzer, Feedback Coach, NR-1 Compliance) e pode criar skills custom com base de conhecimento própria (arquivos, URLs, APIs).

Cada mensagem usa um conjunto de skills decidido na hora · não há "skills ativas globais" persistentes. Skills entram na resposta via:

1. **Explicit** · `/slug` inline no texto (slash menu autocompleta) ou welcome chip
2. **Chat-history auto** · skills já usadas antes naquela conversa, se o keyword bater de novo
3. **Suggestion inline** · skills detectadas via keyword mas nunca usadas no chat · sistema pergunta antes
4. **Declined persistido** · skill recusada via "Continuar sem" não pergunta de novo no mesmo chat

## Separação pacote vs produto (importante)

| Camada | Onde vive | O que é |
|---|---|---|
| **Infra de UI** (modal, slash menu, persistência, voice, KB, dark/light, a11y) | `@smartleader/ui/specials/Sia/` | Design system · `<Sia />`, `<SiaProvider>`, `createWhisperTranscriber`, helpers, types |
| **Conteúdo de produto** (5 skills Smartleader, mapping moduleId → skills, prompts) | `src/config/siaSystemSkills.ts` (Nutshell) | Dados de domínio · refinar = editar este arquivo + deploy do Nutshell, zero bump do pacote |
| **Bridge de transcribe** (mock dev + real prod) | `src/config/siaTranscribe.ts` (Nutshell) | Liga `createWhisperTranscriber({url, authToken})` quando env vars setadas · senão mock canned |
| **Wiring Navigation** (currentModuleId pra welcome chips) | `src/contexts/SiaBridge.tsx` (Nutshell) | Componente bridge dentro do NavigationProvider · passa `activeModuleId` pro SiaProvider |

Refinar/substituir skills do produto Smartleader = editar `siaSystemSkills.ts` + deploy. Outros consumers futuros podem montar suas próprias skills sem mexer no pacote.

## Decisões de produto

### Por que ecossistema de skills em vez de multi-agent
Decisão tomada em conversa com Allan (2026-05-09). Multi-agent (Jarvis, SIA, custom) era o paradigma comum mas confuso · cada agent tem persona, troca de agent reseta contexto, etc. Skills tratam capacidades como plugins anexáveis · uma SIA persona que carrega o conhecimento do RH brasileiro e ativa skills sob demanda. Diferencia da ChatGPT genérica · "SIA é a IA que conhece seu time, ao contrário das genéricas que conhecem só o que você digita".

### Por que `/slug` é texto inline (não pill)
Decisão tomada em conversa com Allan (2026-05-10). Pill model travava o usuário em "skill ativa global" que persistia entre mensagens. Texto inline é natural · digita igual chat com colega, o `/comando` é parte do que está escrevendo. Slash menu COMPLETA o slug (`/p` → `/pdi `), não substitui · mantém o fluxo de digitação contínuo. Cada mensagem é independente, sem state pegajoso.

### Skills no Nutshell (não no pacote)
Decisão tomada na Fase 2/3 do sync (2026-05-10). `@smartleader/ui` é design system · skills da SIA são conteúdo de domínio. Pacote oferece só infra + helpers genéricos (`lookupSkill(id, system, custom)`, `combineInstalledSkills(custom, order, system)`, etc) que operam sobre arrays passados pelo consumer. Implicação prática · refinar uma skill é deploy do Nutshell, zero envolvimento do pacote.

### Skills custom · KB e LGPD
A KB tem 3 tabs (Arquivos, URLs, APIs) e hoje armazena só metadata (nome, tamanho, mime). Quando o backend de upload + ingestion estiver pronto, conteúdo dos arquivos vai pro VPC Smartleader · áudio e dados de KB nunca saem da infra do cliente. Importante pra LGPD em RH (dados sensíveis).

## Wiring crítico (lembrar disso)

```
main.tsx
  <ThemeProvider>...
    <NavigationProvider>
      ...
        <SiaBridge>          ← bridge interno · lê activeModuleId
          <App />
        </SiaBridge>
      ...

App.tsx
  <AppShell ... />
  <Sia />                    ← renderless wrapper do pacote
  <WhiteboardWelcomeModal />
  <DevFloatingBar />

AppShellConnector.tsx
  import { useSiaActions } from '@smartleader/ui';
  const { open } = useSiaActions();
  topMenu={{
    ...,
    onSiaClick: open,
  }}

SiaBridge.tsx
  <SiaProvider
    systemSkills={SMARTLEADER_SYSTEM_SKILLS}        // from siaSystemSkills.ts
    moduleToSuggestedSkills={MODULE_TO_SUGGESTED_SKILLS}
    suggestedPrompts={SUGGESTED_PROMPTS}
    fallbackWelcomeSkillIds={FALLBACK_WELCOME_SKILL_IDS}
    transcribeAudio={siaTranscribeAudio}            // from siaTranscribe.ts
    currentModuleId={activeModuleId ?? undefined}
  >
```

## Skills · convenções importantes

- **Nome de skill (UI label)** · pode ficar em português · user-facing
- **Slug** · sempre lowercase, kebab-case (`onboarding-rh` não `OnboardingRH`)
- **Trigger keywords** · lista ampla, case-insensitive, deve cobrir variações ("pdi" + "plano de desenvolvimento" + "competência")
- **Tone** · 5 cores fixas (`blue`, `green`, `orange`, `violet`, `gray`) · alinha com `--sl-sia-tone-*`
- **Details (markdown)** · usar h2 (`##`) pras 4 seções padrão · "O que essa skill faz", "Quando ativar", "Como ela responde", "Exemplos de prompt"
- **Custom skills** sempre `type: 'custom'`, `createdAt` + `updatedAt` em epoch ms

## Persistência

3 chaves localStorage independentes (versionadas) · gerenciadas dentro do pacote (`@smartleader/ui/specials/Sia/utils/storage.ts`):

| Chave | Versão | O que persiste | Reset on bump |
|---|---|---|---|
| `sl-sia-history-v1` | 2 | chats + messages + chatOrder | Sim · seed demo recarrega |
| `sl-sia-custom-skills-v1` | 1 | customSkills + customSkillOrder | Sim |
| `sl-sia-prefs-v1` | 1 | sidebarCollapsed | Sim |

Consumer pode sobrescrever com prop `persist` (6 funções load/save × 3 slices). Útil pra: testes (memory storage), prod (sync backend), embed (sem persistência).

## O que é mock e o que é real (estado atual)

| Funcionalidade | Estado |
|---|---|
| UI completa | Real |
| Persistência localStorage | Real |
| Multi-skill resolution | Real (regra completa de explicit + chatHistory − declined) |
| Gravação de voz (MediaRecorder + waveform) | Real |
| **Transcrição Whisper** | **Mock por padrão · liga via `VITE_SIA_TRANSCRIBE_URL`** |
| **LLM geração de resposta** | **Mock 100% · 3 templates canned + streaming via setInterval** |
| Detect de skills via keyword | Real (mas usando lista de triggerKeywords curada) |
| Auto-suggestion inline | Real |
| Attachments | Mock (só metadata) |
| KB ingestion / retrieval | Não implementado |
| Sync cross-device | Não implementado |
| Telemetria de feedback | Estado local apenas |
| **Rotinas · execução** | **Mock · `executeRoutine` do consumer gera Resultado de exemplo, `nextRunAt` calculado mas nada roda sozinho** |
| Rotinas · UI / persistência / detecção de intenção | Real (UI, localStorage `sl-sia-routines-v1`, detecção por palavra-chave) |

A grande pendência é o LLM real. Doc detalhada em `docs/sia-setup.md§2.2`.

## Rotinas (automações agendadas)

"Peça pra SIA uma vez, ela faz pra sempre." Automações que operam nos módulos (metas, feedback, desempenho, pesquisas, PDI, treinamento, recrutamento): geram relatório/resumo/lista, disparam lembrete (nudge) ou registram ação (log), numa frequência e horário. Mora **inteiramente dentro da SIA** (não é módulo · o Início não tem nada de rotinas) · entry "Rotinas" no rodapé do histórico + chip no welcome.

**Separação infra vs conteúdo** (igual às skills):
- **Pacote** (`@smartleader/ui`) · estado, view (`SiaRoutines`), card de criação de 4 campos (`SiaRoutineCreate`), card/detalhe/resultado, persistência versionada, helpers puros `nextRun` / `formatSchedule` / `detectRoutineIntent`.
- **Nutshell** (`src/config/siaRoutines.ts`) · `routineCatalogForRole(role)` (catálogo por módulo/role), `mockExecuteRoutine` (gera Resultado markdown por tipo), `recipientOptionsForRole`. Tudo scoped por `useProfile` no `SiaBridge`.

**Scoping por role** · admin (RH/C-level) opera no nível da empresa (destinatários `me/team/company/emails`), líder no time (`me/team/emails`), colaborador no individual (`me/emails`).

**Criação** · (1) card de confirmação a partir do chip "Criar rotina automática" ou da entry "Rotinas"; (2) detecção mock por palavra-chave no chat (ex "toda segunda me manda as metas atrasadas") oferece o card via barra de dica acima do input. NL real chega com o LLM.

**Props no `<SiaProvider>`** · `routineActionCatalog` (vazio/ausente esconde a feature), `executeRoutine`, `routineRecipientOptions`, `maxRoutinesSoftCap` (default 6 · só aviso, não bloqueia).

**Fronteira backend** (futuro) · scheduler/cron real, execução contra dados reais dos módulos, entrega por email (connectors), parsing NL por LLM, audit server-side, multi-tenant. Detalhe em `docs/sia-setup.md`.

## Risco / pegadinhas conhecidas

1. **`SiaBridge` precisa ficar dentro do NavigationProvider** · usa `useNavigation` pra extrair `activeModuleId`. Mover pra fora quebra
2. **Schema bump invalida histórico** · se o pacote bumpar shape de `SiaMessage` ou similar, payloads incompatíveis são descartados na hidratação · documentar em changeset
3. **Reduced-motion respeitado** · animações têm `@media (prefers-reduced-motion: reduce)` em todos os keyframes (waveform fica congelado, streaming cursor para, modal abre instantâneo)
4. **Mobile bloqueado abaixo de 1024px** · v2 task
5. **Tokens `--sl-sia-*`** · vêm do `@smartleader/ui/styles.css` (importado em `main.tsx`). NÃO duplicar em `tokens.css` local

## Próxima janela de evolução

Conforme `docs/sia-setup.md§5`:
- **P0**: LLM real (substituir mock canned), auth + multi-tenancy, rate limiting
- **P1**: KB ingestion + retrieval, citations inline, sync cross-device, telemetria, mobile responsive
- **P2**: Voice live transcript, syntax highlight, Cmd+K, marketplace, Pulso da Empresa
- **P3**: Voice contínuo, multi-modal (imagens), agentic actions

## Refinamento das 5 skills (fluxo simples)

Refinar/substituir skill = editar `src/config/siaSystemSkills.ts` + deploy do Nutshell. Tipos de mudança:

| Mudança | Trabalho |
|---|---|
| Editar `description` / `details` / `triggerKeywords` / `systemPromptHint` / `tone` | 1 linha no arquivo |
| Substituir skill (`id` diferente) | Troca o objeto · histórico antigo com skillId removida → `lookupSkill` retorna undefined → tag some elegantemente, mensagem persiste |
| Adicionar skill 6, 7, 8... | Append no array · aparece imediatamente, zero ação no pacote |
| Remover skill | Tira do array · graceful fallback |

Skills custom em chave de storage separada · totalmente isoladas das system.
