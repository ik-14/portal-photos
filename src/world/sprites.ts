// Local pixel coordinates are measured from the point between the character's feet.
export type Facing = 'up' | 'down' | 'left' | 'right'
type Context = CanvasRenderingContext2D

const palette: Record<string, string> = {
  '#': '#271c27', h: '#402731', K: '#14151e', H: '#1e2029', I: '#313441', J: '#494856',
  k: '#161320', q: '#22202d',
  P: '#3d2b32', X: '#66443d', B: '#884839', c: '#ad614a', d: '#c07853',
  S: '#d59065', L: '#eba476', W: '#fff2d7', r: '#bc5242', F: '#e58167',
  Z: '#e6f2ff', Q: '#c4d8f0', A: '#a3bddc', D: '#758fae', E: '#7d9ab2', U: '#5c7a99', M: '#3e526d',
  o: '#e57b18', m: '#ffaa12', y: '#ffda29', T: '#0e535d', t: '#179b99', u: '#62d9b3',
  n: '#364057', g: '#697b91', i: '#a9c7d3', j: '#dde5e1', w: '#fffcec',
  R: '#9f2c32', v: '#ec4434', p: '#ff8964',
}

// Paint each layer only once. Unfiltered blits keep the grid sharp at fractional scales.
function tile(rows: string[]) {
  let canvas: HTMLCanvasElement | undefined
  return (ctx: Context, x: number, y: number) => {
    if (!canvas) {
      canvas = document.createElement('canvas')
      canvas.width = Math.max(...rows.map(row => row.length))
      canvas.height = rows.length
      const ink = canvas.getContext('2d')!
      rows.forEach((row, line) => {
        for (let col = 0; col < row.length; col++) {
          const color = palette[row[col]]
          if (!color) continue
          ink.fillStyle = color
          ink.fillRect(col, line, 1, 1)
        }
      })
    }
    ctx.drawImage(canvas, x, y)
  }
}

