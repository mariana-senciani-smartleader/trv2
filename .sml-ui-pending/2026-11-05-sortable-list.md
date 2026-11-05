---
date: 2026-11-05
target: packages/components/src/SortableList/ (novo)
summary: Lista reordenável por arrastar · o DS não tem nenhuma, e as quatro do Nutshell já são o mesmo bloco copiado, com os mesmos números
---

## Por quê

Sempre que a **ordem é o dado** · a ordem em que as opções de um campo aparecem
no perfil, a ordem dos tópicos e das perguntas de um roteiro, a ordem das etapas
de um workflow · a tela precisa de uma lista que se reordena arrastando. O DS
não tem nenhuma, então cada módulo monta a sua em cima do `@dnd-kit` direto.

Hoje são quatro implementações com o mesmo miolo:

| Onde | O que reordena |
|---|---|
| `recrutamento/.../NewStageModal/RoteiroBuilder.tsx` | tópicos e perguntas |
| `recrutamento/.../Workflow/WorkflowFilledView/` | etapas do workflow |
| `treinamento/universidade/.../canvas/SectionsRailPanel.tsx` | seções da trilha |
| `setup/custom-fields/.../FieldEditorSections.tsx` (#112) | opções de resposta |

As quatro repetem o mesmo bloco, com os mesmos números: `DndContext` + `SortableContext` +
`verticalListSortingStrategy`, os dois sensores (`PointerSensor` com
`activationConstraint: { distance: 6 }` e `KeyboardSensor` com
`sortableKeyboardCoordinates`), os dois modificadores
(`restrictToVerticalAxis`, `restrictToParentElement`), o `style` com
`CSS.Transform.toString(transform)` e opacidade de 0.55 na linha arrastada, e
uma alça própria com `cursor: grab` / `touch-action: none` · porque não há
botão do DS que receba os `listeners` do dnd-kit e mude o cursor sem override.

Repetido assim, cada cópia decide sozinha o que deveria ser do DS: a marca da
alça (as do Recrutamento e da Universidade usam `menu-01`, que é o ícone de
menu, por não haver nome pro desenho certo · ver
`2026-10-25-icon-nomes-faltando.md`), a área clicável dela, o
que a linha faz enquanto é arrastada, e se dá pra reordenar pelo teclado · que
é a parte que mais se perde numa reescrita.

## Status

**Não aplicado** no `../sml-ui`. O #112 tem a alça e os estilos locais em
`custom-fields/components/FieldEditorSections.module.css` (`.dragHandle`), e as do
Recrutamento e da Universidade continuam nelas.

## Proposta

Um componente que cuida do arrasto e deixa a linha com quem usa · a lista de
opções do #112, por exemplo, tem número de posição, campo de texto e lixeira, e
nada disso é assunto do DS.

```tsx
export interface SortableListProps<T> {
  items: T[];
  /** Identidade estável de cada item · nunca o índice. */
  getId: (item: T) => string;
  /** Nova ordem já aplicada · quem usa só grava. */
  onReorder: (items: T[], from: number, to: number) => void;
  /** `handle` recebe os props da alça; renderizar `<SortableList.Handle {...handle} />`. */
  renderItem: (item: T, index: number, state: SortableItemState) => ReactNode;
  /** Default "vertical". */
  axis?: 'vertical' | 'horizontal';
  disabled?: boolean;
  /** Nome acessível da lista, pro anúncio do teclado. */
  'aria-label'?: string;
}

export interface SortableItemState {
  dragging: boolean;
  handle: SortableHandleProps;
}
```

Com `SortableList.Handle` publicado junto: a alça é o pedaço que não dá pra
montar fora do pacote sem override, porque precisa do `cursor: grab`, do
`touch-action: none` e do foco visível no mesmo lugar que os outros botões.

Dois cuidados que as implementações atuais já aprenderam e deveriam vir de
fábrica:

- **Id estável, nunca o índice.** No #112 a lista gravada é `string[]` (texto
  puro), então o editor mantém uma lista de ids paralela, só de UI
  (`useFieldEditor.optionIds`), para não reordenar pelo índice nem pelo texto ·
  que repete enquanto está sendo digitado. Quem usa o componente com dado sem id
  vai cair no mesmo problema, então vale dizer isso na doc.
- **Teclado de verdade.** Alça focável, espaço pega, setas movem, espaço solta,
  Esc cancela · e o anúncio em `aria-live` dizendo a posição nova, em português.
  De fábrica o dnd-kit anuncia em inglês lendo o id da linha ("Draggable item
  option-1 was moved over droppable area option-2"); o #112 passa `announcements`
  e `screenReaderInstructions` próprios, e nenhuma das outras três passa.
- **Dentro de modal, o Esc tem dono.** Com um item pego, o Esc é do arrasto; o
  modal do DS, que também escuta o Esc no `document` e foi registrado antes,
  fecha e leva o formulário junto. O #112 resolve com `closeOnEscape={false}`
  enquanto dura o arrasto, o que só funciona porque o `Modal` tem essa prop · um
  `SortableList` do DS deveria resolver isso sozinho, ou ao menos dizer na doc.
- **Rolagem engole a primeira seta.** Quando a posição de destino cai fora da
  faixa central do contêiner que rola, o `KeyboardSensor` rola e **retorna sem
  mover**. Num formulário comprido, como o editor de campo, isso é a regra, não a
  exceção: a seta parece não fazer nada. Dois ajustes tiram quase todo o efeito ·
  `scrollBehavior: 'auto'` no sensor (o 'smooth' de fábrica faz o dnd-kit remedir
  no meio da animação) e levar a linha pega pro meio no `onDragStart`. Ambos
  deveriam ser o default do componente.

Referência de comportamento: `RoteiroBuilder.tsx` (duas listas irmãs, tópicos e
perguntas) e `SectionsRailPanel.tsx`, que é o único que já usa
`setActivatorNodeRef` · separar o nó que arrasta do nó que é arrastado é
exatamente o que o `SortableList.Handle` resolveria de uma vez.
