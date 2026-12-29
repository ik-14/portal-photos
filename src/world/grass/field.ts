import { clamp, HEIGHT, WIDTH, type Point } from "../map";

// Signed lateral bend, its velocity and the amount the grass is pressed down.
// Keeping the spring state in world coordinates makes a wake survive camera motion.
const cell = 10.5;
export const columns = Math.ceil(WIDTH / cell);
export const rows = Math.ceil(HEIGHT / cell);
const length = columns * rows;

export class BendField {
  private lean = new Float32Array(length);
  private speed = new Float32Array(length);
  private press = new Float32Array(length);
  readonly texture = new Uint8Array(length * 2);

  clear() {
    this.lean.fill(0);
    this.speed.fill(0);
    this.press.fill(0);
  }

  brush(p: Point, radius: number, strength: number, sweep = 0) {
    const x0 = Math.max(0, Math.floor((p.x - radius) / cell));
    const y0 = Math.max(0, Math.floor((p.y - radius) / cell));
    const x1 = Math.min(columns - 1, Math.floor((p.x + radius) / cell));
    const y1 = Math.min(rows - 1, Math.floor((p.y + radius) / cell));
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.5) * cell - p.y;
      for (let x = x0; x <= x1; x++) {
        const dx = (x + 0.5) * cell - p.x;
        const falloff = 1 - (dx * dx + dy * dy) / (radius * radius);
        if (falloff <= 0) continue;
        const i = y * columns + x;
        const push = falloff * falloff * strength;
        const target = clamp(dx / (radius * 0.3) + sweep, -1, 1);
        this.lean[i] += (target - this.lean[i]) * push;
        this.speed[i] *= (1 - push);
        this.press[i] = Math.max(this.press[i], push);
      }
    }
  }

  advance(dt: number) {
    // Closed-form damped oscillation, stable even on a slow frame.
    const damping = Math.exp(-6 * dt);
    const c = Math.cos(dt * 9) * damping;
    const s = Math.sin(dt * 9) * damping;
    const recovery = Math.exp(-3.4 * dt);
    for (let i = 0; i < length; i++) {
      const a = this.lean[i], b = this.speed[i];
      this.lean[i] = a * c + b * s;
      this.speed[i] = b * c - a * s;
      this.press[i] *= recovery;
      this.texture[i * 2] = Math.round(128 + this.lean[i] * 127);
      this.texture[i * 2 + 1] = Math.round(this.press[i] * 255);
    }
  }
}