// Full curls wrap from the temples to the nape. Keep the two loose ringlets over the brow.
const crown = [
  '..........KKKK.KKKK..KK',
  '......KKKKHIIHKHIHHKKIHK.KK',
  '.....KHIHHIHKKHHHIKHIHHHKHHK',
  '...KKHKHHKKHIHHIKHHHKKIHHKIHKK',
  '..KHIIHKHHKHHIKHKKHIHKKHHHHHHK',
  '..KHHHHKHIJIHHHKKHHHHKHIHHIHHHK',
  '.KKHKKHHHHHHKIHIIHHIKHHKHHKKHHK',
  '.KHIHHHKHHKKHHHHKKHHKHHHHKIHHHKK',
  'KHHHHIKHHHIHHKIHHHHKKHIHHHHHKKHK',
  'KHHKKHHHKHHHHHKKHHHHHHIKHHKHIHHK',
  '.KHIHHKHHHKHHHHHHKKHHHHHHKHHHHK',
]
const face = tile([
  ...crown,
  'KHHHHHHHKKHHHHHHHHdKHHHHHHHKHHHK',
  'KHIHHHKHHdKHHSdHHSdSHHKSHHHHHIHK',
  'KHHKKHHdSSHHKdSHPKdSSddSSdHHKHHK',
  '.KHHHHHdSSSKdSSdKKSSSSSSSdKHHHHK',
  'KKHIHKHdSSSSSSSSddSSSSSSSdHHHIKK',
  '.KHHHHKdSSSSSSSSSSSSSSSSSdKHKKK',
  '.KHHHHddSSSSSSSSSSSSSSSSSdHHHHK',
  '.KHKHHddSSSSSSSSSSSSSSSSSdKKHHK',
  '..KHHHKcdqkkkqSSSSdqkkkqddKHHK',
  '..KHHHKcqPqqqqkdSSkqqqqqPcKHHK',
  '..KkBkXdSSdSSSSdSSSSdSSSSdXkBk',
  '...kckXSLSSSSLSdSSSSLSLSSdXSck',
  '...kdBXSLSSSSLSdSSSSLSLSSdXBdk',
  '...kdBXSLSSSSLSdSSSSLSLSSdXBdk',
  '...kccXdSSSSSSSLSSSSSSSSSdXcck',
  '....kcXddSSSSScdLLcSSSSSddXck',
  '.....kkcddSSSdccddcdSSddckkk',
  '......kXcddXPqqPPqqPXddcXk',
  '......kPXcdPPXccccXPPddcXk',
  '.......kXcdcdrFFFFrdcddXk',
  '........kXcdddcXXcdddcXk',
  '.........kBccdcPPcdccBk',
  '..........kkPqqqqqqPkk',
  '............kkqqqqkk',
  '..............kkkk',
])
const profile = tile([
  ...crown,
  'KHHHKKHHHHHHIHHHHHHIHHHHHHHHHKKK',
  'KKHHHHHHKHHKHKKHHHHHHKHHKIHHKHHK',
  'KHHKHHHHHIHHHHKKHHHHHHHKHHHHKHHK',
  'KHIHHHIHKHHHKHIHHHHHHdHHHSHHHHK',
  'KHHHHKHHHHHIHHHHHKHHHdSHHdKHHK',
  '.KKHKHHHIHHHKHHHHHHKdSSSdddK',
  'KHIHHHHKKHHHHHIKHHHdSSSSSSdK',
  'KHHHHKIHHHHKHKKHHKSSSSSSSdk',
  '.KKHHHHHHKKHHHHHKHSSSqkkkkk',
  '.KHHHHHHHHHHKHHHHKSSkqqqqqk',
  '.KHIHHKHHHHkBBkXXdSSSSSSSdk',
  '..KHHHHHHHBcddBkXSLLSSSSSdk',
  '..KHHHHHHHBdBBSkXSLLSSSSSdk',
  '....KKHHHPHdcdSkXdSLSSSSSSdk',
  '....KHKHHKPccddPXdSSSSSSSSSdk',
  '.....KKHHHHHccPPXcSSSSSSdcdk',
  '.......KKHKPPPPXcdSSSSddcdk',
  '.........kkcPXcccddSXPqqqqk',
  '..........kccXXcccdPXcccdSk',
  '..........kdccXXccccdrFFFk',
  '..........kddccXXcccdSSdk',
  '..........kdddcBXXccXPPPk',
  '..........kdddccBXXPqqqkk',
  '..........kdddccBBBBkkk',
  '..........kdddcck',
])
const backOfHead = tile([
  ...crown,
  'KHHHKKHHHHHHIHHHHHHIHHHHHHHHHKKK',
  'KKHHHHHHKHHKHKKHHHHHHKHHKIHHKHHK',
  'KHHHHHHHHIKIHHKHHKKHHHKHHIHHHHHK',
  'KHHKHIHHKKHHHHHHHHHHHHIHKHHHKHHK',
  'KHIHHHHHHHHHKHHHKHHHIHHHHHHIHHHK',
  '.KHHHHKHIHHHHIHHHHKKHHHHKHHKHHHK',
  'KKHHKHHHHHHKHHKHIKHHKHIHHHHHHHHK',
  'KHIHHHHHKHHHHHHHHHHHHHHHHKHIHHHK',
  '.KHHHHKHHHIHHKHHHHKHHHHHHHHKHHK',
  '.KKHKKHHKHHHHHHHKHHHHHKHHHHHHHK',
  '..KcBHHHHHHHHIHHHHHIHHHHKHHBcK',
  '..KdBHHHHHHHHHKHHHHHHKHHHHHBdK',
  '..KdcKKHHHKHHHHHKKHHHHHHKHKcdK',
  '...KcBKHHHHHHHHHHHHHHHHHHKBcK',
  '...KKcPKKHHHHHKHHHKHHHHKKPcK',
  '.....KKPPHHHHHHHHHHHHHHPPKK',
  '.......KKPPHHHHKKHHHHPPKK',
  '........KKXPPPPHHPPPPXKK',
  '.........KBXBBBBBBBBXBK',
  '.........KccddccccddccK',
  '.........KcddddddddddcK',
  '.........KdddddddddddcK',
  '.........KdddddddddddcK',
  '.........KdddddddddddcK',
])
const eyeOpen = tile(['qkqq', 'WkkW', '.PP.'])
const eyeShut = tile(['....', 'hkkq'])
const shades = tile([
  'KKKKKKKKKKKKKKKKKKKKKKKKKKKK',
  '..KKwKKwKKKKKKKKKwKKwKKKKK',
  '...KKiKKiKKKK..KKKiKKiKKK',
  '....KKwKKwKK....KKKwKKwK',
  '.....KKKKKK......KKKKKK',
])
const sideShades = tile([
  'KKKK',
  '....KKKKKKKKKKKKKK',
  '........KKwKwKKKKK',
  '.........KKiKiKKK',
  '..........KKKKKK',
])

