---
date: 2026-08-05
target: packages/components/src/PublishModal/
summary: Logo Smartleader, botão laranja empilhado, chips, changelog maior
status: applied-in-sml-ui-source · nutshell-local-fallback
---

## Por que o browser ainda mostrava o modal antigo

`@smartleader/ui@0.20.0` **publicado** ainda é o modal antigo (`_smvr5_`, foguete
roxo, botão gradiente azul/violeta). O fonte em `../sml-ui` já tinha a versão
nova, mas rsync do dist local **quebra** exports que só existem no 0.20.0
(Tabs, Sheet, Select, …). O Vite antigo em memória mantinha o hash `smvr5`.

## Nutshell (fallback ativo)

`PublishModalView.*` local · usado por `publish-modal.tsx`:

- Logo Smartleader (`/images/icon-logo.png`) · fundo neutro
- **Publicar agora** full-width com `hsl(var(--primary))` laranja do Studio UC
  (não `--sl-brand-500`, que é azul)
- Cancelar embaixo
- Changelog `rows={8}` · ~9.5rem
- Chips + audience preview

## Quando o pacote publicar

1. Bump `@smartleader/ui` + install limpo
2. Voltar `publish-modal.tsx` a importar do pacote
3. Apagar `PublishModalView.*`
