# Universidade e academias — execução e validação

Data: 07/09/2026. Branch: `Feat/uc-create-wizard`.
Base: plano aprovado em `plano-universidade-academias.md`, transcrição da reunião e comentários visuais do usuário.

Atualização: a rodada de auditoria end-to-end, com novos ajustes de gestão, onboarding e publicação, está em [Auditoria do protótipo](auditoria-ux-universidade-prototipo.md). Ela contém o status atual por pedido, links e a distinção entre lacunas de experiência e integração. As contagens de testes abaixo são históricas; a rodada atual possui 30 verificações.

## Entrega local

O editor mantém navegação e estrutura à esquerda, canvas central e propriedades do item
selecionado à direita. A edição de apresentação é contextual; conteúdo global e público
são ações separadas. Não foi feita publicação de dados reais nem deploy.

| Lote | Implementação | Limite |
| --- | --- | --- |
| 1 — Navegação | Universidade, Academias e Acesso dentro de Treinamento; gestão com menu global; edição imersiva. Menu de páginas com busca, hierarquia e fonte canônica de seeds/rascunhos. Retorno à página/listagem de origem e salvamento nos atalhos de navegação | Sem árvore arbitrária de subpáginas: a hierarquia segue universidade → academias, conforme o modelo atual |
| 2 — Edição | Campos internos de academia, imagens, tags, nível, categorias, identidade/banner sem formulários duplicados, histórico conjunto de identidade e configuração. Preview em largura real do dispositivo, com Ajustar/100% | Métricas de comportamento continuam demonstrativas; cobertura completa dos temas e componentes externos do DS exige rodada própria |
| 3 — Conteúdos | Modal compartilhada, miniaturas, busca, categorias, duração, seleção preservada entre filtros, visibilidade local e confirmação de zero vínculos. Erros de catálogo propagados; atualização reativa | Modelo definitivo de atividades e integração com o catálogo real de Treinamento não foram inventados |
| 4 — Público | Resultados em pessoas, busca, inclusão individual, regras reabertas, confirmação antes de aplicar. Duplicação com cópia opcional de público; sem cópia, público pendente impede publicação | Pessoas e regras são simulação local, não autorização de acesso |
| 5 — Publicação | Versão local atômica com identidade/configuração; renderer compartilhado de preview/aluno; rascunho não substitui snapshot publicado. Restauração gera rascunho. CTA de acesso corrigido | Publicação em servidor, autenticação, elegibilidade real e ranking por avaliação dependem de contratos/API |

## Cobertura dos elementos apontados

| Elemento | Caminho de edição / comportamento |
| --- | --- |
| Conteúdos que a academia oferece | Showcase → academia vinculada → apresentação do card: tópicos, imagem e textos; título do painel e CTA no bloco |
| Ícones dos benefícios | Promo → benefício → seletor de ícone; título, descrição e imagem também editáveis |
| Tags como RH / Cultura / Talentos | Trilha → apresentação → lista de tags, imagem, nível, título e descrição |
| Identidade interna da academia | Banner → nome, descrição, modelos, logo e fundo; thumbnail do card separado da capa |
| Conteúdo interno | Editar card → título, subtítulo e imagem locais; edição do registro original fica no catálogo e explicita o alcance global |
| Categorias internas | Linhas por categoria → categoria → título/subtítulo; ordem e visibilidade no painel |
| Blocos e vínculos | Seleção no canvas ou painel abre o mesmo inspetor; controles laterais de ordem, ocultação e recuperação preservados |
| Indicadores | Campos derivados identificados como dados do catálogo/uso; TOP 10 manual removido por não ter avaliação real que o sustente |
| Aparência | Configurações da página → tema, fonte e cantos; tokens semânticos aplicados ao renderer, preservando formas circulares |

## Semântica de dados e segurança

