# Universidade e academias: avaliação e plano de ação

## Execução autorizada — 07/09/2026

A execução local avançou nos cinco lotes. Navegação e inspetor foram separados conforme
a referência do Framer; páginas e seletores compartilham a resolução de academias;
edição interna, vínculos, público, duplicação e publicação local foram revisados.
O registro de implementação, testes e limites está em
[Execução e validação](execucao-universidade-academias.md).

Os estados das tabelas abaixo são o **diagnóstico original**, não o status atual.
As observações de “imagem ausente” e “apenas planejamento” também são históricas.
Não considerar a execução local como liberação de produção: API, autorização real,
avaliações/ranking e integração do domínio conteúdo/atividades continuam pendentes.

## Objetivo e base da análise

Transformar os pedidos da reunião em entregas verificáveis de UX/UI e frontend, preservando o editor e as modais já construídos.

Fontes: transcrição **Atualização da Universidade e Academias**, reunião de 31/08/2026, 67 páginas; comentários do usuário; código atual da branch `Feat/uc-create-wizard`; inspeção local do hub, da navegação do editor e da modal de conteúdos. A revisão anterior está em `docs/studio-editor-ux-review.md`.

O PDF não contém imagens de interface. A imagem adicional `Screenshot 2026-09-06 at 23.08.28.png` não está disponível no caminho informado. Portanto, a arquitetura abaixo é uma proposta baseada nos pedidos, não uma reprodução daquela referência. As páginas 63–67 tratam principalmente de outros projetos e encerramento; o pedido de melhorar o ponto de entrada, reiterado na p. 65, está contemplado.

Esta entrega é de avaliação e planejamento. Não altera componentes, dados, publicação ou segmentação. Estados marcados como existentes não significam integração de produção: o módulo usa mocks e localStorage.

## Diagnóstico executivo

1. **O problema de “Páginas” não se resolve só com outro desenho de lista.** Navegação, estrutura da página e propriedades disputam o mesmo painel. A navegação desaparece ao entrar em uma academia ou selecionar um bloco.
2. **Há duas fontes de academias.** `PagesPanel` lê rascunhos persistidos; as linhas da universidade leem o catálogo estático. Na inspeção, o menu mostrava uma academia, enquanto a página exibia várias outras. Uma árvore nova precisa resolver essa divergência.
3. **A edição simplificada já avançou, mas não está encerrada.** Os três pontos recentes, tópicos do showcase, ícones dos benefícios e tags de trilhas, têm editores. Ainda há redundância de identidade, diferenças de cobertura na página interna da academia e campos derivados sem explicação da origem.
4. **A modal compartilhada de conteúdos existe, mas está incompleta frente à reunião.** Tem seleção temporária e confirmação; faltam busca, filtros e uma apresentação com miniaturas. O botão Salvar desaparece quando a seleção fica vazia, impedindo confirmar a remoção de todos os vínculos.
5. **A segmentação virou modal, mas ainda não entrega a experiência discutida.** Mostra dimensões, valores e contagem. Não mostra a lista final de pessoas, inclusão individual ou filtros salvos. Selecionar líderes não equivale a selecionar colaboradores individualmente.
6. **Preview não é publicação.** O preview recebe configuração salva; a página do aluno ainda usa fontes e props diferentes. Publicação, audiência e métricas precisam de contratos de dados antes de serem consideradas prontas para produção.

## Arquitetura de experiência proposta

### Fora do editor: gestão no módulo Treinamento

- Preservar a navegação da plataforma nas telas de gestão.
- Oferecer acessos claros a **Universidade** e **Academias**, integrados ao Treinamento.
- Aproveitar o dashboard existente para os indicadores, sem outro dashboard pequeno e redundante.
- Manter o modo imersivo para editar e para o onboarding, não para toda a área administrativa.
- Reusar listagem e operações existentes. A posição exata das abas depende do shell atual de Treinamento; não criar duas entradas que levem a gestões concorrentes.

