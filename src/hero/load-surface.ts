/**
 * The hero "load surface": a WebGL point field showing the energy demand of a
 * fleet of sites (depth) across one week (width). Peaks above each site's cap
 * glow in the signal colour. `progress` (0 → 1, driven by scroll) morphs the
 * fleet from its baseline profile to an optimised one: peaks shaved, demand
 * shifted, overall consumption trimmed. A scan line sweeps the week like a
 * controller's clock and the pointer sends a ripple through the surface.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

export interface FrameInfo {
  /** Smoothed progress actually rendered (0 → 1). */
  progress: number;
  /** Position of the scan line across the week (0 → 1). */
  scan: number;
}

export interface LoadSurface {
  setProgress(p: number): void;
  destroy(): void;
}

interface Options {
  /** false for prefers-reduced-motion: no clock, no camera drift, no ripple. */
  animate: boolean;
  onFrame?: (info: FrameInfo) => void;
}

const COLS = 7 * 48; // half-hour resolution over one week
const ROWS = 56; // sites in the fleet
const WIDTH = 3.4;
const DEPTH = 1.9;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uScan;
  uniform vec2 uPointer;
  uniform float uPointerStrength;

  attribute vec2 aGrid;   // x: time across the week, y: site index (0 far → 1 near)
  attribute float aSeed;  // per-site character

  varying float vExcess;
  varying float vScan;
  varying float vDepth;
  varying float vHeight;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float vnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  float scaleOf(float seed) { return 0.65 + 0.7 * seed; }

  // A plausible building load profile: morning ramp, midday plateau, evening
  // peak, quieter weekends, plus weather-like noise that drifts over time.
  float demand(float u, float seed, float t) {
    float week = u * 7.0;
    float day = floor(week);
    float hod = fract(week) * 24.0;
    float workday = 1.0 - 0.45 * step(4.5, day);
    float morning = exp(-pow((hod - 8.0 - seed * 1.5) / 1.6, 2.0));
    float midday = exp(-pow((hod - 13.0) / 3.5, 2.0));
    float evening = exp(-pow((hod - 19.0 + seed) / 2.2, 2.0));
    float d = 0.16 + workday * (0.62 * morning + 0.28 * midday) + 0.42 * evening * (0.7 + 0.3 * workday);
    d += (fbm(vec3(u * 16.0, seed * 9.0, t * 0.1)) - 0.5) * 0.16;
    d += (vnoise(vec3(u * 90.0, seed * 31.0, t * 0.6)) - 0.5) * 0.035;
    return d * scaleOf(seed);
  }

  void main() {
    float raw = demand(aGrid.x, aSeed, uTime);
    float cap = 0.56 * scaleOf(aSeed);
    float excess = max(raw - cap, 0.0);
    float optimised = (min(raw, cap) + excess * 0.16) * 0.92 + 0.035 * scaleOf(aSeed);
    float h = mix(raw, optimised, uProgress);

    vec3 pos = vec3((aGrid.x - 0.5) * ${WIDTH.toFixed(2)}, h * 0.66, (aGrid.y - 0.5) * ${DEPTH.toFixed(2)});

    vec2 dp = (aGrid - uPointer) * vec2(${WIDTH.toFixed(2)}, ${DEPTH.toFixed(2)});
    float d = length(dp);
    pos.y += exp(-d * d * 7.0) * (0.09 + 0.05 * sin(d * 20.0 - uTime * 5.0)) * uPointerStrength;

    vScan = smoothstep(0.014, 0.0, abs(aGrid.x - uScan));
    vExcess = smoothstep(0.02, 0.16, excess) * (1.0 - uProgress);
    vDepth = aGrid.y;
    vHeight = h;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (1.0 + vScan * 0.9 + vExcess * 0.5) / -mv.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uBone;
  uniform vec3 uSignal;

  varying float vExcess;
  varying float vScan;
  varying float vDepth;
  varying float vHeight;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;

    float alpha = smoothstep(0.5, 0.15, r);
    vec3 col = mix(uBone, uSignal, vExcess);
    col = mix(col, vec3(1.0), vScan * 0.65);

    float depthFade = mix(0.12, 0.9, vDepth);
    float heightLift = 0.3 + 0.7 * clamp(vHeight * 1.5, 0.0, 1.0);
    alpha *= depthFade * heightLift * (0.38 + 0.5 * max(vExcess, vScan));

    gl_FragColor = vec4(col, alpha);
  }
