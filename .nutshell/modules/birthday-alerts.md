---
title: Alerta de Aniversariantes
updated: 2026-11-18
author: claude
tags: [modules, setup, birthday-alerts, forms, toggle, rich-text]
related: [setup.md, ../conventions/routing.md, ../conventions/forms.md, inicio.md, ../components/module-header.md, ../patterns/editor-preview.md]
---

# Alerta de Aniversariantes · Setup · Configurações Gerais

Terceira tela do Setup portada pro Nutshell, depois de Administradores e Escolaridade. Reproduz o formulário do produto legado
(Setup · Configurações Gerais · Alerta de Aniversariantes) dentro do `ModuleHeader` com abas, e
acrescenta a aba de mensagens personalizadas de e-mail.

## Estrutura de pastas

```
src/modules/admin/setup/birthday-alert/
├── index.tsx                              · ModuleHeader + abas · dono do estado
├── hooks/useBirthdayAlertsSettings.ts     · settings + messages + mutators
├── data/
│   ├── settings.ts                        · tipos, defaults, options e copy fixa (mock)
│   └── email-messages.ts                  · mensagens por tipo + catálogo de variáveis
├── lib/prepareEmailHtml.ts                · poda o HTML e embrulha token solto em chip
├── components/
│   ├── BirthdayEmailPreview.tsx           · corpo do e-mail dentro do EmailShell
│   ├── EmailTemplateEditor.tsx            · assunto + chips + SiaTextEditor
│   ├── VariableChips.tsx                  · chips clicáveis que inserem variável
│   └── VariableText.tsx                   · destaca {token} no assunto (texto puro)
├── views/
│   ├── BirthdayAlertsSettingsView.tsx     · aba Configuração
│   └── BirthdayAlertsEmailView.tsx        · aba E-mail (SubHeader + duas colunas)
└── styles/birthday-alerts.module.css      · wrapper `.body` (mesmo padrão do Início)
```

## Abas

| Aba | Estado | Conteúdo |
|---|---|---|
| Configuração | pronta | formulário completo (8 blocos + Salvar) |
| E-mail | pronta | abas de tipo (SubHeader) + título + editor + preview + Salvar |

A aba E-mail fica **`disabled`** enquanto o toggle "Habilitar mensagens personalizadas" (aba
Configuração) estiver desligado, com `tooltip` dizendo onde destravar · `ModuleHeaderTab.disabled`
e `.tooltip`, do `@smartleader/ui`. A aba usa `aria-disabled` (não o atributo nativo) justamente
pra continuar focável: botão nativo `disabled` não dispara evento de mouse pro tooltip e sai da
ordem de foco, então o motivo só existiria pra quem usa mouse.

## Estado

Vive no `index.tsx` via `useBirthdayAlertsSettings()`, não nas views: o toggle de uma aba
governa a outra, e as três mensagens precisam sobreviver à troca de aba e de tipo. Hook local do
módulo em vez de Context (dois consumidores, um nível de profundidade) · mesmo padrão de
`useNovaVagaForm` no recrutamento.

`activeTab` é **derivado** (`emailTabEnabled ? selectedTab : SETTINGS_TAB`), não effect. Sem
isso, desligar o toggle com a aba E-mail aberta deixaria o `Tabs` renderizando uma aba
desabilitada como ativa · ele casa a ativa por label sem checar `disabled`. Bônus: religar o
toggle devolve o usuário onde ele estava.

## Rota

`/setup/birthday-alert` · folha `setup-birthday-alert` do módulo **Setup**, registrada no
`SCREENS` de `src/modules/admin/setup/index.tsx`. O slug sai do `SETUP_SUB_SLUGS` do registry e o
rótulo do menu do `SETUP_MENU` (`setup/menu.ts`); o título da tela repete esse rótulo, "Alerta de
Aniversariantes", pra quem vem do menu não achar que trocou de tela.

A entrada do Setup é o item "Setup" do menu do avatar · o módulo não tem item no rail, e esta
tela não tem atalho em lugar nenhum. A casca é o `SetupLayout`, com o menu lateral fixo à
esquerda · ver [`setup.md`](setup.md).


## Aba Configuração · formulário

Blocos, na ordem da tela legada: `Select` de ativação · `Select` de horário (+ hint e fuso da
empresa) · 3 `Checkbox` de canal · `Toggle` de destaque no mural · 3 `Radio` de escopo · 3
`Toggle` de Tipos de Aniversário · `Toggle` de Mensagens Personalizadas · `Button` Salvar.

O Salvar das duas abas não tem aviso próprio: chama `useSetupToast().show({ message:
'Alterações salvas', variant: 'success' })`, o aviso único da casca do Setup. Por isso o hook
não guarda `isSaved` · dentro da casca, cada tela com seu próprio "salvo" viraria dois avisos
disputando a mesma tela.

`RadioGroup` não serve no bloco de escopo: o default dele é `type="card"`, e a tela pede radio
simples.