const front = tile([
  '.......KKKKKKKKKKKK',
  '.....KKZKcddddddcKZKK',
  '...KKZZZAcBBBBBBcAZZQKK',
  '..KZQXQZZAQQQQQQAQQQXZZK',
  '.KZQKBAZZZAAAAAAZZZHKQQQK',
  '.KQQKXBQZZZZZZZZZZHXKQQQK',
  'KZQQAXHBQQZZZZZZQHXPQAQQAK',
  'KQQQADKXBQQQQQQQXHPQQDQQAK',
  'KAAADKAKXBQQQQQXHPQQAKADDK',
  'KKKKKKAQKXBQQQXHPQQQAKKKKK',
  'KcSdKKAQQKXBQXHPQQQQDKdScK',
  'KdSdKKAQQQKXHPQQQQQQDKdScK',
  'KdSdKKAAQQQHPAQQQQQADKdScK',
  'KdScKKAAAQQQQQAAAAAADKcScK',
  'KcddKKAAQAAAQQQQQAAADKddcK',
  '.KSSKKAQQQQQQQQQAAAADKSSK',
  '.KddKKAAAAAAQAAAAAADDKddK',
  '..KK.KADDDDDDDDDDDDDKKKK',
  '......KKKKKKKKKKKKKK',
])
const back = tile([
  '.......KKKKKKKKKKKK',
  '.....KKZKcddddddcKZKK',
  '...KKZZZAcBBBBBBcAZZQKK',
  '..KZQZZZZAQQQQQQAQZZXKQK',
  '.KZQQQZZZZAAAAAAZZZKXBQQK',
  '.KQQAQZZZZZZZZZZZZKXBKQQK',
  'KZQQAQZZZZZZZZZZZKXBKQQQAK',
  'KQQQAQQQQQQQQQQQKXBKQDQQAK',
  'KAAADKAQQQQQQQQKXBKQAKADDK',
  'KKKKKKAQQQQQQQKXBKQQAKKKKK',
  'KcSdKKAQQQQQQKXBKQQQDKdScK',
  'KdSdKKAQQQQQKXBKQQQQDKdScK',
  'KdSdKKAAQQQKXBKQQQQADKdScK',
  'KdScKKAAAQKXBKAAAAAADKcScK',
  'KcddKKAAQKXBKQQQQAAADKddcK',
  '.KSSKKAQKXBKQQQQAAAADKSSK',
  '.KddKKAKXBKAAAAAAAADDKddK',
  '..KK.KADDDDDDDDDDDDDKKKK',
  '......KKKKKKKKKKKKKK',
])
const side = tile([
  '...KKKKKKKKK',
  '..KZSSSSdddcKK',
  '..KQZdcccBBBAK',
  '.KQQKKKKDAAAQQK',
  '.KQKXBBKZZZZQQK',
  'KQAKXHKZZZZZQQQK',
  'KQAKBHKQQZZZQAQK',
  'KQAKBHKAQQQQQAAK',
  'KQKHBHKAAAAAADAK',
  'KAKBHAKKKKKKKDAK',
  'KAKXHADQQAAAQQDK',
  'KKXHKADQQAAAAADK',
  'KKHKQAAQQQAAAADK',
  'KHKQQQQQQQAAAADK',
  'KKQQQQQQQAAAAADK',
  'KAQQQQQAAAAAAADK',
  'KAAAQAAAAAAADDDK',
  'KADDDDDDDDDDDDDK',
  '.KKKKKKKKKKKKKK',
])

