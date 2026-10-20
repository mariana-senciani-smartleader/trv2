---
title: Handoff de port · PORT.md e api-contract.ts
updated: 2026-09-02
author: claude
tags: [conventions, port, handoff, api, prototype]
related: [typescript.md, ../architecture/project-structure.md, ../references/legacy-vue.md]
---

# Handoff de port

O protótipo do Nutshell não vira produção sozinho: alguém lê a tela e escreve o
frontend conectado. **Deduzir regra lendo JSX é onde o retrabalho erra, e o erro
é silencioso** · a tela continua parecendo certa com a conta errada.

Dois arquivos existem pra que ninguém precise deduzir:

| Arquivo | O que é |
| --- | --- |
| `<módulo>/PORT.md` | o handoff · decisões, regras e mapa pra API |
| `<módulo>/rules/api-contract.ts` | espelho dos nomes reais de tabela e coluna |

Exemplar completo: `src/modules/shared/goals/PORT.md` na branch
`feat/goals-close-goal`. Quando esta convenção e o exemplar divergirem, o
exemplar é quem está certo · ele nasceu de um port real.

## Quando escrever

Quando o protótipo do módulo **entra em implementação** · card aceito, escopo
fechado. Não se escreve PORT.md pra exploração que vai ser descartada; escrever
cedo demais documenta decisão que ainda vai mudar.

Quem escreve é quem construiu o protótipo, enquanto a decisão ainda está fresca.
Reconstituir depois custa mais e perde justamente o que não está no código: o
que foi tentado e descartado, e por quê.

## A estrutura que torna o port barato

O handoff só funciona se o módulo estiver dividido por **natureza de código**,
não por tipo técnico:

| Pasta | Natureza | No port |
| --- | --- | --- |
| `rules/` | TS puro · decisões e cálculos, zero React | **copia** |
| `types.ts` | contratos de dados | **copia** |
| `styles/` | CSS Modules com nome estável (`sl-plan-row`) | **copia** |
| `data/` | store mock em memória | **descarta** |
| `views/`, `components/` | React | **reescreve** |

**Regra de ouro: decisão de negócio não mora em componente.** Se uma condição
responde "o sistema permite?" ou "qual é o resultado?", ela pertence a `rules/`.
A fronteira é: **se muda com o framework, não é regra** · mapear farol pra classe
CSS fica no componente; decidir a cor do farol, não.

A mesma função que a tela usa pra desabilitar o botão é a que o store usa pra
rejeitar a operação. Uma definição só impede que UI e validação divirjam · e é o
que o backend vai reimplementar, então precisa estar legível num arquivo só.

## O que o PORT.md tem

Oito seções. Nem todo módulo usa todas, mas a ordem importa: quem lê está
decidindo se copia ou reescreve, e precisa saber isso antes de qualquer detalhe.

**1 · O que se copia e o que se reescreve.** A tabela de pastas acima, preenchida
pro módulo, mais **o percentual copiável e como você contou**. É o número que
diz se o protótipo está pagando · sem ele a conversa vira opinião.

**2 · Telas e rotas.** Uma linha por rota. Se houver aba, dizer se o estado dela
vem da URL ou de componente · essa é a primeira coisa que um port quebra.

**3 · Mapa para a API.** Tabela `campo do protótipo → coluna real`, com **data e
origem da verificação** ("verificado em 02/09/2026 nos models Eloquent"). Aqui
moram os achados que contradizem o protótipo, e cada um com sua consequência:
valor já calculado pelo servidor, número formatado que não se formata de novo,
índice que começa em 1 e não em 0, mês fiscal que não é mês civil.

**4 · Quem é o dono da conta.** O que o servidor calcula e o que a tela calcula.
Quando as duas coisas existem, o nome declara a intenção (`saved*` lê o que veio
apurado, `preview*` reflete edição não salva) e o doc diz qual pode ser exibida
como resultado. Recalcular o que o servidor já mandou produz um segundo número
pra mesma pergunta, divergente no arredondamento.

**5 · As regras que não estão óbvias na tela.** As três ou quatro que um port
apressado quebra sem perceber. Critério de entrada: se a regra não aparece na
tela sem interação específica, ela entra. Exemplo real: obrigatoriedade que
**não** é retroativa · ligar a flag no meio do ciclo não transforma o histórico
em pendência.

**6 · Permissão por perfil.** Matriz ação × perfil, e onde cada bloqueio é
aplicado. Se o card exige que a regra valha no backend, dizer isso · e dizer
quantas camadas o protótipo usa (esconder o controle, redirecionar a rota,
rejeitar no store), porque o port precisa reproduzir as três.

