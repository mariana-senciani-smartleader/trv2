---
title: Login · proposta visual
updated: 2026-09-15
author: Allan Mineiro
tags: [modules, auth, login, proposal]
related: [../product/tone-of-voice.md, ../conventions/component-checklist.md]
---

# Login · proposta visual

Proposta de redesign da tela de login no Nutshell. Layout split com painel de formulário + aside com arte branded Smartleader · tokens `--sl-*`, `Input`/`Button` do `@smartleader/ui`.

## Como ver

- Rota: `/login` (fullscreen · fora do AppShell/Sia)
- Atalho: ícone `LogIn` na `DevFloatingBar`

## Escopo desta proposta

- Layout split (form + aside)
- Esquerda: arte branded Smartleader com mulher de camiseta preta, xícara laranja e indicadores PDCA
- Direita: inputs, copy, idioma, OAuth, footer
- Campos: Login | E-mail | Documento, senha, lembrar-me, esqueci senha
- Seletor de idioma PT / EN / ES (via `LanguageProvider`)
- OAuth Microsoft + Google lado a lado
- CTA "Acessar", signup + termos
- Submit/OAuth mock · navegam para `/home`
- Sem backend / sessão real

## Contrato da arte do aside

Arquivo: `public/images/login/hero-woman-orange-cup.jpg`

| Item | Valor |
|---|---|
| Canvas | 1448 × 1086 px |
| Proporção | 4 : 3 (largura : altura) |
| Zona segura | Área superior esquerda livre para slogan e área direita inferior para cards |
| Formato | JPG otimizado · aproximadamente 167 KB |

A arte preenche o canvas inteiro com `object-fit: cover`; o painel da imagem ocupa o lado esquerdo e o formulário compacto fica à direita em telas grandes. O texto do slogan e os quatro cards PDCA são HTML, não texto rasterizado.

## Proporção e responsividade · herdadas do app

As medidas do split **não são novas**: vieram da tela de login já aprovada no
projeto `app` (`volumes/app` · `layouts/login.vue`, branch `trunk`), traduzidas
para tokens do Nutshell. Fonte da spec lá: `.right-pane` e `utils/loginArtFraming.js`.

| Faixa | Arte | Formulário |
|---|---|---|
| `< 768px` | oculta | 100% da tela |
| `768px a 1370px` | resto | `40vw` |
| `>= 1371px` | resto | `clamp(540px, 33vw, 780px)` |

Outras medidas espelhadas do app: container do formulário em
`clamp(340px, 22vw, 420px)`, padding do painel em `20px / clamp(32px, 4vw, 64px)`
(escrito como `var(--sl-spacing-2xl)` e `clamp(var(--sl-spacing-4xl), 4vw, var(--sl-spacing-7xl))`),
e escape de altura em `@media (max-height: 500px)`.

### Ritmo vertical

Nem o painel nem o formulário usam `gap` uniforme · cada distância é própria,
como no app:

| Distância | App | Nutshell |
|---|---|---|
| logo → título | 24px | `--sl-spacing-3xl` |
| título → subtítulo | 6px | `--sl-spacing-sm` |
| subtítulo → formulário | 28px | `--sl-spacing-3-5xl` |
| entre campos | 24px | `--sl-spacing-3xl` |
| "Lembrar-me" → CTA | 31px | `--sl-spacing-4xl` (32px) |
| CTA → bloco OAuth | 16px + 4px | `--sl-spacing-2xl` (20px) |
| formulário → rodapé | 28px | `--sl-spacing-3-5xl` |

O token `--sl-spacing-3-5xl` (28px) foi criado no `@smartleader/ui-tokens` por
causa deste ritmo · ver changeset `login-spacing-token-and-button-underline`.

### "Esqueceu a senha?" sem sublinhado

O app não sublinha o link em repouso, só no hover. A variante `link-color` do
`Button` do DS sublinha sempre, e o invariante 12 proíbe override local de estilo
do pacote. A saída foi **estender o DS**: `Button` ganhou a prop
`underline="always" | "hover"` (default `always`, então os 33 usos existentes não
mudam). O Nutshell passa `underline="hover"` aqui.

Decisões próprias do Nutshell, registradas para não serem desfeitas por engano:

- **Sem moldura.** Os dois painéis sangram até a borda da viewport. A versão
  inicial tinha `padding: 12px` + `border-radius` no `.split`, o que desenhava
  faixas claras nas bordas do monitor.
- **`cover` em qualquer resolução.** A versão inicial trocava para
  `height: auto` + `mask-image` abaixo de 1440px, o que deixava a foto sem
  preencher o painel. Agora é `object-fit: cover` sempre, recorte centralizado.
- **Carrossel PDCA some abaixo de 1024px** · não há largura para ele sem cobrir
  a pessoa na foto.
- **Centragem do formulário via `margin-block: auto`** em vez de
  `justify-content: center`: em tela baixa o topo do formulário continua
  alcançável no scroll.

### Cores fixas da arte

O painel da foto usa cores fixas (não temáveis), concentradas em custom
properties locais `--auth-art-*` no topo de `AuthAside.module.css`. Amparado por
`conventions/dark-mode.md` item 5 · "elemento com cor fixa, hardcode justificado".
Nada de hex solto pelo arquivo.

### Limite conhecido · resolução do asset

A arte tem 1448px de largura. Em viewport de 2560px o painel pede ~1780px e em
3440px pede ~2660px, então há upscale em monitores grandes. O app resolve isso
com `srcset` em 960/1600/2560/3200. Para fechar aqui é preciso o original em alta
do designer · com ele, replicar o mesmo `srcset`.

## Arquivos

- `src/modules/shared/auth/LoginPage.tsx`
- `src/modules/shared/auth/components/*`
- Asset aside: `public/images/login/hero-woman-orange-cup.jpg`