### Dentro do editor: três responsabilidades separadas

| Área | Responsabilidade | Não deve conter |
| --- | --- | --- |
| Esquerda | Navegação persistente de páginas; abaixo, estrutura da página ativa | Formulários longos de conteúdo e público |
| Centro | Canvas com seleção, estados de interação e preview imediato | Uma segunda fonte de dados ou botões que confundam edição com consumo |
| Direita | Propriedades da página, bloco ou item selecionado | Catálogo completo e listas extensas de pessoas |
| Cabeçalho da academia | Gerenciar conteúdos, Público, Preview e ações de salvamento/publicação | Abas chamadas “Páginas” para ações que não são páginas |

Hierarquia inicial sugerida, ilustrativa, sem inventar páginas que o modelo não suporta:

```text
Universidade
  Página inicial
  Academias
    Liderança
    Vendas
    Tecnologia

Estrutura da página selecionada
  Banner
  Conteúdos em destaque
  Trilhas
  Seções ocultas
```

As academias são as subpáginas da universidade. Blocos são estrutura interna, não novas páginas. Categorias agrupam conteúdos; conteúdos e trilhas são entidades reutilizáveis, não filhas exclusivas de uma academia. Não criar uma árvore artificial de propriedade para relações muitos-para-muitos.

**Subpáginas livres em múltiplos níveis:** o modelo atual não tem `parentId`, rota ou template para páginas arbitrárias. Se a referência pretendia esse CMS mais amplo, isso constitui uma entrega adicional. A primeira versão deve representar fielmente universidade → academias, com estrutura de blocos separada.

### Interações do menu e do inspetor

- Clicar no nome da página navega; a seta apenas expande/recolhe. Clicar em um bloco seleciona e localiza no canvas.
- Miniatura/ícone, nome legível, indicação da página ativa e status editorial. Nomes longos podem ocupar duas linhas; tooltip não substitui texto acessível.
- Busca preserva os ancestrais dos resultados, permite limpar e diferencia “sem resultados” de “nenhuma academia criada”.
- O menu continua visível ao editar uma academia ou item. Preservar expansão e posição ao voltar.
- Breadcrumb contextual no inspetor, por exemplo: “Página inicial / Showcase / Vendas”.
- Linha clicável para editar, menu de três pontos para ações secundárias. Reordenação disponível por comandos acessíveis, sem depender de drag and drop.
- Uma única tela de identidade. Clicar no hero abre essa mesma tela, em vez de outro formulário com os mesmos campos.
- Larguras iniciais para validar: navegação 248–280 px; propriedades 320–360 px; centro flexível. Em telas menores, painéis recolhíveis e inspetor em drawer.
- Implementar “Ajustar à área” separadamente da largura de dispositivo. Escalar a visualização não pode mudar os breakpoints simulados; manter opção de 100%.
- Troca de página usa uma política única de salvar ou alertar. Nunca navegar silenciosamente com uma gravação pendente ou falha.

## Matriz dos pedidos da reunião

Legenda: **Existe** = implementação identificada, sujeita a regressão; **Parcial** = base pronta com lacunas; **Pendente** = comportamento ausente; **Posterior** = adiado na reunião. Prioridades: P0 = estrutura/confiabilidade; P1 = conclusão da experiência; P2 = integração dependente de produto/dados; F3 = fase futura.

