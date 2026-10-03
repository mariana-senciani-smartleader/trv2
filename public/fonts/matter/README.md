# Matter (fonte comercial)

A opção de fonte **"Matter"** nas preferências do Nutshell espera os arquivos
`.woff2` licenciados da Matter (Displaay Type Foundry) nesta pasta.

Estes arquivos **NÃO** são versionados (licença comercial). Enquanto não
existirem, a stack CSS cai em `Hanken Grotesk` (Google Fonts, livre e parecida).

## Arquivos esperados (nomes exatos)

Por peso, com `.woff2` (preferido) e `.otf` (fallback · alguns `.woff2` de trial
são rejeitados pelo Chrome, então o `@font-face` tenta woff2 e cai pro otf):

- `Matter-Regular.woff2`  + `Matter-Regular.otf`  → font-weight 400
- `Matter-Medium.woff2`   + `Matter-Medium.otf`   → font-weight 500
- `Matter-SemiBold.woff2` + `Matter-SemiBold.otf` → font-weight 600
- `Matter-Bold.woff2`     + `Matter-Bold.otf`      → font-weight 700

O `@font-face` que consome esses arquivos está em `src/styles/global.css`.
Basta soltar os arquivos aqui com esses nomes e a Matter passa a renderizar.
Na fonte definitiva licenciada, só os `.woff2` já bastam.

## Onde obter

Matter é licenciada pela Displaay Type Foundry: https://displaay.net/typeface/matter/
Comprar a licença **Webfont** (self-hosting `.woff2`).
