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
    return { file, line: Number(position[2]), column: Number(position[3]) };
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
    if (name && !IGNORED_COMPONENTS.has(name) && !chain.includes(name)) chain.push(name);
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
  if (d.source) lines.push(`${d.source.file}:${d.source.line}:${d.source.column}`);
  if (d.chain.length) lines.push(`Componente: ${d.chain.slice(0, 4).join(' ← ')}`);
  lines.push(`Elemento: <${d.tag}>`);
  if (d.moduleClasses.length) lines.push(`Classe CSS: .${d.moduleClasses.join(' .')}`);
  if (d.text) lines.push(`Texto: "${d.text}"`);
  lines.push(`Rota: ${route}`);
  return lines.join('\n');
}
