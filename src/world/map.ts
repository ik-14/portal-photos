import type { PlaceId, StampId } from "../photos";

export type Point = { x: number; y: number };
export type Gate = Point & {
  id: PlaceId;
  title: string;
  // The foot of the photograph. The target point is just in front of it.
  base: number;
};

export const WIDTH = 2016;
export const HEIGHT = 1134;
export const stampGates: (Gate & {id: StampId})[] = [
  { id: "battersea", title: "Battersea", x: 481, y: 513, base: 480 },
  { id: "shard", title: "The Shard", x: 968, y: 358, base: 329 },
  { id: "sisters", title: "Seven Sisters", x: 1314, y: 631, base: 599 },
];
// An optional night out. Existing passports still take the same three trips.
export const jazz: Gate = {
  id: "jazz", title: "Jazz Club", x: 611, y: 909, base: 870,
};
export const gates: Gate[] = [...stampGates, jazz];
export const spawn = { x: 985, y: 670 };
export const bench = { x: 1695, y: 970 };
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

type Shape = number[][];
// Each point represents the player's feet in the original map art. Overlap the
// banks and bridge decks at the entrances, leaving the rails out of bounds.
const land: Shape[] = [
  // The southern meadow wraps around the river's end at Battersea.
  [[35,605],[173,591],[279,575],[257,535],[273,497],[334,490],[388,503],
   [451,484],[521,484],[568,489],[554,521],[539,548],[438,560],[391,585],
   [370,609],[406,633],[498,648],[565,638],[647,610],[680,576],[739,581],
   [813,596],[872,588],[939,594],[1009,590],[1090,584],[1179,562],[1205,567],
   [1232,609],[1352,609],[1427,616],[1481,599],[1519,577],[1555,628],
   [1633,663],[1712,680],[1639,739],[1617,782],[1677,842],[1752,842],
   [1770,875],[1774,952],[1806,968],[1855,948],[1863,862],[1890,859],
   [1912,914],[1893,965],[1965,970],[1985,898],[1985,1098],[35,1098]],
  // West bridge and the strip of land between the two channels.
  [[526,506],[572,506],[617,513],[669,536],[724,571],[710,599],
   [660,564],[615,537],[567,531],[526,534]],
  [[330,517],[445,484],[528,483],[604,478],[670,468],[795,479],[951,458],
   [1039,460],[1118,495],[1103,515],[1011,532],[916,531],[734,533],
   [711,527],[665,507],[607,496],[568,497],[542,509]],
  // Central trail and the bridge to the Shard.
  [[843,610],[896,551],[956,469],[1039,452],[1000,544],[993,587],[1025,623]],
  [[961,472],[965,371],[1038,371],[1038,474]],
  // North bank, Shard landing and the hills behind the cliffs.
  [[735,368],[836,336],[930,329],[1054,332],[1204,282],[1265,211],
   [1215,172],[1368,112],[1519,83],[1611,84],[1516,131],[1537,172],
   [1499,209],[1455,219],[1462,256],[1373,293],[1347,341],[1422,380],
   [1439,424],[1374,446],[1316,408],[1265,424],[1226,458],[1180,425],
   [1102,411],[1046,402],[1030,380],[962,374],[931,401],[817,390],[787,373],[737,384]],
  // Coastal footpath and the east bridge.
  [[1337,353],[1401,320],[1403,304],[1524,239],[1506,203],[1598,164],[1575,133],
   [1630,109],[1695,99],[1704,120],[1646,137],[1650,162],[1617,174],[1555,205],
   [1592,238],[1494,278],[1523,290],[1451,319],[1464,329],[1444,347],[1512,384],[1497,398],
   [1565,424],[1605,437],[1541,463],[1513,487],[1592,517],[1601,548],
   [1539,549],[1480,544],[1423,544],[1403,490],[1378,448],[1354,410]],
  [[1472,611],[1506,570],[1540,552],[1600,536],[1629,543],[1633,565],
   [1598,566],[1563,580],[1533,610]],
];

