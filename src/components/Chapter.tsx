import type { ChapterDef } from "../data/chapters";

type Props = {
  chapter: ChapterDef;
  isLast?: boolean;
};

function splitChars(word: string) {
  return word.split("").map((char, i) => (
    <span key={i} className="chapter-char-wrap">
      <span className="chapter-char">{char === " " ? " " : char}</span>
    </span>
  ));
}

export function Chapter({ chapter, isLast = false }: Props) {
  const variantClass = chapter.variant ? `chapter-${chapter.variant}` : "";

  return (
    <section
      id={`chapter-${chapter.id}`}
      data-chapter-section
      data-chapter-index={chapter.index}
      className={`chapter ${variantClass} ${isLast ? "is-last" : ""}`}
    >
      <div className="chapter-card">
        <header className="chapter-head">
          <span className="chapter-code">{chapter.code}</span>
          <span className="chapter-eye">{chapter.eyebrow}</span>
        </header>

        <h2 className="chapter-title" aria-label={chapter.title.join(" ")}>
          {chapter.title.map((word, wi) => (
            <span key={wi} className="chapter-word">
              {splitChars(word)}
            </span>
          ))}
        </h2>

        <p className="chapter-body">{chapter.body}</p>

        {chapter.meta && chapter.meta.length > 0 && (
          <dl className="chapter-meta">
            {chapter.meta.map((row) => (
              <div key={row.label} className="chapter-meta-row">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {chapter.variant === "contact" && (
          <a
            className="chapter-cta"
            href="https://www.upwork.com/freelancers/aonewebdeveloper?viewMode=1"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
          >
            Available on Upwork
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
      </div>
    </section>
  );
}
