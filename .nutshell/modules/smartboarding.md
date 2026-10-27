---
title: Smartboarding · onboarding fullscreen + configurador admin
updated: 2026-05-16
author: Allan Mineiro
tags: [modules, onboarding, smartboarding, sia, assessment, nr-1, admin-config]
related: [components/smartboarding.md, components/sia.md, product/mantras.md]
---

# Smartboarding

Experiência fullscreen de onboarding inspirada em Notion, Airbnb e Nubank · word-reveal blur estilo Natural AI (Gleb Kuznetsov) + Apple HIG easing + paleta cósmica violet→magenta→laranja + Fraunces serif no título.

## Por que existe

Dois fluxos distintos que o produto resolve:

1. **Admin novo** · coleta dados básicos da empresa + tour rápido da ferramenta (fase 2.5, ainda não entregue)
2. **Colaborador / Líder novo** · admissão digital (foto, docs, assinatura, termos) + cultura (time/CEO/missão/valores) + assessment (Big Five, comunicação) + compliance (NR-1) + acessos

**Configurador Admin (Fase 2.5, evolução 2026-05-16)** · admin Smartleader monta processos de onboarding por cargo/grupo. Estrutura em 2 abas via `ModuleHeader` com `tabs` ·

- **Processos** · admin cria fluxos nomeados ("Vendedores", "Gerentes") com sequência ordenada de items + roles atendidos (vendedor, sdr, gerente, ...) + toggle enabled. Player resolve qual processo rodar pelo `useProfile().role` do colaborador · fallback pra processo `assignedRoles: ['*']` (universal).
- **Itens** · catálogo agrupado em "Admissão Digital" e "Onboarding" · admin cria instâncias de tipos (documento/checklist/treinamento/missão-visão-valores/CEO/time/assinatura/termos/acessos/personalidade/comunicação/pulso/fechamento) com title/body/mediaUrl/config próprios. 13 items oficiais são pré-cadastrados a partir do CANONICAL_STEPS · editáveis em texto e config · não-deletáveis (admin pode restaurar default).

Migração transparente de `sl-onboarding-overrides-v1` (single-flow) pra `sl-smartboarding-v1` (catálogo + processos) · primeiro load roda migrador que monta processo "Padrão" universal preservando o fluxo legacy.

## Por que standalone (não modo da SIA)

Decisão de produto · Smartboarding nasce em `src/modules/shared/onboarding/`, não toca em `@smartleader/ui` agora. Se precisar usar voz/persona da SIA depois, chama como extensão dentro · não como container. Promove pro pacote em fase posterior, depois que API estabilizar.

## Posicionamento estratégico

Deep research de 18 players globais + BR (BambooHR, Workday, Enboarder, Gupy, Sólides, TOTVS RH, Feedz, Lattice etc.) levantou onde Smartleader pode diferenciar. Sem nada disso bloquear MVP · serve como bússola pra fase 2 e contrato de dados:

1. **Big Five > DISC** · Sólides já domina DISC no BR. DISC tem validade psicométrica fraca. Posicionar Smartleader como "DISC sem pseudo-ciência" com TIPI/IPIP-NEO traduzido pra leigo é a diferenciação científica natural.
2. **NR-1 nativo** · vigência punitiva 2026-05-26 · nenhum player BR amarrou pulse NR-1 ao onboarding como step de admissão. Continuidade natural de `psicossocial (NR-1)` em pesquisas.
3. **MBTI e Eneagrama ficam fora** · pseudociência (APA Delphi · ~75% test-retest divergente em MBTI). Não legitimar.
4. **Configurador AI conversacional** · só Enboarder (global) tem. SIA é candidato natural pra fase 3 ("monta um onboarding pra vendedor SDR" → SIA propõe fluxo).
5. **Conditional logic CLT/PJ/estagiário/aprendiz** · raro em players BR · oportunidade.
6. **WhatsApp nativo BR** · vetor real (Sólides/Gupy usam superficialmente) · ninguém faz profundo.
7. **Buddy com workflow próprio** · maioria atribui mentor mas não orquestra. Enboarder começou, ninguém BR.
8. **Métricas de engajamento do onboarding** · maioria mede compliance · falta sentiment/tempo/qualidade.