const obstacles: Shape[] = [
  [[jazz.x-40,jazz.base-21],[jazz.x+40,jazz.base-21],[jazz.x+40,jazz.base+2],[jazz.x-40,jazz.base+2]],
  // Bench, rocks and the large bushes on the hill.
  [[1623,915],[1660,892],[1765,884],[1765,955],[1658,962],[1624,947]],
  [[1795,962],[1844,946],[1881,962],[1888,989],[1819,990],[1791,981]],
  [[1257,306],[1273,296],[1297,307],[1286,317],[1259,317]],
  [[1315,246],[1366,210],[1428,199],[1459,238],[1383,263],[1325,262]],
  [[1414,407],[1433,389],[1472,399],[1484,420],[1449,426],[1414,420]],
  [[1475,449],[1507,439],[1525,450],[1517,458],[1474,461]],
  [[1421,490],[1441,481],[1473,493],[1465,505],[1417,502]],
];

function inside(x: number, y: number, shape: Shape) {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i], [bx, by] = shape[j];
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) hit = !hit;
  }
  return hit;
}

const grid = 6;
const cols = Math.ceil(WIDTH / grid);
const rows = Math.ceil(HEIGHT / grid);
const index = ({x, y}: Point) => Math.round(y / grid) * cols + Math.round(x / grid);
const tile = (i: number) => ({x: i % cols * grid, y: Math.floor(i / cols) * grid});

function navigation(areas: Shape[], blocked: Shape[]) {
  const walk = new Uint8Array(rows * cols);
  for (let i = 0; i < walk.length; i++) {
    const { x, y } = tile(i);
    if (areas.some(poly => inside(x, y, poly)) && !blocked.some(poly => inside(x, y, poly))) walk[i] = 1;
  }

  const canWalk = (p: Point) =>
    p.x >= 0 && p.x < WIDTH && p.y >= 0 && p.y < HEIGHT && walk[index(p)] === 1;
  // Traverse cell boundaries rather than sampling at fixed intervals. Even a short
  // corner crossing matters if the player switches to the keyboard mid-walk.
  function clearLine(a: Point, b: Point) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const stepX = Math.sign(dx), stepY = Math.sign(dy);
    const toX = Math.round(b.x / grid), toY = Math.round(b.y / grid);
    let x = Math.round(a.x / grid), y = Math.round(a.y / grid);
    while (x !== toX || y !== toY) {
      const nextX = x === toX ? Infinity : ((x + stepX / 2) * grid - a.x) / dx;
      const nextY = y === toY ? Infinity : ((y + stepY / 2) * grid - a.y) / dy;
      if (nextX === nextY && (!walk[y * cols + x + stepX] || !walk[(y + stepY) * cols + x])) return false;
      if (nextX <= nextY) x += stepX;
      if (nextY <= nextX) y += stepY;
      if (!walk[y * cols + x]) return false;
    }
    return true;
  }

  const directions = [[1,0],[-1,0],[0,1],[0,-1],[-1,1],[1,1],[-1,-1],[1,-1]];

  /** Find a reachable spot even for taps on water. Smooth the tile path into straight walks. */
  function route(start: Point, end: Point): Point[] {
    if (!canWalk(start) || !Number.isFinite(end.x) || !Number.isFinite(end.y)) return [];
    const first = index(start), goal = canWalk(end) ? index(end) : -1;
    const destination = { x: end.x, y: end.y };
    if (goal !== -1 && clearLine(start, end)) return distance(start, end) ? [destination] : [];
    const prev = new Int32Array(walk.length).fill(-1);
    const queue = new Int32Array(walk.length);
    queue[0] = prev[first] = first;
    let next = 1, best = first, closest = Infinity;
    for (let i = 0; i < next; i++) {
      const pos = queue[i];
      if (pos === goal) {
        best = pos;
        break;
      }
      const point = tile(pos);
      const d = (point.x - end.x) ** 2 + (point.y - end.y) ** 2;
      if (d < closest) {
        closest = d;
        best = pos;
      }
      for (const [dx, dy] of directions) {
        const n = pos + dx + dy * cols;
        if (walk[n] && prev[n] === -1) {
          if (dx && dy && (!walk[pos + dx] || !walk[pos + dy * cols])) continue;
          prev[n] = pos;
          queue[next++] = n;
        }
      }
    }
    const reverse: Point[] = [];
    for (let i = best; i !== first; i = prev[i]) reverse.push(tile(i));
    if (best === goal) reverse[0] = destination;
    const result: Point[] = [];
    let p = start;
    while (reverse.length) {
      let i = 0;
      while (i < reverse.length - 1 && !clearLine(p, reverse[i])) i++;
      p = reverse[i];
      result.push(p);
      reverse.length = i;
    }
    return result;
  }
  return { canWalk, route };
}

