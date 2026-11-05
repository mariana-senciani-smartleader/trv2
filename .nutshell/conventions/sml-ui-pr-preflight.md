# Pré-voo de PR no `sml-ui` · o critério que o checklist não escreve

Rodar **antes** de marcar um PR do `sml-ui` como *Ready for review*.

## Por que existe

O `pull_request_template.md` do `sml-ui` tem um checklist (nomes em inglês, TS estrito, tokens, dark mode, sem em dash, changeset, gates verdes). Ele é **pré-requisito, não critério de aprovação**.

A evidência: os PRs #100, #101, #102 e #103 passaram o checklist inteiro e os quatro gates, e os quatro levaram `CHANGES_REQUESTED`. Toda revisão do Bruno abre com a mesma frase · *"Typecheck, lint, testes e build do NutBook passam"* · e só então começa. O que ele revisa é a camada que gate nenhum alcança.

Este arquivo é essa camada, extraída das quatro revisões. Não é teoria: cada pergunta aponta o achado que a originou.

## As sete perguntas

Em ordem de frequência nas revisões · as três primeiras apareceram em quase todas.

### 1 · A feature nova quebra alguma que já existia?

Apareceu nos **quatro** PRs. É o achado mais comum, e nenhum teste nosso pegou nenhum deles.

Não é "a feature funciona". É: **enumere os estados que a feature nova introduz e cruze com os que já estavam lá.** O defeito mora no cruzamento.

| Achado | PR |
|---|---|
| "Selecionar todos" passou a marcar a linha de ação e gravou `'__restore'` como valor | #101 |
| O estado vazio nunca mais aparecia, porque a linha de ação conta em `filtered.length` | #101 |
| `yTickCount=1` divide por zero | #102 |
| Valor fora de `[yMin, yMax]` vaza do gráfico | #102 |
| `width: "auto"` inline anulava o `width: 260px` do CSS | #103 |

O que fazer: para cada prop nova, procure quem **já lê** a mesma lista, o mesmo contador, o mesmo estilo. Se a prop entra numa coleção (`options`, `filtered`, `cells`), ache todo lugar que mede o tamanho dessa coleção.

### 2 · O irmão faz igual?

Três dos quatro PRs. A frase dele no #103: *"Quem usa os dois componentes passa os mesmos valores."*

| Achado | PR |
|---|---|
| `minMonth`/`maxMonth` em vez de `minDate`/`maxDate` do DatePicker | #103 |
| `icon` só funcionava na option de ação; no `Select` funciona em qualquer uma | #101 |
| `DropdownMenu` fecha no `onSelect`; aqui o painel ficava aberto | #101 |
| `chipLabel` ignorado no `MultiselectField`, sem dizer | #100 |

O que fazer: liste os componentes que respondem à mesma pergunta que o seu (data, seleção, overlay, chart). Para cada prop que você criou, confira **nome, tipo e comportamento** contra o deles. Divergência é decisão · ou alinhe, ou documente por que não.

### 3 · a11y concreta, não genérica

Três dos quatro. Ele nunca escreve "melhorar acessibilidade" · aponta o atributo.

| Achado | PR |
|---|---|
| `<button>` sem `role` dentro de `ul[role=listbox]` · ARIA inválido | #101 |
| Rótulo-botão dizia só "S3", sem contexto | #102 |
| Tooltip não abria no `onFocus` · quem usa teclado não lia o valor | #102 |
| Alvo de clique de ~18px | #102 |
| `role="dialog"` sem `aria-label` | #103 |
| Enter no campo `readOnly` não abria o painel | #103 |

O que conferir, nesta ordem: **(a)** todo `role` é válido dentro do pai onde está; **(b)** todo controle interativo tem nome acessível com contexto; **(c)** o caminho de teclado chega e responde, inclusive em campo `readOnly`; **(d)** alvo de toque ≥44px no mobile; **(e)** o que o mouse revela (tooltip, hover), o foco também revela.

### 4 · O NutBook mostra o caso difícil?

Dois PRs. Exemplo feliz não basta.

| Achado | PR |
|---|---|
| Nenhum exemplo usava `chipLabel` | #100 |
| A tabela de props não citava `chipLabel` | #100 |
| O par inválido (Fim antes do Início) ficava sem aviso no exemplo | #103 |

O que fazer: **toda prop nova precisa de um exemplo E de uma linha na tabela de props.** E pelo menos um exemplo mostra o estado que dá errado · limite atingido, lista vazia, combinação inválida.

### 5 · Isto foi copiado e já divergiu?

Um PR, mas caro quando acontece.

No #103 o popover e o `.navBtn` tinham sido copiados do `DatePicker.module.css` e divergido em três pontos (faltava a sombra do dark, o botão era 28px em vez de 32, o hover escuro era outro).

O que fazer: se você copiou um bloco de outro componente, **extraia em vez de copiar**. Se não dá pra extrair agora, diga no PR que é cópia e de onde.

### 6 · A API aguenta entrada malformada?

Um PR. No #102: `xPositions` com tamanho diferente de `xLabels` era ignorado em silêncio.

O que fazer: para cada prop que é lista, par ou intervalo, decida o que acontece quando vem fora de ordem, com tamanho errado ou invertida. **Silêncio é a pior resposta.** `console.warn` em dev, ou normalize e documente que normaliza.

### 7 · Os testes cobrem as bordas do calendário/domínio?

Um PR. No #103 ele pediu nominalmente: último dia de fevereiro e virada de ano.

Bordas que ele cobra: fim de mês de 28/29/30/31, virada de ano, limite no meio do período, valor único (início = fim), par invertido.

## A ordem de rodar

1. Os quatro gates (`pnpm lint && pnpm check:naming && pnpm typecheck && pnpm build && pnpm nutbook:build && pnpm test`) · se algum falha, nada abaixo importa.
2. As sete perguntas, nesta ordem · 1, 2 e 3 pegam a maioria.
3. Abrir o NutBook no navegador e **medir**, não olhar. O achado do #103 (popover de 134px em vez de 260) e o do #102 (rótulo 48px fora do ponto) só aparecem medindo.
4. Só então *Ready for review*.

## O que este arquivo não resolve

Checklist não acha bug de interação · **hábito** acha. A pergunta 1 só funciona se você de fato enumerar os estados, e isso leva tempo real. Pular esse tempo e marcar os itens é como passar no `check:naming` deixando `foraDosLimites` de pé: o item fica verde e a regra continua descumprida.

## Onde isto devia morar

Aqui é o nosso lado. O lugar certo a prazo é o `pull_request_template.md` do próprio `sml-ui`, para valer para quem não lê o Nutshell · é conversa a ter com o Bruno, e o conteúdo acima é a proposta pronta.

## Relacionados

- [`sml-ui-sync.md`](sml-ui-sync.md) · as três fases do Nutshell → pacote
- [`sml-ui-consumer.md`](sml-ui-consumer.md) · consumir o pacote, auth, troubleshooting
- [`component-checklist.md`](component-checklist.md) · antes de criar componente
- [`pull-requests.md`](pull-requests.md) · descrição de PR no Nutshell
- `CONTRIBUTING.md` do `sml-ui` · "Padrões obrigatórios" e "Quality gates"
