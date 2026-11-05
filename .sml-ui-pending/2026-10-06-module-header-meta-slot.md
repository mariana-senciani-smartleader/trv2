---
date: 2026-10-06
target: packages/components/src/ModuleHeader/ModuleHeader.tsx
summary: Slot `meta` no ModuleHeader · linha de metadados rotulados abaixo do título, dentro do hero
---

## Por quê

A tela da pesquisa (Pesquisas > e-NPS > Resultados > Relatórios, card 86ajjk90g) tem
no hero, abaixo do título, uma linha de metadados rotulados: **Status** (Tag
`success` com bolinha), **Cadência da pesquisa** (Tag `purple`), **Pulsos da
pesquisa** e **Selecione perguntas** (Tag com `action="dropdown"`), separados por
divisória vertical. O `ModuleHeader` não tem onde pôr isso:

- `subtitle` é `string`;
- `leading` fica acima do título;
- `titleTrailing` fica na linha do título.

Sem o slot, o Nutshell copia a casca do hero e do cartão de abas
(`src/modules/shared/surveys/components/SurveyHero.module.css`), com os mesmos
tokens e medidas do componente. Funciona, mas é cópia: qualquer ajuste no
`ModuleHeader` não chega nessa tela.

## Status

**Não aplicado** no `../sml-ui`. O Nutshell compõe localmente (ver acima).

## Diff

```diff
 export interface ModuleHeaderProps {
   ...
   leading?: ReactNode;
+  /**
+   * Slot abaixo da linha do título (e do subtítulo), dentro do hero branco.
+   *
+   * Para metadados rotulados da entidade que o cabeçalho mostra · status, cadência,
+   * período, filtros de escopo da página. Fica na faixa branca, então o cartão de
+   * abas continua mordendo a borda de baixo como hoje.
+   */
+  meta?: ReactNode;
 }

 ...
           {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
+          {meta != null && meta !== false && <div className={styles.meta}>{meta}</div>}
         </div>
       </div>
```

CSS:

```css
.meta {
  margin-top: var(--sl-spacing-lg);
}
```

O layout interno (rótulo + valor, divisórias) fica com quem consome · é conteúdo,
não chrome.

## Duas observações do mesmo uso

1. **`titleTrailing` com ações.** A doc do slot diz que é pra controle que "anota" a
   página, não que age nela. A pesquisa precisa de cinco ações na linha do título
   (compartilhar, QR Code, pausar, finalizar, exportar participantes), como no
   Smartleader atual. Vale decidir se o slot aceita ações ou se nasce um `actions`
   independente da linha de busca.
2. **Selo do tipo.** O selo "e-NPS/NPS" do Smartleader atual é uma pílula com contorno
   gray-blue em fundo branco. O `Badge` `pill-color` `gray-blue` é preenchido e usa
   hex fixo (`#363f72`, `#eaecf5`, `#d5d9eb`), então não escurece no dark mode.

## Quando publicar

No Nutshell, `SurveyHero` troca a casca local por:

```tsx
<ModuleHeader
  leading={<Button variant="link-gray" …>Voltar para a lista de Pesquisas</Button>}
  title={detail.survey.name}
  badges={[{ label: 'e-NPS/NPS', variant: 'outline', dot: false }]}
  titleTrailing={actions}
  meta={<SurveyMeta detail={detail} />}
  tabs={tabs}
  onTabChange={changeTab}
/>
```

e `SurveyHero.module.css` perde `.hero`, `.heroContent`, `.leading`, `.titleRow`,
`.title`, `.actions`, `.tabsCard` e `.tabsCardInner`.