| # | Pedido / páginas do PDF | Situação atual | Avaliação e ação proposta | Prioridade |
| --- | --- | --- | --- | --- |
| 01 | Integrar universidade e academias ao Treinamento; absorver KPIs, pp. 1–2, 61–62, 65 | Pendente. Há módulo Universidade separado e hub próprio | Reusar gestão e indicadores no shell de Treinamento; remover chrome e entradas duplicados | P0 |
| 02 | Preservar edição imersiva e onboarding, pp. 2–3 | Parcial. Existem os dois caminhos; todo o módulo perde o menu global | Limitar imersão às rotas de edição/criação; voltar ao contexto correto | P0 |
| 03 | Edição lateral contextual e prévia direta, pp. 3–6, 40–43 | Parcial. Clique seleciona e abre campos à esquerda | Manter o mecanismo e deslocar propriedades para a direita, com navegação estável à esquerda | P0 |
| 04 | Editar elementos visíveis, incluindo indicadores, pp. 10–11; comentários recentes | Parcial. Home ganhou tópicos, tags, ícones, imagens e indicadores; editor interno é diferente | Inventariar cada campo da home e academia; distinguir apresentação editável de dado calculado, com origem e ação adequada | P1 |
| 05 | Adicionar/remover academias pelo canvas e painel, pp. 4–6 | Existe nos componentes, mas catálogo e páginas persistidas divergem | Ambos os acessos devem usar o mesmo catálogo e a mesma operação de vínculo; academia criada deve aparecer no seletor e no menu | P0 |
| 06 | Reordenar também por controles laterais, pp. 7–9 | Existe para seções e listas vinculadas revisadas | Preservar botões e testar limites, itens ocultos e equivalência com a ordem do canvas | P1 |
| 07 | Ocultar e recuperar na galeria, p. 9 | Existe para seções | Tornar “Seções ocultas” localizável; restaurar sem perder propriedades ou posição; não chamar ocultar de excluir | P1 |
| 08 | Remover edição redundante do hero/identidade, pp. 11–14 | Parcial. Identidade e editor de hero ainda repetem campos | Uma fonte de identidade por página; múltiplos atalhos podem abrir o mesmo inspetor, sem duplicar formulários | P0 |
| 09 | Paleta, tipografia e cantos aplicados de forma consistente, pp. 14–17 | Parcial. Há customizer e overrides de classes legadas, sem cobertura comprovada de todos os componentes DS | Definir tokens semânticos e validar hero, promo, showcase, cards, tabs, botões e estados claros/escuros | P1 |
| 10 | Recomendações do time apenas na fase 3, pp. 17–18 | Posterior. Toggle e dados de demonstração já aparecem | Retirar da configuração de produção ou identificar como indisponível; não tratar toggle visual como funcionalidade entregue | F3 |
| 11 | Corrigir o conceito de Páginas, pp. 19, 35–43; novo comentário | Pendente frente ao menu solicitado. Aba com lista de academias só na universidade | Navegação visual persistente, páginas separadas de blocos, seleção e contexto sincronizados | P0 |
| 12 | Modelos prontos para descrição, pp. 20–22 | Existe em `AcademyPersonalizePanel` | Preservar e dar preview do texto; substituir texto já escrito deve ser reversível. Geração por IA foi hipótese, não decisão fechada | P1 |
| 13 | Status e thumbnail da academia, p. 22 | Parcial. Campos existem; status “Publicada” pode ser escolhido no formulário | Separar capa da página e imagem do card. Status deriva do fluxo editorial; escolher status não pode contornar publicação/aprovação | P1 |
| 14 | Ranking automático por avaliação de reação, pp. 22–24 | Pendente. “TOP 10” e “#1” são defaults de apresentação | Derivar ranking de avaliação real; manter controle de exibir/ocultar. Definir amostra, período, empates e ausência de dados; remover afirmações não sustentadas | P2 |
| 15 | Reusar a modal de conteúdos em todos os pontos, pp. 24–29 | Existe em wizard e academia | Reusar a mesma sessão para todos os pontos de vínculo; evitar recriar outra modal para o cabeçalho | P1 |
| 16 | Confirmar vínculo explicitamente, pp. 26–28 | Parcial. Seleção é temporária até Salvar; não há Salvar com zero selecionados | CTA persistente “Salvar vínculos”; zero é válido para remover todos; Cancelar/X/Escape não aplicam seleção | P0 |
| 17 | Catálogo mais visual, sem títulos redundantes, com busca e filtros, pp. 24–25, 29–32 | Parcial. Header reduzido, mas tabela sem miniaturas, busca ou filtros | Miniatura + título + categorias + duração; busca por nome, categorias e intervalo de duração; seleção preservada entre filtros | P1 |
| 18 | Conteúdo não tem tipo vídeo/curso; atividades pertencem ao conteúdo, pp. 31–32 | Parcial. Coluna Tipo saiu, mas formulário mantém Tipo e Formato | Alinhar o editor ao domínio existente de conteúdo/atividades; não apenas esconder a coluna. Migrar/adaptar dados sem apagar tipos legados à força | P1 |
| 19 | Gerenciar conteúdos em modal, sem lista longa no painel, pp. 37–46 | Parcial. Modal existe; lista de vínculos permanece no rail | Cabeçalho com “Gerenciar conteúdos (N)”; vínculo no catálogo, apresentação/ordem/visibilidade no bloco | P0 |
| 20 | Segmentação acessível em modal, pré-preenchida, pp. 46–50 | Parcial. Modal com draft/Aplicar existe; entrada está abaixo de Dados e Conteúdos | Ação “Público” fixa no contexto da academia, resumo e filtros salvos reabertos corretamente | P1 |
| 21 | Filtros dinâmicos, resultado em pessoas e seleção pontual, pp. 49–58 | Parcial. Contagem de 150 mocks, sem lista de resultados ou inclusão individual | Mostrar pessoas elegíveis, motivo da inclusão, regras aplicadas e inclusão manual; avaliar reuso do Smart Filter e contrato existente | P2 |
| 22 | Duplicar academia com opção de copiar segmentação, pp. 58–59 | Pendente. `duplicateAcademy` copia todo o objeto automaticamente | Modal de duplicação com opção explícita de público. Sem copiar, manter rascunho com público a definir, nunca liberar para todos implicitamente | P1 |
| 23 | Resolver ajustes rápidos antes de aprofundar segmentação, pp. 60–61 | Orientação de sequência | Entregar estrutura, edição e vínculo primeiro; detalhar público em lote separado com contrato de elegibilidade | P0 |

