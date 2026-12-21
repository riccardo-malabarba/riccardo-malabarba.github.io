/**
 * The hero "organisation graph": the company as a system. Teams are clouds
 * of people; systems (CRM, ERP, PLM) are lattices of points; teams only
 * reach each other through the systems, along curved links that work
 * packets travel on.
 *
 * progress = 0 → siloed: the systems float above the teams, links barely
 * visible, packets leave and bounce back (handoffs that never land), nobody
 * uses AI. Early in the scroll the systems come down into the wheel.
 *
 * Node positions live in a uniform array (uNodes), updated every frame, so
 * links and packets follow the systems as they move.
 * progress = 1 → connected: one link after another switches on, packets
 * complete their trips in the signal colour, and the people in each team
 * light up one by one as they become AI-literate.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { EDGE_RAMP, EDGE_START, EDGE_STEP, EDGES, NODES, literacyAt, nodeAt } from "./graph-data";

export interface FrameInfo {
  progress: number;
  /** Screen position of each node label, in CSS pixels relative to the canvas. */
  labels: { x: number; y: number; visible: boolean }[];
}

export interface OrgGraph {
  setProgress(p: number): void;
  destroy(): void;
}

interface Options {
  /** false for prefers-reduced-motion: a still frame, redrawn only on scroll. */
  animate: boolean;
  onFrame?: (info: FrameInfo) => void;
}

const TEAM_POINTS = 760;
const CUBE_EDGE_POINTS = 14; // points along each of a system cube's 12 edges
const FLOW_POINTS_PER_EDGE = 280;

/** GLSL shared by points and lines: node lookup and the curve between two nodes. */
const graphGlsl = /* glsl */ `
  uniform vec3 uNodes[${NODES.length}];

  vec3 node(float i) {
    return uNodes[int(i + 0.5)];
  }

  // Control point of the curve between two nodes: a gentle sideways bow, towards the viewer.
  vec3 ctrl(vec3 a, vec3 b) {
    vec2 d = b.xy - a.xy;
    vec2 side = normalize(vec2(-d.y, d.x) + 1e-5) * 0.14;
    return (a + b) * 0.5 + vec3(side, 0.22);
  }

  vec3 curve(vec3 a, vec3 m, vec3 b, float t) {
    return mix(mix(a, m, t), mix(m, b, t), t);
  }
`;

const on = (edge: string) => /* glsl */ `smoothstep(${EDGE_START.toFixed(3)} + ${edge} * ${EDGE_STEP.toFixed(3)},
  ${(EDGE_START + EDGE_RAMP).toFixed(3)} + ${edge} * ${EDGE_STEP.toFixed(3)}, uProgress)`;

const pointsVertex = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uLiteracy;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uBone;
  uniform vec3 uSignal;
  uniform vec3 uSoft;
  ${graphGlsl}

  attribute float aA;      // node index (the start node, for packets)
  attribute float aB;      // packets: node index at the other end
  attribute vec3 aOffset;
  attribute float aKind;   // 0 = a person in a team, 1 = work packet on a link, 2 = part of a system
  attribute float aEdge;
  attribute float aPhase;
  attribute float aSeed;

  varying float vAlpha;
  varying vec3 vColor;

  vec3 rotY(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
  }

  vec3 rotX(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
  }

  void main() {
    vec3 pos;
    float size;

    if (aKind < 0.5) {
      vec3 o = rotY(aOffset, uTime * (0.12 + aSeed * 0.18));
      o *= 1.0 + 0.05 * sin(uTime * 1.2 + aSeed * 30.0);
      pos = node(aA) + o;
      // Each person has a threshold; as literacy grows they switch on, one by one.
      float lit = smoothstep(aPhase, aPhase + 0.05, uLiteracy * 1.05);
      vAlpha = 0.3 + 0.2 * uProgress - 0.06 * lit;
      vColor = mix(uBone, uSoft, lit);
      size = 0.85 + aSeed * 0.5 + lit * 0.15;
    } else if (aKind < 1.5) {
      float on = ${on("aEdge")};
      float cycle = fract(uTime * (0.09 + aSeed * 0.07) + aPhase);
      float bounce = 0.34 * (1.0 - abs(2.0 * cycle - 1.0)); // out, and back again
      float t = mix(bounce, cycle, on);
      vec3 a = node(aA);
      vec3 b = node(aB);
      vec3 mid = ctrl(a, b) + aOffset * 0.5;
      pos = curve(a, mid, b, t) + aOffset * 0.22 * sin(3.14159 * t);
      float ends = smoothstep(0.0, 0.07, t) * smoothstep(1.0, 0.9, t);
      // Broken handoffs: faint, bone-coloured packets that turn back. Connected: signal orange.
      vAlpha = mix(0.16 * smoothstep(0.0, 0.05, t), 0.95 * ends, on);
      vColor = mix(uBone, uSignal, on);
      size = 1.1 + on * 0.25;
    } else {
      // Systems: rigid wireframe cubes turning slowly, structured where teams are organic.
      pos = node(aA) + rotY(rotX(aOffset, 0.5), uTime * 0.16 + aPhase);
      vAlpha = 0.7 + 0.3 * uProgress;
      vColor = uBone;
      size = 1.2;
    }

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * size * uPixelRatio / -mv.z;
  }
