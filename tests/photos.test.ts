import { strict as assert } from "node:assert";
import { existsSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { bundledPhotos } from "../src/photos";
import { doorFor } from "../src/world/portals/stops";
import { gates, jazz, stampGates } from "../src/world/map";

test("each original has a distinct catalog entry, web view and small preview", () => {
  const files = readdirSync("public/textures").filter(f => f.endsWith(".jpg"));
  assert.deepEqual(bundledPhotos.map(p => p.id + ".jpg").sort(), files.sort());
  for (const p of bundledPhotos) {
    assert.ok(existsSync("public" + p.src));
    assert.ok(statSync("public" + p.thumb).size < 100_000);
    assert.ok(p.title.trim());
    assert.ok(p.focus === undefined || (p.focus >= 0 && p.focus <= 1));
  }
});

test("all the places in the passport correspond to working portals", () => {
  const places = new Set(bundledPhotos.map(p => p.place).filter(Boolean));
  assert.deepEqual(new Set(gates.map(g => g.id)), places);
  assert.equal(places.size, gates.length);
  for (const gate of gates) {
    const door = doorFor(gate.id);
    assert.equal(door.photo.place, gate.id);
    assert.ok(door.focus >= 0 && door.focus <= 100);
  }
});

test("the jazz club opens its panorama without adding a fourth stamp", () => {
  const club = bundledPhotos.filter(photo => photo.place === jazz.id);
  assert.deepEqual(club.map(photo => photo.id), ["panorama"]);
  assert.deepEqual(stampGates.map(gate => gate.id).sort(), ["battersea", "shard", "sisters"]);
});