## Lacunas técnicas transversais encontradas

Estes pontos vêm da inspeção de implementação e são adicionais à transcrição.

| Lacuna | Evidência no código | Consequência / ação |
| --- | --- | --- |
| Catálogo estático × academias persistidas | `pages-panel.tsx`, `studio-persistence.ts`, `landing-ordered-map.ts` | Menu, seletor e canvas precisam de um adapter canônico com IDs estáveis. Não criar rascunhos só para renderizar a árvore |
| Catálogo de conteúdo não reativo | `catalog-persistence.ts` exporta snapshots no carregamento | Criar/editar conteúdo pode exigir reload para chegar ao preview. Usar store/consulta compartilhada e invalidar após mutação |
| Erros de catálogo descartados | `catalog-persistence.ts` ignora falhas de escrita | Modal pode aparentar sucesso sem persistir. Propagar erro, manter draft e permitir nova tentativa |
| Cancelar vínculo não cancela alterações globais | `ContentsCatalogModal` guarda IDs locais; `ContentsManager` grava catálogo diretamente | Diferenciar claramente salvar vínculo de editar catálogo global; não prometer rollback global ao cancelar a seleção |
| Dados da academia fora do histórico visual | `UndoState`/`AcademyVersion` guardam `PageConfig`, enquanto `name`, `description`, `audience` estão no draft | Definir quais ações são desfeitas/versionadas. Para edição visual, snapshot coerente; para público, confirmação e histórico explícitos |
| Publicação não é uma operação atômica | `handlePublish` salva draft e versão separadamente, sem tratamento de falha | Evitar estado parcial e toast de sucesso indevido. Só informar sucesso depois de todas as etapas confirmadas |
| Link legado pós-publicação | CTA usa `/studio?tab=pessoas&invite=1`; hub aceita apenas `academia`/`academias` | Corrigir para destino existente de acesso/convite e validar retorno |
| Aluno não recebe o mesmo estado | `app/page.tsx` instancia home/academia sem o config salvo usado em `studio/preview/[id]` | Compartilhar resolução da página e selecionar explicitamente rascunho no preview, versão publicada no aluno |
| Política de exclusão incompleta | `deleteAcademy` remove apenas a entrada persistida | Definir limpeza de referências, catálogo legado, versões e recuperação. Diferenciar remover card, desatrelar, arquivar e excluir |
| Customização mistura tokens e CSS legado | `university-landing.tsx` injeta overrides de `rounded-*`; componentes DS têm API própria | Definir contrato de tema. Ajustar componentes na fonte apropriada, não sobrescrever classes internas do pacote |

