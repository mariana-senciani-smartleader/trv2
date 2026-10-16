---
date: 2026-10-04
target: packages/components/src/Tabs (Tabs)
summary: o tablist do Tabs não navega por setas · falta o padrão ARIA de tabs
---

## Situação

Verificado na **0.27.1**: o `role="tablist"` do `Tabs` não tem `onKeyDown`, e
cada aba é um `<button>` com `tabIndex` nativo. Na prática:

- **Tab** percorre uma aba de cada vez (seis paradas até sair da faixa);
- **←/→/Home/End não fazem nada.**

Medido com teclado real no `variant="underline"`: foco em "Perfil", seta pra
direita, foco continua em "Perfil".

Isso contraria o que o padrão ARIA de `tablist` espera, e foi a expectativa
registrada na revisão do PR
[nutshell#87](https://github.com/Smartleader/nutshell-smartleader/pull/87)
("o `Tabs` traz também a navegação por setas") · ela ainda não existe.

## Diff

```diff
  <div role="tablist" aria-label={ariaLabel} className={styles.tabsList}>
+   onKeyDown={handleKeyDown}
```

Com o padrão ARIA completo:

| Tecla | Efeito |
|---|---|
| `←` / `→` | aba anterior / seguinte, circular |
| `Home` / `End` | primeira / última |
| Abas `disabled` | puladas, não param o foco |

E **roving tabindex**: só a aba ativa fica em `tabIndex=0`, as outras em
`-1`, pra a faixa inteira ser uma parada só de Tab.

## Motivo

Hoje quem navega por teclado paga seis Tabs pra atravessar a faixa, e as
setas (o gesto que a pessoa tenta primeiro, porque é o que todo tablist faz)
não respondem. Não é um detalhe de conforto: `role="tablist"` é uma promessa
de comportamento, e um papel ARIA que não cumpre o próprio padrão é pior do
que nenhum papel, porque o leitor de tela anuncia "guia, 2 de 6" e o teclado
não entrega o que o anúncio sugere.

No Nutshell o perfil já usa o `Tabs` em `underline`; a troca não regrediu
nada (o `ProfileTabs` local também não tinha setas), mas a lacuna segue
aberta.