## Step Type Library (taxonomia · 13 categorias)

Base do configurador admin (fase 2). Cada step type tem `kind` que o player renderiza com componente próprio. Marcador 🟢 MVP / Fase 2 entregue · 🟡 Fase 3 · ⚪ Fase 4+.

### 1 · Coleta de dados
- 🟢 `data-form` · form genérico configurável

### 2 · Documental
- 🟢 `document-upload` · upload simples
- 🟡 `document-upload-validated` · OCR + RFB/INSS/eSocial · diferencial BR
- 🟡 `document-photo-capture` · selfie com doc · reaproveita `useCamera`

### 3 · Assinatura legal
- 🟢 `digital-signature` · canvas pen · dataURL
- 🟡 `e-signature-doc` · ClickSign/D4Sign/DocuSign

### 4 · Compliance & saúde ocupacional
- 🟢 `terms-acknowledge` · checkbox + timestamp (LGPD, conduta, anti-assédio)
- 🟢 `psychosocial-pulse` · NR-1 inicial · `dataVisibility: 'rh-only'`
- 🟡 `policy-quiz` · valida que leu+entendeu política
- 🟡 `aso-upload` · atestado saúde ocupacional
- ⚪ `esocial-registry` · registro automático eSocial

### 5 · Aprendizado
- 🟢 `training` · admin pick trilhas/treinamentos · player com modal de detalhes + placeholder pra integração com janela full do módulo Treinamento existente (Fase 2 · 2026-05-16)
- 🟡 `video-lesson` · vídeo + tracking + quiz opcional
- 🟡 `learning-path-link` · link/embed LMS interno
- 🟡 `read-and-acknowledge` · doc longo com checkpoint
- ⚪ `external-course-redirect` · Coursera/Alura/Udemy com tracking

### 6 · Cultural
- 🟢 `media-acknowledge` · vídeo/imagem/texto + acknowledge
- 🟡 `values-quiz` · cenários com dilemas (rebranded como "values alignment")
- ⚪ `culture-tour-interactive` · jornada gamificada

### 7 · Social
- 🟢 `team-roster` · grid de avatares
- 🟡 `meet-the-team-interactive` · perfis clicáveis + fun facts
- 🟡 `buddy-pairing` · mentor + agenda semana 1/2/3 · diferencial
- 🟡 `intro-message` · colaborador grava vídeo/áudio curto

### 8 · Administrativo (IT/equipamento)
- 🟢 `access-info` · texto com links/credenciais
- 🟢 `checklist` · RH lista processos · colaborador marca um por um · avança quando todos checados (Fase 2 · 2026-05-16)
- 🟡 `it-provisioning-checklist` · checklist específico pra TI
- ⚪ `scim-sso-auto-provision` · SCIM/Okta
- ⚪ `device-shipping-tracking` · rastreio do laptop

### 9 · Assessment / pulso
- 🟢 `personality-snapshot` · Big Five mini (TIPI 10 itens) · radar 5 dimensões
- 🟢 `communication-style` · 6 cenários · 4 estilos
- 🟡 `leadership-style` · Hersey-Blanchard ou Goleman · só pra cargos com gestão
- 🟡 `competency-self-assessment` · Likert 1-5 em rubrica Dreyfus
- 🟡 `strengths-self-report` · VIA Character Strengths (gratuito · sem licença)
- 🟡 `pulse-check` · 1-3 perguntas Likert · dias 7/30/60/90
- ⚪ `enps-survey` · eNPS new hire

### 10 · Agendamento
- 🟡 `schedule-meeting` · 1:1 com gestor/buddy/RH · integra Google/Outlook
- 🟡 `welcome-lunch` · convite + RSVP
- 🟡 `checkin-30-60-90` · pontos de contato pré-agendados

