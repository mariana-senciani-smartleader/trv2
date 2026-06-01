---
title: Handoff Smartboarding · sessão 2026-05-28
date: 2026-05-28
author: Allan Mineiro
---

# Handoff · Smartboarding (2026-05-28)

Sessão longa de evolução do Smartboarding (admin) + criação de componentes Tier 1 no `@smartleader/ui` + 2 merges de PR do Uriel. **Nada commitado nem pushed em nenhum dos dois repos** · ambos `feat/onboarding`, ambos com mudanças locais aguardando OK do Allan.

## Estado git ao encerrar

**Nutshell · `feat/onboarding`:**
- Último commit: `2a81bb8 fix(nav): Smartboarding só no admin · acima do Smartapps · leader sem footer`
- Working tree: 23 arquivos modificados + 13 novos (lista completa em `git status`).
- `package.json` e `package-lock.json` modificados · provavelmente resíduo yalc · rodar `npm run setup:clean` antes de commitar.

**sml-ui · `feat/onboarding`:**
- Últimos commits do Uriel: `a406b3d fix: remove chat sidebar icon` + `c99029a feat: sia sidebar redesign` (mergeados em sessão; os merge-commits sumiram do log local · provável fast-forward externo).
- Working tree: 9 modificados + 2 novos (Alert/, Notification/).
- Dist atualizado já copiado pra `.yalc/@smartleader/ui/dist/` no Nutshell (workaround pro bug de self-inject do `yalc push`).

## Roadmap original · onde estamos

Iniciativa principal: **assinaturas digitais com valor probatório** dentro do processo de admissão digital. Plano original em `~/.claude/plans/c-users-allan-onedrive-rea-de-trabalho-fancy-glade.md`. 4 fases:

1. **Fase 1 · Fundação** (modelo TS + config admin) → **ENTREGUE** em sessão anterior. Refatorado nesta sessão · config migrou do item pro processo (por-público vs por-tipo).
2. **Fase 2 · Fluxo do colaborador (player)** → **NÃO INICIADA**. Substituir o canvas-toy de `digital-signature` pelo fluxo evidencial CPF + OTP + gesto.
3. **Fase 3 · Página pública `/validar/[envelope_id]`** → **NÃO INICIADA**.
4. **Fase 4 · Integração com backend real** → **NÃO INICIADA**.

Sequência revisada nesta sessão (com OK do Allan): **F2 (personal-fields) → F1 (Admissões) → Sign Phase 2**.

## O que esta sessão entregou

### Componentes Tier 1 novos no `@smartleader/ui`
- **Alert** (`packages/components/src/Alert/`) · 6 cores × floating/full-width, featured icon dual (quadrado default vs anéis outline coloridos), criado do Figma node 1130:81134. Catalogado no NutBook · categoria Feedback.
- **Notification** (`packages/components/src/Notification/`) · 5 tipos (icon × 5 cores · avatar · image · progress · none), toast com shadow-lg, do Figma node 1135:618. Substituiu o legacy `notification/`. Catalogado no NutBook.
- **CommunicationHub.compact** · nova prop opcional, esconde o `sidebarCard` wrapper e renderiza só o trigger. Trigger label default mudou de **"Conversar" → "Fale conosco"** (evita ambiguidade de chat interno).
- **Input** · placeholder font-size baixou de `text-md` (16px) → `text-sm` (14px) · normalização global de inputs.
- Merges dos PRs **#14 (Sia sidebar redesign)** e **#15 (Fix sia side)** do Uriel.

