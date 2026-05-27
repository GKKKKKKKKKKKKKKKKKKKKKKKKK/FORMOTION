import { useEffect, useRef } from "react";

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let dx = window.innerWidth / 2;
    let dy = window.innerHeight / 2;
    let rx = dx;
    let ry = dy;
    let hovered = false;

    const onMove = (event: PointerEvent) => {
      dx = event.clientX;
      dy = event.clientY;
    };

    const interactiveSelector =
      "a, button, [data-cursor=hover], input, textarea, select, [role=button]";

    const onOver = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target && target.closest(interactiveSelector)) {
        hovered = true;
        ring.classList.add("is-hover");
      }
    };
    const onOut = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target && target.closest(interactiveSelector)) {
        hovered = false;
        ring.classList.remove("is-hover");
      }
    };

    let frame = 0;
    const animate = () => {
      rx += (dx - rx) * 0.18;
      ry += (dy - ry) * 0.18;
      dot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${hovered ? 1.8 : 1})`;
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, true);
    document.addEventListener("pointerout", onOut, true);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver, true);
      document.removeEventListener("pointerout", onOut, true);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