`;

const pointsFragment = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.12, r) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

const linesVertex = /* glsl */ `
  uniform float uProgress;
  ${graphGlsl}
  attribute float aA;
  attribute float aB;
  attribute float aT;
  attribute float aEdge;
  varying float vOn;
  void main() {
    vOn = ${on("aEdge")};
    vec3 a = node(aA);
    vec3 b = node(aB);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(curve(a, ctrl(a, b), b, aT), 1.0);
  }
`;

const linesFragment = /* glsl */ `
  uniform vec3 uBone;
  uniform vec3 uSignal;
  varying float vOn;
  void main() {
    gl_FragColor = vec4(mix(uBone, uSignal, vOn * 0.6), 0.05 + 0.3 * vOn);
  }
`;

function buildPoints(): BufferGeometry {
  const teams = NODES.filter((n) => n.kind === "team").length;
  const count =
    teams * TEAM_POINTS + (NODES.length - teams) * 12 * CUBE_EDGE_POINTS + EDGES.length * FLOW_POINTS_PER_EDGE;
  const nodeA = new Float32Array(count);
  const nodeB = new Float32Array(count);
  const offset = new Float32Array(count * 3);
  const kind = new Float32Array(count);
  const edge = new Float32Array(count);
  const phase = new Float32Array(count);
  const seed = new Float32Array(count);

  let s = 11;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const randDir = () => {
    const z = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - z * z);
    return [r * Math.cos(a), z, r * Math.sin(a)];
  };

  let i = 0;
  NODES.forEach((n, ni) => {
    if (n.kind === "team") {
      for (let k = 0; k < TEAM_POINTS; k++, i++) {
        const [x, y, z] = randDir();
        const r = 0.27 * (0.25 + 0.75 * Math.pow(rand(), 0.45));
        nodeA[i] = ni;
        offset.set([x * r, y * r * 0.85, z * r], i * 3);
        kind[i] = 0;
        phase[i] = rand(); // literacy threshold
        seed[i] = rand();
      }
    } else {
      // A dotted wireframe cube: 12 edges, each along one axis.
      const h = 0.17;
      for (let axis = 0; axis < 3; axis++)
        for (const u of [-h, h])
          for (const v of [-h, h])
            for (let k = 0; k < CUBE_EDGE_POINTS; k++, i++) {
              const t = (k / (CUBE_EDGE_POINTS - 1)) * 2 * h - h;
              const o = axis === 0 ? [t, u, v] : axis === 1 ? [u, t, v] : [u, v, t];
              nodeA[i] = ni;
              offset.set(o, i * 3);
              kind[i] = 2;
              phase[i] = ni * 1.7;
              seed[i] = rand();
            }
    }
  });

  EDGES.forEach(([a, b], ei) => {
    for (let k = 0; k < FLOW_POINTS_PER_EDGE; k++, i++) {
      // Half the packets travel each way.
      [nodeA[i], nodeB[i]] = k % 2 ? [a, b] : [b, a];
      const [x, y, z] = randDir();
      const r = 0.1 * Math.sqrt(rand());
      offset.set([x * r, y * r, z * r], i * 3);
      kind[i] = 1;
      edge[i] = ei;
      phase[i] = rand();
      seed[i] = rand();
    }
  });

  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3)); // placed in the shader
  g.setAttribute("aA", new BufferAttribute(nodeA, 1));
  g.setAttribute("aB", new BufferAttribute(nodeB, 1));
  g.setAttribute("aOffset", new BufferAttribute(offset, 3));
  g.setAttribute("aKind", new BufferAttribute(kind, 1));
  g.setAttribute("aEdge", new BufferAttribute(edge, 1));
  g.setAttribute("aPhase", new BufferAttribute(phase, 1));
  g.setAttribute("aSeed", new BufferAttribute(seed, 1));
  return g;
}

function buildLines(): BufferGeometry {
  const SEG = 48;
  const a: number[] = [];
  const b: number[] = [];
  const t: number[] = [];
  const edgeIdx: number[] = [];
  EDGES.forEach(([ai, bi], ei) => {
    for (let k = 0; k < SEG; k++) {
      a.push(ai, ai);
      b.push(bi, bi);
      t.push(k / SEG, (k + 1) / SEG);
      edgeIdx.push(ei, ei);
    }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(a.length * 3), 3)); // placed in the shader
  g.setAttribute("aA", new BufferAttribute(new Float32Array(a), 1));
  g.setAttribute("aB", new BufferAttribute(new Float32Array(b), 1));
  g.setAttribute("aT", new BufferAttribute(new Float32Array(t), 1));
  g.setAttribute("aEdge", new BufferAttribute(new Float32Array(edgeIdx), 1));
  return g;
}

export function createOrgGraph(canvas: HTMLCanvasElement, options: Options): OrgGraph {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const target = new Vector3();
  const nodes = NODES.map((_, i) => new Vector3(...nodeAt(i, 0)));

  const colors = {
    uBone: { value: new Color(0xebe6dc) },
    uSignal: { value: new Color(0xff5b1a) },
    uSoft: { value: new Color(0xff9466) },
  };
  const uniforms = {
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uLiteracy: { value: 0 },
    uNodes: { value: nodes },
    uPixelRatio: { value: 1 },
    uSize: { value: 15 },
    ...colors,
  };
  const pointsMaterial = new ShaderMaterial({
    vertexShader: pointsVertex,
    fragmentShader: pointsFragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const linesMaterial = new ShaderMaterial({
    vertexShader: linesVertex,
    fragmentShader: linesFragment,
    uniforms: { uProgress: uniforms.uProgress, uNodes: uniforms.uNodes, ...colors },
    transparent: true,
    depthWrite: false,
  });

  const pointsGeometry = buildPoints();
  const linesGeometry = buildLines();
  const points = new Points(pointsGeometry, pointsMaterial);
  points.frustumCulled = false;
  const lines = new LineSegments(linesGeometry, linesMaterial);
  lines.frustumCulled = false;
  scene.add(lines, points);

  let targetProgress = 0;
  let progress = 0;
  let time = 0;
  let distance = 5.4;
  let running = false;
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const pointer = new Vector2();
  const parallax = new Vector2();
  const projected = new Vector3();
  const labels = nodes.map(() => ({ x: 0, y: 0, visible: false }));

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uPixelRatio.value = dpr;
    uniforms.uSize.value = w < 700 ? 12 : 14;
    // Wide screens: graph on the right, clear of the headline. Phones: upper half.
    const wide = camera.aspect > 1.3;
    // Portrait: back off until the whole wheel fits the width, and keep it in the upper part of the stage.
    const halfTan = Math.tan(((camera.fov / 2) * Math.PI) / 180);
    distance = wide ? 8.4 : Math.max(8, 2.9 / (halfTan * camera.aspect));
    target.set(wide ? -1.25 : 0, wide ? 0.02 : -0.45 * distance * halfTan, 0);
    if (!running) render();
  }

  function placeCamera() {
    const p = progress;
    const sway = options.animate ? Math.sin(time * 0.12) * 0.28 : 0.12;
    const azimuth = sway + parallax.x * 0.14;
    const elevation = 0.2 - 0.08 * p + parallax.y * 0.07;
    const r = distance * (1 - 0.05 * p);
    camera.position.set(
      target.x + r * Math.cos(elevation) * Math.sin(azimuth),
      target.y + r * Math.sin(elevation),
      target.z + r * Math.cos(elevation) * Math.cos(azimuth),
    );
    // While the systems wait above the wheel, look a little higher so the whole row is in frame.
    const s = Math.min(1, p / 0.22);
    const lift = 0.45 * (1 - s * s * (3 - 2 * s));
    camera.position.y += lift;
    camera.lookAt(target.x, target.y + lift, target.z);
    camera.updateMatrixWorld();
  }

  function projectLabels() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    nodes.forEach((n, i) => {
      projected.copy(n);
      projected.y += NODES[i].kind === "team" ? 0.4 : 0.34;
      projected.project(camera);
      labels[i].x = ((projected.x + 1) / 2) * w;
      labels[i].y = ((1 - projected.y) / 2) * h;
      labels[i].visible = projected.z < 1;
    });
  }

  function render() {
    uniforms.uProgress.value = progress;
    uniforms.uLiteracy.value = literacyAt(progress);
    nodes.forEach((n, i) => n.set(...nodeAt(i, progress)));
    uniforms.uTime.value = time;
    placeCamera();
    renderer.render(scene, camera);
    projectLabels();
    options.onFrame?.({ progress, labels });
  }

  function tick(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;
    progress += (targetProgress - progress) * Math.min(1, dt * 5);
    parallax.x += (pointer.x - parallax.x) * Math.min(1, dt * 2);
    parallax.y += (pointer.y - parallax.y) * Math.min(1, dt * 2);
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

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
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

  if (options.animate) window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);

  if (!options.animate) time = 3; // a still frame with packets already under way
  resize();
  start();

  return {
    setProgress(p: number) {
      targetProgress = p;
      if (!options.animate) {
        progress = p;
        render();
      }
    },
    destroy() {
      stop();
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      pointsGeometry.dispose();
      linesGeometry.dispose();
      pointsMaterial.dispose();
      linesMaterial.dispose();
      renderer.dispose();
    },
  };
}