### Smartboarding admin · 2.5 evoluído
- **Title da aba renomeado** · "Processos de onboarding" → **"Onboarding & Admissão Digital"** (subtítulo "Sequência de itens que vai da admissão digital ao onboarding, aplicada por conjunto de cargos").
- **Config de assinatura migrada do item pro processo** · `OnboardingProcess.itemConfigs?: Record<itemId, ItemConfig>` (aditivo, sem migração). Editor de assinatura agora vive como sub-modal `lg` no `ProcessEditorModal`, ativado por botão Settings2 por item · cada processo carrega seu envelope (diretores vs coordenadores · públicos diferentes).
- **Item kind `personal-fields` ENTREGUE como oficial** · 11 campos canônicos (estado-civil, escolaridade, data-nascimento, sobre-mim, formação, experiências, idiomas, certificações, projetos, voluntariado, artigos). Registry, storage backfill, `PersonalFieldsConfigEditor` com chips toggle + instrução. Item oficial seedado em **Admissão Digital** (grupo movido pra esse após feedback).
- **`MediaPickerField`** · campo de vídeo (URL YouTube/Vimeo/MP4 ou upload local) com preview embedado. Só aparece pro kind `media-acknowledge` (helper `kindUsesMedia()`). Upload via `URL.createObjectURL` · session-only até backend.
- **`ItemPreview` (split modal)** · `ItemEditorModal` agora é split `1000px` (max-width override) · esquerda form, direita preview ao vivo do título com gradient nas palavras entre `*asterisco*`, body, kind pill, slot de mídia 16:9. Tornou o "destaque markdown" finalmente visível pro admin.
- **Click-to-edit em cards** · `ItemCard.body` e `ProcessCard.body` viraram `<button>` · clica abre o editor. Pencil dos actions removido (redundante).
- **`ResetConfirmModal` repurposed** · de "Resetar tudo" global pra reset por item. State `resetItemId` no `ItemsPanel`. Botão global de reset eliminado.
- **`DeleteConfirmModal` novo** · substitui `window.confirm` na exclusão de item custom · Modal DS warning destructive.
- **Tipo `ContractType` + `assignedContractTypes`** · 9 vínculos BR (CLT, PJ, Estagiário, Jovem aprendiz, Temporário, Trainee, Autônomo · RPA, Terceirizado, Sócio). Combina com `assignedRoles` via AND.
- **Seção "Quem recebe este processo"** · agrupa visualmente Cargos + Tipos de contrato no `ProcessEditorModal` (`role="group"` + bg-secondary + border + título + hint RH-friendly). Texto da seção: "Filtre por cargo e/ou tipo de contrato. Deixando um item vazio, ele vira universal. Exemplo: marcando 'Diretor' e 'CLT', só diretores CLT entram neste processo."
- **`MultiSelectField` local** · cópia do exemplo "Áreas de atuação" do NutBook (chips brand-tinted + checkboxes + "Selecionar todos" + search + Esc/click-fora). Stopgap até promoção formal a Tier 1 no `@smartleader/ui`. Aplicado em Cargos e Tipos de contrato.
- **Modais respiraram** · `ItemEditorModal` → `xl` + 1000px override (split). `ProcessEditorModal` → `xl` + form gap `2xl`. `ProcessItemPicker` → `xl`. Sub-modal de assinatura → `xl`. "Habilitado" removido visualmente do form do processo (campo `enabled` segue no draft com default `true`).
- **Flicker do ProcessItemPicker eliminado** · `open` do main modal agora permanente; sub-modais overlam sem hide-show.
- **Label "Subtítulo / instrução" → "Instrução ao Colaborador"** no ItemEditorModal.

## Memórias relacionadas (em `~/.claude/projects/.../memory/`)
- `project_smartboarding_signature.md` · roadmap 4 fases + decisão de config no processo
- `project_smartboarding_admittees.md` · sequência F2 → F1 → Sign Phase 2 + F2 entregue
- `project_alert_ds.md` · Alert Tier 1 + featured icon dual
- `project_notification_ds.md` · Notification Tier 1 + 5 tipos
- `project_smartbording.md` · contexto geral do módulo

## Próximos passos (ordem sugerida)