- `academy-library.ts` resolve IDs legados/slug e une seeds e rascunhos sem gravar apenas por listar páginas.
- `studio-events.ts` invalida consumidores após escrita local bem-sucedida. Conteúdos, trilhas e academias não dependem apenas de snapshots importados na inicialização.
- `undefined` em vínculos preserva o catálogo de demonstração legado; `[]` significa vazio intencional. A listagem distingue “Catálogo demo” de zero vínculos.
- Remover um card/desatrelar não exclui o registro global. A exclusão de academia deixa marcador `deletedAt`, impedindo reaparecimento pelo seed. Os dados ficam preservados no armazenamento local, mas **não há interface de lixeira/restauração de excluídos** nesta entrega.
- Cancelar a modal de vínculos descarta a seleção temporária, não alterações globais de catálogo já confirmadas. Essa diferença é explicitada na interface.
- Histórico visual inclui identidade, público e configuração; criação/edição global do catálogo é uma operação separada.
- Público: AND entre dimensões, OR entre valores; inclusão individual soma pessoas às regras. `configured: false` impede elegibilidade e publicação da cópia até configurar público. Não há regras novas de exclusão ou precedência de backend.
- Versões e rascunho são gravados juntos em uma escrita local. Falha não cria publicação parcial. O diálogo só fecha após sucesso; falha permite nova tentativa.
- A versão publicada congela configuração e identidade da página, não registros inteiros do catálogo global. Conteúdo global referenciado continua compartilhado.
- Versões legadas sem snapshot de identidade precisam de nova publicação local para servir a página; não se usa identidade do rascunho silenciosamente.
- Sem publicação local da universidade, a navegação do aluno mantém a demonstração legada. Com publicação local, o renderer resolve versões publicadas das academias, não rascunhos.

## Testes realizados

Automatizados, com armazenamento **isolado em memória**, sem tocar nos rascunhos do navegador:

```sh
node scripts/test-university-studio.mjs
npm run lint
npm run build
```

15 verificações de regressão passaram: normalização de duração/busca; seleção entre filtros;
listagem sem materializar seeds; deduplicação de slug/ID; exclusão sem reaparecimento;
coleções explicitamente vazias; duplicação sem liberação implícita; snapshot publicado
independente; falha de publicação atômica; falha de catálogo propagada; undo/redo de
identidade e configuração; composição de público; categorias vazias; biblioteca somente
publicada; restauração de identidade como rascunho.

Lint e build completos passaram. O build mantém bundles grandes; otimização de carregamento
não foi parte desta entrega.

Verificações no navegador local:

- Layout de três painéis, seleção do Showcase e inspeção visual em janela larga.
- Menu de páginas com 16 academias existentes, busca sem resultado e navegação academia/home.
- Modal única de conteúdos (corrigida a duplicação de dialogs), seleção de Liderança e Inovação através da busca e cancelamento sem aplicar vínculos.
- Vínculo de conteúdo, edição do título no inspetor e desfazer; alterações temporárias de teste desfeitas.
- Desfazer nome da academia, com nome original restaurado.
- Público abre resultados demonstrativos; cancelamento preserva configuração.
- Preview mobile de 375 px e retorno a desktop; ausência de overflow horizontal da página no cenário inspecionado.
- Navegação por Treinamento → Academias, ações sem disparar clique da linha, duplicação com opção de público desmarcada por padrão e cancelamento sem criar cópia.
- Personalizar a partir da listagem e Voltar retorna à listagem.

Não foram executadas exclusão ou publicação nos dados reais do navegador. Casos de falha
de armazenamento e publicação foram verificados apenas no armazenamento isolado.

## Pendências explícitas para produção / próxima rodada

### Revisão das modais de público e conteúdos

- Público: tema escuro, escolhas de modo explícitas, regras ao lado da prévia de pessoas, contagem, busca e identificação de inclusão por regra/individual. A base demonstrativa e o limite da simulação ficam visíveis.
- Conteúdos: separação Catálogo/Selecionados, duração como filtro progressivo, resumo de adições/remoções/exibição, estados vazios com ação de recuperação, e tabela que mantém ações visíveis na largura padrão.
- Formulários, confirmação de exclusão e menus internos acompanham o tema. O adaptador `use-studio-dialog-theme.ts` aplica tokens apenas aos portais do diálogo e aos menus abertos por seus controles focados; também diferencia os títulos acessíveis das modais empilhadas. É uma compatibilidade local com a API instalada do DS, sem mudar o tema global.
- Browser: público restrito a Analista reduziu 150 para 30; busca vazia e cancelamento confirmados. Seleção de conteúdo preservada ao buscar sem resultados; cancelar e reabrir restaurou zero vínculos. Formulário novo, Select, MultiSelect, menu de ações e exclusão cancelada verificados. Escape no formulário interno preserva a modal de catálogo.
- Nenhum conteúdo foi criado/excluído e nenhum público ou vínculo de teste foi salvo. Lint, build e 15 regressões passaram.
- A curadoria por componente interno foi retomada na rodada descrita abaixo.

### Curadoria editorial da academia

