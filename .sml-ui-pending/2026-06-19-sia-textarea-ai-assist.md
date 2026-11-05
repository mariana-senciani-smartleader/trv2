---
title: SIA Textarea · campo de texto com assistente de IA embutido
date: 2026-06-19
origin: módulo Metas (feat/metas-okr-v2) · campos de Descrição dos modais de OKR/KR/Ciclo/Check-in
author: Raphael + Claude
target: packages/components (@smartleader/ui) · promover a componente publicado (ex. SiaTextField / AiTextarea)
status: pendente · aplicar no sml-ui na primeira oportunidade
summary: textarea com SIA inline (placeholder + popover de ações Sugerido/Editar) só existe como componente local no módulo Metas; deveria ser DS
---

## Problema

Os campos de Descrição dos modais do módulo Metas (OKR, OKR de Time, Ciclo,
comentário de Check-in) precisam de um **assistente SIA embutido** no próprio
campo de texto, no padrão "Notion AI":

1. **Estado vazio** · placeholder com o sparkle da SIA: "✨ Escreva ou pressione
   a barra de espaço para a SIA".
2. **Ao pressionar espaço** no campo vazio · abre um popover com:
   - input livre "Peça algo para a SIA" + botão enviar (gradiente SIA);
   - menu **Sugerido** (Melhorar texto, Corrigir gramática, Traduzir para ›) e
     **Editar** (Mais longo, Mais curto, Mudar tom).
3. As ações simulam a geração streamando o texto no campo (previsão de texto).

Hoje o DS expõe `Sparkle` (ícone), `Sia`/`SiaProvider` (assistente global modal)
e os tokens `--sl-sia-*`, mas **não há** um campo de texto com assist inline.
O `SiaButton` do TopMenu é interno (não exportado).

## Solução local (Nutshell)

Construído como componente local ao módulo Metas:

- `src/modules/shared/metas/components/SiaTextarea.tsx`
- `src/modules/shared/metas/styles/sia-textarea.module.css`

Usa o `Sparkle` exportado do `@smartleader/ui` + os tokens `--sl-sia-*`
(`--sl-sia-accent-gradient`, `--sl-sia-bg-card`, `--sl-sia-bg-suggestion`,
`--sl-sia-text-*`, `--sl-sia-tone-violet/green`, etc · já carregados app-wide via
`@smartleader/ui/styles.css`). Dark mode coberto pelos próprios tokens.

Props:

```ts
interface SiaTextareaProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  context?: string; // nome do OKR/KR · alimenta a sugestão simulada
}
```

## O que falta no DS pra promover

- Publicar como componente (ex. `SiaTextField` / `AiTextarea`) em
  `packages/components`, reusando a infra real da SIA (`useSiaActions`,
  skills/streaming) no lugar da geração simulada (`buildSuggestion`).
- Submenu real de "Traduzir para" (lista de idiomas · hoje traduz direto pra EN).
- Trigger de re-abrir a SIA com texto já preenchido (hoje o atalho de espaço só
  dispara com o campo vazio, fiel ao print de referência).
- Estado de "gerando" mais rico (hoje é um streaming por typewriter).

Quando promovido, trocar os 5 consumidores do módulo Metas pelo componente do DS
e remover o local + este arquivo.
