# Revisão do editor da universidade

## Decisão de interação

O clique no canvas seleciona o bloco ou o item. Os campos ficam no painel lateral, com uma seleção explícita do item em edição e retorno ao bloco. Textos, listas e imagens mudam imediatamente no canvas e entram no mesmo histórico de desfazer e salvamento. A apresentação é específica desta página; o botão de abrir a academia acessa sua página completa.

## Lacunas corrigidas

- Showcase: edição dos tópicos oferecidos, nome da navegação, selo, título, descrição, imagem, título do painel e CTA. Seleção sincronizada com o carrossel; autoplay interrompido no editor. Navegação com tokens de tema e acesso horizontal no mobile. Identificadores de novas academias distinguem o catálogo dos aliases históricos do showcase.
- Promo: ícones dos dois benefícios, imagem do banner e campos de várias linhas. Os controles de ocultar selo, headline e benefícios agora são respeitados pelo renderizador.
- Trilhas: título, descrição, imagem, nível, tags e CTA do destaque. Tags podem ser adicionadas, removidas e reordenadas. Apresentação compartilhada entre destaque e grid, preservando os overrides antigos por tag. Seleção das trilhas e ordem dos dois blocos continuam independentes.
- Cards de academia e conteúdos: acesso aos detalhes de apresentação pelo canvas e pela lista lateral. Quantidades, duração e progresso continuam derivados dos dados de origem.
- Listas vinculadas: reordenação por botões, nomes acessíveis e fechamento do seletor com Escape. Remover o último conteúdo agora deixa uma lista vazia em vez de repor o catálogo padrão. Showcase e trilhas mantêm pelo menos um item.
- Hero: acesso a logo, fundo, textos e indicadores pelo editor do bloco.
- Navegação: troca de item volta ao início do painel. Os controles do canvas abrem a edição correspondente, inclusive tags e tópicos clicados diretamente.
- Preview: recebe textos ocultos, academias do showcase e conteúdos selecionados; abrir o preview salva primeiro a última edição.
- Responsividade: o canvas usa um iframe de mesma origem com portal React, mantendo contexto e eventos. CSS, fontes e tokens acompanham o documento principal. Media queries e unidades de viewport usam a largura real do dispositivo; ResizeObserver atualiza as fileiras. Atalhos de salvar/desfazer são encaminhados ao editor.
- Salvamento: falhas no armazenamento local mantêm o estado sujo e exibem uma ação para tentar novamente. Um timer antigo não apaga mais o estado de alterações recentes.
- Build: o resumo de alterações não publicadas do card do hub é renderizado pelo wrapper, compatível com a API do pacote instalado.

## Verificações realizadas

- Build de produção e ESLint nos arquivos alterados.
- Navegador: edição de tópicos e desfazer; ícones e ocultação de benefícios; inclusão/restauração de tags; upload/restauração de imagem; indicadores do hero; seleção de academia; preview imediato; ocultar e recuperar seção.
- Lista de conteúdos: remoção dos dez itens, verificação de estado vazio e restauração completa por desfazer.
- Desktop, tablet e mobile; inspeção com paletas clara e escura.
- Nova academia Tecnologia validada sem substituir Inovação.

Os dados temporários usados nos testes foram restaurados. Não foi feita publicação nem commit. A aplicação permanece usando o armazenamento local já existente; não há implementação de backend nesta revisão.
