# `.sml-ui-pending/`

Arquivos temporários descrevendo mudanças intencionadas no `@smartleader/ui` que **ainda não foram aplicadas** no fonte do pacote (`sml-ui`).

## Quando criar um arquivo aqui

Quando você está trabalhando no Nutshell, precisa ajustar algo num componente do `@smartleader/ui` (CSS, comportamento, prop), mas **não tem o repo `sml-ui` clonado** localmente. **Override local no Nutshell é proibido** (invariante 12 do `CLAUDE.md`).

Em vez de aplicar override, cria um arquivo aqui descrevendo o ajuste · ele será aplicado no `sml-ui` na primeira janela em que alguém com o repo clonado tocar no Nutshell.

## Quando deletar

Logo após aplicar a mudança no `sml-ui`. O arquivo só existe pra ser aplicado · ele **não é histórico**, é um TODO operacional.

## Formato

Um `.md` por unidade de mudança · `YYYY-MM-DD-resumo-curto.md`. Frontmatter + diff. Modelo:

```markdown
---
date: 2026-04-29
target: packages/components/src/SideMenu/SideMenuModern.module.css
summary: ícone do menu expandido 16px → 18px
---

## Diff

\`\`\`diff
 .navIcon {
-  width: 16px;
-  height: 16px;
+  width: 18px;
+  height: 18px;
 }
\`\`\`

## Motivo

Designer pediu ícones mais densos no menu expandido.
```

## Política completa

Ver [`.nutshell/conventions/sml-ui-sync.md` · seção "Overrides proibidos · arquivo temporário"](../.nutshell/conventions/sml-ui-sync.md).

## Pendentes abertos

Use `ls` neste diretório · cada arquivo `.md` (exceto este README) é uma pendência aberta. Diretório vazio = sem pendências.
