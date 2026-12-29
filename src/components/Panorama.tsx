import { useEffect, useRef } from "react";
import {
  CylinderGeometry, MathUtils, Mesh, MeshBasicMaterial, PerspectiveCamera,
  Scene, SphereGeometry, SRGBColorSpace, Texture, WebGLRenderer,
} from "three";

interface PanoramaProps {
  src: string;
  onReady: () => void;
  onError: () => void;
  flat?: boolean;
  /** Initial position within the available horizontal travel, from left to right. */
  focus?: number;
  verticalCoverage?: number;
}

interface View {
  x: number;
  y: number;
  zoom: number;
}

interface Surface {
  bounds: (view: View) => { x: number; y: number; unitsPerPixel: number };
  draw: (view: View) => void;
  dispose: () => void;
}

const { clamp, radToDeg } = MathUtils;
const TAU = 2 * Math.PI;

function photoTexture(image: HTMLImageElement, renderer: WebGLRenderer) {
  const mobile = window.matchMedia("(pointer: coarse)").matches;
  const limit = Math.min(renderer.capabilities.maxTextureSize, mobile ? 4096 : 8192);
  const ratio = limit / Math.max(image.naturalWidth, image.naturalHeight);
  const texture = new Texture(image);
  if (ratio < 1) {
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    small.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = small.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, small.width, small.height);
      texture.image = small;
    }
  }
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function immersive(canvas: HTMLCanvasElement, image: HTMLImageElement, spherical: boolean, coverage: number): Surface {
  const context = canvas.getContext("webgl2", { alpha: false, depth: false });
  if (!context) throw new Error("WebGL unavailable");
  const renderer = new WebGLRenderer({ canvas, context });
  const camera = new PerspectiveCamera(70, 1, 0.01, 3);
  const scene = new Scene();
  const ratio = image.naturalWidth / image.naturalHeight;
  // Phone panoramas are partial sweeps. Preserve their aspect and stop at each edge.
  const height = Math.min(1.1, (TAU - 0.01) / ratio);
  const arc = height * ratio;
  const geometry = spherical
    ? new SphereGeometry(1, 96, 64, Math.PI / 2)
    : new CylinderGeometry(1, 1, height, 128, 1, true, Math.PI - arc / 2, arc);
  geometry.scale(-1, 1, 1);
  const map = photoTexture(image, renderer);
  const material = new MeshBasicMaterial({ map, toneMapped: false });
  scene.add(new Mesh(geometry, material));
  const aspect = () => canvas.clientWidth / canvas.clientHeight;
  const latitude = Math.PI / 2 * coverage;
  const halfHeight = (zoom: number) =>
    Math.min(spherical ? Math.min(.78, Math.tan(latitude)) : height * .49, 1.3 / aspect()) / zoom;

  return {
    bounds({ zoom, y }) {
      const half = halfHeight(zoom);
      // Full spheres can turn all the way to the poles. Padded spheres stay within the exposed band.
      const pitch = spherical && coverage === 1 ? latitude
        : Math.max(0, (spherical ? latitude : Math.atan(height / 2)) - Math.atan(half));
      // The upper corners see further sideways as the camera tilts up.
      const tilt = Math.min(pitch, Math.abs(y));
      const halfAngle = Math.atan2(half * aspect(), Math.cos(tilt) - half * Math.sin(tilt));
      return {
        x: spherical ? Infinity : Math.max(0, arc / 2 - halfAngle - 0.001),
        y: pitch,
        unitsPerPixel: 2 * half / canvas.clientHeight,
      };
    },
    draw({ x, y, zoom }) {
      const dpr = Math.min(window.devicePixelRatio, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
      camera.aspect = aspect();
      camera.fov = radToDeg(2 * Math.atan(halfHeight(zoom)));
      camera.rotation.set(-y, -x, 0, "YXZ");
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      map.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** Ordinary photos use contain fit. Without WebGL, panoramas still fill the view and pan. */
function planar(canvas: HTMLCanvasElement, image: HTMLImageElement, flat: boolean, wrap: boolean, coverage: number): Surface {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const { naturalWidth: w, naturalHeight: h } = image;
  const scale = (zoom: number) =>
    zoom * (flat ? Math.min : Math.max)(canvas.clientWidth / w, canvas.clientHeight / (h * coverage));
  return {
    bounds({ zoom }) {
      const unitsPerPixel = 1 / scale(zoom);
      return {
        x: wrap ? Infinity : Math.max(0, (w - canvas.clientWidth * unitsPerPixel) / 2),
        y: Math.max(0, (h * coverage - canvas.clientHeight * unitsPerPixel) / 2),
        unitsPerPixel,
      };
    },
    draw({ x, y, zoom }) {
      const dpr = Math.min(window.devicePixelRatio, 2);
      const width = Math.round(canvas.clientWidth * dpr);
      const height = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const size = scale(zoom) * dpr;
      let left = width / 2 - (w / 2 + x) * size;
      const top = height / 2 - (h / 2 + y) * size;
      ctx.clearRect(0, 0, width, height);
      if (wrap) left -= Math.ceil(left / (w * size)) * w * size;
      ctx.drawImage(image, left, top, w * size, h * size);
      if (wrap) ctx.drawImage(image, left + w * size, top, w * size, h * size);
    },
    dispose() { canvas.width = canvas.height = 0; },
  };
}

function attachControls(host: HTMLElement, surface: Surface, focus: number) {
  const events = new AbortController();
  const { signal } = events;
  const points = new Map<number, PointerEvent>();
  const view = { x: 0, y: 0, zoom: 1 };
  const target = { ...view };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0;
  let initialized = false;

  function constrain(state: View) {
    const limits = surface.bounds(state);
    state.x = clamp(state.x, -limits.x, limits.x);
    state.y = clamp(state.y, -limits.y, limits.y);
  }

  function render() {
    frame = 0;
    if (!host.clientWidth || !host.clientHeight) return;
    if (!initialized) {
      const { x } = surface.bounds(view);
      if (Number.isFinite(x)) view.x = target.x = (focus * 2 - 1) * x;
      initialized = true;
    }
    constrain(target);
    const unit = surface.bounds(target).unitsPerPixel;
    const moving = Math.hypot(view.x - target.x, view.y - target.y) > 0.2 * unit
      || Math.abs(view.zoom - target.zoom) > 0.0005;
    const blend = reducedMotion || !moving ? 1 : points.size ? 0.66 : 0.32;
    view.x += (target.x - view.x) * blend;
    view.y += (target.y - view.y) * blend;
    view.zoom += (target.zoom - view.zoom) * blend;
    constrain(view);
    surface.draw(view);
    if (blend < 1) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function move(dx: number, dy: number, factor = 1) {
    const { unitsPerPixel } = surface.bounds(target);
    target.x += dx * unitsPerPixel;
    target.y += dy * unitsPerPixel;
    target.zoom = clamp(target.zoom * factor, 1, 5);
    constrain(target);
    schedule();
  }

  // A failed first draw can switch to the 2D view before any listeners attach.
  try {
    render();
  } catch (error) {
    surface.dispose();
    throw error;
  }

  host.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || points.size >= 2) return;
    host.setPointerCapture(event.pointerId);
    host.style.cursor = "grabbing";
    points.set(event.pointerId, event);
  }, { signal });
  host.addEventListener("pointermove", (event) => {
    const previous = points.get(event.pointerId);
    if (!previous) return;
    points.set(event.pointerId, event);
    const other = Array.from(points.values()).find(p => p.pointerId !== event.pointerId);
    const distance = (p: PointerEvent) => other
      ? Math.max(1, Math.hypot(other.clientX - p.clientX, other.clientY - p.clientY))
      : 1;
    move((previous.clientX - event.clientX) / points.size,
      (previous.clientY - event.clientY) / points.size, distance(event) / distance(previous));
  }, { signal });
  host.addEventListener("lostpointercapture", (event) => {
    points.delete(event.pointerId);
    if (!points.size) host.style.cursor = "grab";
  }, { signal });
  host.addEventListener("wheel", (event) => {
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 0 ? 1 : 16);
    move(0, 0, Math.exp(-pixels * (event.ctrlKey ? 0.01 : 0.0015)));
  }, { passive: false, signal });
  window.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target instanceof HTMLElement && event.target.closest("input,textarea,select,[contenteditable]")) return;
    const step = Math.min(host.clientWidth, host.clientHeight) * 0.09;
    switch (event.key) {
      case "ArrowLeft": move(-step, 0); break;
      case "ArrowRight": move(step, 0); break;
      case "ArrowUp": move(0, -step); break;
      case "ArrowDown": move(0, step); break;
      case "+": case "=": move(0, 0, 1.18); break;
      case "-": move(0, 0, 1 / 1.18); break;
      default: return;
    }
    event.preventDefault();
  }, { signal });

  const observer = new ResizeObserver(schedule);
  observer.observe(host);
  return () => {
    observer.disconnect();
    events.abort();
    cancelAnimationFrame(frame);
    host.style.cursor = "grab";
    surface.dispose();
  };
}

