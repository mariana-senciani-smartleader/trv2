/* Qual apresentação de Campos Personalizados o admin vê no protótipo ·
   "current" (réplica da produção, baseline), "drawer" (campo configurável no
   painel lateral) ou "modal" (as mesmas configurações num modal, com a prévia
   ao lado). Preferência por navegador; sem storage, cai no "current". */

export type Presentation = 'current' | 'drawer' | 'modal';

const KEY = 'custom-fields-presentation';
const listeners = new Set<() => void>();

function read(): Presentation {
  try {
    const stored = window.localStorage.getItem(KEY);
    /* "new" era o nome do painel lateral antes de existir o modal. */
    if (stored === 'drawer' || stored === 'new') return 'drawer';
    return stored === 'modal' ? 'modal' : 'current';
  } catch {
    return 'current';
  }
}

let value: Presentation = read();

export function getPresentation(): Presentation {
  return value;
}

export function setPresentation(next: Presentation) {
  value = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    /* Sem storage a escolha vale só nesta aba. */
  }
  listeners.forEach((listener) => listener());
}

export function subscribePresentation(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
