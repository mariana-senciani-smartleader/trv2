---
title: Módulo Jornada · SmartApp gamificado
updated: 2026-04-20
author: Allan Mineiro
tags: [modules, jornada, smartapps, gamification, dark-mode, product-page, assets, figma]
related: [pesquisas.md, smart-connector.md, ../patterns/smartapp-product-pages.md, ../references/figma-ds-4.md]
---

# Jornada · SmartApp gamificado, sempre dark

SmartApp que transforma tarefas de liderança e colaboração em missões com avatares 3D, emblemas, ranking, níveis e SmartCoin (moeda com nome personalizável pela empresa) trocável por recompensas no SmartApp Marketplace. Página interna montada sobre o padrão `SmartAppDetail` (mesmo shell que Pesquisa e Connector), com bloco exclusivo próprio.

## Onde vive

- Produto: `src/modules/admin/smartapps/data.ts` · entrada `{ id: 'jornada', ... }` do array `SMART_APPS`
- Detail page: `src/modules/admin/smartapps/SmartAppDetail.tsx` · reaproveita 100% do shell
- Callout exclusivo: `JornadaGameCallout` (mesma arquivo), paralelo ao `PesquisasVoiceCallout`
- CSS: `src/modules/admin/smartapps/styles/smartappDetail.module.css` · bloco "JORNADA" no fim do arquivo

## Arquitetura · sempre dark, scope contido

Jornada é `data-theme="dark"` **apenas** dentro do detail page · o resto do app (TopMenu, SideMenu, lista de SmartApps) mantém o tema global do usuário.

Mecanismo:

```tsx
const isJornada = product.id === 'jornada';
return (
  <div
    className={`${styles.page} ${isJornada ? styles.pageJornada : ''}`}
    {...(isJornada ? { 'data-theme': 'dark' } : {})}
  >
    ...
  </div>
);
```

O atributo `data-theme="dark"` no wrapper ativa todos os `[data-theme="dark"] .xyz` já existentes no módulo. A classe `.pageJornada` expõe custom props de Jornada (violeta, fuchsia, pink, neon, gold) pra qualquer override local precisar.

## Paleta oficial da Jornada

```
violet:   #a855f7   (principal · avatares, heading accent)
fuchsia:  #c026d3   (secundário · stats, gradient shifts)
pink:     #ec4899   (acento quente · sparkles, highlights)
neon:     #22c55e   (progresso, missões concluídas, online status)
gold:     #fbbf24   (estrelas, coroas, emblemas do topo)
deep bg:  #0d0618 / #1a0b2e / #0b0516  (cosmic dark gradient)
```

Uso típico:
- Gradient principal: `linear-gradient(135deg, #7c3aed → #a855f7 → #ec4899)`
- Stats box: glass morphism translúcido sobre dark (`rgba(30, 10, 50, 0.75)` com backdrop-blur)
- Progress / missões concluídas: verde neon `#22c55e` sempre
- Emblemas / ranking 1° / coins: dourado `#fbbf24`

## Bloco exclusivo · `JornadaGameCallout`

Paralelo ao `PesquisasVoiceCallout`. Não tem `pricingPlans` · o callout substitui o generic Pro callout.

Estrutura:
- **Background layers** · 3 neon blooms (violet, pink, green) + grid de scanlines cósmicas + cosmic dark gradient base
- **12 ícones gaming flutuando**: 🏆 🎯 ⚡ 💎 🎮 👑 🔥 ⭐ 🚀 🎖️ 🏅 🪙 · mesma animação `gameFloat` 8-13s stagger
- **Badge**: `<Gamepad2 />` "JORNADA GAMIFICADA" (pill com border neon violeta)
- **Heading**: "Dê um **play** na sua gestão." (accent em gradient violeta→pink→verde com drop-shadow neon)
- **Subheading**: "Cada missão é uma conquista. Transforme a rotina em XP, emblemas e SmartCoin que o time inteiro vê acontecer em tempo real."
- **3 stats** (atual): `9 módulos conectados em tempo real` · `∞ missões customizadas pela empresa` · `🪙 moeda com nome próprio, trocada no Marketplace`

