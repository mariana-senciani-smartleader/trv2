---
date: 2026-09-01
target: packages/components/src/Alert/Alert.module.css
summary: Alert só-título deixa o featured icon solto no topo · deveria centralizar quando não há descrição
---

## Problema

O `Alert` (size `floating`, default) usa `align-items: flex-start`. Isso está
CORRETO quando o alerta tem `description` (o ícone de 40px alinha com a primeira
linha do texto, como no Figma). Mas quando o alerta é **só título**, uma linha,
o ícone fica solto no topo e o card cresce mais alto que o necessário, sem
alinhamento horizontal entre ícone e título.

Reproduz no modal "Inserir metas em massa" (módulo de Metas):

- "Processamento concluído parcialmente" · **só título** → precisa de `center`.
- "A importação não pode ser desfeita" · **título + descrição** → `flex-start`
  já é o certo (ícone no topo), confirmado pela designer.

## Diff sugerido

Centralizar SÓ quando não há descrição · mantém o topo pro caso multi-linha:

```css
.alert:not(:has([class*='description'])) {
  align-items: center;
}
```

Se `:has()` não for aceito no alvo de browsers do DS, expor um modifier de
classe (ex. `.alertTitleOnly` aplicado quando `description` é nula) e centralizar
por ele.

## Motivo

Enquanto não aplicado, o Nutshell centraliza localmente com override escopado
APENAS nos alertas de uma linha:

- `ImportResultPanel.module.css` · `.wrapper > :global([class*='_alert_']) { align-items: center }`
  (alertas de resultado, só título).
- O alerta com descrição do form **não tem override** · usa o `flex-start` do
  pacote.

Mesma exceção autorizada que o PR #53 registrava em
`.sml-ui-pending/2026-07-06-alert-floating-vertical-align.md`. Remover o override
do Nutshell quando isto entrar no pacote.
