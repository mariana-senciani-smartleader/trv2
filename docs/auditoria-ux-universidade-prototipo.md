# Universidade: auditoria de UX/UI e mapa de entrega

07/09/2026 · branch `Feat/uc-create-wizard` · protótipo local.

## Rodada dirigida aos quatro grupos da reunião de 31/08

Auditoria e execução focadas nos pedidos textuais da reunião, separando o que já estava
pronto do que ainda divergia. Seis itens já estavam entregues e não foram tocados:
título/subtítulo por bloco na universidade, ocultar por campo na universidade, destaques e
trilhas em destaque na academia, categorias V1 automática com setas, aba "Conteúdos" do aluno
e navegação Universidade para Academia.

### Regressão corrigida: alinhamento do showcase

Era o único item de fato quebrado, e não vinha da reunião: veio de trabalho não commitado
desta sessão. O código passava `sidebarEyebrow={null}` para desligar a lista lateral do
`AcademyShowcase` e a reimplementava com um grid local de 144 px, para conseguir pendurar
um `+` de curadoria.

Medição no preview da universidade, área de conteúdo de 1440 px entre x=349 e x=1757:

| Seção | Início | Fim |
| --- | --- | --- |
| Demais seções da página | 349 | 1757 |
| Showcase antes da correção | 513 | 1573 |
| Showcase depois da correção | 349 | 1725 |

Ou seja, 164 px de recuo à esquerda e 184 px de espaço morto à direita, só nesse bloco.
A correção devolveu o sidebar do pacote, o que também recuperou o ponto de marca, a seta do
item ativo e o respiro do header, e devolveu o repositório à invariante 12. Uma regressão
automatizada impede desligar esse sidebar de novo.

### O que mudou de comportamento

| Pedido | Antes | Agora |
| --- | --- | --- |
| Botão único para atrelar | Botão "Conteúdos" só para conteúdos; trilhas por picker inline nas seções | Botão "Biblioteca: N conteúdos · M trilhas" abrindo uma modal com abas Conteúdos e Trilhas, ambas com busca, filtros, checkbox e criação embutida |
| Criar sem sair do fluxo | "Novo conteúdo" na modal; trilha exigia ir para `/studio/trilhas` | "Nova trilha" abre o formulário dentro da modal |
| Excluir título/subtítulo | Só ocultar; campo vazio virava string vazia permanente na universidade | Botão Restaurar padrão quando existe texto próprio, e campo vazio volta ao padrão |
| Abas da academia | Ocultar por aba definido no painel e descartado antes de chegar ao editor | Abas só renomeiam, sem controle morto. Ocultar aba individual precisa de prop no `LibraryToolbar` |
| Terminologia de público | Editor dizia "Público", wizard dizia "Segmentação" | "Público", com "Toda a organização" e "Público específico" nos dois |

### Continua pendente

1. `+` inline no fim da fileira do showcase: o `AcademyShowcase` do `@smartleader/ui` 0.20.0
   não tem slot, e `../sml-ui` está em 0.10.0, atrás do pacote instalado. Especificado em
   `.sml-ui-pending/2026-09-07-academy-showcase-sidebar-footer.md`. Até subir, adicionar e
   remover academias funcionam pela barra de chips e pelo inspetor, só não na posição pedida.
2. Painel contextual à esquerda: a reunião pediu à esquerda, o editor de 07/09 pôs
   propriedades à direita. Mantido à direita, aguardando validação.
3. Segmentação na aba "Páginas": a aba "Design" citada na reunião não existe mais e Público
   já é ação de cabeçalho com modal. Aguardando validação.

Verificação desta rodada: 46 regressões, lint, build e conferência no navegador do
alinhamento do showcase, das duas abas da biblioteca com busca, seleção e cancelamento sem
gravar, e da ausência de controle de ocultar nos rótulos das abas.

## Leitura executiva

A jornada central pode ser demonstrada: criar uma academia, vincular conteúdos, escolher os destaques, editar, conferir a prévia, publicar uma versão e continuar editando sem substituir a versão publicada.

