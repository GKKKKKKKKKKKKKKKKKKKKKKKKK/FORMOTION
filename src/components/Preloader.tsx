import { useEffect, useRef, useState } from "react";

type Props = { onComplete: () => void };

export function Preloader({ onComplete }: Props) {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    let raf = 0;
    let value = 0;
    const start = performance.now();
    const total = 2400;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - t, 3);
      value = Math.floor(eased * 100);
      setPct(value);

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDone(true);
        if (!completedRef.current) {
          completedRef.current = true;
          setTimeout(onComplete, 850);
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <div className={`preloader ${done ? "is-done" : ""}`} aria-hidden={done}>
      <div className="preloader-grid" />
      <div className="preloader-content">
        <span className="preloader-label">— INITIALIZING SHADERS</span>
        <div className="preloader-counter">
          <span>{String(pct).padStart(3, "0")}</span>
          <span className="preloader-counter-unit">%</span>
        </div>
        <div className="preloader-bar">
          <span style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <span className="preloader-meta">WU · INTERACTIVE LAB</span>
      </div>
      <div className="preloader-curtain preloader-curtain-a" />
      <div className="preloader-curtain preloader-curtain-b" />
    </div>
  );
}
