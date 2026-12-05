import {
  AdditiveBlending,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { QUALITY_SETTINGS, seededRandom, type SceneQuality } from "./quality";

/**
 * "Find your light" — the hero's night garden.
 *
 * Thousands of tiny lights drift through a deep field, each blinking on its own rhythm like real fireflies. The
 * garden wakes up light by light when the page opens. The guide firefly (the global mascot, positioned over the
 * `anchor` element) is part of this world: lights near it brighten and circle around it. The visitor's cursor
 * gathers lights too ("you bring light"), a click/tap sends a ripple through the field, and scrolling flies the
 * camera forward through the garden into the rest of the page.
 *
 * Cost model: one draw call (instanced billboards, additive blending, no depth writes); all motion is computed in
 * the vertex shader from a few uniforms. The loop stops off-screen / in hidden tabs; everything is disposed.
 */

export interface LightFieldOptions {
  container: HTMLElement;
  interactionTarget: HTMLElement;
  /** Where the guide firefly sits (its light influences the field). */
  anchor: HTMLElement | null;
  quality: Exclude<SceneQuality, "none">;
  onReady: () => void;
  onFail: () => void;
}

export interface LightField {
  setProgress: (progress: number) => void;
  setEnergy: (on: boolean) => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
}

const FOV = 40;
const CAMERA_Z = 12;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIgnite;
  uniform float uEnergy;
  uniform float uSize;
  uniform vec3 uGuide;
  uniform vec3 uPointer;
  uniform float uPointerStrength;
  uniform vec3 uPulseOrigin;
  uniform float uPulseTime;

  attribute vec3 aBase;
  attribute vec4 aRand;
  attribute vec3 aColor;

  varying vec2 vUv;
  varying vec3 vColor;
  varying float vBright;
  varying float vDepth;

  void main() {
    vec3 p = aBase;
    // Drift: slow, individual, never in lockstep.
    p.x += sin(uTime * 0.13 * (0.5 + aRand.x) + aRand.y * 6.2831) * 0.7;
    p.y += cos(uTime * 0.11 * (0.5 + aRand.z) + aRand.w * 6.2831) * 0.5;
    p.z += sin(uTime * 0.09 + aRand.x * 6.2831) * 0.35;

    // The guide's light: nearby fireflies brighten and circle it.
    vec2 toGuide = p.xy - uGuide.xy;
    float gd = length(toGuide);
    float guide = smoothstep(3.4, 0.0, gd) * smoothstep(5.0, 0.0, abs(p.z - uGuide.z));
    p.xy += vec2(-toGuide.y, toGuide.x) / max(gd, 0.35) * guide * (0.45 + uEnergy * 0.5);
    p.xy -= toGuide * guide * uEnergy * 0.35;

    // The visitor's cursor gathers light.
    vec2 toPointer = p.xy - uPointer.xy;
    float cd = length(toPointer);
    float cursor = smoothstep(2.6, 0.0, cd) * uPointerStrength * smoothstep(5.0, 0.0, abs(p.z));
    p.xy -= normalize(toPointer + 1e-4) * cursor * 0.4;

    // Ripple from a click / tap.
    float age = uTime - uPulseTime;
    vec2 fromPulse = p.xy - uPulseOrigin.xy;
    float ring = length(fromPulse) - age * 6.5;
    float wave = exp(-ring * ring * 1.4) * exp(-age * 1.2) * step(0.0, age);
    p.xy += normalize(fromPulse + 1e-4) * wave * 0.9;

    // Firefly rhythm: mostly dim, a short bright flash now and then.
    float phase = 0.5 + 0.5 * sin(uTime * (0.5 + aRand.z * 1.4) + aRand.w * 40.0);
    float flash = 0.28 + 0.72 * pow(phase, 6.0);
    float lit = smoothstep(aRand.x * 2.4, aRand.x * 2.4 + 0.7, uIgnite);
    vBright = (flash * lit) + guide * 1.3 + cursor * 1.1 + wave * 1.6;

    vec4 view = viewMatrix * modelMatrix * vec4(p, 1.0);
    float size = uSize * (0.45 + aRand.y * 0.9) * (1.0 + guide * 0.9 + cursor * 0.7 + wave * 0.8);
    view.xy += position.xy * size;
    gl_Position = projectionMatrix * view;

    vUv = position.xy + 0.5;
    vColor = aColor;
    vDepth = -view.z;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vBright;
  varying float vDepth;

  void main() {
    float d = length(vUv - 0.5) * 2.0;
    if (d > 1.0) discard;
    float core = smoothstep(0.32, 0.0, d);
    float glow = pow(1.0 - d, 2.6);
    float alpha = (core * 0.85 + glow * 0.5) * vBright;
    float fog = 1.0 - smoothstep(12.0, 32.0, vDepth);
    float near = smoothstep(0.25, 1.6, vDepth);
    gl_FragColor = vec4(vColor * alpha * fog * near, 1.0);
  }
`;

const PALETTE: [number, number, number][] = [
  [0.85, 1.0, 0.45], // lime
  [0.78, 1.0, 0.55],
  [0.54, 0.83, 0.66], // mint
  [0.98, 0.98, 0.86], // warm white
];

export async function createLightField(options: LightFieldOptions): Promise<LightField> {
  const { container, interactionTarget, anchor, quality, onReady, onFail } = options;
  const settings = QUALITY_SETTINGS[quality];

  const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, settings.maxPixelRatio));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "hero-scene__canvas";
  const onContextLost = (event: Event) => {
    event.preventDefault();
    onFail();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  // ---- The field
  const random = seededRandom(20261205);
  const count = settings.lights;
  const base = new Float32Array(count * 3);
  const rand = new Float32Array(count * 4);
  const color = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const z = 4 - Math.pow(random(), 0.8) * 26; // denser near the viewer, fading into the distance
    const spread = (CAMERA_Z - z) * Math.tan((FOV * Math.PI) / 360) * 1.25;
    base.set([(random() * 2 - 1) * spread * 1.9, (random() * 2 - 1) * spread, z], i * 3);
    rand.set([random(), random(), random(), random()], i * 4);
    const tone = PALETTE[Math.floor(random() * PALETTE.length)] ?? PALETTE[0]!;
    color.set(tone, i * 3);
  }

  const quad = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.setAttribute("position", quad.getAttribute("position"));
  geometry.setAttribute("aBase", new InstancedBufferAttribute(base, 3));
  geometry.setAttribute("aRand", new InstancedBufferAttribute(rand, 4));
  geometry.setAttribute("aColor", new InstancedBufferAttribute(color, 3));
  geometry.instanceCount = count;

  const uniforms = {
    uTime: { value: settings.animate ? 0 : 12 },
    uIgnite: { value: settings.animate ? 0 : 10 },
    uEnergy: { value: 0 },
    uSize: { value: settings.lightSize },
    uGuide: { value: new Vector3(99, 99, 0) },
    uPointer: { value: new Vector3(99, 99, 0) },
    uPointerStrength: { value: 0 },
    uPulseOrigin: { value: new Vector3() },
    uPulseTime: { value: -100 },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new Scene();
  scene.add(mesh);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAMERA_Z);

  // ---- Layout reads, cached: getBoundingClientRect() in the render loop would force a synchronous layout every
  // frame. The rects only change on scroll, resize and the scroll dive, which invalidate the cache.
  let rects: { container: DOMRect; anchor: DOMRect | null } | null = null;
  const layout = () => (rects ??= { container: container.getBoundingClientRect(), anchor: anchor?.getBoundingClientRect() ?? null });
  const invalidateLayout = () => {
    rects = null;
  };

  // ---- Screen ↔ world (plane z = 0)
  const ray = new Vector3();
  const screenToWorld = (clientX: number, clientY: number, out: Vector3) => {
    const rect = layout().container;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
    const t = -camera.position.z / ray.z;
    return out.copy(camera.position).addScaledVector(ray, t);
  };

  const render = () => renderer.render(scene, camera);
  const resize = () => {
    invalidateLayout();
    const width = container.clientWidth || 1;
    const height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!settings.animate) {
      updateGuide();
      render();
    }
  };

  // ---- Input
  const pointer = { x: 0, y: 0, inside: false };
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.inside = true;
  };
  const onPointerLeave = () => {
    pointer.inside = false;
  };
  const onPointerDown = (event: PointerEvent) => {
    if ((event.target as Element | null)?.closest("a, button")) return;
    screenToWorld(event.clientX, event.clientY, uniforms.uPulseOrigin.value);
    uniforms.uPulseTime.value = uniforms.uTime.value;
  };

  const updateGuide = () => {
    const r = layout().anchor;
    if (!r) return;
    screenToWorld(r.left + r.width / 2, r.top + r.height * 0.62, uniforms.uGuide.value);
  };

  // ---- Loop
  let progress = 0;
  let dive = 0;
  let energyTarget = 0;
  let running = false;
  let disposed = false;
  let firstFrame = true;
  const start = performance.now();
  const target = new Vector3();

  const frame = () => {
    const now = (performance.now() - start) / 1000;
    uniforms.uTime.value = now;
    uniforms.uIgnite.value = now;
    uniforms.uEnergy.value += (energyTarget - uniforms.uEnergy.value) * 0.08;

    dive += (progress - dive) * 0.12;
    camera.position.z = CAMERA_Z - dive * dive * 16;
    if (settings.pointerField && pointer.inside) {
      const r = layout().container;
      const nx = ((pointer.x - r.left) / r.width) * 2 - 1;
      const ny = -((pointer.y - r.top) / r.height) * 2 + 1;
      camera.position.x += (nx * 0.6 - camera.position.x) * 0.04;
      camera.position.y += (ny * 0.4 - camera.position.y) * 0.04;
      screenToWorld(pointer.x, pointer.y, target);
      uniforms.uPointer.value.lerp(target, 0.15);
    }
    uniforms.uPointerStrength.value += ((pointer.inside ? 1 : 0) - uniforms.uPointerStrength.value) * 0.06;
    camera.lookAt(camera.position.x * 0.5, camera.position.y * 0.5, camera.position.z - 12);
    updateGuide();

    render();
    if (firstFrame) {
      firstFrame = false;
      onReady();
    }
  };

  const setRunning = (next: boolean) => {
    if (!settings.animate || disposed || next === running) return;
    running = next;
    renderer.setAnimationLoop(running ? frame : null);
  };

  const resizeObserver = new ResizeObserver(resize);
  container.appendChild(canvas);
  resizeObserver.observe(container);
  resize();

  window.addEventListener("scroll", invalidateLayout, { passive: true });
  if (settings.animate) {
    interactionTarget.addEventListener("pointermove", onPointerMove, { passive: true });
    interactionTarget.addEventListener("pointerleave", onPointerLeave);
    interactionTarget.addEventListener("pointerdown", onPointerDown);
    setRunning(true);
  } else {
    updateGuide();
    render();
    onReady();
  }

  return {
    setProgress: (value) => {
      progress = value;
      invalidateLayout(); // the guide's anchor moves with the dive (CSS --p)
    },
    setEnergy: (on) => {
      energyTarget = on ? 1 : 0;
    },
    setRunning,
    dispose: () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", invalidateLayout);
      interactionTarget.removeEventListener("pointermove", onPointerMove);
      interactionTarget.removeEventListener("pointerleave", onPointerLeave);
      interactionTarget.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      geometry.dispose();
      quad.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
