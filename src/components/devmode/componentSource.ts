/* Leitura da origem de um elemento da UI · alimenta o seletor de componente.

   React 19 guarda, em dev, um `_debugStack` em cada fiber: um Error criado no
   momento do `jsxDEV`, cuja pilha aponta para o arquivo e a linha onde o JSX
   foi escrito. É daí que sai a localização · não há transform de build nem
   atributo `data-*` envolvido, e por isso nada disso existe em produção.

   O `@vitejs/plugin-react` v6 largou o Babel (usa oxc), então a alternativa de
   carimbar `data-source` no JSX não estava disponível. */

/* Rótulos e marca do gatilho que liga o modo.

   Moram aqui, e não junto do botão, porque o overlay precisa RECONHECER o
   próprio gatilho no DOM: ele intercepta ponteiro e clique na fase de captura,
   então sem isso clicar no botão pra desistir seria lido como uma seleção e
   sairia copiando os dados do próprio botão.

   A identificação é por `data-picker-toggle`. Antes era por `aria-label`,
   porque o gatilho vivia no `leftAction` do `@smartleader/ui` e aquele era o
   único atributo que o consumidor controlava. O gatilho virou aba própria do
   Nutshell (o header fica atrás do backdrop de qualquer modal), então o
   atributo voltou a ser nosso · e um `data-*` não quebra se o rótulo mudar. */
export const PICKER_TOGGLE_LABEL_OFF = 'Selecionar componente da tela';
export const PICKER_TOGGLE_LABEL_ON = 'Sair da seleção de componente';

export const PICKER_TOGGLE_SELECTOR = '[data-picker-toggle]';

/** Um quadro de pilha já resolvido para caminho do repo. */
export interface SourceLocation {
  /** Caminho relativo à raiz do projeto (ex. `src/modules/.../View.tsx`). */
  file: string;
  line: number;
  column: number;
  /** URL do módulo servido pelo Vite · chave do sourcemap. */
  url: string;
  /**
   * `true` quando linha e coluna já passaram pelo sourcemap, ou seja, apontam
   * pro ARQUIVO EM DISCO. Quando `false`, a posição é a do módulo transformado
   * e **não deve ser exibida** · ver o bloco sobre o desvio, abaixo.
   */
  mapped: boolean;
}

export interface ElementDescription {
  /** Componente React dono deste nó · o primeiro ancestral que não é host. */
  componentName: string | null;
  /** Cadeia de componentes, do mais próximo ao mais distante. */
  chain: string[];
  source: SourceLocation | null;
  /** Tag HTML do nó (`div`, `button`, ...). */
  tag: string;
  /** Classes de CSS Module já sem o hash (ex. `row`, `rowMuted`). */
  moduleClasses: string[];
  /** Primeira linha de texto visível · ajuda a identificar o nó no arquivo. */
  text: string;
}

interface FiberLike {
  type: unknown;
  return: FiberLike | null;
  _debugStack?: { stack?: string };
}

/* React expõe o fiber numa chave com sufixo aleatório por root. */
export function getFiber(el: Element): FiberLike | null {
  const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
  if (!key) return null;
  return (el as unknown as Record<string, FiberLike>)[key] ?? null;
}

/**
 * Nome que sobrou da minificação · `Rf`, `xh`, `Th`.
 *
 * O `@smartleader/ui` é consumido como bundle construído e minificado, então o
 * React só tem o identificador mangled dos componentes dele. Mostrar isso na
 * cadeia é pior que não mostrar nada: "Rf ← AdminInicio" faz quem lê procurar um
 * componente chamado Rf. Filtrados, sobra o componente de aplicação mais
 * próximo, que é verdadeiro e útil · e o `arquivo:linha` continua exato, porque
 * vem da pilha do `jsxDEV`, não do nome.
 *
 * Dois sinais, os dois impossíveis num componente escrito à mão: nome com até
 * duas letras, ou começando em minúscula (JSX exige inicial maiúscula pra
 * renderizar um componente, então `xh` nunca seria chamado como `<xh />`).
 *
 * A correção de verdade é no DS · pedido registrado em `.sml-ui-pending/`.
 */
function looksMinified(name: string): boolean {
  return name.length <= 2 || /^[a-z]/.test(name);
}

