---
title: Protocolo de auto-escrita do Claude
updated: 2026-04-18
author: Allan Mineiro
tags: [meta, protocol]
---

# AUTOUPDATE · Como Claude mantém essa memória

Este documento define quando e como Claude atualiza os arquivos de `.nutshell/`. Claude é o curador principal; humanos editam quando fizer sentido.

## Princípios

1. **Escrever é tão importante quanto ler.** Se Claude aprendeu algo durante a sessão que vai valer em sessões futuras, isso precisa virar arquivo.
2. **Não duplicar.** Use cross-links com caminhos relativos em vez de repetir conteúdo entre arquivos.
3. **Não salvar coisas derivaveis do código.** Se basta abrir o arquivo pra saber, não vale anotar.
4. **Manter conciso.** Cada arquivo <200 linhas quando possível. Se cresceu muito, divida.
5. **Sem em dash.** Segue o tom de voz do projeto (ver `product/tone-of-voice.md`).

## Quando atualizar

### Novo componente production-ready
Quando Claude cria um componente novo que é parte do shell ou é candidato a ser reutilizado:
- Criar `.nutshell/components/[nome-kebab].md` com a spec
- Adicionar linha em `.nutshell/INDEX.md`
- Cross-linkar patterns e conventions relacionados

### Decisão arquitetural não trivial
Quando uma escolha vai impactar múltiplas partes do sistema (ex: troca de state manager, novo padrão de routing, estratégia de multi-tenancy):
- Criar `.nutshell/architecture/NNN-titulo-kebab.md` com número sequencial (último ADR + 1)
- Estrutura: contexto · decisão · consequências · alternativas consideradas
- Adicionar ao INDEX.md

### Novo pattern identificado
Quando Claude percebe que um pattern foi repetido em 2 ou mais componentes e faz sentido extrair:
- Criar `.nutshell/patterns/[nome-kebab].md`
- Linkar dos componentes que usam
- Adicionar ao INDEX.md

### Feedback do usuário com alcance de projeto
Quando o usuário dá uma correção ou confirmação que vale além da conversa atual (ex: "nunca use em dash", "prefira X sobre Y"):
- Atualizar o arquivo correspondente em `conventions/` ou `product/`
- Se for sobre tom de voz ou produto, pode virar arquivo novo em `product/`
- Se for sobre código, adicionar em `conventions/`

### Conclusão de fase
Quando uma fase do roadmap termina:
- Atualizar `.nutshell/roadmap/phases.md` (marcar como ✅)
- Atualizar `.nutshell/roadmap/current-phase.md` (trocar pra próxima)

### Módulo específico com conhecimento crítico
Quando um módulo do produto (ex: Pesquisas, Smart Connector) tem regras de negócio, mock data patterns ou decisões que não cabem em patterns genéricos:
- Criar ou atualizar `.nutshell/modules/[nome].md`

## Formato dos arquivos

### Frontmatter obrigatório

Todo arquivo em `.nutshell/` começa com YAML frontmatter:

```yaml
---
title: Nome legível do arquivo
updated: YYYY-MM-DD
author: claude | allan | [nome do designer]
tags: [tag1, tag2]
related: [../outra-pasta/outro-arquivo.md]
---
```

- `title` · pra exibição em UI e indexadores
- `updated` · data absoluta (não "hoje", não "semana passada")
- `author` · quem escreveu ou revisou por último
- `tags` · livre, usado pra busca futura
- `related` · opcional, caminhos relativos pra cross-references úteis

### Corpo

- Título H1 replicando o `title` do frontmatter
- Breve descrição em 1 parágrafo (pra leitor entender o escopo)
- Seções H2/H3 com conteúdo
- Code snippets quando ajudam (TypeScript, CSS, JSON)
- Cross-links pra outros arquivos via path relativo

### Estilo de escrita

- Direto, pragmático, com exemplos concretos
- Tom similar ao antigo CLAUDE.md do projeto
- Sem em dash (use `·`, `:`, `,`, `.` conforme apropriado)
- Sem em dash nem em `code` blocks nem em tabelas
- Nomes de arquivos, funções e variáveis em `code`

## O que NÃO escrever

- Código de debug ou logs ephêmeros
- Decisões internas da conversa atual (isso vai pra plan file ou task)
- Conteúdo que basta abrir o arquivo fonte pra saber (paths, signatures, exports)
- Histórico git ou blame (existe `git log` pra isso)
- Conversas reconstruídas ou retrospectivas da sessão

## Manutenção

- Ao notar que um arquivo ficou obsoleto, **remover ou atualizar** (não deixar contradição viva)
- Ao mover conteúdo entre arquivos, **atualizar INDEX.md**
- Ao adicionar `related` em um arquivo, considerar adicionar o link inverso no arquivo referenciado
- Se um pattern evoluiu, editar o arquivo. Se a mudança foi grande, ADR descrevendo por que a mudança

## Compatibilidade com Obsidian

Arquivos seguem convenções que funcionam tanto em Markdown puro quanto em Obsidian:
- Links relativos com `[texto](path.md)` funcionam nos dois
- `[[wikilinks]]` são opcionais e ativam backlinks no Obsidian
- Frontmatter YAML é lido por ambos
- Pastas como namespace, tags como facetas
