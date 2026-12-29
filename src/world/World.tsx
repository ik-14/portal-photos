import { useEffect, useRef, useState } from "react";
import type { PlaceId } from "../photos";
import { ambience, trail } from "./ambient";
import { createMeadow } from "./grass/renderer";
import { camera, clamp, distance, doorWidth, HEIGHT, landscape, portrait, type Gate, type Point } from "./map";
import { PhotoDoor } from "./portals/PhotoDoor";
import { doorFor } from "./portals/stops";
import { drawGull, drawPlayer, type Facing } from "./sprites";

type Props = {
  paused: boolean;
  stamps: PlaceId[];
  onEnter: (gate: Gate, origin: Point) => void;
  onWalk: () => void;
  onGull: () => void;
};
const directions: Record<string, number[]> = {
  arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
  arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
};
const facing = (x: number, y: number): Facing =>
  Math.abs(x) > Math.abs(y) ? x < 0 ? "left" : "right" : y < 0 ? "up" : "down";

function startWorld(root: HTMLDivElement, layout: typeof landscape, props: () => Props, setNear: (g?: Gate) => void) {
  const {spawn, bench, canWalk, route, gates, nearGate} = layout;
  const tall = layout === portrait;
  const surface = root.querySelector<HTMLCanvasElement>(".actors")!;
  const ctx = surface.getContext("2d")!;
  const art = root.querySelector("img")!;
  const labels = Array.from(root.querySelectorAll<HTMLButtonElement>(".gateway"));
  const controller = new AbortController();
  const { signal } = controller;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const keys = new Set<string>();
  const player = { ...spawn };
  const perch = tall ? {x: 88, y: 53} : {x: 76, y: 7};
  const bird = { x: spawn.x - perch.x, y: spawn.y - perch.y };
  let face: Facing = "down", birdFace: Facing = "right";
  let flyTo: Point = { ...bird };
  let path: Point[] = [];
  let destined: Gate | undefined, nearby: Gate | undefined;
  let width = 0, height = 0, dpi = 1;
  let cam = camera(1, 1);
  let pace = 0, lastStep = 0;
  let last = performance.now(), idle = 0, flightTime = 0, frame = 0;
  let dirty = true;
  let sunglasses = false, seated = false, sitOnArrival = false;
  let pointer: Point | null = null;
  let touch: Point | null = null;
  const meadow = createMeadow(root.querySelector<HTMLCanvasElement>(".grass")!, art, () => {dirty = true;});
  const sizeOfPlayer = () => clamp(128 + (player.y - spawn.y) * .04, 111, 137);
  const inBench = (p: Point) => Math.abs(p.x - bench.x) < (tall ? 40 : 72) && p.y >= bench.y - (tall ? 54 : 85) && p.y <= bench.y + 5;
  const onPlayer = (p: Point) => Math.abs(p.x - player.x) * cam.scale < 34 * cam.scaleY && p.y < player.y && p.y > player.y - sizeOfPlayer();
  const worldPoint = (p: Point) => ({x:p.x / cam.scale + cam.x, y:p.y / cam.scaleY + cam.y});

  function resize() {
    width = root.clientWidth;
    height = root.clientHeight;
    dpi = Math.min(2, devicePixelRatio);
    surface.width = Math.round(width * dpi);
    surface.height = Math.round(height * dpi);
    if (!width || !height) return;
    cam = camera(width, height);
    // Narrowing a desktop window can crop the outer strips of meadow.
    if (player.x < cam.x || player.x > cam.x + cam.w || player.y > cam.y + cam.h) {
      cancel();
      Object.assign(player, spawn);
      Object.assign(bird, {x: spawn.x - perch.x, y: spawn.y - perch.y});
      seated = false;
      idle = 0;
    }
    meadow.resize(width,height,cam.scale,cam.scaleY);
    art.style.width = layout.width * cam.scale + "px";
    art.style.height = HEIGHT * cam.scaleY + "px";
    art.style.transform = 'translate3d(' + (-cam.x * cam.scale) + 'px,' + (-cam.y * cam.scaleY) + 'px,0)';
    labels.forEach((el, i) => {
      const g = gates[i];
      el.style.left = (g.x-cam.x) * cam.scale + "px";
      el.style.bottom = height - (g.base-cam.y) * cam.scaleY + "px";
      el.style.width = doorWidth(g,width,height) + "px";
    });
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  reduced.addEventListener("change", () => { dirty = true; }, {signal});
  resize();

  function enter(gate: Gate) {
    const rect = labels[gates.indexOf(gate)].getBoundingClientRect();
    props().onEnter(gate, {x:rect.left+rect.width/2,y:rect.top+rect.height/2});
  }

  function cancel() {
    keys.clear();
    path = [];
    destined = undefined;
    sitOnArrival = false;
    dirty = true;
  }
  function walk(target: Point, gate?: Gate) {
    if (props().paused) return;
    cancel();
    seated = false;
    root.focus({preventScroll:true});
    if (gate && nearby === gate) {
      enter(gate);
      return;
    }
    sitOnArrival = target === bench;
    const point = gate || sitOnArrival ? target : {
      x: clamp(target.x, cam.x + 25, cam.x + cam.w - 25),
      y: clamp(target.y, cam.y + 70, cam.y + cam.h - 16),
    };
    path = route(player, point);
    destined = gate;
    // Budget half a second for a door, including routes around the river.
    const length = path.reduce((sum,p,i) => sum + distance(i ? path[i-1] : player,p),0);
    lastStep = performance.now();
    pace = gate ? Math.max(850, length / .48) : 730;
    if (path.length) props().onWalk();
  }
  labels.forEach((el, i) => {
    el.addEventListener("click", () => walk(gates[i], gates[i]), {signal});
  });
  root.addEventListener("pointermove", e => {
    if (props().paused || !e.isPrimary) return;
    pointer = {x: e.clientX, y: e.clientY};
    if (touch && distance(touch, pointer) > 10) touch = null;
    const p = worldPoint(pointer);
    root.style.cursor = inBench(p) || onPlayer(p) || distance(p,bird) < 50 ? "pointer" : "";
  }, {signal});
  const clearPointer = () => { pointer = touch = null; };
  root.addEventListener("pointerleave", clearPointer, {signal});
  root.addEventListener("pointercancel", clearPointer, {signal});
  root.addEventListener("pointerup", e => {
    if (e.isPrimary && touch && !props().paused) walk(worldPoint(touch));
    if (e.pointerType !== "mouse") clearPointer();
  }, {signal});
  root.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("button")) return;
    if (e.button !== 0 || !e.isPrimary || props().paused) return;
    pointer = {x:e.clientX,y:e.clientY};
    const point = worldPoint(pointer);
    if (onPlayer(point)) {
      sunglasses = !sunglasses;
      if (face === "up") face = "down";
      dirty = true;
      props().onWalk();
      return;
    }
    if (inBench(point)) {
      walk(bench);
      return;
    }
    if (distance(point, {x:bird.x, y:bird.y - 28}) < 42) {
      cancel();
      props().onGull();
      return;
    }
    // Brush the grass with a swipe. Only a tap sets a walking target.
    if (e.pointerType !== "mouse") touch = pointer;
    else walk(point);
  }, {signal});
  window.addEventListener("blur", cancel, {signal});
  window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()), {signal});
  window.addEventListener("keydown", e => {
    if (props().paused || e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
    const key = e.key.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(directions, key)) {
      e.preventDefault();
      root.focus({preventScroll:true});
      path = [];
      seated = sitOnArrival = false;
      destined = undefined;
      keys.add(key);
    } else if (key === "escape") { cancel(); seated = false; }
    else if (key === "enter" && distance(player,bench) < 90 && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (seated) {seated = false; dirty = true;}
      else walk(bench);
    }
    else if ((key === "enter" || key === " " || key === "e") && !e.repeat && nearby
      && !(e.target instanceof HTMLElement && e.target.closest("button,a"))) {
      e.preventDefault();
      cancel();
      enter(nearby);
    }
  }, {signal});

  function move(dt: number, now: number) {
    const left = { ...player };
    const step = dt * 432;
    if (keys.size) {
      let x = 0, y = 0;
      for (const key of keys) {
        x += directions[key][0];
        y += directions[key][1];
      }
      const length = Math.hypot(x,y) || 1;
      if (x || y) face = facing(x, y);
      const dx = x * step / length, dy = y * step / length;
      // Slide along banks instead of sticking when two keys are held.
      if ((dx > 0 ? player.x + dx < cam.x + cam.w - 25 : player.x + dx > cam.x + 25)
        && canWalk({ x: player.x + dx, y: player.y })) player.x += dx;
      if ((dy > 0 ? player.y + dy < cam.y + cam.h - 16 : player.y + dy > cam.y + 40)
        && canWalk({ x: player.x, y: player.y + dy })) player.y += dy;
    } else if (path.length) {
      // A dropped frame should not stretch a trip to a photo.
      const elapsed = destined ? Math.max(0, now - lastStep) / 1000 : dt;
      lastStep = Math.max(lastStep, now);
      let remaining = reduced.matches ? Infinity : elapsed * pace;
      while (path.length && remaining > 0) {
        const goal = path[0];
        const dist = distance(player, goal);
        face = facing(goal.x - player.x, goal.y - player.y);
        const fraction = dist ? Math.min(1, remaining / dist) : 1;
        player.x += (goal.x - player.x) * fraction;
        player.y += (goal.y - player.y) * fraction;
        if (dist <= remaining) path.shift();
        remaining -= dist;
      }
    }
    if (!path.length && sitOnArrival) {
      sitOnArrival = false;
      seated = true;
      dirty = true;
      face = "down";
    }
    const gate = nearGate(player);
    if (gate !== nearby) {
      nearby = gate;
      setNear(gate);
    }
    if (!path.length && destined) {
      if (gate === destined) {
        face = "down";
        enter(gate);
      }
      destined = undefined;
    }
    return distance(left, player) > 0.01;
  }

  function updateBird(dt: number, walking: boolean) {
    idle = walking ? 0 : idle + dt;
    if (seated) {
      flyTo = {x: bench.x - 78, y: bench.y + 5};
    } else if (walking || idle < 0.2) {
      const side = face === "left" ? 1 : -1;
      flyTo = {x: player.x + perch.x * side, y: player.y + (face === "up" ? 32 : -perch.y)};
    } else if (idle > 6 && !nearby && !reduced.matches) {
      const unseen = gates.filter(g => g.id !== "jazz" && !props().stamps.includes(g.id));
      const next = (unseen.length ? unseen : gates).reduce((a,b) =>
        distance(player,a) < distance(player,b) ? a : b);
      const d = distance(next,player);
      flyTo = {x: player.x + 102 * (next.x - player.x) / d, y: player.y + 102 * (next.y - player.y) / d};
    }
    flyTo.x = clamp(flyTo.x,cam.x+27,cam.x+cam.w-27);
    const dist = distance(flyTo, bird);
    if (dist < 4) {
      birdFace = player.x > bird.x ? "right" : "left";
      flightTime = 0;
      return false;
    }
    const amount = Math.min(1, dt * (dist > 110 ? 450 : 255) / dist);
    birdFace = facing(flyTo.x - bird.x, flyTo.y - bird.y);
    bird.x += (flyTo.x - bird.x) * amount;
    bird.y += (flyTo.y - bird.y) * amount;
    flightTime += dt;
    return true;
  }

  let paused = false;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = clamp((now - last) / 1000, 0, 0.042);
    last = now;
    if (props().paused) {
      if (!paused) { cancel(); clearPointer(); }
      paused = true;
      return;
    }
    const walking = move(dt, now);
    const hopping = updateBird(dt, walking);
    if (reduced.matches && !walking && !hopping && !paused && !dirty) return;
    paused = dirty = false;
    const t = reduced.matches ? 0 : now;
    const scale = dpi * cam.scale;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,surface.width,surface.height);
    ctx.setTransform(scale,0,0,cam.scaleY*dpi,-cam.x*scale,-cam.y*cam.scaleY*dpi);
    ctx.imageSmoothingEnabled = false;
    ambience(ctx,t,tall);
    trail(ctx,player,path,t);
    meadow.draw({cam, player, bird, pointer: pointer && worldPoint(pointer), now, dt, reduced:reduced.matches});
    const size = sizeOfPlayer();
    const hop = reduced.matches ? 0 : Math.abs(Math.sin(flightTime * 16)) * 10;
    // Preserve the sprites' proportions independently of the terrain projection.
    const actorScale = dpi * cam.scaleY;
    ctx.setTransform(actorScale,0,0,actorScale,-cam.x*scale,-cam.y*actorScale);
    const ratio = cam.scale / cam.scaleY;
    drawGull(ctx,bird.x*ratio,bird.y - hop,size * 0.47,birdFace,hopping,t);
    drawPlayer(ctx,player.x*ratio,player.y - (seated ? 18 : 0),size,face,walking,t,sunglasses,seated);
  }
  tick(last);
  return () => {
    controller.abort();
    observer.disconnect();
    meadow.dispose();
    cancelAnimationFrame(frame);
  };
}

export default function World(props: Props) {
  const root = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  current.current = props;
  const [nearby, setNear] = useState<Gate>();
  const [tall, setTall] = useState(() => innerWidth <= innerHeight);
  const layout = tall ? portrait : landscape;
  useEffect(() => {
    const media = matchMedia("(max-aspect-ratio: 1/1)");
    const update = () => { setTall(media.matches); setNear(undefined); };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change",update);
  }, []);
  useEffect(() => startWorld(root.current!, layout, () => current.current, setNear), [layout]);
  return (
    <div className="world" ref={root} tabIndex={-1} role="group" aria-label="World map">
      <img src={layout.art} draggable={false} alt="" className="terrain"/>
      <canvas className="grass" aria-hidden="true"/>
      <canvas className="actors" aria-hidden="true"/>
      {layout.gates.map(g => (
        <PhotoDoor key={g.id} stop={doorFor(g.id)} mapTitle={g.title} near={nearby === g} stamped={props.stamps.includes(g.id)}/>
      ))}
      <span className="visually-hidden" role="status">{nearby && nearby.title + " nearby. Press Enter to visit."}</span>
    </div>
  );
}