**7 · O que o protótipo NÃO resolve.** Escopo, não regressão. Sem esta seção,
lacuna intencional chega como bug.

**8 · Armadilha de ambiente.** Dependência de versão não publicada do DS, flag,
config de cliente. É o que faz o módulo não compilar na máquina de quem recebe.

## `rules/api-contract.ts`

**Espelho, não fonte.** Os tipos do domínio nascem dos prints e batem na forma,
não nos nomes; sem o contrato, quem implementa traduz o modelo duas vezes · uma
pra ler o protótipo, outra pra descobrir o payload.

Três regras:

- **Datar a verificação** no topo, dizendo o que foi lido (models, resources,
  helpers). Se a API mudar, este é o arquivo que fica errado primeiro.
- **Marcar o que ainda não existe** no backend, em bloco separado e explícito ·
  é o pedido de coluna nova, e precisa ser distinguível do que já está lá.
- **Zero React**, como todo o `rules/`.

## Como medir a fronteira

`npm run measure:surface` (ou `node scripts/measure-change-surface.mjs <raiz>`,
que aceita o caminho de outro worktree) conta, por módulo, quantos arquivos
mudam numa troca de mock por API. É o Integration Change Surface: a conta que
diz se vale extrair contrato de serviço, e a linha de base contra a qual medir
depois.

Três colunas, três histórias:

- **`consom` / `valor`** · arquivos fora de `data/` que importam fixture ou store,
  e quantos imports de valor. É o acoplamento real.
- **`tipo`** · `import type` vindo de `data/`. Barato de redirecionar, mas
  sinaliza tipo de domínio nascido junto do mock em vez de morar em `types.ts`.
- **`inline`** · proxy de fixture dentro do componente. **Número baixo nas outras
  colunas não é boa notícia quando este está alto**: significa que o dado de
  demonstração não está numa pasta pra descartar, está espalhado no JSX.

### Baseline · 02/09/2026

Na `main` (331 arquivos de módulo): **91 arquivos, 27% da árvore**, mudam numa
troca de mock por API. O pior caso por acoplamento explícito é
`admin/recrutamento` · 23 arquivos em `data/`, 64 consumidores, 73 imports de
valor. O pior caso escondido é `admin/treinamento` · 97 arquivos, 1 MB, **zero**
import de `data/` e 28 arquivos com fixture inline.

O `shared/goals` da branch `feat/goals-close-goal` é, na data, **o único módulo
do repositório com `rules/` extraído (7 arquivos) e `PORT.md` escrito**. São 27
arquivos, 9 consumidores e 11 imports de valor · a menor fronteira absoluta
entre os módulos com dado próprio, e a que já tem o mapa da API pronto. É o
candidato natural a piloto de contrato de serviço.

Depois do baseline: `shared/surveys` (06/10/2026, relatório e-NPS) nasceu com
`rules/` e `PORT.md`, mas **sem** `api-contract.ts` · o backend não foi lido, e o
PORT.md diz isso em vez de inventar nome de coluna.

## O que NÃO vai no PORT.md

- Repetição do que o código já diz com clareza · o doc é pro que não está lá.
- Print de tela. O protótipo roda; imagem envelhece e não é consultável.
- Roadmap, estimativa, status de card. Isso é ClickUp.
- Qualquer coisa que exija abrir o JSX pra entender · se precisou, a regra está
  no lugar errado e o conserto é mover pra `rules/`.

## Template

```markdown
# <Módulo> · o que este protótipo decidiu

Documento de handoff. Existe para que quem implementar de verdade não precise
deduzir regra lendo JSX.

Cards: [<id>](<url>)

## 1 · O que se copia e o que se reescreve
<tabela de pastas> + "São X% das linhas copiáveis" e como contou.

## 2 · Telas e rotas
<tabela rota → tela>. De onde vem o estado de aba.

## 3 · Mapa para a API
Verificado em <data> em <origem>. <tabela protótipo → coluna>.
Achados que contradizem o protótipo, com a consequência de cada um.

## 4 · Quem é o dono da conta
O que o servidor calcula, o que a tela calcula, e o que pode ser exibido.

## 5 · As regras que não estão óbvias na tela
As que um port apressado quebra.

## 6 · Permissão por perfil
<matriz ação × perfil> e em quantas camadas cada bloqueio vale.

## 7 · O que o protótipo NÃO resolve
Escopo, não regressão.

## 8 · Armadilha de ambiente
O que impede o módulo de compilar na máquina de quem recebe.
```
