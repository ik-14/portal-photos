import { HEIGHT, WIDTH, clamp, distance, type Point } from "../map";
import { BendField, columns, rows } from "./field";
import { plant } from "./plant";
import vertexSource from "./meadow.vert.glsl?raw";
import fragmentSource from "./meadow.frag.glsl?raw";

type View = Point & { scale: number };
type Frame = {
  cam: View;
  player: Point;
  bird: Point;
  pointer: Point | null;
  now: number;
  dt: number;
  reduced: boolean;
};

function compile(gl: WebGL2RenderingContext, kind: number, code: string) {
  const shader = gl.createShader(kind)!;
  gl.shaderSource(shader, code);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || "Failed to compile grass shader");
  }
  return shader;
}

function pipeline(gl: WebGL2RenderingContext, blades: Float32Array) {
  const program = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
    const shader = compile(gl, kind, source);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || "Failed to link grass shader");
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const view = uniform("view"), time = uniform("time"), motion = uniform("motion");
  gl.uniform2f(uniform("world"), WIDTH, HEIGHT);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, blades, gl.STATIC_DRAW);
  for (const loc of [0, 1]) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 32, 16 * loc);
    gl.vertexAttribDivisor(loc, 1);
  }

  const field = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, field);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG8, columns, rows);
  gl.uniform1i(uniform("field"), 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    draw(cam: View, width: number, height: number, seconds: number, still: boolean, data: Uint8Array) {
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(view, cam.x, cam.y, width, height);
      gl.uniform1f(time, seconds);
      gl.uniform1f(motion, still ? 0 : 1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, columns, rows, gl.RG, gl.UNSIGNED_BYTE, data);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, blades.length / 8);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteTexture(field);
      gl.deleteProgram(program);
    },
  };
}

// A smaller set of blades still reacts to the same field on devices without WebGL2.
function fallback(ctx: CanvasRenderingContext2D, blades: Float32Array, cam: View,
  width: number, height: number, data: Uint8Array, time: number) {
  const stride = 8 * 7;
  ctx.save();
  ctx.setTransform(ctx.canvas.width/width,0,0,ctx.canvas.height/height,0,0);
  ctx.clearRect(0,0,width,height);
  ctx.translate(-cam.x,-cam.y);
  ctx.lineWidth = 2.7;
  ctx.lineCap = "round";
  for (const [i, color] of ["#73862da0","#cee25daf","#98bd32cc"].entries()) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (let j = i*stride; j < blades.length; j += stride*3) {
      const x = blades[j], y = blades[j+1];
      if (x < cam.x-30 || x > cam.x+width+30 || y < cam.y || y > cam.y+height+36) continue;
      const column = clamp(Math.floor(x/WIDTH*columns), 0, columns - 1);
      const row = clamp(Math.floor(y/HEIGHT*rows), 0, rows - 1);
      const k = (column + row*columns)*2;
      const sway = Math.sin(x*.03+y*.04-time*2)*.22 + (data[k]-128)/128;
      const length = blades[j+2] * (1 - data[k+1]/430);
      ctx.moveTo(x,y);
      ctx.lineTo(x + (sway + blades[j+3])*length, y-length);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function createMeadow(canvas: HTMLCanvasElement, art: HTMLImageElement | Float32Array, refresh: () => void) {
  const field = new BendField();
  const gl = canvas.getContext("webgl2", {alpha:true, antialias:false, depth:false, premultipliedAlpha:true});
  const flat = gl ? null : canvas.getContext("2d");
  let gpu: ReturnType<typeof pipeline> | undefined;
  let blades: Float32Array | undefined;
  let prev: Point | null = null;
  let lastX: number | undefined;
  let lastFrame = -Infinity;
  let width = 1, height = 1;
  const events = new AbortController();
  const {signal} = events;

  function init() {
    if (signal.aborted || (art instanceof HTMLImageElement && !art.naturalWidth)) return;
    blades ??= art instanceof Float32Array ? art : plant(art);
    if (gl && !gl.isContextLost()) {
      try {
        gpu = pipeline(gl, blades);
      } catch (error) {
        // A driver can advertise WebGL2 but reject a shader. Keep the terrain playable.
        console.warn("Grass shader unavailable", error);
      }
    }
    lastFrame = -Infinity;
    refresh();
  }
  if (art instanceof Float32Array || art.complete) init();
  else art.addEventListener("load", init, {once:true,signal});
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    gpu = undefined;
  }, {signal});
  canvas.addEventListener("webglcontextrestored", init, {signal});

  return {
    resize(w: number, h: number, scale: number, scaleY = scale) {
      width = w / scale;
      height = h / scaleY;
      // Match the terrain's native pixel grid rather than the screen's device pixel ratio.
      canvas.width = Math.ceil(width * .83);
      canvas.height = Math.ceil(height * .83);
      lastFrame = -Infinity;
    },
    draw({cam, player, bird, pointer, now, dt, reduced}: Frame) {
      if (!blades || (!gpu && !flat)) return;
      // Reduced motion only draws on input. Leave no frozen trail between frames.
      if (reduced) field.clear();
      const sweep = clamp((player.x - (lastX ?? player.x)) / Math.max(dt * 310, 1), -1, 1);
      lastX = player.x;
      field.brush(player, 81, 1, reduced ? 0 : sweep * .7);
      field.brush(bird, 45, .65);
      if (pointer && !reduced) {
        const from = prev ?? pointer;
        const dx = pointer.x - from.x, dy = pointer.y - from.y;
        const count = clamp(Math.ceil(distance(pointer, from)/17), 1, 15);
        for (let i = 1; i <= count; i++) {
          field.brush({x:from.x+dx*i/count, y:from.y+dy*i/count}, 78, .88, clamp(dx / 18, -1, 1));
        }
      }
      prev = reduced ? null : pointer;
      if (now - lastFrame < 16 && dt < .012 && !reduced) return;
      field.advance(reduced ? 0 : Math.min(.045, (now-lastFrame)/1000));
      lastFrame = now;
      const time = reduced ? 0 : now/1000;
      if (gpu) gpu.draw(cam,width,height,time,reduced,field.texture);
      else if (flat) fallback(flat,blades,cam,width,height,field.texture,time);
    },
    dispose() {
      events.abort();
      gpu?.dispose();
    },
  };
}
