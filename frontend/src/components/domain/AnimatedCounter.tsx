import { useEffect, useRef, useState } from "react";

import { formatMoney } from "../../utils/money";

/**
 * Animated counter — counts up from 0 to the target value with easing.
 * Inspired by React Bits animated counter.
 */
export function AnimatedCounter({ value, suffix = "", duration = 800 }: { value: number; suffix?: string; duration?: number }) {
  const [display, setDisplay] = useState(0);
  // Último valor pintado: la animación nueva arranca desde ahí sin depender de `display`.
  const displayRef = useRef(0);

  useEffect(() => {
    if (value === 0) {
      displayRef.current = 0;
      setDisplay(0);
      return;
    }

    const start = performance.now();
    const from = displayRef.current;
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = from + (value - from) * eased;
      displayRef.current = current;
      setDisplay(current);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  // Mismo formato que el resto de la app (es-ES: coma decimal).
  const formatted =
    suffix === "€"
      ? formatMoney(display)
      : suffix
        ? `${display.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${suffix}`
        : String(Math.round(display));

  return <>{formatted}</>;
}
