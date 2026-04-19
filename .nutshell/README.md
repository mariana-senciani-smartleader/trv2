---
title: Nutshell · Memória viva do projeto
updated: 2026-04-18
author: Allan Mineiro
tags: [meta]
---

# .nutshell/ · Memória viva do projeto Smartleader Nutshell

Este diretório é a **memória do projeto**. Tudo que Claude e a equipe precisam saber sobre o Nutshell vive aqui, organizado por domínio. O `CLAUDE.md` na raiz é só um índice fino; o conteúdo de verdade está aqui.

## Por que essa pasta existe

O Nutshell é a iniciativa onde designers e devs constroem telas production-ready diretamente do Figma. Conforme o sistema cresce, o conhecimento (patterns, decisões, regras de produto, convenções) precisa ficar navegável para:
- Claude recuperar contexto sob demanda por tarefa, sem carregar tudo
- Designers e produto consumirem o sistema sem precisar de um tour
- Decisões arquiteturais ficarem rastreáveis ao longo do tempo

## Como navegar

Comece por [INDEX.md](INDEX.md). Ele lista todos os arquivos agrupados por domínio, com uma linha de descrição cada.

Pastas:
- `architecture/` · decisões arquiteturais (ADRs) e estrutura do projeto
- `design-system/` · fundamentos visuais (tokens, dark mode, tipografia, responsividade)
- `patterns/` · patterns reutilizáveis (modal, empty state, segmented control, charts, animações)
- `components/` · specs de componentes específicos do shell
- `modules/` · conhecimento por módulo (Smart Connector, Pesquisas, etc)
- `product/` · regras de produto, tom de voz, terminologia
- `conventions/` · regras operacionais de código (TS, a11y, forms, CSS, git)
- `roadmap/` · fases do projeto e estado atual
- `references/` · fontes externas vivas (Figma DS 4.0, Storybook, projeto Vue legado)

## Como Claude mantém essa pasta

Claude é o autor principal. Conforme o trabalho acontece, ele atualiza automaticamente os arquivos relevantes seguindo o protocolo documentado em [AUTOUPDATE.md](AUTOUPDATE.md).

Resumo:
- Cria spec quando nasce componente novo production-ready
- Abre ADR quando toma decisão arquitetural não trivial
- Extrai pattern quando identifica código reutilizado em 2+ lugares
- Atualiza convenções quando o usuário dá feedback com alcance de projeto
- Atualiza roadmap quando uma fase é concluída

Humanos podem editar livremente, via PR. Não há risco de conflito com Claude porque a convenção é cross-link (não duplicar).

## Como um humano contribui

1. Edite o arquivo markdown diretamente (VS Code, Obsidian, ou qualquer editor)
2. Abra um PR
3. Atualize o INDEX.md se criou arquivo novo
4. Siga o tom de voz definido em `product/tone-of-voice.md` (sem em dash)

## Obsidian (opcional)

Essa pasta é 100% compatível com Obsidian. Para abrir como vault:
1. Open Folder as Vault
2. Aponte pra `.nutshell/`
3. Graph view, backlinks e search funcionam out-of-the-box

Se quiser ativar backlinks ricos, basta começar a usar `[[wikilinks]]` nos arquivos. Não é obrigatório nesta fase.

## Evolução futura

A escolha de markdown in-repo preserva opcionalidade total. Podemos adicionar depois, sem reescrever nada:
- **MCP server** indexando `.nutshell/` (Claude faz busca semântica em vez de ler arquivos inteiros)
- **Vector DB** (Supabase pgvector) pra RAG com queries em linguagem natural
- **Dashboard web** (Next.js) lendo `.nutshell/` pra dar UX rica pros designers

Cada camada é aditiva. O markdown continua sendo a fonte de verdade.
