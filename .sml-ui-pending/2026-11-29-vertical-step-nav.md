# Navegação vertical de etapas (section stepper)

**Origem:** editor de curso do Treinamento (`src/modules/admin/treinamento/course/editor/components/StepNav.tsx`), 29/11/2026.

## O que falta no DS

Uma lista vertical de etapas **navegável** (cada etapa é um botão que abre o
painel correspondente), com:

- marcador numerado e conector entre etapas;
- título + descrição curta por etapa;
- badge opcional por etapa (ex.: "Opcional");
- estado ativo (`aria-current="step"`), sem presumir ordem linear.

## Por que não serve o que existe

- `ProgressSteps` (orientation `vertical`) não tem clique por etapa e marca como
  concluídas todas as etapas antes da atual · num editor de navegação livre isso
  mostra etapas "feitas" que não foram feitas.
- `SideMenu` é o menu do app; o submenu só abre em popover de hover (mesmo motivo
  do `SetupMenu`, ver `2026-11-03-section-menu.md`).

## Proposta

`SectionStepper` com props `steps: { id, title, description?, badge? }[]`,
`value`, `onChange(id)` e, opcional, `status` por etapa (`complete | incomplete`)
pra quando o produto calcular completude. Ao entrar no pacote, o `StepNav` local
é substituído e removido.
