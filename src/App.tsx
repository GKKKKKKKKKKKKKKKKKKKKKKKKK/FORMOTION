import { useEffect, useState } from "react";
import { Preloader } from "./components/Preloader";
import { Cursor } from "./components/Cursor";
import { StoryScene } from "./components/StoryScene";
import { Chapter } from "./components/Chapter";
import { ChapterRail } from "./components/ChapterRail";
import { useStoryOrchestrator } from "./hooks/useStoryOrchestrator";
import { CHAPTERS } from "./data/chapters";

export default function App() {
  const [loaded, setLoaded] = useState(false);

  useStoryOrchestrator(loaded);

  useEffect(() => {
    if (!loaded) return;
    document.body.classList.add("is-ready");
    return () => document.body.classList.remove("is-ready");
  }, [loaded]);

  return (
    <>
      <StoryScene />
      <Cursor />
      <Preloader onComplete={() => setLoaded(true)} />

      <div className="page" aria-hidden={!loaded}>
        <header className="story-nav">
          <a href="#chapter-idle" className="story-brand" data-cursor="hover">
            <span className="story-brand-mark">◐</span>
            <span>WU</span>
          </a>
          <span className="story-now">
            <span className="story-now-pill">
              <span className="story-now-dot" />
              FORM · A SCROLL STUDY
            </span>
          </span>
          <a
            className="story-contact"
            href="https://www.upwork.com/freelancers/aonewebdeveloper?viewMode=1"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
          >
            Upwork ↗
          </a>
        </header>

        <ChapterRail />

        <main className="story">
          {CHAPTERS.map((chapter, i) => (
            <Chapter
              key={chapter.id}
              chapter={chapter}
              isLast={i === CHAPTERS.length - 1}
            />
          ))}
        </main>

        <footer className="story-foot">
          <span>© WU · 2026</span>
          <span>BUILT WITH REACT · THREE.JS · GSAP · LENIS</span>
          <span>SCROLL TO LOOP</span>
        </footer>
      </div>
    </>
  );
}
