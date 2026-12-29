import { strict as assert } from "node:assert";
import test from "node:test";
import { BendField, columns, rows } from "../src/world/grass/field";
import { HEIGHT, WIDTH } from "../src/world/map";

const center = { x: WIDTH / 2, y: HEIGHT / 2 };
const middle = Math.floor(rows / 2) * columns + Math.floor(columns / 2);
const isClear = (field: BendField) =>
  field.texture.every((value, i) => value === (i % 2 ? 0 : 128));

test("a footstep parts the blades to either side, then the grass recovers", () => {
  const field = new BendField();
  field.brush(center, 80, 1);
  field.advance(1 / 60);
  assert.ok(field.texture[2 * (middle - 2)] < 128);
  assert.ok(field.texture[2 * (middle + 2)] > 128);
  assert.ok(field.texture[2 * middle + 1] > 200);
  assert.equal(field.texture[2 * (middle + 12) + 1], 0);
  field.advance(2);
  assert.ok(isClear(field));
});

test("sweeping an edge follows the pointer without wrapping across the map", () => {
  const field = new BendField();
  field.brush({x: 0, y: 0}, 78, 1, -1);
  field.advance(0);
  assert.ok(field.texture[0] < 128);
  assert.ok(field.texture[1] > 0);
  assert.equal(field.texture[columns * 2 - 1], 0);
  assert.equal(field.texture[rows * columns * 2 - 1], 0);
  field.clear();
  field.advance(1 / 60);
  assert.ok(isClear(field));
});

test("a long frame and several short frames produce the same spring response", () => {
  const a = new BendField(), b = new BendField();
  for (const field of [a,b]) field.brush(center, 78, .88, .7);
  a.advance(.2);
  for (let i = 0; i < 12; i++) b.advance(1 / 60);
  assert.ok(!isClear(a));
  assert.ok(a.texture.every((value, i) => Math.abs(value - b.texture[i]) <= 1));
});
