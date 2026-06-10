import { useCallback, useEffect, useRef, useState } from 'react';

interface UseSignaturePadResult {
  canvasRef: (node: HTMLCanvasElement | null) => void;
  isEmpty: boolean;
  clear: () => void;
  toDataURL: () => string | null;
}

interface UseSignaturePadOptions {
  strokeColor?: string;
  lineWidth?: number;
}

/* Canvas signature pad com pointer events · zero-dep.
   Usa callback ref + state pra fazer setup do contexto SÓ quando o canvas
   realmente entra no DOM (o pad mora dentro de `{titleDone && children}`
   no StepFrame, então monta tarde). Sem isso o ctxRef ficava null e o
   drawing não pegava. */
export function useSignaturePad(options: UseSignaturePadOptions = {}): UseSignaturePadResult {
  const { strokeColor = '#111827', lineWidth = 2.4 } = options;

  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  const canvasRef = useCallback((node: HTMLCanvasElement | null) => {
    setCanvas(node);
  }, []);

  /* Setup do contexto sempre que o canvas (re)monta. rAF garante que o
     layout terminou antes de medir · sem isso, getBoundingClientRect pode
     vir 0 em casos onde o pai ainda está em transition/animation. */
  useEffect(() => {
    if (!canvas) return;
    let cancelled = false;

    function setupCtx() {
      if (cancelled || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        /* Layout ainda não pronto · tenta no próximo frame. */
        window.requestAnimationFrame(setupCtx);
        return;
      }
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctxRef.current = ctx;
    }

    window.requestAnimationFrame(setupCtx);
    return () => { cancelled = true; };
  }, [canvas, strokeColor, lineWidth]);

  /* Listeners de pointer · re-attach quando o canvas muda. pointerleave
     foi removido propositalmente · com setPointerCapture o stroke pode
     continuar fora do bounding box (o leave matava o draw mid-stroke). */
  useEffect(() => {
    if (!canvas) return;

    function getPoint(e: PointerEvent) {
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function onDown(e: PointerEvent) {
      const ctx = ctxRef.current;
      if (!ctx || !canvas) return;
      const p = getPoint(e);
      if (!p) return;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      drawingRef.current = true;
      lastPointRef.current = p;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 0.01, p.y + 0.01);
      ctx.stroke();
      setIsEmpty(false);
    }

    function onMove(e: PointerEvent) {
      if (!drawingRef.current) return;
      const ctx = ctxRef.current;
      const last = lastPointRef.current;
      if (!ctx || !last) return;
      const p = getPoint(e);
      if (!p) return;
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      lastPointRef.current = p;
    }

    function onUp(e: PointerEvent) {
      drawingRef.current = false;
      lastPointRef.current = null;
      if (!canvas) return;
      try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    };
  }, [canvas]);

  const clear = useCallback(() => {
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
  }, [canvas]);

  const toDataURL = useCallback((): string | null => {
    if (!canvas || isEmpty) return null;
    return canvas.toDataURL('image/png');
  }, [canvas, isEmpty]);

  return { canvasRef, isEmpty, clear, toDataURL };
}
