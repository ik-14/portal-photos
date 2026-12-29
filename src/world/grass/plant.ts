import { landscape, portrait, clamp, HEIGHT } from "../map";

// Deterministic patches stay fixed on the ground during a pan or resize.
// Read the same-origin terrain once, keeping paths, flowers and water bare.
export function plant(art: HTMLImageElement) {
  const { canWalk, width: WIDTH } = art.naturalHeight > art.naturalWidth ? portrait : landscape;
  const temp = document.createElement("canvas");
  temp.width = WIDTH;
  temp.height = HEIGHT;
  const ctx = temp.getContext("2d")!;
  ctx.drawImage(art, 0, 0, WIDTH, HEIGHT);
  const pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT).data;
  const blades: number[] = [];
  let seed = 2671;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const grass = (i: number) => {
    const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
    return g > 96 && r > 55 && b < 115 && g - b > 56 && g >= r * .85 && g < r * 1.85;
  };
  // Continue over the margin at the map edges and taper near rocks and the tree line.
  const land = (x:number, y:number) => canWalk({x:clamp(x,40,WIDTH-40), y:Math.min(y, HEIGHT-42)});
  for (let row = 85; row < HEIGHT; row += 9) {
    for (let col = 0; col < WIDTH; col += 9) {
      const x = col + random() * 9;
      const y = row + random() * 9;
      if (!land(x,y) || x >= WIDTH || y >= HEIGHT) continue;
      const i = (Math.floor(y) * WIDTH + Math.floor(x)) * 4;
      if (!grass(i) || !grass(i - WIDTH * 4 * 4) || !grass(i + 12) || !grass(i - 12)) continue;
      const patch = Math.sin(x * .022 + Math.cos(y * .034)) * Math.cos(y * .027 + x * .008);
      const tall = y > HEIGHT * .56 || x < WIDTH * .16;
      const boundary = !land(x-30,y) || !land(x+30,y) || !land(x,y-28) || !land(x,y+28);
      const bloom = !grass(i-13*WIDTH*4) || !grass(i - 13*WIDTH*4 + 24);
      const fade = (boundary ? .54 : 1) * (bloom ? .58 : 1) * clamp((y-110)/190, .1, 1);
      const h = (tall ? 21 : 12) * (.8 + .35 * patch + random() * .55) * fade;
      const bladesPerTuft = tall ? 4 : 3;
      for (let j = 0; j < bladesPerTuft; j++) {
        const lean = (j / (bladesPerTuft - 1) - .5) * .88 + random() * .25 - .12;
        blades.push(x + lean * 6, y + random() * 3, h * (.58 + random() * .53), lean,
          pixels[i]/255, pixels[i+1]/255, pixels[i+2]/255, random());
      }
    }
  }
  return new Float32Array(blades);
}