function componentNameOf(fiber: FiberLike): string | null {
  const type = fiber.type;
  if (typeof type === 'string') return null;
  if (typeof type === 'function') {
    const fn = type as { displayName?: string; name?: string };
    return fn.displayName || fn.name || null;
  }
  if (type && typeof type === 'object') {
    const obj = type as { displayName?: string; render?: { name?: string } };
    return obj.displayName || obj.render?.name || null;
  }
  return null;
}

/* Ruído de infraestrutura · aparece em toda cadeia e não ajuda a localizar nada. */
const IGNORED_COMPONENTS = new Set([
  'Route',
  'RenderedRoute',
  'Routes',
  'Router',
  'BrowserRouter',
  'Outlet',
  'StrictMode',
  'Suspense',
  'Fragment',
]);

/**
 * Converte uma URL de módulo do Vite em caminho do repo.
 * `http://localhost:5180/src/a/B.tsx?t=123` → `src/a/B.tsx`
 */
function toRepoPath(url: string): string | null {
  const withoutQuery = url.split('?')[0];
  const match = withoutQuery.match(/\/(src\/.+)$/);
  return match ? match[1] : null;
}

/* ─── Tradução da posição · sourcemap ──────────────────────────────────────

   A pilha do `_debugStack` traz a posição no MÓDULO TRANSFORMADO pelo Vite, não
   no arquivo em disco. O browser só aplica sourcemap na exibição do DevTools; a
   string de `error.stack` continua com a posição gerada.

   O desvio não é constante, ele CRESCE ao longo do arquivo · cada import
   reescrito e cada JSX expandido em `jsxDEV(...)` acrescenta linhas. Medido em
   08/09/2026 no `WhiteboardWelcomeModal.tsx`: a pilha dizia 100, o título está
   na 59. Quarenta e um de erro.

   Isso é pior que não ter linha nenhuma: manda quem lê pro lugar errado com a
   confiança de um número exato. Por isso a posição só é exibida depois de
   passar por aqui, e some quando a tradução falha.

   O Vite serve o módulo com sourcemap inline em base64 · basta buscar o mesmo
   URL (já em cache do browser) e decodificar. */

const VLQ_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decodifica um segmento VLQ base64 em seus campos numéricos. */
function decodeVlq(segment: string): number[] {
  const out: number[] = [];
  let shift = 0;
  let value = 0;
  for (const char of segment) {
    const digit = VLQ_CHARS.indexOf(char);
    if (digit < 0) return out;
    value += (digit & 31) << shift;
    if (digit & 32) {
      shift += 5;
    } else {
      const negative = value & 1;
      value >>= 1;
      out.push(negative ? -value : value);
      value = 0;
      shift = 0;
    }
  }
  return out;
}

type Mapper = (line: number, column: number) => { line: number; column: number } | null;

/** Constrói o buscador de posição original a partir do campo `mappings`. */
function buildMapper(mappings: string): Mapper {
  const porLinha: Array<Array<[number, number, number]>> = [];
  let srcLine = 0;
  let srcColumn = 0;
  for (const linha of mappings.split(';')) {
    let genColumn = 0;
    const segmentos: Array<[number, number, number]> = [];
    for (const raw of linha.split(',')) {
      if (!raw) continue;
      const campos = decodeVlq(raw);
      genColumn += campos[0] ?? 0;
      if (campos.length >= 4) {
        srcLine += campos[2];
        srcColumn += campos[3];
        segmentos.push([genColumn, srcLine, srcColumn]);
      }
    }
    porLinha.push(segmentos);
  }

  return (line, column) => {
    const segmentos = porLinha[line - 1];
    if (!segmentos || segmentos.length === 0) return null;
    /* O segmento válido é o último que começa antes da coluna procurada. */
    let escolhido = segmentos[0];
    for (const seg of segmentos) {
      if (seg[0] <= column - 1) escolhido = seg;
      else break;
    }
    return { line: escolhido[1] + 1, column: escolhido[2] + 1 };
  };
}

const mapperCache = new Map<string, Mapper | null>();
const emVoo = new Map<string, Promise<void>>();

/**
 * Busca e decodifica o sourcemap de um módulo · idempotente e cacheado.
 *
 * Retorna quando o mapa está pronto (ou marcado como impossível). O overlay
 * chama isso ao passar o mouse e redesenha depois, então a primeira vez num
 * arquivo mostra o caminho sem linha, e da segunda em diante já vem completo.
 */
