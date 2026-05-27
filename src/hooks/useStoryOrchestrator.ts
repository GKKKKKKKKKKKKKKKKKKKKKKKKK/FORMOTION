import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTER_COUNT, story } from "../state/story";

gsap.registerPlugin(ScrollTrigger);

export function useStoryOrchestrator(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduceMotion
      ? null
      : new Lenis({
          duration: 1.15,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1,
          touchMultiplier: 1.4
        });

    const lenisTick = lenis ? (time: number) => lenis.raf(time * 1000) : null;
    if (lenis && lenisTick) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(lenisTick);
      gsap.ticker.lagSmoothing(0);
    }

    // Master ScrollTrigger drives the chapter float
    const master = ScrollTrigger.create({
      trigger: ".story",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        story.progress = self.progress;
        story.chapterFloat = self.progress * (CHAPTER_COUNT - 1);
      }
    });

    // Per-chapter text reveals tied to scroll position
    const chapterTriggers: ScrollTrigger[] = [];
    document.querySelectorAll<HTMLElement>("[data-chapter-section]").forEach((section) => {
      const chars = section.querySelectorAll<HTMLElement>(".chapter-char");
      const body = section.querySelector<HTMLElement>(".chapter-body");
      const meta = section.querySelectorAll<HTMLElement>(".chapter-meta-row");

      if (chars.length) {
        const t = gsap.fromTo(
          chars,
          { yPercent: 110, opacity: 0, rotate: 4 },
          {
            yPercent: 0,
            opacity: 1,
            rotate: 0,
            stagger: 0.02,
            ease: "power3.out",
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              end: "top 25%",
              scrub: 0.6
            }
          }
        );
        chapterTriggers.push(t.scrollTrigger!);
      }

      if (body) {
        const t = gsap.fromTo(
          body,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 65%",
              end: "top 30%",
              scrub: 0.6
            }
          }
        );
        chapterTriggers.push(t.scrollTrigger!);
      }

      if (meta.length) {
        const t = gsap.fromTo(
          meta,
          { x: 30, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 60%",
              end: "top 30%",
              scrub: 0.6
            }
          }
        );
        chapterTriggers.push(t.scrollTrigger!);
      }

      // Exit fade — pushes text away as the next chapter begins
      const card = section.querySelector<HTMLElement>(".chapter-card");
      if (card) {
        const t = gsap.fromTo(
          card,
          { y: 0, opacity: 1 },
          {
            y: -80,
            opacity: 0,
            ease: "power2.in",
            scrollTrigger: {
              trigger: section,
              start: "bottom 70%",
              end: "bottom 30%",
              scrub: 0.6
            }
          }
        );
        chapterTriggers.push(t.scrollTrigger!);
      }
    });

    // Pointer & inertia loop
    const onPointer = (event: PointerEvent) => {
      story.mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
      story.mouseY = -(event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let frame = 0;
    const loop = () => {
      story.followX += (story.mouseX - story.followX) * 0.06;
      story.followY += (story.mouseY - story.followY) * 0.06;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    // Refresh after fonts/layout settle
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(refreshTimer);
      window.removeEventListener("pointermove", onPointer);
      master.kill();
      chapterTriggers.forEach((t) => t.kill());
      ScrollTrigger.getAll().forEach((t) => t.kill());
      if (lenisTick) gsap.ticker.remove(lenisTick);
      lenis?.destroy();
    };
  }, [enabled]);
}