Não considero o protótipo 100% fechado. As principais lacunas restantes são de **coerência da demonstração e experiência**, não de backend: ranking por reação ainda não tem uma experiência completa; a gestão de atividades ainda é simplificada; detalhes legados de conteúdo e a lista administrativa de Acesso ainda usam dados demonstrativos distintos. Públicos reutilizáveis e a simulação por pessoa já estão implementados.

Esta rodada retomou o PDF completo de 67 páginas e o código já construído na sessão. A referência é a reunião “Atualização da Universidade e Academias”, de 31/08/2026. O plano antigo registra o diagnóstico inicial; não deve ser lido como status atual.

## Continuação: Visualizar como

Implementado na prévia, sem alterar permissões reais ou publicar páginas existentes.

| Conferir | Link / caminho | Resultado esperado |
| --- | --- | --- |
| Escolher pessoa | [Prévia de Joias](http://127.0.0.1:5173/studio/preview/joias) → Visualizar como | Busca nas mesmas 150 pessoas do Público; nome, área e identificador distinguem homônimos. Editor não aplica segmentação |
| Primeiro acesso | [Eve em Joias](http://127.0.0.1:5173/studio/preview/joias?viewer=colab-001) | Progresso zero, sem Continue sua jornada, trilhas com Iniciar. Certificado ainda bloqueado |
| Jornada em andamento | [Eve com progresso](http://127.0.0.1:5173/studio/preview/joias?viewer=colab-001&activity=active) | Progresso determinístico por pessoa/conteúdo; cards e detalhe usam o mesmo valor. Trilhas/academias agregam seus conteúdos vinculados |
| Favoritos e estado vazio | Prévia → favoritar um conteúdo → Meus Favoritos → trocar pessoa | Favoritos separados por pessoa e jornada, sem mexer nos favoritos existentes. Voltar à pessoa recupera a seleção nesta sessão; recarregar reinicia |
| Biblioteca do público | [Universidade como Eve](http://127.0.0.1:5173/studio/preview/studio-university?viewer=colab-001) | Academias filtradas pelo público; destaques e trilhas da universidade limitados aos vínculos acessíveis. Pessoa e jornada acompanham a navegação |
| Pessoa sem acesso | Academia com Público específico → Preview → Pessoa sem acesso | Atalho escolhe alguém realmente fora das regras. Página explica o motivo e oferece retorno. Em Público: Todos, o atalho fica indisponível e explica por quê |
| Versões independentes | Prévia de uma academia já publicada → alternar Ver publicada / Ver rascunho | Pessoa e jornada preservadas, mas cada versão aplica seu próprio público. Nenhuma publicação é feita ao alternar |

### Evidência desta continuação

- UI: Joias, primeiro acesso e com progresso; busca por pessoa; favorito de Eve ausente para Isabela e recuperado ao voltar; progresso de Liderança que Inspira em 20% no card e no detalhe.
- UI: cópia temporária de Joias, id `academy_9c71b748-f0f7-47b9-8cd3-f748aed329be`. Público pendente bloqueou a entrada; regra Liderança resultou em 30 elegíveis; publicação v1 bloqueou Isabela por hierarquia. Alteração posterior do rascunho para Todos permitiu sua entrada apenas no rascunho, mantendo o bloqueio na publicada.
- UI: primeiro acesso com 0%, botão Iniciar conteúdo e certificado bloqueado. A simulação não oferece moderação de comentários nem alternância para histórico administrativo; também omite o banner de recomendações de outra persona.
- A cópia foi removida pela UI ao terminar. A lista voltou a 16 academias. Seus registros continuam preservados localmente, sem exibição. Nenhuma academia original ou universidade foi publicada nesta continuação.
- Sete regressões adicionadas: resolução de pessoa/URL; exemplos reais de acesso; público pendente/inclusão individual; biblioteca filtrada; público independente por versão; progresso determinístico; favoritos isolados. Total: **37 verificações**.

Limites: é uma ferramenta de revisão do protótipo, não autenticação. O cenário de progresso é fixo, não um sistema de conclusão de aulas. Eventos, fórum, notas, duração e certificados ainda têm dados legados demonstrativos a harmonizar. A lista administrativa de Acesso ainda não foi unificada com a base de Público. Ranking permanece pendente. Públicos reutilizáveis foram implementados na continuação descrita abaixo.

## Continuação: públicos reutilizáveis

**Entrada:** [Editar Joias](http://127.0.0.1:5173/studio/academy/joias) → **Público: Todos** (ou o resumo do público atual) → **Públicos salvos**.

1. Configure regras e/ou inclusões individuais. A prévia informa quem está incluído antes de aplicar.
2. Abra Públicos salvos → Salvar como novo → dê um nome → Salvar público reutilizável.
3. Em outra academia, abra Público → Públicos salvos → Usar público salvo → selecione o nome. As regras são carregadas na prévia.
4. Clique em Aplicar público para atualizar **essa academia**. Cancelar descarta as alterações da academia, não um público que você salvou explicitamente na biblioteca.
5. Para manter um público reutilizável: carregue-o, ajuste as regras e use Atualizar salvo. É possível renomear na mesma ação. O aviso esclarece que academias anteriores não são atualizadas automaticamente.
6. Remover dos salvos pede confirmação. Não altera os públicos já aplicados e mantém o registro arquivado localmente, sem exibição.

O grupo começa recolhido para preservar o espaço de configuração e visualização de pessoas. A busca do seletor encontra públicos pelo nome. Nomes duplicados, ignorando maiúsculas e acentos, são impedidos; erros de armazenamento não são apresentados como sucesso nem apagam a biblioteca existente.

**Evidências:** foi salvo um público temporário com Liderança (30 pessoas), a modal foi cancelada e reaberta, o público foi recuperado, atualizado para Liderança + Analista (60 pessoas) e renomeado. A lista atualizou imediatamente. A remoção exigiu confirmação; cancelar a modal manteve Joias com Público: Todos. O público temporário foi removido dos salvos ao final; seu registro está arquivado localmente. Nenhuma academia existente foi alterada ou publicada nesse teste.

**Verificação:** cinco regressões adicionais cobrem cópia independente das regras, nomes, atualização/remoção sem afetar academias/publicações, comparação de regras e falhas de armazenamento. Total atual: **42 verificações**. Lint, build e `git diff --check` passaram; permanece o aviso de bundles grandes do projeto.

## Links e caminhos para conferir

Os links abaixo abrem o ambiente local enquanto o servidor da porta 5173 estiver rodando. Os dados de demonstração ficam neste navegador. Não são links de um site publicado na internet.

| Área | Abrir | Caminho e o que conferir |
| --- | --- | --- |
| Entrada da gestão | [Universidade](http://127.0.0.1:5173/studio) | Treinamento → Universidade. Atalhos para academias, catálogo, trilhas e acesso; editar ou visualizar a página inicial |
| Lista de academias | [Academias](http://127.0.0.1:5173/studio?tab=academias) | Busca por nome, filtro por status, capas e menus de ações. Clicar na academia abre seu editor |
| Criação da universidade | [Onboarding da universidade](http://127.0.0.1:5173/studio/create?mode=reconfigure) | Gestão → ações da universidade → template. É reconfiguração da página existente; não conclua o fluxo apenas para consultar |
| Criação de academia | [Nova academia](http://127.0.0.1:5173/studio/create-academy) | Template → Personalizar → Catálogo → Seções → Público → Abrir academia. O resultado é um rascunho |
| Editor da página inicial | [Editar universidade](http://127.0.0.1:5173/studio/academy/studio-university) | Páginas à esquerda; selecione um bloco ou card; propriedades à direita. Configurações da página abre identidade/aparência |
| Editor da academia | [Editar Joias](http://127.0.0.1:5173/studio/academy/joias) | Mesmo editor, com Conteúdos e Público no topo. O menu Páginas mantém a universidade e as academias acessíveis |
| Conteúdos vinculados | [Joias → Conteúdos](http://127.0.0.1:5173/studio/academy/joias) | Botão Conteúdos → Catálogo/Selecionados → marcar, ocultar ou desmarcar → Salvar vínculos. Cancelar não aplica a seleção |
| Curadoria de destaques | [Joias → Componentes](http://127.0.0.1:5173/studio/academy/joias) | Componentes → Destaques → Conteúdos em destaque → Adicionar conteúdo à seção. Menu do item oferece editar, ordenar e remover |
| Público da academia | [Joias → Público](http://127.0.0.1:5173/studio/academy/joias) | Público → organização inteira ou público específico → regras/pessoas → Aplicar público |
| Públicos reutilizáveis | [Joias → Públicos salvos](http://127.0.0.1:5173/studio/academy/joias) | Público → Públicos salvos → salvar nome/reutilizar/atualizar/remover. Aplicar público confirma somente na academia atual |
| Prévia da universidade | [Visualizar universidade](http://127.0.0.1:5173/studio/preview/studio-university) | Sem controles de edição. Clicar numa academia navega para a prévia dela; Voltar ao editor retorna à página |
| Prévia da academia | [Visualizar Joias](http://127.0.0.1:5173/studio/preview/joias) | Conteúdos, trilhas, favoritos e detalhe de conteúdo. Barra identifica que é prévia do rascunho |
| Versão publicada | [Universidade publicada](http://127.0.0.1:5173/studio/preview/studio-university?view=published) · [Joias publicada](http://127.0.0.1:5173/studio/preview/joias?view=published) | Editor → Publicar → Publicar agora → Ver versão publicada. Sem uma publicação anterior, o link mostra um estado explicativo com acesso ao editor, não publica automaticamente |
| Catálogo global | [Conteúdos](http://127.0.0.1:5173/studio/conteudos) | Gestão → Catálogo de conteúdos. Edição aqui afeta o registro compartilhado, não apenas a apresentação em um card |
| Trilhas globais | [Trilhas](http://127.0.0.1:5173/studio/trilhas) | Gestão → Trilhas. Organizar jornadas e depois vinculá-las à academia |
| Pessoas e papéis | [Acesso à universidade](http://127.0.0.1:5173/studio/access) | Gestão → Acesso. Diferente do público de uma academia. [Abrir convite](http://127.0.0.1:5173/studio/access?invite=1) |
| Histórico | [Editor de Joias](http://127.0.0.1:5173/studio/academy/joias) | Cabeçalho → Histórico de versões → restaurar uma versão como rascunho; publicar é uma ação separada |

Modais e componentes selecionados não têm uma URL própria. Por isso os links levam à página e a coluna ao lado indica os cliques necessários.

## Corrigido nesta rodada

| Problema encontrado | Ajuste realizado | Evidência / critério |
| --- | --- | --- |
| Gestão tinha caminhos dispersos | Atalhos explícitos no hub para as cinco áreas | Navegação “Gestão da universidade” no hub |
| Lista de academias sem localização rápida | Busca tolerante a acentos, filtro de status, capas, contagem filtrada e limpar filtros | Busca por um nome inexistente resulta em estado recuperável |
| Catálogo, trilhas e acesso ainda repetiam o cabeçalho global | Removido o segundo cabeçalho e o espaço reservado a ele; rolagem própria e retorno à universidade. Catálogo/trilhas também não repetem o título dentro da tabela | Um único shell global nas três páginas; títulos e formulários dentro da área útil |
| Atalhos legados de convite/configuração iam para abas inexistentes | Destinos corrigidos para Acesso e editor da universidade | URLs existentes, sem `tab=pessoas` ou `tab=configuracoes` |
| Onboarding permitia selecionar “Publicada” antes de publicar | Criação sempre em rascunho, com orientação para revisar/publicar no editor | Etapa Personalizar não possui seleção manual de status |
| Ranking TOP 10 manual ainda aparecia no onboarding | Retirado o controle que não correspondia à experiência exibida | Não é apresentado como ranking calculado; experiência automática continua pendente |
| Prévia mostrava conteúdos não selecionados | Vínculos vazios explícitos e mesma resolução de coleções usada no editor | Zero selecionados mostra zero conteúdos; após confirmar um vínculo, ele aparece nas categorias, mas não vira destaque automaticamente |
| Etapa de ordenar seções repetia campos de identidade e tratava abas como título/subtítulo | Banner e abas fixos mostram contexto e indicação de onde editar | Identidade fica em Personalizar; rótulos de navegação ficam no editor |
| Prévia tinha saídas redundantes e não diferenciava versão | Barra única com contexto, Voltar ao editor, Universidade e alternância entre rascunho/publicada | Rotas `?view=published` resolvem o snapshot, não o rascunho |
| Publicação dizia “0 componentes” numa página montada | Contagem das seções configuradas, usando o modelo real da página | Academia de teste mostrou 6 seções; Joias mostrou 7. Seções vazias podem ficar ocultas para o aluno |
| Modal de publicar cortava topo/rodapé e ficava atrás do shell | Altura limitada, rolagem, ações acessíveis, tipografia corrigida, foco/Tab/Escape e camada acima do shell | Inspeção em janela 1280 × 720; foco retorna ao acionador ao cancelar |
| Publicação usava um resumo de público alheio à academia | Resumo da configuração da academia e aviso de público pendente | Público “Todos”: 150 pessoas na simulação; cópia sem público fica bloqueada |
| Sucesso da publicação sumia num toast | Confirmação persistente com “Ver versão publicada” e “Continuar editando” | Publicação de teste v1 completou a sequência pela interface |
| Editar depois de publicar continuava parecendo estar publicado | Indicador “Alterações não publicadas” compara configuração e identidade | Nome alterado no rascunho; publicado manteve o nome anterior |
| Janela de convite usava camada inferior ao shell | Camada ajustada, preservando o fluxo existente | Não altera envio ou pessoas; apenas apresentação |

## Pedidos do PDF: status atual do protótipo

“Entregue” significa experiência disponível no protótipo. Não significa serviço de produção. “Parcial” indica uma lacuna de experiência que ainda merece desenho ou execução. As funcionalidades anteriores desta sessão estão registradas em `execucao-universidade-academias.md`; os ajustes acima são desta rodada.

| # | Pedido e páginas do PDF | Status | Evidência / caminho |
| --- | --- | --- | --- |
| 01 | Integração ao Treinamento, sem dashboard redundante; pp. 1–2, 61–62, 65 | Entregue na navegação | Treinamento → Universidade/Academias; hub direciona indicadores a Resultados. Cabeçalhos duplicados removidos nesta rodada |
| 02 | Imersão apenas em criação/edição; pp. 2–3 | Entregue | Gestão preserva menu global; criação, editor e prévia têm foco na página |
| 03 | Edição contextual lateral e prévia direta; pp. 3–6, 40–43 | Entregue | Seleção no canvas ou em Componentes abre inspetor direito |
| 04 | Elementos visíveis editáveis; pp. 10–11 | Parcial no conjunto completo | Banner, benefícios/ícones, showcase/tópicos, tags, cards e seções possuem campos. Métricas e conteúdo detalhado precisam de uma demonstração mais coerente; não são todos campos livres |
| 05 | Adicionar/remover academias; pp. 4–6 | Entregue | Linhas/showcase → vínculos. Mesma biblioteca para navegação e seletores |
| 06 | Ordenar pelo painel e arraste; pp. 7–9 | Entregue | Componentes → alça, teclado ou menu. Banner/Abas fixos; histórico preservado |
| 07 | Ocultar e recuperar pela galeria; p. 9 | Entregue | Ocultar no canvas/menu; Adicionar na galeria recupera a configuração |
| 08 | Eliminar redundância de hero/identidade; pp. 11–14 | Entregue nos fluxos revisados | Banner abre identidade; onboarding não repete campos de identidade na etapa de ordenação |
| 09 | Paleta, fonte e cantos consistentes; pp. 14–17 | Parcial na validação visual total | Configurações da página; renderer compartilhado. Não foi feita uma matriz de todas as paletas, todos os componentes e todos os tamanhos |
| 10 | Recomendações do time só na fase 3; pp. 17–18 | Adiado conforme reunião | Recurso não habilitado na configuração da universidade. Detalhes legados ainda contêm exemplos de recomendações, que devem entrar na limpeza da demonstração |
| 11 | Conceito e navegação de Páginas; pp. 19, 35–43 | Entregue | Árvore Universidade → Academias, separada de Componentes. Não há páginas arbitrárias de múltiplos níveis |
| 12 | Modelos de descrição; pp. 20–22 | Entregue | Personalizar → modelos; Banner → modelos de descrição. IA não foi apresentada como entregue |
| 13 | Status e imagem da academia; p. 22 | Entregue no fluxo de rascunho/publicação | Capa do card separada do banner; status vem da publicação; alterações posteriores ficam sinalizadas |
| 14 | Ranking automático por reação; pp. 22–24 | Parcial | Ranking manual retirado. Falta demonstrar nota, quantidade de respostas, período e estado “sem avaliações”, com exibição configurável |
| 15 | Reusar a modal de conteúdo; pp. 24–29 | Entregue | Mesmo catálogo no onboarding e botão Conteúdos do editor |
| 16 | Confirmar seleção explicitamente; pp. 26–28 | Entregue | Salvar vínculos, inclusive zero; Cancelar mantém a seleção anterior |
| 17 | Catálogo visual com busca, categoria e duração; pp. 24–25, 29–32 | Entregue | Modal → miniaturas, busca, categoria, Duração, Selecionados e recuperação de busca vazia |
| 18 | Conteúdo composto por atividades; pp. 31–32 | Parcial | Coluna de tipo removida; recurso descrito como atividade; vínculo expande módulos/atividades. Falta um fluxo completo de compor múltiplas atividades no editor do conteúdo |
| 19 | Gestão em modal, sem superlotar painel; pp. 37–46 | Entregue | Catálogo na modal; no inspetor fica apenas a curadoria do bloco e apresentação dos itens |
| 20 | Público em modal, reabrindo configuração; pp. 46–50 | Entregue | Público no topo; draft interno; Aplicar/Cancelar |
| 21 | Regras dinâmicas, pessoas e filtros reutilizáveis; pp. 49–58 | Entregue no protótipo | Regras, resultado, busca, inclusão individual e públicos nomeados com reutilização, atualização e remoção. Público e Visualizar como compartilham a mesma base; Acesso administrativo ainda requer harmonização |
| 22 | Duplicar com público opcional; pp. 58–59 | Entregue | Academias → menu → Duplicar; opção explícita. Sem copiar, público precisa ser definido antes de publicar |
| 23 | Priorizar ajustes rápidos antes de aprofundar público; pp. 60–61 | Aplicado à execução | Estrutura/edição/vínculos vieram antes; esta rodada fecha transições e apresentação de publicação |

## Verificação da jornada

### Exercitado nesta rodada no navegador

1. Gestão e criação da academia temporária “QA temporária · Jornada UC”: os seis passos, nome/descrição, um conteúdo confirmado no catálogo e abertura do editor.
2. Catálogo inicialmente vazio, sem conteúdo implícito na prévia. Um vínculo gerou categorias; destaque permaneceu vazio até seleção editorial.
3. Destaque escolhido no inspetor e presente na versão publicada. Seções de trilha vazias não apareceram na visualização publicada.
4. Publicação v1 com confirmação persistente; acesso à publicada; retorno ao editor; edição posterior do nome; aviso de alterações não publicadas. Publicada manteve o nome anterior; rascunho mostrou o novo.
5. Abertura do detalhe de conteúdo a partir da versão publicada e fechamento. Não é uma homologação de todas as ações internas de fórum, certificado ou player.
6. Público de Joias: Toda a organização = 150; Público específico + Liderança = 30. Cancelamento sem aplicar nas páginas existentes.
7. Modal de publicação de Joias: 7 seções configuradas e público da academia; cancelada sem publicar essa página.
8. Gestão de academias: busca vazia recuperável e identificação da academia temporária; caminhos de retorno.
9. Página inicial da universidade, propriedades e zoom; revisão do diálogo de publicação sem publicar a universidade existente.
10. Acesso, catálogo e trilhas: remoção do segundo cabeçalho e verificação das entradas/retornos. Não foram enviados convites reais.

As evidências de arraste por mouse/teclado, desfazer/refazer de curadoria, tags, ícones e modais em outras larguras pertencem às rodadas anteriores desta sessão e estão no registro de execução. Não foram todas repetidas nesta rodada.

A academia temporária foi removida da listagem ao final. O mecanismo mantém seus registros no armazenamento local, sem exibição. Não foram publicadas nem excluídas as academias existentes do usuário, nem a universidade.

### Verificações automatizadas

- `node scripts/test-university-studio.mjs`: **42 verificações**, com armazenamento isolado em memória (30 da rodada inicial, sete de Visualizar como e cinco de públicos salvos).
- Novos casos: contagem de seções; público de publicação/pendência; explicação de versões independentes; detecção de identidade/aparência não publicadas.
- Casos anteriores: curadoria explícita, vínculo, remoção, ordem, visibilidade, desfazer/refazer, versões, público e filtros.
- `npm run lint`, `npm run build` e `git diff --check`: passaram na verificação final. O build mantém o aviso de bundles grandes já existente.

Testes automáticos não certificam qualidade visual nem substituem uma sessão com usuários. A inspeção desta rodada foi em janela de 1280 × 720; não afirmo cobertura de todos os breakpoints e temas.

## Como eu melhoraria o protótipo a seguir

| Prioridade | Melhoria de UX, sem exigir backend | Por quê / aceite |
| --- | --- | --- |
| 1 | Cenários coerentes de demonstração: editor, colaborador incluído e colaborador não incluído | Mesmas pessoas, conteúdos, duração e progresso do começo ao fim. Hoje Público usa 150 pessoas; Acesso mostra outra base; detalhe do conteúdo tem textos e métricas de exemplo distintos |
| Aplicado | “Visualizar como…” com pessoas da base de Público | Biblioteca e acesso por pessoa, primeiro acesso/com progresso, favoritos isolados e versões independentes. Evidências e limites na seção de continuação acima |
| Aplicado | Público reutilizável: salvar nome, reaplicar, editar regras e remover | Biblioteca local na modal de Público; aplicação explícita por academia, sem atualização automática dos públicos já utilizados |
| 1 | Ranking por reação com três estados visuais | Sem avaliações; amostra insuficiente; nota/ranking demonstrativo com período e quantidade. Controle de mostrar/ocultar, sem TOP 10 inventado |
| 1 | Composição visual de conteúdo e atividades | Criar conteúdo → adicionar/reordenar atividades → conferir como aluno. A implementação atual simplifica o formulário a um recurso |
| 2 | Onboarding mais curto e retomável | Template + identidade, biblioteca, revisão final; ajustes de estilo/ordem no editor. Acrescentar salvar e sair/retomar, em vez de depender de uma sessão longa |
| 2 | Revisão de publicação com links para corrigir pendências | Já informa versão, público e seções. Evoluir para apontar diretamente seção vazia, academia ainda em rascunho e destino de botão faltante |
| 2 | Revisão visual sistemática de componentes legados | Padronizar contraste, mensagens, datas, acentos e estados do detalhe de conteúdo; retirar Lorem ipsum e recomendações que aparentam estar prontas |
| 2 | Recuperação explícita | Há ocultar/restaurar componentes e histórico de versões, mas não há lixeira de academias na UI. Tornar essa recuperação compreensível antes de tratar exclusão como final |

Minha recomendação é priorizar **coerência de cenários e previsibilidade de ações**, antes de adicionar mais opções de estilo. Isso permite testar se alguém consegue montar e publicar a experiência sem explicações externas.

## Arquivos de referência

- [Registro anterior de execução](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/docs/execucao-universidade-academias.md)
- [Plano original e matriz da reunião](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/docs/plano-universidade-academias.md)
- [Publicação: revisão e estados](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/lib/studio/publish-review.ts)
- [Prévia e versão publicada](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/app/studio/preview/[id]/page.tsx)
- [Gestão de academias](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/src/modules/admin/treinamento/universidade/components/studio/academies/AcademiesManager.tsx)
- [Regressões](/Users/brunodelorence/Desktop/sml/nutshell-smartleader/scripts/test-university-studio.mjs)
