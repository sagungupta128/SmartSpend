import { useEffect, useRef, useState } from 'react';

export const AnimatedNumber = ({ value = 0, formatter, duration = 520 }) => {
  const target = Number(value) || 0;
  const prefersReducedInit =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [display, setDisplay] = useState(() =>
    prefersReducedInit || duration <= 0 ? target : 0
  );
  const previousRef = useRef(prefersReducedInit || duration <= 0 ? target : 0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || duration <= 0) {
      previousRef.current = target;
      setDisplay(target);
      return;
    }

    const startVal = previousRef.current;
    const delta = target - startVal;
    if (Math.abs(delta) < 0.01) {
      previousRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + delta * eased;
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        previousRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return (
    <span className="num-tabular">
      {formatter ? formatter(display) : Math.round(display).toLocaleString()}
    </span>
  );
};
