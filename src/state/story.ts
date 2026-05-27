// Shared mutable state read every frame by the WebGL scene and written by
// ScrollTrigger + pointer events. Module-scoped to avoid React re-renders.

export const CHAPTER_COUNT = 6;

export const story = {
  // 0..5 continuously, set by the master ScrollTrigger
  chapterFloat: 0,
  // 0..1 across the entire story container
  progress: 0,
  // Raw pointer in NDC-ish (-1..1)
  mouseX: 0,
  mouseY: 0,
  // Damped pointer values used by the scene for inertia follow
  followX: 0,
  followY: 0
};

export type StoryState = typeof story;