`;

function buildGeometry(): BufferGeometry {
  const count = COLS * ROWS;
  const position = new Float32Array(count * 3); // filled in the shader; needed for bounds
  const grid = new Float32Array(count * 2);
  const seed = new Float32Array(count);

  // Deterministic per-site seeds so every visit looks the same.
  let s = 7;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  // Neighbouring sites are similar (smooth wave + a little jitter), so the
  // fleet reads as one continuous surface rather than unrelated ridgelines.
  const siteSeeds = Array.from({ length: ROWS }, (_, row) =>
    Math.min(1, Math.max(0, 0.5 + 0.32 * Math.sin(row * 0.16 + 1.2) + 0.14 * Math.sin(row * 0.43) + 0.06 * (rand() - 0.5))),
  );

  let i = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      grid[i * 2] = col / (COLS - 1);
      grid[i * 2 + 1] = row / (ROWS - 1);
      seed[i] = siteSeeds[row];
      position[i * 3] = (col / (COLS - 1) - 0.5) * WIDTH;
      position[i * 3 + 2] = (row / (ROWS - 1) - 0.5) * DEPTH;
      i++;
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("aGrid", new BufferAttribute(grid, 2));
  geometry.setAttribute("aSeed", new BufferAttribute(seed, 1));
  return geometry;
}

/** Floor frame with a tick for every day boundary, like a chart axis. */
function buildFrame(): LineSegments {
  const x0 = -WIDTH / 2;
  const x1 = WIDTH / 2;
  const z0 = -DEPTH / 2;
  const z1 = DEPTH / 2;
  const v: number[] = [x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z0];
  for (let d = 0; d <= 7; d++) {
    const x = x0 + (d / 7) * WIDTH;
    v.push(x, 0, z1, x, 0, z1 + 0.08);
    v.push(x, 0, z0, x, 0, z1);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
  return new LineSegments(g, new LineBasicMaterial({ color: 0xebe6dc, transparent: true, opacity: 0.09 }));
}

export function createLoadSurface(canvas: HTMLCanvasElement, options: Options): LoadSurface {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const target = new Vector3(0, -0.05, 0);

  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uPixelRatio: { value: 1 },
    uSize: { value: 15 },
    uScan: { value: 0.32 },
    uPointer: { value: new Vector2(-10, -10) },
    uPointerStrength: { value: 0 },
    uBone: { value: new Color(0xebe6dc) },
    uSignal: { value: new Color(0xff5b1a) },
  };

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  const geometry = buildGeometry();
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  const frame = buildFrame();
  scene.add(frame);

  // ---- State ----
  let targetProgress = 0;
  let progress = 0;
  let pointerStrength = 0;
  let pointerActive = false;
  const pointerNdc = new Vector2();
  const parallax = new Vector2();
  let distance = 4.2;
  let running = false;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let scan = 0.32;

  const raycaster = new Raycaster();
  const floor = new Plane(new Vector3(0, 1, 0), -0.12);
  const hit = new Vector3();

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Fit the surface's width on wide screens; on tall phones let it crop.
    const hfov = 2 * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    distance = camera.aspect < 1 ? 4.3 : Math.min(Math.max(4.2, 2.05 / Math.tan(hfov / 2)), 6.2);
    camera.updateProjectionMatrix();
    uniforms.uPixelRatio.value = dpr;
    uniforms.uSize.value = w < 700 ? 10 : 11;
    // Wide screens: push the surface right so the headline sits on clean space.
    target.x = camera.aspect > 1.3 ? -0.55 : 0;
    target.y = camera.aspect > 1.3 ? -0.05 : -0.42;
    if (!running) render();
  }

  function placeCamera() {
    const p = options.animate ? progress : 0.35;
    // Oblique, high view of the fleet → lower, frontal view of the profile.
    const azimuth = -0.72 + 0.56 * p + parallax.x * 0.1;
    const elevation = 0.46 - 0.24 * p + parallax.y * 0.05;
    const r = distance * (1 - 0.06 * p);
    camera.position.set(
      target.x + r * Math.cos(elevation) * Math.sin(azimuth),
      target.y + r * Math.sin(elevation),
      target.z + r * Math.cos(elevation) * Math.cos(azimuth),
    );
    camera.lookAt(target);
  }

  function render() {
    uniforms.uProgress.value = progress;
    uniforms.uTime.value = time;
    uniforms.uScan.value = scan;
    uniforms.uPointerStrength.value = pointerStrength;
    placeCamera();
    renderer.render(scene, camera);
    options.onFrame?.({ progress, scan });
  }

  function tick(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    scan = (scan + dt * 0.035) % 1;

    progress += (targetProgress - progress) * Math.min(1, dt * 6);
    pointerStrength += ((pointerActive ? 1 : 0) - pointerStrength) * Math.min(1, dt * 4);
    parallax.x += (pointerNdc.x - parallax.x) * Math.min(1, dt * 2.5);
    parallax.y += (pointerNdc.y - parallax.y) * Math.min(1, dt * 2.5);

    if (pointerActive) {
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(floor, hit)) {
        uniforms.uPointer.value.set(hit.x / WIDTH + 0.5, hit.z / DEPTH + 0.5);
      }
    }

    render();
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (running || !options.animate || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  // ---- Events ----
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    pointerNdc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    pointerActive = e.clientY >= rect.top && e.clientY <= rect.bottom;
  };
  const onPointerLeave = () => {
    pointerActive = false;
  };
  const onVisibility = () => (document.hidden ? stop() : start());
  const onContextLost = (e: Event) => {
    e.preventDefault();
    stop();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(canvas);

  if (options.animate) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
  }
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);

  resize();
  start();

  return {
    setProgress(p: number) {
      targetProgress = p;
      if (!options.animate) {
        // Reduced motion: no easing or camera drift, just the state for this scroll position.
        progress = p;
        render();
      }
    },
    destroy() {
      stop();
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      geometry.dispose();
      material.dispose();
      frame.geometry.dispose();
      (frame.material as LineBasicMaterial).dispose();
      renderer.dispose();
    },
  };
}
