# `Input` e `Select` · slot de ajuda no rótulo

**Pedido para o `@smartleader/ui`.** Nasceu da review de DS da PR #65 do Nutshell
(card `[Review DS] PR #65`), onde o item de acessibilidade só fechou com um
`<label htmlFor>` escrito à mão.

## O que falta

Um campo com "i" de ajuda ao lado do rótulo não tem como ser montado só com o DS:

- **`Input`** tem `label` e `hint`, e nada entre os dois. O `label` é `string`,
  então nem dá pra enfiar um `<HelpIcon>` como `ReactNode`.
- **`Select`** tem exatamente o mesmo par, mais `ariaLabel` pro caso sem rótulo
  visível.
- **`SectionLabel`** tem `helpText` e renderiza o `HelpIcon` sozinho, que é
  justamente o que se quer · mas ele é um `<div>` em `font-semibold`. É rótulo
  de **seção**, não de **campo**: usar nos dois casos deixa o campo com o peso
  errado no meio dos vizinhos, e sem `<label htmlFor>` o controle fica sem nome
  programático, que foi o bug original da review.

Resultado: o consumidor escreve o rótulo na mão só pra conseguir pendurar o
ícone, e junto vem reproduzir `text-sm` + `font-medium` + `text-secondary` pra
casar com os campos ao lado.

## Proposta

`helpText?: string` no `Input` e no `Select`, com a mesma semântica do
`SectionLabel`: quando presente, o componente renderiza o `HelpIcon` ao lado do
texto do `label`, **fora** do `<label>`.

O "fora do `<label>`" não é detalhe de implementação, é o ponto: o nome
acessível de um label vem do conteúdo dele, incluindo o `aria-label` dos
descendentes. Com o `HelpIcon` dentro, o campo passa a se chamar
"Limite para finalização Ajuda".

```tsx
<Input
  label="Limite para finalização"
  helpText="Prazo máximo de dias para realização da avaliação"
  hint="Dias"
/>
```

Alternativa, se `helpText` parecer estreito demais: aceitar `ReactNode` no
`label` e deixar o consumidor compor. Resolve mais casos, mas abre a porta pro
consumidor desalinhar a tipografia do rótulo, que é o que `helpText` evita.

## Enquanto não existe

`ExpressEvaluationModal` (`src/modules/shared/inicio/components/`) mantém um
`LabelWithInfo` local: um `<span>` com a tipografia do label do `Input`, um
`<label htmlFor>` em volta só do texto e o `HelpIcon` do DS ao lado. O ícone já
é do DS · o que sobra de local é o rótulo.

O mesmo arquivo tem um segundo caso, de outra natureza: o rótulo "Descrição" do
`SiaTextEditor`, que não tem prop `label` nenhuma. Se o editor ganhar `label`,
esse também sai.