## Aba E-mail

`SubHeader variant="tabs"` escolhe o tipo, e cada tipo tem assunto + corpo próprios. As **três
abas aparecem sempre**, independente dos toggles de Tipos de Aniversário · o admin pode escrever
a mensagem antes de ligar o tipo.

O `SubHeader` **é o container da aba**: o painel dele já traz superfície, borda, radius, padding
de 24px e shadow, então aqui não tem `ContentContainer`/`InternalContainer` (daria card dentro de
card, e a view só precisa de um `.panelBody` com o gap entre blocos). A row de abas é
transparente de propósito · o fundo da página aparece atrás dela, que é o contraste do padrão, e
a aba ativa "morde" a borda do painel.

Dentro do painel, um cabeçalho por tipo (`EMAIL_HEADINGS` em `data/email-messages.ts`) diz o
que se edita e **quando o e-mail dispara** · a aba já dá o tipo, então repetir o label ali seria
redundante. Escala de título de seção dentro de card, igual ao `SectionCard` do recrutamento
(16px heading + apoio de 14px).

Um detalhe da API: `onTabClick` devolve o **label**, não uma chave · a view volta pra
`AnniversaryTypeKey` procurando o label em `ANNIVERSARY_TYPE_FIELDS` (as labels são únicas).

Layout de duas colunas 50/50 com sticky na esquerda · ver
[`../patterns/editor-preview.md`](../patterns/editor-preview.md).

O preview reusa o **`EmailShell`** (`src/components/email/`), a casca compartilhada do template
de e-mail (header com o esquilo e a wordmark, footer com contato e endereço) · o módulo injeta só
o corpo, via `BirthdayEmailPreview`. Header e footer **não** se reescrevem aqui: quem precisar de
um e-mail novo envolve o corpo no `EmailShell`.

### Variáveis

| Tipo | Variáveis |
|---|---|
| Aniversário (data de nascimento) | `{name}`, `{team}` |
| Tempo de casa | `{name}`, `{company_tenure}`, `{team}` |
| Tempo de cargo | `{name}`, `{job_role}`, `{job_role_tenure}`, `{team}` |

Catálogo em `data/email-messages.ts`, no formato `SiaVariable` do pacote (passa direto pro
editor, sem mapeamento). Dois caminhos de inserção: digitar `{` abre o popup do editor, e os
chips clicáveis chamam `ref.insertVariable(key)`.

No editor a variável é um **chip atômico** (apaga por inteiro); no HTML ela serializa como
`<span data-sia-variable="name">{name}</span>`, com o token literal como texto · é isso que faz
o preview mostrar `{name}` cru e destacado sem acoplamento nenhum com o editor.

## Gotchas

- **Editor não-controlado com `key={activeType}`.** Instância nova por tipo dá histórico de undo
  próprio e re-semeia o `defaultValue`; com `value` controlado, o `setContent` da troca de tipo
  entraria no histórico e um Ctrl+Z traria o conteúdo do tipo anterior. O preview acompanha pelo
  `onChange`, que dispara por tecla.
- **`onChange` devolve `string | JSONContent`** mesmo com `format="html"` · type-guard obrigatório.
- **Não mexer na altura do editor**: `.root` do `SiaTextEditor` é `height: 18rem` com
  `resize: vertical`. Sobrescrever por `className` é override de estilo do pacote (invariante 12).
- **Chips e labels de variável precisam de `onMouseDown` com `preventDefault`** · sem isso o
  editor perde o foco antes do clique e a variável cai no começo do documento.
- **Fuso horário é copy fixa** (`COMPANY_TIMEZONE`). O `CompanyDefaultsContext` guarda
  tema/idioma/menu, **não** fuso.
- **Texto de pergunta ao lado de `Toggle` não vai em `<label>`**: o `Toggle` do pacote já é um
  `<label>`, e aninhar faz o clique no texto ligar e desligar no mesmo evento.
- **`position: relative` no container do form**: `Checkbox`/`Radio` do pacote posicionam o
  `<input>` em absolute · sem contexto de posicionamento o foco rola a página inteira.
- As perguntas usam a mesma escala do label nativo do `Select` (14px / 500 /
  `--sl-text-secondary`), então campo e grupo ficam visualmente idênticos.

## Dependência de pacote

Esta tela exige coisas que **entraram no `@smartleader/ui` junto com ela**:
`ModuleHeaderTab.disabled` + `.tooltip` (e `Tooltip.triggerRole`, que mantém a árvore ARIA do
`tablist` chapada), `SiaTextEditor.variables` (+ `insertVariable` no handle) e o dark mode do
`Toggle` legacy. Enquanto a versão com isso não estiver publicada, o
`node_modules/@smartleader/ui/dist` local é sobrescrito com o build do clone · ver
[`../conventions/sml-ui-consumer.md`](../conventions/sml-ui-consumer.md).
