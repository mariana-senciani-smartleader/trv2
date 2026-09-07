---
title: Assets · imagem no public/
updated: 2026-09-07
author: claude
tags: [conventions, assets, performance, guardrail]
related: [performance.md, ../design-system/responsive.md]
---

# Assets

Três regras, verificadas por `npm run check:assets` (roda em `predev` e `prebuild`):

1. **O conteúdo bate com a extensão.** `.jpg` é JPEG de verdade, `.png` é PNG.
2. **Lado maior até 2560px.** Acima disso nenhuma tela do produto mostra a diferença.
3. **Até 1 MiB por arquivo.**

## Por que isso virou regra

Em 07/09/2026 o `public/` pesava **147 MB**. Nenhuma decisão levou a isso · foi o
acúmulo de três descuidos que ninguém tinha como ver:

- **32 arquivos `.jpg` que eram PNG por dentro**, somando 71 MB. Exportar do
  Figma ou salvar do navegador com o nome errado não avisa ninguém, e o browser
  renderiza mesmo assim · o defeito é invisível até alguém medir.
- **Uma hero de 5483x3060 com 19 MB, em duas cópias idênticas** (`.png` e
  `.jpg`), porque branches diferentes referenciam nomes diferentes.
- **Fotos de perfil de 1536x1024 e 2 MB** exibidas como `Avatar size="2xl"`, que
  dá uns 96px na tela.

Reencodar tudo deixou **48 MB**, e o `dist` caiu de 159 MB para 59 MB. Na
primeira execução, a trava ainda achou dois arquivos `.png` que eram webp e
jpeg · defeitos que a limpeza manual não pegou porque só olhou os `.jpg`.

## Como corrigir cada acusação

| Acusação | O que fazer |
| --- | --- |
| `formato` | reencode de verdade no formato que o nome promete |
| `dimensão` | reduza pro teto de 2560px |
| `peso` | reencode · foto grande em PNG é o caso clássico, JPEG resolve |

Fotografia em PNG é o erro mais caro e o mais comum: PNG é sem perda, então uma
foto vira dezenas de MB. PNG serve pra ilustração, ícone e o que precisa de
transparência.

## Regra que não está no script

**Não mude o nome do arquivo pra resolver peso.** O `public/` é compartilhado por
todas as branches, e várias referenciam nomes que não existem na `main`. Trocar
conteúdo é seguro (toda branch herda o arquivo mais leve ao rebasear); trocar
nome quebra quem referencia. Quando o certo for renomear, isso é uma mudança de código: confira
antes quantas branches têm versão própria do arquivo que referencia. O
`vivara-hero` foi renomeado pra `.png` justamente porque a conta fechou · uma
linha em `academy-data.ts`, e as 22 branches que têm esse arquivo têm todas a
mesma versão dele, então nenhuma conflita ao rebasear.

Vale também pra remoção: o detector de arquivo órfão **por nome mente**, porque
há caminho montado em template literal (`/assets/profiles/profile-${id}.png`,
`/assets/avatars/${slug}.jpg`, `/images/ep-${n}.jpg`). Confira o prefixo antes de
apagar qualquer coisa.

## A segunda trava · referência quebrada

`npm run check:asset-refs`, também em `predev` e `prebuild`. O `check:assets`
olha o **arquivo**; este olha a **citação**: todo caminho estático de asset em
`src/` e em `public/*.html` precisa existir no disco.

Existe porque renomear `vivara-hero.jpg` pra `.png` deixou
`public/demo-hero-banners.html` apontando pro nome antigo, e **nada acusou** ·
build verde, lint verde, imagem sumida da tela. Referência quebrada de imagem
não derruba nada, só some, que é o pior tipo de defeito: ninguém procura o que
não reclama.

Duas regras de leitura:

- **Caminho dinâmico** (`/assets/profiles/profile-${id}.png`) não dá pra resolver
  sem rodar o app · desses o script confere só que a pasta existe, o que já pega
  diretório renomeado.
- **Ausência deliberada não é defeito, e quem sabe disso é o `.gitignore`.** O
  repositório não versiona vídeo (`*.mp4`, entregue por CDN) nem os arquivos da
  Matter (fonte comercial). São 18 citações que nunca vão resolver num clone
  limpo. Ausente + ignorado pelo git = deliberado; ausente + versionável =
  quebrado. Assim a regra não precisa de lista mantida na mão.

## Exceções

Vão na `ALLOWLIST` de `scripts/check-assets.mjs`, **com motivo escrito**. Hoje é
uma só:

- `images/university-hero-person.png` · foto em PNG, 4 MB. A correção é unificar
  no `.jpg` (0,3 MB) e apagar o `.png`, o que exige commit nas branches que
  referenciam (132 citações do `.png`, 22 do `.jpg`). Diferente do `vivara-hero`,
  aqui a conta não fecha: são muitas branches e duas delas com nomes diferentes.

Exceção sem motivo escrito é a porta por onde os 147 MB voltam.