### 1. Higiene de commit (primeiro)
- `npm run setup:clean` no Nutshell · restaura semver do `@smartleader/ui` no `package.json` antes do commit (yalc resíduo).
- **sml-ui**: commitar localmente (Alert + Notification + CommunicationHub.compact + label "Fale conosco" + Input placeholder text-sm). Possivelmente bumpar versão + changeset · seguir convenção do repo.
- **Nutshell**: commitar em lotes lógicos (1: PanelHeader + CSS audit anterior; 2: Onboarding & Admissão Digital + remodelagem de config; 3: personal-fields + MediaPicker + ItemPreview; 4: click-to-edit + modais DS + delete modal; 5: ContractType + MultiSelectField + agrupamento). Push só com OK explícito.

### 2. F1 · Aba "Admissões" (próxima feature grande)
Plano resumido em `project_smartboarding_admittees.md`. Novo módulo dentro do Smartboarding admin · 3ª tab no `ModuleHeader` ("Processos · Itens · Admissões"). Nova entidade `Admittee`:
- Campos obrigatórios: nome, sobrenome, email, telefone, documento, cargo, área, líder direto, is-leader (flag), data de admissão.
- Opcionais: matrícula, unidade, diretoria, regional, turno, célula.
- Status: `aguardando` | `em-andamento` | `concluido` | `cancelado`.
- Convite: email (mock) OU link com hash (Web Crypto API + URL `/onboarding?invite=<hash>`).
- Persistência: chave separada `sl-smartboarding-admittees-v1`.
- Bloqueio conhecido: campo "líder direto com search" depende de Combobox Tier 1 ainda não criado no sml-ui · usar `MultiSelectField` local (já temos) ou esperar promoção.

### 3. Sign Phase 2 · player runtime
Trocar o canvas-toy de `digital-signature.tsx` pelo fluxo evidencial:
- Ler documento (PDF viewer)
- Validar CPF
- OTP mock via SMS/e-mail (Web Crypto gera 6 dígitos)
- Gesto de assinar (`useSignaturePad` reutilizado · cosmético, não probatório)
- Confirmação + persistência em `progress.data[stepId]`
- Renderer do `personal-fields` (consome `PersonalFieldsItemConfig.fields` que entregamos)
- Tornar `documents.tsx` config-driven (consome slots de `SignatureItemConfig.documents` quando aplicável)

### 4. Fase 3 · Página pública de validação
Rota nova `/validar/[envelope_id]` fora do player. Extrato com envelope hash, signatários mascarados, trilha de auditoria, selo "DOCUMENTO CERTIFICADO", QR. Referência: proof-path-lock.lovable.app.

## Pendências menores / tech debt declarado
- **MultiSelectField local** · cópia do NutBook; promoção formal a Tier 1 no `@smartleader/ui` requer yalc push + cleanup do self-inject.
- **MediaPickerField upload** · session-only (`URL.createObjectURL`). Persistência real precisa de servidor de mídia (Fase 4 ou backend dedicado).
- **Combobox/Select Tier 1** · ainda não existe no `@smartleader/ui` · P0 do backlog DS4 (ver `reference_ds4_audit.md`). Necessário pra campo "líder direto" da F1.
- **`mediaUrl` em outros kinds** · agora limpo pelo `kindUsesMedia()`, mas o player ainda não consome `mediaUrl` em lugar nenhum (`grep` retornou zero). Fica vivo no model esperando Sign Phase 2.
- **`enabled` do processo** · removido visualmente do form, segue no model com default `true`. Eventual UI de "ativar/desativar processo" pode entrar no `ProcessCard` (já tem toggle lá) ou aba Admissões.

## Comandos pra retomar
```bash
# nova sessão de chat
cd /home/allansmineiro/projetos/personal/smartleader-nutshell
npm run nutshell:wake     # sobe Nutshell 5173 + NutBook 6006
# ler memórias relevantes:
cat ~/.claude/projects/-home-allansmineiro-projetos-personal-smartleader-nutshell/memory/project_smartboarding_signature.md
cat ~/.claude/projects/-home-allansmineiro-projetos-personal-smartleader-nutshell/memory/project_smartboarding_admittees.md
cat .nutshell/handoffs/2026-05-28-smartboarding.md   # este arquivo
```
