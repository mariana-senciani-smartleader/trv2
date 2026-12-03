/**
 * Micro-interação do coração · um punhado de confetes saindo do ponto do
 * clique. É imperativo de propósito: serve a qualquer coração, inclusive os que
 * vivem dentro de componente do DS e só entregam um `onToggle` sem o evento.
 */

/** Cores da celebração · tokens da paleta, resolvidos no `body`. */
const COLORS = ['var(--sl-brand-500)', 'var(--sl-success-500)', 'var(--sl-warning-500)', 'var(--sl-error-500)', 'var(--sl-orange-500)'];
const PIECES = 14;
/** Um clique vale como origem por meio segundo · depois disso foi teclado. */
const POINTER_FRESH_MS = 500;

let pointer = { x: 0, y: 0, at: 0 };

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (event) => {
      pointer = { x: event.clientX, y: event.clientY, at: Date.now() };
    },
    { capture: true, passive: true },
  );
}

function origin(): { x: number; y: number } {
  if (Date.now() - pointer.at < POINTER_FRESH_MS) return pointer;
  const focused = document.activeElement;
  if (focused && focused !== document.body) {
    const box = focused.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

export function confettiBurst(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { x, y } = origin();
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  /* Camada acima de tudo, sem capturar clique · some sozinha no fim. */
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden';

  for (let index = 0; index < PIECES; index += 1) {
    const piece = document.createElement('span');
    const angle = (index / PIECES) * Math.PI * 2 + Math.random() * 0.5;
    const distance = 36 + Math.random() * 44;
    const dx = Math.cos(angle) * distance;
    /* Sobe mais do que desce · confete tem um arco pra cima. */
    const dy = Math.sin(angle) * distance - 18;
    piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:8px;height:8px;border-radius:${index % 2 ? '50%' : '2px'};background:${COLORS[index % COLORS.length]}`;
    layer.appendChild(piece);
    piece.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 26}px)) rotate(${Math.random() * 540}deg) scale(0.6)`, opacity: 0 },
      ],
      { duration: 720 + Math.random() * 260, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'forwards' },
    );
  }

  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 1100);
}
