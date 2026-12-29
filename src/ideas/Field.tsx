import { useEffect, useRef } from "react";
import { createMeadow } from "../world/grass/renderer";
import { WIDTH, HEIGHT, clamp, type Point } from "../world/map";
import { drawGull, drawPlayer } from "../world/sprites";
import { type Entrance, stops } from "../world/portals/stops";
import { PhotoDoor } from "../world/portals/PhotoDoor";

// A single strip of coastal grass, lighter and shorter as it recedes.
function plantField() {
  const blades: number[] = [];
  let seed = 21;
  const rand = () => ((seed = Math.imul(seed, 16807) >>> 0) / 4294967296);
  for (let y = 623; y < HEIGHT; y += 5) {
    const depth = (y-623)/511;
    for (let x = 0; x < WIDTH; x += 6) {
      const root = x + 6*rand();
      const wave = .5 * Math.cos(x*.01+y*.038) + Math.sin(y*.095 + 3*Math.sin(x*.003));
      const h = (7 + depth * 32) * (.61 + rand() * .84 + wave * .12);
      const patch = .02 * wave + rand() * .055;
      blades.push(root, y+rand()*5, h, rand()*.56-.33, .64-depth*.32+patch,
        .73-depth*.2+patch, .33+patch*.85, rand());
    }
  }
  return new Float32Array(blades);
}

