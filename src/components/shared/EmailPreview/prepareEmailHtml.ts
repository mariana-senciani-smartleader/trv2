/**
 * Prepara o HTML de um editor rich text pra ser renderizado no preview.
 *
 * Faz duas coisas, numa única caminhada no DOM:
 *
 * 1. **Poda** tags e atributos executáveis. Hoje o HTML é do próprio usuário na
 *    própria sessão (mock, sem backend), então o risco é self-XSS · a poda está
 *    aqui porque a caminhada já acontece e porque no dia em que o corpo vier de
 *    uma API ninguém vai precisar lembrar disso.
 * 2. **Embrulha placeholders soltos** (`{name}` digitado à mão) no mesmo
 *    `span[data-sia-variable]` que o chip do editor serializa · assim variável
 *    escrita na unha aparece destacada igual à inserida pelo popup.
 */

const BLOCKED_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META']);
const VARIABLE_SOURCE = '\\{[a-z0-9_]+\\}';
const CHIP_ATTR = 'data-sia-variable';

export interface PreparedEmailHtml {
  html: string;
  isEmpty: boolean;
}

function prune(root: HTMLElement): void {
  for (const el of Array.from(root.querySelectorAll('*'))) {
    if (BLOCKED_TAGS.has(el.tagName)) {
      el.remove();
      continue;
    }
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || ((name === 'href' || name === 'src') && value.startsWith('javascript:'))) {
        el.removeAttribute(attr.name);
      }
    }
  }
}

function wrapLooseTokens(root: HTMLElement, doc: Document): void {
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  /* Coleta antes de mexer · mutar o DOM durante a caminhada invalida o walker. */
  const targets: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    if (text.parentElement?.closest(`[${CHIP_ATTR}]`)) continue;
    /* RegExp nova por teste · com a flag `g` o lastIndex é stateful e faria um
       placeholder a cada dois passar batido. */
    if (new RegExp(VARIABLE_SOURCE, 'i').test(text.data)) targets.push(text);
  }

  for (const text of targets) {
    const parts = text.data.split(new RegExp(`(${VARIABLE_SOURCE})`, 'gi'));
    const fragment = doc.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (new RegExp(`^${VARIABLE_SOURCE}$`, 'i').test(part)) {
        const chip = doc.createElement('span');
        chip.setAttribute(CHIP_ATTR, part.slice(1, -1));
        chip.textContent = part;
        fragment.appendChild(chip);
      } else {
        fragment.appendChild(doc.createTextNode(part));
      }
    }
    text.replaceWith(fragment);
  }
}

export function prepareEmailHtml(rawHtml: string): PreparedEmailHtml {
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const body = doc.body;

  prune(body);
  wrapLooseTokens(body, doc);

  const isEmpty = !body.textContent?.trim() && !body.querySelector('img, hr, video, audio, iframe');

  return { html: body.innerHTML, isEmpty };
}

/** Quebra um texto puro em trechos, marcando quais são placeholders. */
export function splitVariableText(text: string): { value: string; isVariable: boolean }[] {
  return text
    .split(new RegExp(`(${VARIABLE_SOURCE})`, 'gi'))
    .filter(Boolean)
    .map((value) => ({
      value,
      isVariable: new RegExp(`^${VARIABLE_SOURCE}$`, 'i').test(value),
    }));
}