## Plano de execução em lotes

### Lote 1. Navegação e estrutura do editor

**Prioridade P0. Esforço relativo grande.** Entrega principal do comentário sobre Páginas.

Frontend:

- Criar uma resolução canônica de páginas/academias que una seeds e drafts sem duplicar IDs ou perder customização.
- Separar `StudioSetupPanel` em navegação, estrutura e inspetor. Reutilizar editores de campos e contextos existentes.
- Substituir `Design | Páginas` pela navegação persistente; usar o mesmo layout na universidade e nas academias.
- Colocar Conteúdos e Público no cabeçalho contextual da academia.
- Centralizar navegação segura; limpar seleção de bloco ao mudar de página sem perder o rascunho anterior.
- Especificar o encaixe do hub em Treinamento; desacoplar o modo imersivo do ID de módulo inteiro.

Aceite:

- Da home, abrir uma academia e voltar sem perder o menu, os dados ou o contexto.
- Academia recém-criada aparece no menu e nos seletores de vínculo sem reload.
- Todo card de academia exibido pode ser localizado na navegação, sem entrada duplicada por slug/ID.
- Clicar numa seta não navega; clicar numa página não apenas expande; seleção funciona com teclado.
- Busca sem resultado, nome longo, academia arquivada, página ausente e lista vazia têm estados claros.
- Em 1280, 1440 e 1847 px, formulários e títulos são utilizáveis. Em largura estreita, painéis recolhem sem esconder a ação principal.

### Lote 2. Fechamento da edição e das microinterações

**Prioridade P0/P1. Esforço relativo médio.** Depende do layout do lote 1; inventário de campos pode começar antes.

Frontend/UX:

- Construir inventário por elemento: origem, campo, editor, visibilidade, estado vazio, persistência, undo e renderer de preview/aluno.
- Unificar identidade/hero. Distinguir “Editar apresentação neste bloco” de “Editar conteúdo/academia original”.
- Aplicar na academia interna a cobertura já melhorada na home: imagens, badges, textos, tags, ícones e CTAs quando apropriados.
- Dados de comportamento, como progresso e inscrições, são calculados e identificados como tal. Indicadores editoriais manuais não devem se passar por métricas reais.
- Reduzir ações redundantes, com menu de três pontos e rótulos acessíveis; manter controles essenciais visíveis no foco, não só no hover.
- Validar reordenação com itens ocultos; recuperar blocos sem perder dados; foco retorna ao acionador ao fechar painéis/modais.
- Resolver cantos/fontes/cores por contrato de tokens; manter formas semânticas como avatar circular explicitamente fora da configuração de cards.
- Revisar idioma, contraste, nomes acessíveis, reduced motion, autoplay no editor e mensagens de erro.

Aceite:

- Showcase: tópicos, imagem, rótulos e CTA têm caminho claro de edição.
- Benefícios: título, descrição e ícone editáveis; ocultação respeitada.
- Trilhas: tags, imagem, nível e textos atualizam todas as apresentações que compartilham o mesmo override.
- Nenhum elemento parece editável sem responder; dado derivado explica por que não é editado ali.
- Alterar, desfazer, refazer, salvar, recarregar e abrir preview preservam o mesmo resultado.
- Cartões e blocos respondem aos extremos de raio e aos temas claros/escuros, sem depender de seletores privados do DS.