export function primeSourceMap(url: string): Promise<void> {
  if (mapperCache.has(url)) return Promise.resolve();
  const jaPedido = emVoo.get(url);
  if (jaPedido) return jaPedido;

  const pedido = fetch(url)
    .then((r) => (r.ok ? r.text() : ''))
    .then((texto) => {
      const inline = texto.match(/sourceMappingURL=data:application\/json;(?:charset=[^;]+;)?base64,([A-Za-z0-9+/=]+)/);
      if (!inline) {
        mapperCache.set(url, null);
        return;
      }
      const mapa = JSON.parse(atob(inline[1])) as { mappings?: string };
      mapperCache.set(url, mapa.mappings ? buildMapper(mapa.mappings) : null);
    })
    .catch(() => {
      mapperCache.set(url, null);
    })
    .finally(() => {
      emVoo.delete(url);
    });

  emVoo.set(url, pedido);
  return pedido;
}

/** Aplica o sourcemap se ele já estiver em cache · nunca bloqueia o hover. */
function traduzir(loc: SourceLocation): SourceLocation {
  const mapper = mapperCache.get(loc.url);
  if (!mapper) return loc;
  const original = mapper(loc.line, loc.column);
  return original ? { ...loc, line: original.line, column: original.column, mapped: true } : loc;
}

/**
 * Primeiro quadro da pilha que aponta para código do projeto.
 *
 * O topo é sempre o `jsxDEV` do runtime e o fundo é o `react_stack_bottom_frame`
 * do react-dom · os dois são descartados por não estarem em `/src/`.
 */
function parseSource(stack: string | undefined): SourceLocation | null {
  if (!stack) return null;
  for (const rawLine of stack.split('\n')) {
    const match = rawLine.match(/\((https?:\/\/[^)]+)\)/) ?? rawLine.match(/(https?:\/\/\S+)/);
    if (!match) continue;
    const target = match[1];
    const position = target.match(/^(.*):(\d+):(\d+)$/);
    if (!position) continue;
    const file = toRepoPath(position[1]);
    if (!file) continue;
    return traduzir({
      file,
      line: Number(position[2]),
      column: Number(position[3]),
      url: position[1],
      mapped: false,
    });
  }
  return null;
}

/* CSS Modules do Vite geram `_nome_hash_linha` · o nome original é o 2º campo. */
function stripModuleHash(className: string): string | null {
  const match = className.match(/^_(.+)_[a-z0-9]{5,}_\d+$/);
  return match ? match[1] : null;
}

export function describeElement(el: Element): ElementDescription {
  const fiber = getFiber(el);
  const chain: string[] = [];
  let source: SourceLocation | null = null;

  let node = fiber;
  for (let depth = 0; node && depth < 30; depth += 1) {
    /* A origem vem do fiber do próprio nó · a pilha dele já aponta pro arquivo
       do componente que escreveu este JSX. */
    if (!source) source = parseSource(node._debugStack?.stack);
    const name = componentNameOf(node);
    if (name && !IGNORED_COMPONENTS.has(name) && !looksMinified(name) && !chain.includes(name)) {
      chain.push(name);
    }
    node = node.return;
  }

  const moduleClasses = Array.from(el.classList)
    .map(stripModuleHash)
    .filter((c): c is string => c !== null);

  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);

  return {
    componentName: chain[0] ?? null,
    chain,
    source,
    tag: el.tagName.toLowerCase(),
    moduleClasses,
    text,
  };
}

/** Bloco de texto que vai pra área de transferência. */
export function formatDescription(d: ElementDescription, route: string): string {
  const lines: string[] = [];
  if (d.source) {
    /* Sem tradução, a posição é a do módulo transformado · o caminho sozinho é
       mais útil que um número errado. */
    lines.push(d.source.mapped
      ? `${d.source.file}:${d.source.line}:${d.source.column}`
      : `${d.source.file}`);
  }
  if (d.chain.length) lines.push(`Componente: ${d.chain.slice(0, 4).join(' ← ')}`);
  lines.push(`Elemento: <${d.tag}>`);
  if (d.moduleClasses.length) lines.push(`Classe CSS: .${d.moduleClasses.join(' .')}`);
  if (d.text) lines.push(`Texto: "${d.text}"`);
  lines.push(`Rota: ${route}`);
  return lines.join('\n');
}
