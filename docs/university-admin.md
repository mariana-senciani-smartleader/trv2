# Universidade administrativa

Implementação na `Feat/uc-create-wizard`. O identificador interno continua sendo
Treinamento; a entrada administrativa é Universidade → Resultados → Overview.
Login, públicos, rascunhos e versões publicados não são reinicializados.

## Editor recuperado

Em 15/09/2026, a versão do editor com SIA foi recuperada do stash
`4a04b55a479bf98a541c14549e1a5632b9a88791`
(`wip: uc-admin before login aside art specs`). Foram restaurados o painel SIA,
marca animada, simulação contextual, histórico de conversas, recolhimento das
duas laterais e os ajustes de personalização/segmentação salvos junto ao editor.
O stash foi preservado. A recuperação não reaplicou o antigo módulo administrativo
nem removeu os relatórios novos. O acesso `settings=page` e os retornos atuais
continuam preservados. A SIA é a simulação original, sem backend e sem aplicar
modificações ao rascunho.

## Composição e navegação

As cinco capturas orientam cabeçalho branco, faixa arredondada, subabas conectadas
ao painel, tabelas, categorias e distribuição dos gráficos. Controles globais reais
são preservados. Formulários, tabelas, paginação, estados e gráficos usam Nutbook,
com adaptações locais e tokens que acompanham o tema.

Navegação: Resultados, Academias, Turmas, Conteúdos, Trilhas, Avaliações, Facilitador
e Configurações. Todas as abas renderizam conteúdo dentro da administração,
sem redirecionar para a experiência do aluno.

- Resultados: Overview e Relatórios (oito detalhes com schemas distintos).
- Turmas: Turmas e Validações; modal de criação/edição e histórico de revisões.
- Conteúdos: catálogo existente, Validações e Categorias.
- Academias: comparação, wizard de criação, edição, prévia e resultados.
- Trilhas: catálogo existente com busca e nível na URL, criação, edição e exclusão
  confirmada. A rota legada `/studio/trilhas` usa o mesmo painel administrativo.
- Avaliações: subabas Reação e Eficácia, indicadores e respostas por conteúdo,
  busca, filtros, colunas, paginação e CSV. Eficácia é explicitamente demonstrada
  pela nota final de aprendizagem (aprovação ≥ 70), não transferência ao trabalho.
- Facilitador: responsáveis demonstrativos, conteúdos conduzidos, pessoas,
  encontros presenciais e satisfação; detalhes por facilitador com filtros e CSV.
  A distribuição usa os IDs existentes, é determinística e não grava permissões.
- Configurações: identidade, aparência, público e permissões pelos acessos existentes.

Rota canônica: `/studio`. `/studio/conteudos` e
`/studio/academy/:id/analytics` continuam disponíveis. A URL conserva `tab`, `sub`,
`report`, `months`, `start`, `end`, `academy`, `q`, `status`, `sort`, `dir`,
`page`, `hidden`, `group`, `presenceGroup`, `history`, `detail` e `level`. O padrão são três meses,
incluindo o atual até hoje. `returnTo` aceita somente destinos administrativos
locais e acompanha editor, prévia e wizard. Subabas aceitam setas/Home/End.

## Dados e bases

`university-teaching.ts` reutiliza o recorte de `university-reporting.ts` para as
avaliações e atividades dos facilitadores. Os totais reconciliam com o Overview;
ausência de respostas resulta em “Sem base”. Regressão adicional:
`node scripts/test-university-teaching.mjs` (13 verificações).

`learning-demo.ts` lê academias, pessoas, catálogo, vínculos e público existentes.
Completa associações ausentes das academias de demonstração somente em memória;
listas explicitamente vazias e academias novas não recebem atividade fabricada.

`learning-analytics.ts` recorta/deduplica pessoas, matrículas e sessões.
`university-reporting.ts` acrescenta fixtures determinísticas de publicação,
avaliações, reação, custos e presenças. Overview, detalhes, rankings e exportações
usam os mesmos registros, sem médias de porcentagens:

- Participação: pessoas únicas com atividade / união do público elegível.
- Progresso/conclusão: matrículas pessoa–conteúdo criadas no período; conclusão
  considera o registro até a data final. Sessões de matrículas antigas também
  entram nas horas e acessos do período.