Respeita `prefers-reduced-motion` · zera todas as animações.

## Features visuais (6 rich + 8 simples)

Rich features · cada um com SVG animado usando avatares 3D reais do Figma + choreography de animação:

| Visual key | Feature | Gradient | Composição + animação |
|---|---|---|---|
| `avatar` | Avatares com cara de game | violet→pink | Central avatar-03 + 4 orbital (20, 22, 17, 12) · ring pulse loop |
| `emblem` | Emblemas que contam história | violet→gold | Hex com emblem-11 astronauta + estrela dourada rotating + 3 orbitais (medalha 01, diamante, alvo) · aparecem staggered no hover |
| `leaderboard` | Ranking dos Jogadores | green neon | Pódio 3-1-2 com avatares reais no topo (22, 03, 17) + coroa bob loop sobre 1° · bares crescem scaleY stagger 90ms, avatares chegam depois |
| `mission` | Missões que conectam módulos | violet→fuchsia | 3 rows com avatares reais (03 verde 100%, 20 violeta 60%, 22 pink 15%) · progress bars fill staggered 150ms + check circle spring |
| `level` | Níveis e SmartCoin | fuchsia→magenta | Hex "LVL 5" pulsando + halo + avatar-03 peek + XP bar fill + SmartCoin spin 360° no hover |
| `liveFeed` | Conquistas ao vivo | violet→neon green | 3 cards de conquista empilhados (Angelina, Brad, Cameron) com avatares reais + emblemas + pontos · cards stagger slide-in da direita + badge NEW pulsando no card 1 |

Todos respeitam `prefers-reduced-motion: reduce`.

### Convenções de animação usadas

- **Hover trigger**: `.richFeatureCard:hover .<classe>` · mesma família dos visuals de Pesquisa/Connector
- **Easings**: `cubic-bezier(0.16, 1, 0.3, 1)` pra entradas com overshoot, `ease-in-out` pra loops ambientes
- **Stagger**: 60-180ms entre elementos da mesma camada (bares, avatares, links)
- **Loops ambientes** (rodam mesmo sem hover): halos, crown bob, coin bob, sparkle blink, online dot blink
- **On-hover only**: progress fills, avatar arrivals, link draws, coin spin 360°
- **Transform origins**: usar `style={{ transformOrigin: 'X Y' }}` inline quando o elemento SVG tem pivô que não é seu centro geométrico

Simples (proOnly, listadas como pill na ausência):
- Jornadas ilimitadas · Usuários ilimitados · SmartCoin no Marketplace · Biblioteca completa de avatares · Missões personalizadas sem limite · Dashboard engajamento · Alertas jogadores online · Novas funcionalidades sem custo

## Conteúdo · content blocks

Tagline: "Transforme as tarefas diárias em missões gamificadas com avatares, emblemas, ranking e SmartCoin (ou o nome que sua empresa quiser dar à moeda) trocável por recompensas no Marketplace."

Content title: "Dê um play na sua gestão!"

7 highlights no overview: Avatares 3D e emblemas · Rankings e níveis · Missões conectadas aos módulos · Missões personalizadas criadas pela empresa · SmartCoin com nome personalizável · Troca no Marketplace · Trimestres temáticos.

## FAQ (9 perguntas)

1. O que é a Jornada Gamificada Smartleader?
2. Como o colaborador ganha pontos e emblemas? (biblioteca pronta + customizadas)
3. O que é SmartCoin e pra que serve?
4. **Posso renomear a moeda pra uma identidade própria?** (SmartCoin → EsquiCoin, PontoAlfa, etc)
5. A Jornada se conecta automaticamente com os outros módulos? (9 módulos listados)
6. Como crio missões personalizadas pra minha empresa? (modal com upload emblema + flags)
7. Como funcionam os ciclos temáticos? (período configurável · bimestre, trimestre, semestre, anual)
8. Qual a diferença entre o Plano Básico e o PRO?
9. Como ver o ranking e jogadores online?

## Moeda personalizável · detalhe importante

