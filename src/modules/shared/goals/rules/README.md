# rules/ · a camada que não se reescreve

**Zero React. Zero import de componente. Zero CSS.**

Tudo aqui é TypeScript puro e roda em qualquer runtime: Vue, Node, teste. Quando
o Plano de Metas for implementado em outro framework, estes arquivos são
**copiados**, não traduzidos.

## A regra de ouro

**Decisão de negócio não mora em componente.** Se uma condição responde "o
sistema permite?" ou "qual é o resultado?", ela pertence aqui.

O caso que motivou a extração: `needsEvidence` (a obrigatoriedade de anexo do
card 86ak6tjyf, que **não** é retroativa) vivia dentro do `GoalAppraisalView.tsx`.
Quem fosse portar a tela teria que inferir a regra lendo JSX · é exatamente onde
o retrabalho erra, e o erro é silencioso.

## As três camadas do módulo

| Pasta | Natureza | No port |
| --- | --- | --- |
| `rules/` | TS puro · decisões e cálculos | **copia** |
| `types.ts` | contratos de dados | **copia** |
| `data/` | store mock em memória | **descarta** (vira chamada de API) |
| `views/`, `components/` | React | **reescreve** |
| `styles/` | CSS Modules · o conteúdo das regras copia; os nomes de classe, não (são hash) | **copia** |

A mesma função que a tela usa para desabilitar o botão é a que o `saveAppraisal`
usa para rejeitar o salvamento. Isso é intencional: o card exige que a regra
valha no backend, e uma única definição impede que a UI e a validação divirjam.

## O que não entra aqui

Formatação que só existe por causa do design system (mapear farol para classe
CSS, converter anexo para o `UploadedFile` do DS) fica no componente. A fronteira
é: **se muda com o framework, não é regra.**
