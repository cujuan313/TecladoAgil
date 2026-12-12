import { useCallback, useEffect, useRef } from 'react';

/**
 * Halo que sigue al puntero sobre una tarjeta. Se desactiva en pantallas
 * táctiles y cuando el usuario prefiere menos movimiento.
 */
export function useSpotlight() {
  const ref = useRef(null);
  const frameRef = useRef(0);
  const enabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    enabledRef.current = finePointer && !reduced;

    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const onPointerMove = useCallback((event) => {
    if (!enabledRef.current || !ref.current) return;

    const element = ref.current;
    const x = event.clientX;
    const y = event.clientY;

    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      element.style.setProperty('--spot-x', `${x - rect.left}px`);
      element.style.setProperty('--spot-y', `${y - rect.top}px`);
      element.style.setProperty('--spot-opacity', '1');
    });
  }, []);

  const onPointerLeave = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    if (ref.current) ref.current.style.setProperty('--spot-opacity', '0');
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