### Lote 3. Concluir a modal compartilhada de conteúdos

**Prioridade P0/P1. Esforço relativo médio.** Correção do salvar vazio pode ser feita isoladamente; integração do cabeçalho vem do lote 1.

Frontend/UX:

- Manter `ContentsCatalogModal`; corrigir confirmação de seleção vazia.
- Acrescentar miniaturas, busca, filtro por categoria, duração normalizada em minutos e estado “Sem resultados”.
- Simplificar colunas no modo vínculo. “Inscritos” e “Visível no catálogo” não devem competir com a escolha dos itens.
- Preservar seleção fora dos filtros e explicar se “Selecionar todos” vale para resultados filtrados ou catálogo inteiro.
- Remover lista extensa do rail. No catálogo se decide o vínculo; no bloco se decide como mostrar.
- Criar conteúdo sem sair do contexto, com feedback explícito sobre criação global e vínculo à academia.
- Alinhar Tipo/Formato ao modelo conteúdo/atividades do produto; atualizar cópias que prometem selecionar trilhas num catálogo apenas de conteúdos.
- Propagar falhas, atualizar store e preview sem reload; evitar efeitos de tema que atinjam todas as modais abertas indiscriminadamente.

Aceite:

- Confirmar 0, 1 ou vários vínculos; cancelar mantém a seleção original.
- Remover o último vínculo deixa estado vazio intencional no editor e preview.
- Busca e filtros combinam sem apagar seleções fora do resultado.
- Criar/editar conteúdo atualiza o preview e informa o alcance global da mudança.
- Excluir globalmente exige confirmação diferente de desatrelar da academia.
- Modal aninhada devolve foco corretamente; Escape fecha apenas a camada ativa.

### Lote 4. Segmentação e duplicação com segurança

**Prioridade P1/P2. Esforço relativo grande.** Requer validar o contrato de elegibilidade existente antes de criar um motor novo.

Frontend/UX:

- Reusar o modal atual e avaliar composição com o Smart Filter/People Picker oficial compatível com a versão instalada.
- Mostrar regras e resultados em pessoas, com contagem, busca e motivo de inclusão; identificar dados de demonstração.
- Reabrir com os filtros aplicados; chips permitem remover regras; estado vazio é explícito.
- Adicionar inclusão pontual por ID estável. Não converter resultado de regra dinâmica em lista fixa de selecionados.
- Definir composição entre regras dinâmicas e inclusões manuais. Não inventar exclusões, precedência ou filtros salvos sem conferir o contrato do produto.
- Duplicação oferece copiar público; sem cópia, usar estado “Público a definir” bloqueando publicação, não `undefined` que hoje significa Todos.
- Para produção, a elegibilidade precisa ser aplicada no backend, não só na renderização do frontend.

Aceite:

- A lista de resultados corresponde à contagem e às regras explicadas.
- Alterações só entram em vigor em Aplicar; Cancelar preserva público anterior.
- Quando o dado organizacional muda, o resultado dinâmico acompanha sem regravar uma lista fixa.
- Uma pessoa incluída manualmente permanece distinguível de uma pessoa incluída por regra.
- Duplicar com/sem público não concede acesso inesperado e não altera a academia original.

### Lote 5. Integração, publicação e dados confiáveis

**Prioridade P2, obrigatória antes de produção. Esforço depende de APIs.** Não bloqueia validar a nova UX com mocks identificados.

- Concluir a entrada em Treinamento e retirar dashboard/chrome redundantes.
- Compartilhar renderer e resolução de dados entre wizard, canvas, preview e aluno; diferenciar versão publicada de rascunho.
- Adicionar contrato de persistência, tratamento de erro e publicação consistente; impedir seleção livre de status que burle o fluxo.
- Resolver alcance do histórico para identidade, público e apresentação; testar restauração como rascunho.
- Integrar ranking à avaliação de reação, sem inventar nota, posição ou inscritos.
- Validar rotas antigas, convite pós-publicação e efeito de arquivar/excluir sobre referências.
- Recomendações do time permanecem uma entrega F3 separada.