type Props = { enter: Entrance; paused: boolean };
export default function Field({enter, paused}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const state = useRef({enter, paused});
  state.current = {enter, paused};

  useEffect(() => {
    const el = root.current!;
    const windows = Array.from(el.querySelectorAll("button"));
    const canvas = el.querySelector<HTMLCanvasElement>(".walker")!;
    const ctx = canvas.getContext("2d")!;
    const ctrl = new AbortController();
    const {signal} = ctrl;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const grass = createMeadow(el.querySelector("canvas")!, plantField(), () => {});
    let frame = 0, last = performance.now();
    let scale = 1, wide = 1, high = 1, top = 0;
    const keys = new Set<string>();
    let brush: Point | null = null;
    let x = .5, y = .86, goalX = x, goalY = y, destination = -1, near = -1;
    const gates = [[.144,.727], [.363,.626], [.643,.714], [.847,.644]];
    const resize = new ResizeObserver(() => {
      const {clientWidth:w,clientHeight:h} = el;
      canvas.width = w * 2;
      canvas.height = h * 2;
      scale = Math.max(w / WIDTH, h / HEIGHT);
      wide = w/scale;
      high = h/scale;
      // Keep the horizon fixed even when the viewport is wider than the planted strip.
      top = (HEIGHT - high) * .55;
      grass.resize(w,h,scale);
      const mobile = w < .92*h;
      const positions = mobile ? [[.214,.815],[.3,.574],[.752,.818],[.777,.578]]
        : [[.144,.727], [.363,.626], [.643,.714], [.847,.644]];
      windows.forEach((button,i) => {
        const [gx,gy] = gates[i] = positions[i];
        button.style.left = gx*100+"%";
        button.style.bottom = (1-gy)*100+"%";
      });
      if (destination >= 0) walk(destination);
    });
    resize.observe(el);
    function walk(i: number) {
      destination = i;
      goalX = gates[i][0];
      goalY = gates[i][1]+.035;
    }
    function nearby() {
      const r = Math.min(165, wide*.19, high*.14);
      return gates.findIndex(([gx,gy]) => Math.hypot((gx-x)*wide,(gy-y)*high) < r);
    }
    windows.forEach((button,i) => button.addEventListener("click", () => walk(i), {signal}));
    const direction = ["arrowleft", "a", "arrowright", "d", "arrowup", "w", "arrowdown", "s"];
    window.addEventListener("keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey || state.current.paused) return;
      const key = e.key.toLowerCase();
      if (direction.includes(key)) {
        e.preventDefault();
        if (e.target instanceof HTMLElement) e.target.blur();
        keys.add(key);
      } else if (key === "enter" && !(e.target instanceof HTMLElement && e.target.closest("button,a"))) {
        const i = nearby();
        if (i >= 0) walk(i);
      }
    }, {signal});
    window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()), {signal});
    window.addEventListener("blur", () => keys.clear(), {signal});
    let start: Point | null = null;
    el.addEventListener("pointerdown", event => {start = {x:event.clientX,y:event.clientY};}, {signal});
    el.addEventListener("pointermove", e => {
      const rect = el.getBoundingClientRect();
      brush = { x:(e.clientX-rect.left)/scale, y:(e.clientY-rect.top)/scale };
    }, {signal});
    el.addEventListener("pointerleave", () => {brush = null;}, {signal});
    el.addEventListener("pointerup", e => {
      if (e.pointerType !== "mouse") brush = null;
      if (!start || (e.target as HTMLElement).closest("button") || Math.hypot(e.clientX-start.x,e.clientY-start.y)>12) return;
      const rect = el.getBoundingClientRect();
      destination = -1;
      goalX = clamp(e.clientX/rect.width,.05,.95);
      goalY = clamp((e.clientY-rect.top)/rect.height,.605,.946);
    }, {signal});
    function tick(t: number) {
      frame = requestAnimationFrame(tick);
      const dt = clamp((t-last)/1000,0,.045);
      last = t;
      if (state.current.paused) { keys.clear(); return; }
      if (keys.size) {
        const pressed = (a: string,b: string) => Number(keys.has(a) || keys.has(b));
        const horizontal = pressed("d","arrowright")-pressed("a","arrowleft");
        const vertical = pressed("s","arrowdown")-pressed("w","arrowup");
        const stride = 383*dt/Math.max(1,Math.hypot(horizontal,vertical));
        goalX = clamp(x+stride*horizontal/wide,.05,.95);
        goalY = clamp(y+stride*vertical/high,.605,.946);
        destination = -1;
      }
      const dx = (goalX-x)*wide, dy = (goalY-y)*high;
      const d = Math.hypot(dx,dy);
      const amount = d && !reduced.matches ? Math.min(1, dt * 800/d) : 1;
      x += (goalX-x)*amount;
      y += (goalY-y)*amount;
      const next = nearby();
      if (near !== next) {
        windows[near]?.classList.remove("near");
        windows[next]?.classList.add("near");
        near = next;
      }
      const p = {x:x*wide, y:top+y*high};
      const bird = {x:p.x - Math.min(85,wide*.092),y:p.y};
      const now = reduced.matches ? 0 : t;
      grass.draw({cam:{x:0,y:top,scale},player:p,bird,pointer:brush && {x:brush.x,y:brush.y+top},now:t,dt,reduced:reduced.matches});
      ctx.setTransform(scale*2,0,0,scale*2,0,0);
      ctx.clearRect(0,0,wide,high);
      const face = d<1 ? "down" : Math.abs(dx)>Math.abs(dy) ? (dx<0?"left":"right") : (dy<0?"up":"down");
      drawGull(ctx,bird.x,bird.y-top,48,"right",d>1,now);
      drawPlayer(ctx,p.x,p.y-top,132,face,d>1,now);
      if (destination >= 0 && amount === 1) {
        const rect = windows[destination].getBoundingClientRect();
        state.current.enter(stops[destination].photo,{x:rect.left+rect.width/2,y:rect.top+rect.height/2});
        destination = -1;
      }
    }
    frame = requestAnimationFrame(tick);
    return () => { ctrl.abort(); resize.disconnect(); cancelAnimationFrame(frame); grass.dispose(); };
  }, []);
  return <div className="field-study" ref={root}>
    <div className="air"><i/><i/><i/></div>
    <div className="sea-line"/>
    <canvas className="wind" aria-hidden="true"/>
    {stops.map(stop => <PhotoDoor key={stop.id} stop={stop}/>)}
    <canvas className="walker" aria-hidden="true"/>
  </div>;
}