- Biblioteca = vínculos explícitos de conteúdos e trilhas. O editor e a prévia configurada não exibem mais o catálogo global quando não existem vínculos.
- Destaques = seleção editorial persistida em `academyContent.featuredContentIds`, independente dos vínculos. Não existe seleção automática por categoria. Adicionar um destaque também vincula o conteúdo; remover do destaque mantém o vínculo. Desvincular limpa referências editoriais; ocultar só suspende a exibição.
- Trilha em destaque e grid têm seleções e ordens independentes. Categorias permitem seleção/remoção/ordem dentro da categoria, além de textos e visibilidade.
- Seções vazias mantêm um acesso explícito à configuração no editor e não aparecem para o aluno. A faixa de destaques no editor não se move nem duplica os cards; listas curtas também não se repetem na visualização.
- Continue sua jornada e favoritos são pessoais, limitados à academia. O inspetor explica o caráter automático/demonstrativo; os favoritos não são alterados durante a edição. O filtro que repetia as abas passou a ser opcional, desativado por padrão, e não se pode mais ocultar apenas o texto de uma aba mantendo o botão vazio.
- Botões do banner têm destinos configuráveis entre os conteúdos vinculados. No editor abrem a configuração, não iniciam um conteúdo global arbitrário.
- Browser: adicionar Negociação e Técnicas de Vendas, reordenar, remover um e todos, conferir os dois vínculos preservados na biblioteca e desfazer as cinco alterações. Todos esses testes foram revertidos.
- 22 regressões: incluem ausência de destaques implícitos, vínculo atômico, remoção sem desvincular, ordem/visibilidade, referências ao desvincular, trilhas independentes e persistência/snapshot publicado isolado. APIs de pessoas, progresso e conteúdo real continuam fora desta integração local.

### Arrastar componentes na navegação

- Alças visíveis, cursor de arraste, indicação de destino e suporte a teclado na lista “Na página”. Banner e Abas permanecem fixos; itens ocultos permanecem na galeria.
- Drop atualiza a configuração existente em uma única ação, sem selecionar outro componente. As ações de subir/descer usam a mesma regra de ordenação.
- Validado no Browser: Escape cancela, teclado e mouse movem Destaques, canvas acompanha a lista, desfazer/refazer restaura a ordem. As alterações de teste foram revertidas.
- Build, lint e 26 regressões passaram, incluindo normalização, posições ocultas/fixas, inserção nos dois sentidos e persistência da ordem com histórico.

### Inspetor com referência visual Framer

- Painel direito com as cores originais do editor, cabeçalho compacto, seções recolhíveis com +/−, divisores e campos preenchidos arredondados. Textos usam rótulo à esquerda e controle à direita; a lista editorial vem depois dos textos.
- Refinamento de espaçamento: “Voltar ao bloco” tem faixa própria com afastamento de 24 px, seletor em Item e ajuda recolhida. Apresentação, Imagens e cada lista de tags/tópicos são grupos independentes, separados por divisores com maior contraste e 24 px de respiro. Sem mudança de cores ou dados.
- Instruções extensas ficam em “Como funciona”. Ações de editar apresentação, ordenar e remover itens ficam no menu de cada item. Seletor de adição mantém busca; Escape fecha apenas o seletor e devolve foco ao botão.
- Cards reutilizam a hierarquia de propriedades. Banner tem imagens compactas e modelos/capa do card recolhidos; o campo descrição resolve o mesmo conteúdo existente da academia. Paletas abrem sob demanda.
- Browser: grid vazio, abertura do catálogo sem adicionar, Escape, menu de item e editor do card, banner, aparência, recolher/expandir por Enter e alteração de título com prévia imediata/desfazer verificados. A alteração de teste foi revertida, sem publicação.
- Build, lint e 26 regressões passaram. Validação visual local a 1280 px; não representa certificação de todos os temas e larguras.

### Integração e cobertura restante

1. API de Treinamento para conteúdo/atividades, persistência, publicação e avaliações. A remoção do campo “Tipo” e preservação dos valores legados não substituem essa migração de domínio.
2. Identidade autenticada e elegibilidade aplicada no servidor. O filtro local não protege dados nem libera acesso real.
3. Ranking por reação: definir amostra, período, empates e ausência de dados. Recomendações do time permanecem fora desta fase.
4. QA ampliado de todos os temas, raios extremos, teclado/leitor de tela, galerias de ocultos, modais aninhadas e tamanhos intermediários. Não presumir cobertura integral a partir dos cenários acima.
5. Política completa de recuperação de excluídos e edição concorrente. Há tombstone local, mas não lixeira nem conciliação multiusuário.
6. Proteção contra saída abrupta/back nativo durante o debounce de salvamento, além dos atalhos controlados já cobertos.

As dependências de API foram perguntadas ao usuário durante a execução; não houve contrato
disponibilizado nesta etapa. As limitações acima não devem ser apresentadas como integração concluída.