**Nome padrão**: `SmartCoin` · mascote coin dourado
**Customização pela empresa**: o nome da moeda é livre · podem chamar de EsquiCoin (exemplo real visto em cliente com mascote esquilo), PontoAlfa, BravoDollar, SuperCoin, o que fizer sentido pra cultura interna. Um toque de identidade que transforma a gamificação em linguagem própria do time.

Comunicar sempre o padrão (SmartCoin) e enfatizar a personalização como feature, não vender com o nome customizado de um cliente específico.

## Dependência cross-módulo (9 módulos conectados automaticamente)

O Jornada lê eventos dos outros módulos pra pontuar missões automaticamente · biblioteca pronta agrupada por módulo:

| Módulo | Exemplos de missão prontas |
|---|---|
| **Login** | Acessar o Smartleader X vezes por mês (1x, 2x, 3x, 4x) |
| **Perfil Individual** | Incluir foto, completar 80% do perfil, incluir todos os campos |
| **Metas** | Criar X metas no ciclo, aprovar todas as metas do ciclo |
| **Feedback** | Solicitar feedback (1/3/6/12 meses), assinar todos os recebidos, líder oferecer feedback de melhoria/favorável |
| **PDI** | Criar X ações de PDI no ciclo, garantir que cada colaborador tenha X PDIs cadastrados |
| **Treinamento** | Realizar X trilhas, garantir que cada colaborador realize X treinamentos |
| **Desempenho** | Autoavaliação dentro do prazo, avaliações pendentes, X Avaliações Expressas |
| **Início** | Reagir a X publicações, comentar X publicações, responder X enquetes |
| **Personalizadas** | Qualquer missão criada pela empresa |

Cada missão tem badge **"Todos"** (qualquer colaborador) ou **"Liderança"** (exclusiva para líderes).

## Modal "Criar missão personalizada"

Interface da empresa pra criar missões customizadas · campos:
- **Adicionar um emblema**: upload de PNG/SVG com arte própria (drag-drop)
- **Nome da missão**
- **Descrição** (placeholder exemplifica: "Garantir que todos os colaboradores do seu time completem no mínimo 90% dos seus Perfis Individuais")
- **Link** (opcional · ex.: vídeo tutorial, material de apoio)
- **Configurações gerais**:
  - **SmartCoin** (ou nome customizado) por missão completa
  - ☐ **Missão exclusiva para líderes**
  - ☐ **Anexo de evidência obrigatório** (exige comprovante antes de liberar os pontos)
- Botões: Cancelar · Salvar Missão

## Ciclo completo EsquiCoin → Marketplace

Jornada e Marketplace são SmartApps gêmeos:
1. Colaborador completa missão → ganha SmartCoin (ou moeda customizada)
2. Acumula ao longo do ciclo (período definido pela empresa · bimestre, trimestre, semestre, anual)
3. Vai no Marketplace → troca por produtos/folgas/vouchers cadastrados pela empresa
4. Empresa aprova (ou fluxo automático), colaborador recebe

Ambos os módulos integram · missão gera moeda, Marketplace consome moeda.

## Assets · avatares e emblemas reais (extraídos do Figma)

Localização: `public/assets/images/smartapps/jornada/`

- `avatars/avatar-00.png` … `avatar-23.png` · 24 avatares em linguagem de game · 192×192 PNG8, ~14KB cada
- `emblems/emblem-00.png` … `emblem-12.png` · 13 emblemas / memoji heads usados em diferentes áreas do dashboard · 160×160 PNG8, ~7-13KB cada
- `player-profile.svg` · perfil do jogador (Angelina · 1°)
- `leaderboard.svg` · Ranking dos Jogadores (5 linhas com avatares reais)
- `missions.svg` · tabela de Missões (6 linhas, emblemas coloridos)
- `avatar-selector.svg` · modal de seleção com grid 5×4 de avatares

### Mapeamento · personagens da referência → avatares reais