const satchel = tile([
  '..##########',
  '.#uuuutttttt#',
  '#uttttttttttT#',
  '#tttttttttttT#',
  '#tTTTTyyTTTTT#',
  '#TutttooTtttT#',
  '#TutttttttttT#',
  '#TttttttttttT#',
  '.#TTTTTTTTTT#',
  '..##########',
])
const lens = tile([
  '..###.####',
  '.#v####ii###',
  '#wjjiijjiigK',
  '#igg#####ngK',
  '#nn#uwttT#nK',
  '#nn#uttTT#nK',
  '#nn#ttTTn#nK',
  '#nnn####nnnK',
  '.##########',
])
const viewfinder = tile([
  '..####',
  '.#ijii####',
  '#wjjjigKgn#',
  '#nnnnnnKTt#',
  '#gnnnnnKTt#',
  '#nnnnnnKgn#',
  '.##ggg####',
  '..####',
])
const arm = tile([
  'KKKKKK',
  'KdSSSK....KKKK',
  'KdSSSK..KKSSddK',
  'KcSSSdKKSSSSddK',
  '.KdSSSSSSddccK',
  '..KcddddccKKK',
  '...KKKKKKK',
])

const jeans = tile([
  'KUUUUUUK',
  'KUEEEUMK',
  'KUEEUUMK',
  'KUEUUUMK',
  'KAEEUUMK',
  'KUEEUUMK',
  'KUMMUUMK',
  'KUUUUMMK',
  'KUUUUMMK',
  'KUUUUUMK',
  'KMMMMMMK',
  'KKKKKKKK',
  'KwjwwjiK',
  'KwwwjjiK',
  'KjjjjjiK',
  'KKKKKKKK',
])
const resting = tile([
  '.....KKKK......KKKK',
  '...KKUUUUK....KUUUUKK',
  '..KUEAAEUUKKKKUUEAAEUK',
  '.KUEEEEUUMMMMMMUUEEEEUK',
  '.KUUMUUMMMKKKKMMMUUMUUK',
  '.KUUUUMMMK....KMMMUUUUK',
  '.KUUUUMMK......KMMUUUUK',
  '.KMMUMMMK......KMMMUMMK',
  '.KKKKKKKK......KKKKKKKK',
  'KwjwwwjiK......KijwwwjwK',
  'KwwwwjjiK......KijjwwwwK',
  'KjjjjjjjK......KjjjjjjjK',
  '.KKKKKKK........KKKKKKK',
])
const hands = tile([
  'KcSSdK..............KdSScK',
  'KcSSSdKK..........KKdSSScK',
  '.KcSSSSdKK......KKdSSSScK',
  '..KKcdSSSdK....KdSSSdcKK',
  '....KKcddcK....KcddcKK',
  '......KKKK......KKKK',
])

