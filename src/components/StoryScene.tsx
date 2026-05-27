import { useEffect, useRef } from "react";
import * as THREE from "three";
import { story } from "../state/story";

const VERT = /* glsl */ `
  attribute float aOffset;
  uniform float uTime;
  uniform float uChapter;
  uniform vec2  uFollow;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  float hash(float x) { return fract(sin(x * 127.1) * 43758.5453); }

  vec3 hash3(vec3 p) {
    p = vec3(
      dot(p, vec3(127.1, 311.7, 74.7)),
      dot(p, vec3(269.5, 183.3, 246.1)),
      dot(p, vec3(113.5, 271.9, 124.6))
    );
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(dot(hash3(i + vec3(0,0,0)), f - vec3(0,0,0)),
            dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
        mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)),
            dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
      mix(
        mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)),
            dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
        mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)),
            dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y),
      u.z);
  }

  void main() {
    vec3 pos = position;
    vec3 n   = normalize(position);

    // Triangular weights peaking on integer chapter values, width = 1
    float w0 = max(0.0, 1.0 - abs(uChapter - 0.0));
    float w1 = max(0.0, 1.0 - abs(uChapter - 1.0));
    float w2 = max(0.0, 1.0 - abs(uChapter - 2.0));
    float w3 = max(0.0, 1.0 - abs(uChapter - 3.0));
    float w4 = max(0.0, 1.0 - abs(uChapter - 4.0));
    float w5 = max(0.0, 1.0 - abs(uChapter - 5.0));

    // --- States ---
    // 0  Idle sphere with gentle breath
    vec3 p0 = pos * (1.0 + 0.025 * sin(uTime * 0.5 + aOffset * 6.28));

    // 1  Structure: contract + quantised facet displacement
    float facet = floor(noise(pos * 4.0) * 6.0) / 6.0;
    vec3 p1 = pos * 0.94 + n * facet * 0.06;

    // 2  Distortion: heavy noise pull
    float nd = noise(pos * 1.8 + vec3(uTime * 0.18));
    vec3 p2 = pos + n * nd * 0.55;

    // 3  Fragment: random outward push + jitter
    float h  = hash(aOffset);
    float h2 = hash(aOffset + 0.37);
    float h3 = hash(aOffset + 0.71);
    vec3 jitter = (vec3(h, h2, h3) - 0.5) * 0.7;
    vec3 p3 = pos + n * (0.35 + h * 1.6) + jitter;

    // 4  Convergence: project to ring around Y axis
    vec3 axis = vec3(0.0, 1.0, 0.0);
    vec3 onPlane = pos - axis * dot(pos, axis);
    float ringLen = max(length(onPlane), 1e-4);
    vec3 ringDir  = onPlane / ringLen;
    vec3 p4 = ringDir * 1.25 + axis * dot(pos, axis) * 0.18
            + n * 0.05 * sin(uTime * 0.6 + aOffset * 6.28);

    // 5  Still: same ring, calm
    vec3 p5 = ringDir * 1.18 + axis * dot(pos, axis) * 0.10;

    vec3 p = p0 * w0 + p1 * w1 + p2 * w2 + p3 * w3 + p4 * w4 + p5 * w5;

    // Inertia mouse parallax — soft
    p.x += uFollow.x * 0.18;
    p.y += uFollow.y * 0.18;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(length(mvPosition.xyz), 0.1);
    float size = (1.6 + h * 2.4) * (260.0 / dist) * uPixelRatio;
    gl_PointSize = clamp(size, 1.0, 22.0);

    // Per-chapter palette
    vec3 c0 = vec3(0.96, 0.66, 0.22);
    vec3 c1 = vec3(0.92, 0.92, 0.88);
    vec3 c2 = vec3(0.42, 0.68, 1.00);
    vec3 c3 = vec3(0.98, 0.32, 0.48);
    vec3 c4 = vec3(0.58, 0.42, 0.95);
    vec3 c5 = vec3(0.98, 0.93, 0.86);

    vec3 col = c0 * w0 + c1 * w1 + c2 * w2 + c3 * w3 + c4 * w4 + c5 * w5;
    vColor = col;
    vAlpha = 0.62 + h * 0.38;
  }
`;

const FRAG = /* glsl */ `
  precision mediump float;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float core  = smoothstep(0.5, 0.0, d);
    float glow  = smoothstep(0.5, 0.18, d) * 0.6;
    float alpha = (core + glow) * vAlpha;
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(vColor * (0.6 + core * 0.6), alpha);
  }
`;

function buildSphereGeometry(count: number) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const offsets = new Float32Array(count);
  const phi = Math.PI * (Math.sqrt(5) - 1);

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = phi * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    offsets[i] = Math.random();
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 1));
  return geometry;
}

// Per-chapter background tint applied to body as CSS variables
const CHAPTER_BG = [
  { r: 12, g: 8,  b: 16 },
  { r: 14, g: 14, b: 22 },
  { r: 6,  g: 12, b: 26 },
  { r: 22, g: 6,  b: 18 },
  { r: 12, g: 6,  b: 26 },
  { r: 18, g: 14, b: 12 }
];

function lerpBg(t: number) {
  const i = Math.floor(t);
  const f = t - i;
  const a = CHAPTER_BG[Math.min(i, CHAPTER_BG.length - 1)];
  const b = CHAPTER_BG[Math.min(i + 1, CHAPTER_BG.length - 1)];
  return {
    r: Math.round(a.r + (b.r - a.r) * f),
    g: Math.round(a.g + (b.g - a.g) * f),
    b: Math.round(a.b + (b.b - a.b) * f)
  };
}

export function StoryScene() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const isMobile = window.matchMedia("(max-width: 60rem)").matches;
    const pixelCap = isMobile ? 1 : 1.5;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelCap));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.classList.add("story-canvas");
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 3.4);

    const count = isMobile ? 16000 : 28000;
    const geometry = buildSphereGeometry(count);

    const uniforms = {
      uTime: { value: 0 },
      uChapter: { value: 0 },
      uFollow: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: renderer.getPixelRatio() }
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    let frame = 0;
    let docHidden = document.hidden;
    const onVisibility = () => {
      docHidden = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let chapterEased = 0;
    const clock = new THREE.Clock();
    const root = document.documentElement;

    const tick = () => {
      if (docHidden) {
        frame = requestAnimationFrame(tick);
        return;
      }

      const elapsed = clock.getElapsedTime();
      uniforms.uTime.value = elapsed;

      // Inertia: chapter floats follow scroll position with damping
      chapterEased += (story.chapterFloat - chapterEased) * 0.09;
      uniforms.uChapter.value = chapterEased;

      uniforms.uFollow.value.set(story.followX, story.followY);

      // Smooth, continuous camera dolly across chapters
      const t = chapterEased / 5;
      camera.position.z = 3.4 - Math.sin(t * Math.PI) * 0.6;
      camera.position.y = Math.sin(chapterEased * 0.7) * 0.15;
      camera.lookAt(0, 0, 0);

      // Slow auto rotation + inertia rotation from pointer
      points.rotation.y = elapsed * 0.05 + story.followX * 0.4;
      points.rotation.x = story.followY * -0.3;

      // Background tint per chapter
      const bg = lerpBg(chapterEased);
      root.style.setProperty("--stage-bg", `rgb(${bg.r}, ${bg.g}, ${bg.b})`);

      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={wrapRef} className="story-stage" aria-hidden="true" />;
}