| Personagem | Avatar file | Descrição |
|---|---|---|
| Angelina Jolie (1°) | `avatar-03.png` | Mulher cabelo castanho, camisa roxa |
| Brad Pitt (2°) | `avatar-20.png` | Homem com bigode, cachecol roxo |
| Adam Sandler (3°) | `avatar-22.png` | Homem cabelo vermelho spiky |
| Cameron Diaz (3°) | `avatar-17.png` | Mulher com óculos, camisa rosa |
| Julia Roberts (3°) | letra "J" (fallback) | Sem avatar · círculo amarelo com J |
| Astronauta | `avatar-06.png` / `emblem-11.png` | Capacete espacial |

### Extração (para regenerar ou adicionar novos)

Scripts temporários usaram `sharp` pra decodificar + compactar os PNGs base64 embutidos nos SVG do Figma:

```bash
# Extrai base64 <image> tags em PNGs individuais
node extract-avatars.mjs <src.svg> <outDir> <prefix>

# Resize + PNG8 palette (reduz 60MB → 0.3MB)
node resize-avatars.mjs <dir> <sizePx>

# Inline: transforma href="./avatars/XX.png" em href="data:image/png;base64,..."
# Necessário porque SVG carregado via <img src> não acessa recursos externos.
node inline-images.mjs
```

### Workflow de edição dos mockups

Os 4 SVGs de `mediaItems` (`player-profile.svg`, `leaderboard.svg`, `missions.svg`, `avatar-selector.svg`) são carregados via `<img src>` no carrossel do overview. Isso quebra refs externas do tipo `<image href="./avatars/XX.png" />` · browsers isolam SVG-as-image.

Por isso os PNGs de avatar/emblem são **embutidos como data URIs base64 inline** no SVG final. Pra editar:

1. Decidir se edita direto o data URI (mais fácil) ou substitui por `./avatars/XX.png` pra trabalhar com o source limpo
2. Se optar pelo source limpo: editar markup, depois rodar `inline-images.mjs` pra reembedar
3. Tamanhos finais (com PNGs inlined):
   - `player-profile.svg` ~62KB (1 emblem + 2× Angelina)
   - `leaderboard.svg` ~82KB (4 avatares)
   - `missions.svg` ~120KB (6 avatares + 1 emblem)
   - `avatar-selector.svg` ~472KB (24 avatares pro grid completo)

Arquivos Figma originais (grandes, fora do repo):
- `Modal.svg` (81MB) · contém os 24 avatares com linguagem visual de game · node `5947-257338`
- `Dash-Colaborador2.svg` (8MB) · dashboard completo com emblemas/memojis · node `5947-256133`

## Gotchas

- Dark scope é **só** no `.page`, não no body. Se abrir modal/overlay via portal, o conteúdo do modal não herda dark automaticamente · aplicar `data-theme="dark"` no modal se ele for Jornada-related.
- Feature visual gradients não têm override em `[data-theme="dark"]` porque Jornada é sempre dark. Se alguém reusar `avatar|emblem|leaderboard|mission|level|liveFeed` num outro produto que respeite tema do usuário, vai aparecer vibrante demais em light mode. OK por enquanto, Jornada é o único consumidor.
- Os stats da callout usam verde neon no segundo item via `:nth-child(3)` (porque o primeiro divider é o :nth-child(2)). Se reordenar a estrutura, atualizar o selector.
- O emblema SVG usa `fill="#fbbf24"` inline (gold fixo) em vez de `currentColor` · intencional pra a estrela do medalha sempre sair dourada.
- `JORNADA_GAME_ICONS` usa emoji unicode, não Lucide. Render depende da fonte do sistema cobrir esses glyphs. Testar em Linux se parecer inconsistente.

## Pattern replicável

Qualquer SmartApp futuro que queira seu próprio bloco exclusivo segue o template:

1. Criar `<ModuleName>Callout` function paralela em `SmartAppDetail.tsx`
2. Adicionar branch `product.id === '<id>'` depois do Pesquisas e Jornada
3. Adicionar CSS classes `<ns>*` no módulo CSS, escopadas ao próprio bloco
4. Se precisar de escopo de tema próprio (light-only ou dark-only), usar o truque `pageJornada` + `data-theme` attribute
5. Documentar no `.nutshell/modules/<nome>.md` com o mesmo esquema deste arquivo
