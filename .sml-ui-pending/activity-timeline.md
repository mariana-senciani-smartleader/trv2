# ActivityTimeline · log de atividades genérico

**Componente:** `ActivityTimeline` (novo)
**Pedido por:** Bruno, revisão do PR #102 (21/10/2026) · "vamos fazer no sml-ui"

## Por quê

Hoje há dois logs de atividade locais no Nutshell, com o mesmo desenho e código separado:

1. **Histórico do plano de ação** · `src/modules/shared/surveys/components/action-plan/ActionPlanHistory.tsx`
   (aba "Histórico" do modal do plano, card 86ajjn4zq). Lista do mais recente pro mais antigo, cada
   linha com avatar e nome de quem fez (selo "Desligado(a)" se saiu da empresa), a frase com as partes
   importantes em negrito (atividade, %, pessoas, datas) e data/hora. Linhas do sistema ("Plano
   concluído") sem avatar. Filtro por pessoa (`Select`) no topo e estado vazio.
2. **Histórico das indicações** (#98) · `src/modules/shared/indications/components/IndicationsHistory.tsx`,
   `historyButton`: popover com "Histórico de {nome}" e uma lista de eventos (Indicou, Aceitou,
   Rejeitou, Desfez...) com quem fez e quando.

O `ContentActivityTimeline` do DS não serve: os tipos de evento são fixos da Universidade
(`VersionActivityType`), agrupa por semana e o autor é texto.

## API sugerida

```ts
interface ActivityTimelineItem {
  id: string;
  at: Date | string;                 // quando
  actor?: {                          // ausente = linha do sistema
    name: string;
    avatar?: ReactNode;              // ou src/initials do Avatar
    badge?: ReactNode;               // ex.: "Desligado(a)"
  };
  content: ReactNode;                // frase, com <strong> onde importa
  icon?: ReactNode;                  // opcional, por tipo de evento
}

interface ActivityTimelineProps {
  items: ActivityTimelineItem[];     // já na ordem de exibição
  formatTime?: (at: Date | string) => string;
  density?: 'comfortable' | 'compact';  // modal x popover
  empty?: ReactNode;
  toolbar?: ReactNode;               // slot do filtro (pessoa, tipo)
  title?: ReactNode;
}
```

A ordem e o filtro ficam com o consumidor (regras de negócio: no plano, "Plano concluído" aparece
acima do check que o causou · `historyForDisplay` em `rules/action-plan-history.ts`).

## Ao publicar

Trocar a lista de `ActionPlanHistory` e a do `historyButton` das indicações pelo `ActivityTimeline`,
mantendo as regras de texto e ordem onde estão.