// A forward reach, planted foot, push off and lifted heel. The far leg cycles
// half a step ahead of the near one.
const walkFrames = [
  [
    'KKKKKKK',
    'KUUUUUMK',
    '.KUEEUUMK',
    '.KUEEUUMMK',
    '..KUUUUMMK',
    '...KUUEUUMK',
    '...KUEEUUUMK',
    '....KUUUUUMK',
    '.....KUUUUUMK',
    '.....KUUUUMMK',
    '......KUMMMKKKKK',
    '.......KKKKKwwjiK',
    '.......KjjwwwwjiK',
    '........KwwjjiiK',
    '........KjjiKKK',
    '.........KKK',
  ], [
    'KKKKKKKK',
    'KUUUUUUK',
    'KUUUEUMK',
    'KUEEUUMK',
    'KAEEUUMK',
    'KUEEUUMK',
    'KUMMUUMK',
    'KUUUUMMK',
    'KUUUUMMK',
    'KUUUUUMK',
    'KMMMMMMK',
    'KKKKKKKKKK',
    'KwjwwjwwwjK',
    'KwwwwwwwwjiK',
    'KjjjjjjjjiiK',
    'KKKKKKKKKKKK',
  ], [
    '..........KKKKK',
    '.........KUUUUMK',
    '........KUEEUUMK',
    '.......KUEEUUMK',
    '......KUEEUUMK',
    '.....KUEEUUMK',
    '....KUUUUUMK',
    '...KUUUUUMK',
    '..KMMUUMMK',
    '.KKKMMMMK',
    'KwjwKKKK',
    'KwwwwwjK',
    '.KjjwwwjK',
    '..KKjjwwK',
    '....KKjjK',
    '......KKK',
  ], [
    '....KKKKKK',
    '....KUUUUUK',
    '....KUUEEUK',
    '....KUUEEUMK',
    '...KUUUUUMK',
    '..KUUUUUMMK',
    '.KUUUUUMMK',
    'KMMUMMMMK',
    'KKKKMKKK',
    'KwwwKjjjKK',
    'KwjwwwwwwjK',
    '.KjjjjjjjiK',
    '..KKKKKKKK',
  ],
]
const nearLeg = walkFrames.map(tile)
const farLeg = walkFrames.map(rows => tile(rows.map(row =>
  row.replace(/U/g, 'M').replace(/[EA]/g, 'U').replace(/[wj]/g, 'i')
)))
const legX = [-3, -4, -13, -8]

function player(
  ctx: Context, facing: Facing, walking: boolean, time: number,
  sunglasses = false, seated = false,
) {
  const phase = walking && !seated ? Math.floor(time / 120) % 4 : 0
  const lift = phase % 2
  const sway = phase === 1 ? 1 : phase === 3 ? -1 : 0
  const eye = time % 3590 > 3450 ? eyeShut : eyeOpen
  const breathe = !walking && time % 2860 > 2020 ? 1 : 0
  const sideways = !seated && (facing === 'left' || facing === 'right')

  if (sideways) {
    if (walking) {
      const opposite = (phase + 2) % 4
      farLeg[opposite](ctx, legX[opposite], -16)
      nearLeg[phase](ctx, legX[phase], -16)
    } else {
      farLeg[1](ctx, -7, -17)
      nearLeg[1](ctx, -2, -16)
    }
  } else if (!seated) {
    jeans(ctx, -9, phase === 1 ? -20 : -16)
    jeans(ctx, 1, phase === 3 ? -20 : -16)
  }

  ctx.translate(sideways ? 0 : sway, seated ? 7 : -lift)
  if (sideways) {
    side(ctx, -8, -33)
    satchel(ctx, -15, -23 + lift)
    profile(ctx, -15, -66 + breathe)
    if (sunglasses) sideShades(ctx, -3, -46 + breathe)
    else eye(ctx, 7, -44 + breathe)
    viewfinder(ctx, 7, -30 + breathe)
    arm(ctx, -4, -24)
  } else if (facing === 'down' || seated) {
    front(ctx, -13, -33)
    if (seated) {
      satchel(ctx, -24, -22)
      resting(ctx, -12, -20)
      lens(ctx, -6, -27 + breathe)
      hands(ctx, -13, -22)
    } else {
      satchel(ctx, -16, -22 + lift)
      lens(ctx, -4, -27 + breathe)
    }
    face(ctx, -16, -66 + breathe)
    if (sunglasses) shades(ctx, -14, -45 + breathe)
    else {
      eye(ctx, -7, -44 + breathe)
      eye(ctx, 4, -44 + breathe)
    }
  } else {
    ctx.scale(-1, 1)
    back(ctx, -13, -33)
    satchel(ctx, -12, -23 + lift)
    backOfHead(ctx, -16, -66 + breathe)
  }
}