- Obrigatórios: somente matrículas de conteúdos obrigatórios.
- Reprovação: avaliações abaixo de 70 / avaliações realizadas no período.
- Reação: respostas registradas na escala de 1 a 5.
- Horas disponíveis: duração dos conteúdos únicos disponíveis até a data final.
- Horas realizadas: segundos das sessões únicas no período / 3600.
- Custos: lançamentos independentes por conteúdo, não derivados de acessos.
- Presenças: inscrições e presença confirmada em atividades presenciais próprias.
- Trilhas: matrículas demonstrativas por pessoa nos conteúdos das trilhas existentes.

Sem denominador: “Sem base”. Recortes sem atividade e buscas sem resultados têm
estados vazios. Não se deve somar academias para reconstruir o consolidado, pois
público, conteúdos e sessões podem ser compartilhados.

## Operações e publicação

Turmas/aprovações persistem exclusivamente em `smartleader:university-admin-demo:v1`.
Aprovar retira o item da fila; devolver exige justificativa. O histórico mantém a
decisão. Aprovações demonstrativas não publicam conteúdos reais.

Categorias integram a configuração editorial do rascunho. Salvar é explícito.
A prévia usa o rascunho; a experiência publicada usa sua versão. Os cinco grupos
automáticos podem ser ordenados/ocultados, mas não excluídos. Categorias editoriais
têm seleção própria de conteúdos, inclusive vazia. O aluno recebe apenas conteúdos
permitidos pelo público. “Seus Cursos” usa as turmas demonstrativas da pessoa
selecionada. Setas de ordenação são a alternativa ao arraste.

O adaptador local `components/compat/LibraryToolbar` usa o componente do Nutbook
compatível com quatro abas enquanto o pacote instalado está em 0.20.0.
A aba Conteúdos do aluno não foi removida. Não há nova API pública.

## Exportações

CSV contém recorte, linhas filtradas/ordenadas antes da paginação e colunas
selecionadas. UTF-8/BOM, separador `;`, aspas escapadas e fórmulas neutralizadas.
PDF é carregado sob demanda e reúne indicadores, evolução mensal, academias,
trilhas, conteúdos e engajamento do período/academia. Não exporta somente a
primeira página das tabelas.

## Verificação

```sh
node scripts/test-learning-analytics.mjs
node scripts/test-university-admin.mjs
node scripts/test-university-studio.mjs
node scripts/test-university-pdf.mjs
npm run build
```

Os testes usam armazenamento isolado em memória. Cobrem bases, deduplicação,
datas, ausência de base, schemas, exportações, filas, persistência e isolamento
rascunho/publicação. O PDF de QA é gravado em `/tmp` e inspecionado após renderização.

Conferência manual: relatórios, busca/colunas/paginação, criação/reabertura de turma,
aprovação/devolução, ordenação/visibilidade de categorias, prévia e retorno do
editor, filtros recarregáveis, temas e layouts desktop/tablet/celular.
Tabelas largas têm rolagem horizontal interna. O build completo inclui TypeScript;
o Vite ainda avisa sobre bundles grandes da aplicação e do renderizador PDF.

Protótipo local: sem backend, custos reais ou novas permissões efetivas.

## Convite de primeira entrada e apresentação dos cards

- O convite “Testar Universidade” aparece até o administrador testar ou escolher
  “Agora não”. A preferência usa `smartleader:university-discovery:v2`, isolada dos
  rascunhos. Configurações → Conhecer a Universidade permite reabrir o onboarding.
- O onboarding existente recebe o contexto de retorno. Se a universidade já
  existe, o convite abre um teste sem salvar nem publicar alterações. Sem uma
  universidade, a criação só persiste na conclusão explícita do fluxo.
- As ações do cabeçalho são Editar e Preview, alinhadas à direita.
- Cards de conteúdo, trilha e academia omitem subtítulos e aceitam títulos de
  até duas linhas no catálogo, editor e prévia. Descrições do modelo são mantidas
  para detalhes. As adaptações ficam no módulo, sem alterar a API do Nutbook.
- Regressão do convite: `node scripts/test-university-discovery.mjs`.
