import { HEIGHT, WIDTH, type Point } from "./map";
type Brush = CanvasRenderingContext2D;

// Reflections and butterflies are anchored to the source painting.
const water = [
  // Riverside promenade and the bend under the north bridge.
  [235,384], [263,367], [501,317], [552,308], [575,278], [630,258], [685,246], [760,216],
  [544,354], [611,364], [666,371], [745,374], [906,380], [948,395], [985,415],
  [973,435], [938,451], [885,466], [380,507], [437,498], [481,484], [649,465],
  // Beyond the east bridge, then out to sea.
  [1378,517], [1421,528], [1456,539], [1566,65], [1613,123], [1543,134], [1498,184],
  [1630,200], [1459,241], [1508,287], [1604,329], [1412,330], [1478,385], [1611,413], [1535,456],
];
const flowers = [[274,419], [685,503], [1175,316], [330,719], [914,664], [1264,785]];

const phoneWater = [
  [265,449], [389,378], [479,345], [202,481], [341,519], [623,542], [783,567],
  [860,246], [808,362], [874,444], [812,505], [903,489], [897,145],
];
const phoneFlowers = [[149,543],[629,457],[917,701],[68,1120],[751,1610]];

export function ambience(ctx: Brush, time: number, tall: boolean) {
  const t = time / 1000;
  ctx.save();
  if (tall) ctx.scale(640 / 941, HEIGHT / 1672);
  else ctx.scale(WIDTH / 1672, HEIGHT / 941);
  ctx.fillStyle = "#fffdee";
  const glints = tall ? phoneWater : water;
  glints.forEach(([x, y], i) => {
    const phase = t * (1.6 + 0.12 * (i % 5)) + i * 2.4;
    const shimmer = Math.sin(phase);
    if (shimmer <= 0) return;
    ctx.globalAlpha = 0.82 * shimmer * shimmer;
    const cx = x - Math.round(4 * Math.cos(phase));
    const length = Math.round(6 * shimmer);
    ctx.fillRect(cx - length, y, 2 * length, 2);
    if (i % 4 === 0 && shimmer > 0.8) {
      const glint = Math.round((shimmer - 0.8) * 15);
      ctx.fillRect(cx - 1, y - glint, 2, glint * 2 + 2);
    }
  });
  ctx.globalAlpha = 1;

  // Butterflies roam low over the flowers.
  for (const [x,y] of tall ? phoneFlowers : flowers) {
    const phase = t * 0.88 + x;
    const ax = Math.round(x + Math.cos(phase) * 17 + 6 * Math.cos(t * 1.2));
    const ay = Math.round(y + Math.sin(phase * 1.6) * 7 + 2 * Math.sin(phase * 5));
    const width = 1 + Math.round(Math.abs(Math.sin(t * 8 + x)) * 5);
    ctx.fillStyle = "#8b4639";
    ctx.fillRect(ax, ay, 3, 7);
    ctx.fillStyle = x % 2 ? "#fff1b0" : "#ffd650";
    ctx.fillRect(ax - width, ay - 4, width, 8);
    ctx.fillRect(ax + 3, ay - 4, width, 8);
    ctx.fillStyle = "#fc802b";
    ctx.fillRect(ax - 3, ay + 3, 3, 4);
    ctx.fillRect(ax + 3, ay + 3, 3, 4);
  }
  ctx.restore();
}

export function trail(ctx: Brush, from: Point, path: Point[], time: number) {
  if (!path.length) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.setLineDash([1, 16]);
  ctx.lineDashOffset = -time / 45;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  for (const p of path) ctx.lineTo(p.x, p.y);
  ctx.strokeStyle = "#6a392a88";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = "#fff8db";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.setLineDash([]);
  const last = path[path.length - 1];
  ctx.beginPath();
  ctx.ellipse(last.x, last.y, 15, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
