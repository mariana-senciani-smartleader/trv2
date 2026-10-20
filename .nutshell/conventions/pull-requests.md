---
title: Pull requests · modelo de descrição
updated: 2026-10-16
author: claude
tags: [conventions, git, pull-request, review]
related: [git-commits.md, copy.md, port-handoff.md]
---

# Pull requests · modelo de descrição

Toda PR do Nutshell segue este modelo. Ele foi definido pelo Raphael em 16/10/2026, a partir da
[PR #98](https://github.com/Smartleader/nutshell-smartleader/pull/98) (indicações da Avaliação Formal);
a [PR #95](https://github.com/Smartleader/nutshell-smartleader/pull/95) segue a mesma linha.

## Título

Mesmo padrão dos commits ([git-commits.md](git-commits.md)): prefixo e escopo do módulo, mas **em português**,
como nas PRs do repositório. Exemplo: `feat(desempenho): validação de indicações com histórico, dados do indicado e desfazer rejeição`.

## Corpo, nesta ordem

1. **Abertura (2-3 linhas):** link do card do ClickUp com o título dele em negrito. Em seguida, o problema em uma frase e onde fica o código novo (`src/modules/...`).
2. **O que foi feito:** lista numerada, um item por entrega, com o nome da tela ou funcionalidade em negrito. Para protótipo fatiado em HUs, citar a HU de cada item. Fechar com uma linha sobre onde estão as regras de negócio (`rules/`) e a documentação (`.nutshell/modules/...`).
3. **Aviso de protótipo:** um bloco `>` dizendo o que é simulado (sem backend, dados fictícios, onde ficam guardados).
4. **`## Como acessar`:** bloco `bash` com os comandos para subir o projeto e um **passo a passo numerado por perfil** (Administrador, Líder, Colaborador), com o caminho de menu ou a rota e o caso de exemplo que mostra a funcionalidade.
5. **`## Decisões aplicadas`:** as decisões de produto já tomadas, inclusive regras novas que mudam o comportamento da produção. Registrar **o que ainda depende de confirmação** (do cliente, do produto ou do design).
6. **`## Fora do escopo`:** o que ficou de fora e por quê (dependência do DS, de outra tela, do backend). Pendências do `@smartleader/ui` apontam para `.sml-ui-pending/` ou para o commit do sml-ui.
7. **`## Arquivos fora do módulo novo`:** cada arquivo (ou grupo) alterado fora da pasta principal da PR, com o porquê em uma linha. É a parte que o revisor mais precisa ver.
8. **Assinatura:** a linha de atribuição do Claude Code, quando a PR for aberta por ele.

Uma seção sem conteúdo sai do corpo, em vez de ficar com "N/A".

## Regras de escrita

- Português, tom B2B e sem em dash ([../product/tone-of-voice.md](../product/tone-of-voice.md)).
- Nomes de tela, botão e status entre aspas ou em negrito, como aparecem na interface.
- Termo técnico (componente, arquivo, campo) entre crases.
- Nada de detalhe de implementação que o diff já mostra: a descrição explica **o que muda para quem usa** e **o que o revisor precisa olhar**.

## Esqueleto

````markdown
Protótipo do card [ID](link) · **Título do card**.

Problema em uma frase. Esta PR cria/altera `src/modules/...` com:

1. **Entrega 1:** ...
2. **Entrega 2:** ...

Regras de negócio em `rules/...` (TypeScript puro). Decisões em `.nutshell/modules/...`.

> Protótipo: sem backend. ...

## Como acessar

```bash
npm install
npm run dev
```

1. Perfil **Administrador** · Módulo > Tela · ...
2. Perfil **Líder** · ...
3. Perfil **Colaborador** · ...

## Decisões aplicadas

- ...
- Ainda depende de confirmação: ...

## Fora do escopo

- ...

## Arquivos fora do módulo novo

- `src/...`: motivo.
````
