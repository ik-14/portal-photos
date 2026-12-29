import { strict as assert } from "node:assert";
import test from "node:test";
import { bench, camera, canWalk, distance, doorWidth, gates, landscape, nearGate, portrait, route, spawn, WIDTH, type Point } from "../src/world/map";

// Walk every segment, including the space between navigation tiles.
function follow(start: Point, end: Point, layout = landscape) {
  let from = start;
  for (const to of layout.route(start, end)) {
    const steps = Math.ceil(distance(from, to) * 2);
    for (let i = 1; i <= steps; i++) {
      const x = from.x + (to.x - from.x) * i / steps;
      const y = from.y + (to.y - from.y) * i / steps;
      assert.ok(layout.canWalk({x, y}), `Off the path at (${x}, ${y})`);
    }
    from = to;
  }
  return from;
}

test("every pair of destinations connects on foot and lands at the exact target", () => {
  const cliff = {x: 1620, y: 165};
  const meadow = {x: 111, y: 1040};
  const stops = [spawn, ...gates, cliff, meadow, bench];
  for (const start of stops) {
    assert.ok(canWalk(start));
    assert.deepEqual(route(start, start), []);
    for (const end of stops) {
      const arrival = follow(start, end);
      assert.equal(distance(arrival, end), 0);
      if ("id" in end) assert.equal(nearGate(arrival)?.id, end.id);
    }
  }
});

test("all three bridge decks are open, with water blocked beside them", () => {
  for (const point of [{x:655, y:548}, {x:990, y:420}, {x:1540, y:565}]) {
    assert.ok(canWalk(point));
  }
  for (const water of [{x:621, y:567}, {x:911, y:440}, {x:1598, y:589}]) {
    assert.ok(!canWalk(water));
    assert.ok(distance(follow(spawn, water), water) < 50);
  }
  assert.ok(!canWalk({x: WIDTH + spawn.x, y: spawn.y}));
});

test("all four photo doors and their scenery fit the fixed map", () => {
  for (const [w, h] of [[1440, 900], [1600, 900], [844, 390], [1024, 768],
    [768, 1024], [390, 844], [320, 568], [2560, 1080], [1024, 1024]]) {
    const layout = w <= h ? portrait : landscape;
    const cam = camera(w, h);
    assert.equal(layout.gates.length, 4);
    for (const g of layout.gates) {
      const x = (g.x - cam.x) * cam.scale;
      const floor = (g.base - cam.y) * cam.scaleY;
      const size = doorWidth(g, w, h);
      assert.ok(x - size * 1.16 > 0 && x + size * 1.16 < w, g.title);
      assert.ok(floor - size * 2.12 > 0 && floor < h, g.title);
    }
    const seat = layout.bench;
    assert.ok(layout.canWalk(seat));
    assert.ok(seat.x > cam.x && seat.x < cam.x + cam.w);
    assert.ok(seat.y > cam.y && seat.y < cam.y + cam.h);
  }
  assert.ok(!canWalk({x: bench.x, y: 920}));
});

test("portrait paths connect all the doors, bench, and the far side of the bridge", () => {
  const stops = [portrait.spawn, ...portrait.gates, portrait.bench, {x: 320, y: 300}];
  assert.ok(!portrait.canWalk({x: 270, y: 338}));
  for (const start of stops) {
    assert.ok(portrait.canWalk(start));
    for (const end of stops) {
      const arrival = follow(start, end, portrait);
      assert.equal(distance(arrival, end), 0);
      if ("id" in end) assert.equal(portrait.nearGate(arrival)?.id, end.id);
    }
  }
});

test("holding up reaches the Shard and holding right reaches Seven Sisters", () => {
  for (const step of [432 / 60, 432 * 0.042]) {
    for (const [dx, dy, id] of [[0, -1, "shard"], [1, 0, "sisters"]] as const) {
      const player = { ...spawn };
      for (let i = 0; i < 80 && !nearGate(player); i++) {
        player.x += dx * step;
        player.y += dy * step;
        assert.ok(canWalk(player));
      }
      assert.equal(nearGate(player)?.id, id);
    }
  }
});

test("the west bridge allows diagonal keyboard movement even at the largest frame step", () => {
  for (const step of [432 / 60, 432 * 0.042]) {
    const player = { ...spawn };
    // Follow the same axis-by-axis slide as the world controls.
    function walk(dx: number, dy: number, stop: () => boolean) {
      const stride = step / Math.hypot(dx, dy);
      for (let i = 0; i < 80 && !stop(); i++) {
        const x = player.x + dx * stride;
        const y = player.y + dy * stride;
        if (canWalk({x, y: player.y})) player.x = x;
        if (canWalk({x: player.x, y})) player.y = y;
      }
      assert.ok(stop());
    }
    walk(-1, 0, () => player.x <= 718);
    walk(0, -1, () => player.y <= 587);
    walk(-1, -1, () => player.x <= 641);
    walk(-1, 0, () => nearGate(player)?.id === "battersea");
  }
});