export const { canWalk, route } = navigation(land, obstacles);
export const nearGate = (p: Point) => gates.find(g => distance(g, p) <= 104);
export const landscape = {
  art: "/art/landscape.png", width: WIDTH, spawn, bench, gates, canWalk, route, nearGate,
};

// The same places, arranged around the footpath on the vertical painting.
// Heights use the same world units as the wide map, including the grass texture.
const phoneGates: Gate[] = [
  { ...stampGates[0], x: 163, base: 608, y: 644 },
  { ...stampGates[1], x: 449, base: 605, y: 641 },
  { ...stampGates[2], x: 485, base: 883, y: 919 },
  { ...jazz, x: 146, base: 880, y: 916 },
];
const phoneLand = [
  [[14,415],[97,392],[152,356],[260,375],[311,355],[410,385],[582,407],
   [626,398],[626,932],[600,931],[555,952],[552,1010],[509,1062],[609,1091],[626,1105],[14,1105]],
  [[297,403],[299,303],[342,302],[340,400]],
  [[200,306],[292,267],[355,254],[459,280],[487,327],[435,326],[312,309],[285,323],[204,318]],
  [[331,291],[372,240],[431,201],[538,128],[574,129],[532,163],[468,202],[391,258],[368,295]],
];
const phoneObstacles = [
  ...phoneGates.map(g => [[g.x-30,g.base-16],[g.x+30,g.base-16],[g.x+30,g.base],[g.x-30,g.base]]),
  [[530,1055],[610,1048],[616,1089],[534,1095]],
];
export const portrait: typeof landscape = {
  art: "/art/portrait.png", width: 640, spawn: {x: 318, y: 761}, bench: {x: 567, y: 1098},
  gates: phoneGates, nearGate: p => phoneGates.find(g => distance(g,p) <= 84),
  ...navigation(phoneLand,phoneObstacles),
};

// A fixed frame keeps all four doors on screen. Only crop the outer margins on
// unusually shaped windows. Sprites and doors retain their own aspect ratios.
export function camera(width: number, height: number) {
  const tall = width <= height;
  const w = tall ? portrait.width : clamp(width / height * HEIGHT * 1.09, 1540, WIDTH);
  const h = tall ? HEIGHT : clamp(height / width * WIDTH * 1.12, 1020, HEIGHT);
  return {
    x: tall ? 0 : (WIDTH - w) * .54,
    y: (HEIGHT - h) * .33,
    scale: width / w,
    scaleY: height / h,
    w, h,
  };
}

export function doorWidth(gate: Gate, width: number, height: number) {
  if (width <= height) {
    const front = gate.id === "jazz" || gate.id === "sisters";
    return Math.min(width * (front ? .166 : .153),height * .098);
  }
  const fraction = {battersea:.068, shard:.052, sisters:.075, jazz:.083}[gate.id];
  return Math.max(39, Math.min(width, height*1.78) * fraction);
}