const gullSide = tile([
  '........##',
  '.......#vv#######',
  '......#vvvpvvvRvh#',
  '......#RT##RRRRR#',
  '##...#jwwwwwwwwj#',
  '#n###iiijwwwwwwj#',
  '.#ngiijjjjjwwwj#',
  '..#innggiiijjj#',
  '...####ggiii##',
  '.......#####',
])
const gullHead = tile([
  '...#####',
  '..#wwwww#',
  '.#wwwwwww#',
  '#wwwwwwwww#',
  '#wwwwwwwww#',
  '#jwwwwwwww###',
  '#jwwwwwwww#ym#',
  '.#ijwwwww#oo#',
  '..#ijjwwj###',
  '...######',
])
const gullFront = tile([
  '...########',
  '..#vpvvvpvv#',
  '..#RRvRRRRR#',
  '.#gwwwwwwwwg#',
  '#gjwwwwwwwwjg#',
  '#igjwwwwwwjgi#',
  '#i#ijwwwwji#i#',
  '.#.#ijjjji#.#',
  '....######',
])
const gullBack = tile([
  '...########',
  '..#vpvvvpvv#',
  '..#RRvRRRRR#',
  '.#iiiijjiiii#',
  '#gjjiijjiijjg#',
  '#igiiggggiigi#',
  '#g#ggnngggg#g#',
  '.#.#gnnnng#.#',
  '....#gnng#',
  '.....####',
])
const gullCrown = tile([
  '...#####',
  '..#wwwww#',
  '.#wwwwwww#',
  '#wwwwwwwww#',
  '#wwwwwwwww#',
  '#jwwwwwwwj#',
  '#jwwwwwwwj#',
  '.#jwwwwwj#',
  '..#jjjjj#',
])
const bill = tile(['..##', '.#ym#', '..#o#', '...#'])
const scarf = tile(['##....##', '#v####v#', '#vpvvvR#', '.#RRR##', '..###'])
const web = tile(['#m#', '#m#', '#m#', '#oy#', '####'])

function gull(ctx: Context, facing: Facing, walking: boolean, time: number) {
  const side = facing === 'left' || facing === 'right'
  const phase = walking ? Math.floor(time / 90) % 4 : 0
  const step = phase % 2
  const nod = !walking && time % 1880 > 1420 ? 1 : 0
  const blink = time % 2710 > 2600

  web(ctx, -4 - step, phase === 1 ? -7 : -5)
  web(ctx, 1 + step, phase === 3 ? -7 : -5)
  ctx.translate(0, -step)
  ctx.fillStyle = palette['#']
  if (side) {
    gullSide(ctx, -12, -13)
    scarf(ctx, -12, -15 + (time % 650 < 300 ? 0 : 1))
    gullHead(ctx, -5, -21 + nod)
    ctx.fillRect(1, -17 + nod, 2, blink ? 1 : 2)
  } else {
    if (facing === 'down') {
      gullFront(ctx, -7, -12)
      gullCrown(ctx, -5, -21 + nod)
      ctx.fillRect(-3, -17 + nod, 1, blink ? 1 : 2)
      ctx.fillRect(3, -17 + nod, 1, blink ? 1 : 2)
      bill(ctx, -3, -16 + nod)
    } else {
      gullBack(ctx, -7, -12)
      gullCrown(ctx, -5, -21 + nod)
    }
    scarf(ctx, -11, -13 + (time % 650 < 300 ? 0 : 1))
  }
}

function sprite(draw: typeof player, size: number, radius: number) {
  return (ctx: Context, x: number, y: number, height: number,
    facing: Facing, walking: boolean, time: number, sunglasses = false, seated = false) => {
    ctx.save()
    ctx.translate(Math.round(x), Math.round(y))
    const scale = height / size
    ctx.scale(facing === 'left' ? -scale : scale, scale)
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = 'rgba(56,30,34,0.30)'
    ctx.beginPath()
    ctx.ellipse(0, -0.5, radius, radius / 4, 0, 0, 2 * Math.PI)
    ctx.fill()
    draw(ctx, facing, walking, time, sunglasses, seated)
    ctx.restore()
  }
}

export const drawPlayer = sprite(player, 66, 15)
export const drawGull = sprite(gull, 21, 8)
