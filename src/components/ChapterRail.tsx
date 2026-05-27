import { useEffect, useRef } from "react";
import { CHAPTER_COUNT, story } from "../state/story";
import { CHAPTERS } from "../data/chapters";

export function ChapterRail() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const dots = Array.from(root.querySelectorAll<HTMLElement>(".rail-dot"));
    const indexEl = root.querySelector<HTMLElement>(".rail-index");
    const labelEl = root.querySelector<HTMLElement>(".rail-label");
    const progressEl = root.querySelector<HTMLElement>(".rail-progress-fill");

    let frame = 0;
    let lastChapter = -1;

    const tick = () => {
      const idx = Math.min(CHAPTER_COUNT - 1, Math.round(story.chapterFloat));
      if (idx !== lastChapter) {
        dots.forEach((dot, i) => dot.classList.toggle("is-active", i === idx));
        if (indexEl) indexEl.textContent = CHAPTERS[idx].index;
        if (labelEl) labelEl.textContent = CHAPTERS[idx].title.join(" ");
        lastChapter = idx;
      }
      if (progressEl) {
        const pct = (story.progress * 100).toFixed(2);
        progressEl.style.height = `${pct}%`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <aside ref={rootRef} className="chapter-rail" aria-hidden="true">
      <div className="rail-now">
        <span className="rail-index">00</span>
        <span className="rail-label">FORM AT REST</span>
      </div>
      <ol className="rail-dots">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <span className={`rail-dot ${i === 0 ? "is-active" : ""}`} />
            <span className="rail-dot-label">{c.index}</span>
          </li>
        ))}
      </ol>
      <div className="rail-progress">
        <span className="rail-progress-fill" />
      </div>
    </aside>
  );
}