export default function Panorama({ src, onReady, onError, flat = false, focus = 0.5, verticalCoverage = 1 }: PanoramaProps) {
  const container = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };

  useEffect(() => {
    const host = container.current!;
    const image = new Image();
    let detach: (() => void) | undefined;
    let ready = false;

    function createCanvas() {
      const canvas = document.createElement("canvas");
      canvas.style.cssText = "display:block;width:100%;height:100%;pointer-events:none";
      host.replaceChildren(canvas);
      return canvas;
    }

    function show(fallback = false) {
      detach?.();
      detach = undefined;
      const ratio = image.naturalWidth / image.naturalHeight;
      const regular = flat || ratio < 1.97;
      const spherical = !regular && Math.abs(ratio - 2) < 0.03;
      const canvas = createCanvas();
      const useGL = !regular && !fallback;
      const lost = () => show(true);
      try {
        const surface = useGL ? immersive(canvas, image, spherical, verticalCoverage)
          : planar(canvas, image, regular, spherical, verticalCoverage);
        const dispose = attachControls(host, surface, focus);
        canvas.addEventListener("webglcontextlost", lost);
        detach = () => {
          canvas.removeEventListener("webglcontextlost", lost);
          dispose();
        };
      } catch {
        if (useGL) return show(true);
        callbacks.current.onError();
        return;
      }
      if (!ready) {
        ready = true;
        callbacks.current.onReady();
      }
    }

    image.decoding = "async";
    image.onload = () => show();
    image.onerror = () => callbacks.current.onError();
    image.src = src;
    return () => {
      image.onload = image.onerror = null;
      image.removeAttribute("src");
      detach?.();
      host.replaceChildren();
    };
  }, [src, flat, focus, verticalCoverage]);

  return <div ref={container} role="img" aria-label="Drag or use the arrow keys to look around. Pinch, scroll or use plus and minus to zoom."
    style={{ position: "absolute", inset: 0, overflow: "hidden", touchAction: "none", cursor: "grab" }} />;
}
