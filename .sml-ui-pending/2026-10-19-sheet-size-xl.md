# Sheet · tamanho `xl` (720px) para left/right

**Componente:** `Sheet` (`@smartleader/ui`)
**Pedido por:** Victor, 19/10/2026 · filtros do plano de ação da pesquisa (card ClickUp 86ajjn4zq)

## Problema

O `Sheet` lateral para em `lg` = 560px (`.sideLeft.sizeLg` / `.sideRight.sizeLg`). O Smart Filter
do Smartleader (categorias à esquerda, opções à direita com busca e pessoas com foto, nome e cargo)
precisa de uns 720px: em 560px a coluna de opções fica com ~310px e a lista aperta.

## Mudança intencionada no sml-ui

- `SheetSize` ganha `"xl"`.
- `.sideLeft.sizeXl, .sideRight.sizeXl { width: 720px; max-width: 100%; }`
- (top/bottom: `height: 720px; max-height: 100%`, por simetria com os outros tamanhos.)
- Documentar no NutBook o caso de uso "Smart Filter".

## Exceção local enquanto isso (remover quando o `xl` sair)

`src/modules/shared/surveys/components/action-plan/ActionPlanFiltersSheet.module.css` · classe
`.wide.wide { width: 720px; max-width: 100%; }` passada em `className` do `Sheet` (classe dobrada
porque a regra do DS tem duas classes). Ao publicar o `xl`: trocar `size="lg"` + `className` por
`size="xl"` e apagar o bloco `.wide`.

## Depois

Com dois usos do mesmo desenho (Smart Filter do produto e este), vale avaliar um `SmartFilter`
composto no DS (categorias + painel de opções + rodapé Limpar/Salvar).