### 11 · Tarefa de stakeholder (não-colaborador)
- 🟡 `task-for-manager` · líder direto · preparar welcome, metas iniciais
- 🟡 `task-for-rh` · benefícios, plano
- 🟡 `task-for-it` · acessos, equipamento
- 🟡 `task-for-finance` · cadastro bancário, vale-transporte

### 12 · Nudge multi-canal
- 🟡 `email-nudge`
- 🟡 `push-nudge`
- ⚪ `whatsapp-nudge` · diferencial BR
- ⚪ `sms-nudge` · fallback

## Steps canônicos do MVP (13)

1. `welcome` · saudação personalizada com nome
2. `your-photo` · foto via câmera ou upload
3. `mission-vision-values` · missão, visão e 5 valores Smartleader
4. `meet-the-ceo` · quote do CEO (opcional)
5. `meet-the-team` · grid de 8 perfis (opcional)
6. `documents` · upload de RG/CPF + comprovante de residência + CTPS
7. `digital-signature` · canvas pen
8. `terms-of-acceptance` · 3 checkboxes (LGPD, conduta, anti-assédio)
9. `personality-snapshot` · TIPI 10 itens + radar Big Five (opcional)
10. `communication-style` · 6 cenários (opcional)
11. `psychosocial-pulse` · 5 itens Likert NR-1 (opcional · `rh-only`)
12. `access-instructions` · 5 sistemas com links (opcional)

Depois do MVP entraram `personal-fields` ("Conta um pouco sobre você") e, em
27/10/2026, `profile-complement` (kind `custom-fields`): os campos
personalizados da empresa que o colaborador pode editar, apresentados como
continuação de "Sobre você". Detalhes em `setup-custom-fields.md`.
13. `wrap-up` · resumo + finalizar

## Roadmap por fase

| Fase | Foco |
|---|---|
| 🟢 MVP (este entregue) | Player do colaborador · 13 steps canônicos · 3 micro-assessments showcase |
| 🟡 Fase 2 | Configurador admin (admin monta fluxo, edita textos, liga/desliga steps) + ~25 step types adicionais (OCR · LMS · buddy workflow · multi-stakeholder · agendamento · nudge) |
| ⚪ Fase 3+ | Step types enterprise · SCIM · eSocial · WhatsApp nativo · SIA monta fluxo via prompt |

O contrato `OnboardingStepDef.kind: OnboardingStepKind` é open string union · novos step types entram sem refactor.

## Trigger

MVP usa botão `GraduationCap` na `DevFloatingBar` (dev-mode). No produto final será detecção de 1º login + retomar até completar.

## Privacidade do psychosocial-pulse

NR-1 obriga proteger anonimato e impedir retaliação. Step marca `dataVisibility: 'rh-only'` no contrato. Backend real precisa garantir isolamento · não exibir ao colaborador. Resultado individual fica reservado ao RH/SESMT · análises agregadas pro PGR.

## Mantras filtrados

Validado contra `.nutshell/product/mantras.md`:

- ✅ Time to value · 13 steps, dos quais 6 opcionais · colaborador pode pular pra concluir em <3 min
- ✅ Fluxo > estética · scroll guiado, typing dá ritmo, foco em avançar
- ✅ Botão único · cada step tem 1 CTA primário · skip/voltar são secundários
- ✅ UX invisível · sem barra de progresso intrusiva (4px, fina)
- ✅ Cuida do destinatário · psychosocial-pulse não mostra resultado pra evitar autoestigma

## Riscos / unknowns

- **`getUserMedia` em http://localhost** · alguns browsers bloqueiam câmera · fallback `<input capture>` cobre
- **localStorage 5MB** · foto/docs/signature como base64 podem estourar · MVP guarda metadata + thumbnail · backend real depois
- **TIPI tradução PT-BR** · adaptação simples · validação rigorosa fase 2 com aval de RH-cientista
- **Conteúdo Smartleader** · CEO, valores, time são placeholders/aproximações · Allan revisa antes de prod