Aceite:

- Publicar muda a versão consumida pelo aluno; editar rascunho não muda a versão pública.
- Falha de persistência não mostra sucesso nem publica parcialmente.
- Usuário sem elegibilidade não recebe acesso real, mesmo com URL direta.
- Sem dados de avaliação, ranking fica ausente ou informa indisponibilidade, nunca apresenta “TOP 10” fictício.

## Regra de conclusão e testes

- Testes unitários: adapter de páginas, IDs/aliases, seleção e filtros, ordem com ocultos, audiência e duplicação, migração de configurações antigas.
- Testes de componente: seleção → inspetor, formulários, confirmação/cancelamento de modais, foco e erros.
- Testes de fluxo: criar → vincular → editar → salvar → preview → duplicar; publicar/aluno quando houver integração disponível.
- Regressão visual: home e academia, desktop/tablet/mobile reais, nomes longos, listas grandes, vazio, tema claro/escuro e extremos de cantos.
- Build, lint dos arquivos afetados e revisão de diff por lote. Não tratar uma captura bonita como prova de persistência ou de autorização.
- Atualizar `.nutshell/modules/universidade.md`: há trechos que ainda descrevem fluxos antigos e afirmações diferentes do código atual.
- Preservar todas as alterações locais existentes; separar a implementação em lotes revisáveis, sem publicar ou fazer commit automaticamente.

## Decisões que exigem validação antes do respectivo lote

1. **Referência visual do menu:** reenviar a imagem ausente para validar o acabamento; não bloqueia corrigir separação de responsabilidades e fontes.
2. **Hierarquia:** o plano inicial cobre home e academias. Páginas livres e níveis arbitrários exigem definição de domínio e rotas adicional.
3. **Elegibilidade:** conferir API, operadores, filtros salvos e inclusão manual já existentes. O frontend atual não prova a regra de produção.
4. **Ranking:** acordar entidade ranqueada, período, amostra mínima e empate com produto/backend.
5. **Publicação:** definir fluxo de aprovação, papéis autorizados e o que integra uma versão; não assumir que todos podem escolher “Publicada”.

## Mapa técnico para execução

Pontos de entrada para cada frente, com acesso aos arquivos locais:

- Shell: [Navegação administrativa](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/config/navigation/admin.tsx) e [AppShellConnector](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/components/layout/AppShellConnector.tsx).
- Layout e estado: [Página do editor](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/app/studio/academy/[id]/page.tsx).
- Navegação e propriedades: [StudioSetupPanel](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/studio-setup/StudioSetupPanel.tsx) e [PagesPanel](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/canvas/pages-panel.tsx).
- Edição reutilizável: [LandingItemEditor](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/canvas/LandingItemEditor.tsx).
- Conteúdos: [ContentsCatalogModal](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/content/ContentsCatalogModal.tsx) e [ContentsManager](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/content/ContentsManager.tsx).
- Público: [AcademySegmentationModal](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/academies/AcademySegmentationModal.tsx) e [Regras de elegibilidade](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/lib/studio/academy-audience.ts).
- Dados: [Tipos](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/lib/studio/studio-types.ts), [Persistência do Studio](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/lib/studio/studio-persistence.ts) e [Persistência do catálogo](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/lib/studio/catalog-persistence.ts).
- Renderização: [UniversityLanding](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/university-landing.tsx), [HeroSection](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/hero-section.tsx) e [Página do aluno](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/app/page.tsx).

**Primeira entrega recomendada:** lote 1, acompanhado das correções pequenas de confiabilidade do lote 3. Em seguida, fechar cobertura de edição e conteúdo, depois segmentação e contratos de produção. Isso segue a prioridade da reunião e evita redesenhar sobre dados inconsistentes.
