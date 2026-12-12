// High-quality rendering for Squad: Last Light
// Structured city, 2.5D buildings, detailed characters, dynamic lighting

import type { Tile } from './world'

// === DETERMINISTIC NOISE ===
export function hash(x: number, y: number, salt = 0): number {
  let h = (x * 374761393 + y * 668265263 + salt * 144665) | 0
  h = ((h ^ (h >> 13)) * 1274126177) | 0
  return (h ^ (h >> 16)) & 0x7fffffff
}

// === COLOR PALETTE (post-apocalyptic, muted) ===
const C = {
  grass: ['#3a4a32', '#35442e', '#3f5036', '#31402a', '#44553a'],
  grassDry: ['#5a5a3a', '#66663e'],
  dirt: '#6a5a44',
  dirtDark: '#574a38',
  asphalt: '#38383e',
  asphaltDark: '#2c2c32',
  asphaltLight: '#42424a',
  lineYellow: '#8a7a4a',
  lineWhite: '#6a6a70',
  crack: '#26262c',
  sidewalk: '#585860',
  sidewalkJoint: '#4a4a52',
  sidewalkCrack: '#3e3e46',
  wallBrick: ['#6a4a3e', '#5e4238', '#745244'],
  wallConcrete: ['#6e6a62', '#646058', '#787468'],
  wallBeige: ['#7a6e5a', '#6e6450', '#847862'],
  roof: '#4a4640',
  roofDark: '#3a3632',
  roofGravel: '#54504a',
  wallFace: '#2e2a26',
  wallFaceLight: '#3a352f',
  windowDark: '#1a242e',
  windowLit: '#d8a850',
  windowLitSoft: '#a8843e',
  door: '#4a3628',
  doorFrame: '#3a2a1e',
  trunk: '#4a3a2a',
  trunkDark: '#3a2c20',
  canopy: ['#2e4a28', '#3a5c32', '#46693c', '#527a46'],
  canopyDead: ['#5a4a36', '#6a5a42'],
  bush: ['#324a2e', '#3c5836', '#46663e'],
  water: '#2a3e52',
  waterLight: '#3a5268',
  rubble: ['#6a6258', '#5a5248', '#7a7268'],
  rust: '#7a4a30',
  metal: '#5a5a62',
  metalDark: '#42424a',
  shadow: 'rgba(0,0,0,0.35)',
  shadowSoft: 'rgba(0,0,0,0.18)',
  skin: '#d0a078',
  skinShade: '#b08560',
}

// rounded rect helper with fallback
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r)
  } else {
    ctx.rect(x, y, w, h)
  }
}

// === STATIC LAYER (ground + buildings + props, drawn once) ===

export function createStaticLayer(tiles: Tile[][], tileSize: number): HTMLCanvasElement {
  const W = tiles[0]!.length
  const H = tiles.length
  const canvas = document.createElement('canvas')
  canvas.width = W * tileSize
  canvas.height = H * tileSize
  const ctx = canvas.getContext('2d')!

  // --- Pass 1: ground base ---
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tiles[y]![x]!
      const px = x * tileSize
      const py = y * tileSize
      const h = hash(x, y)

      if (t.type === 'road') {
        drawRoadTile(ctx, px, py, tileSize, tiles, x, y, h)
      } else if (t.type === 'sidewalk') {
        drawSidewalk(ctx, px, py, tileSize, h)
      } else if (t.type === 'water') {
        drawWater(ctx, px, py, tileSize, x, y, h)
      } else if (t.type === 'path') {
        drawDirt(ctx, px, py, tileSize, h)
      } else {
        drawGrass(ctx, px, py, tileSize, x, y, h)
      }
    }
  }

  // --- Pass 2: building roofs + 2.5D walls ---
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tiles[y]![x]!
      if (t.type !== 'building') continue
      const px = x * tileSize
      const py = y * tileSize
      const h = hash(x, y, 7)

      // roof base
      ctx.fillStyle = h % 3 === 0 ? C.roof : h % 3 === 1 ? C.roofDark : C.roof
      ctx.fillRect(px, py, tileSize, tileSize)

      // gravel texture
      ctx.fillStyle = C.roofGravel
      for (let i = 0; i < 5; i++) {
        const gx = px + ((h >> (i * 3)) % (tileSize - 3))
        const gy = py + ((h >> (i * 3 + 1)) % (tileSize - 3))
        ctx.fillRect(gx, gy, 2, 2)
      }

      // roof edge highlight (top & left if exposed)
      const topExposed = y === 0 || tiles[y - 1]![x]!.type !== 'building'
      const leftExposed = x === 0 || tiles[y]![x - 1]!.type !== 'building'
      if (topExposed) {
        ctx.fillStyle = C.roofGravel
        ctx.fillRect(px, py, tileSize, 3)
      }
      if (leftExposed) {
        ctx.fillStyle = C.roofGravel
        ctx.fillRect(px, py, 3, tileSize)
      }

      // roof details: vents, AC, rust
      if (h % 11 === 0) drawRoofVent(ctx, px + 8, py + 8)
      if (h % 13 === 0) drawRoofAC(ctx, px + tileSize - 16, py + 6)
      if (h % 17 === 0) {
        ctx.fillStyle = C.rust
        ctx.globalAlpha = 0.35
        ctx.fillRect(px + (h % 12), py + (h % 10), 8, 6)
        ctx.globalAlpha = 1
      }

      // 2.5D south wall face (if tile below is not building)
      const southExposed = y === H - 1 || tiles[y + 1]![x]!.type !== 'building'
      if (southExposed) {
        drawSouthWall(ctx, px, py + tileSize - 10, tileSize, 10, x, y, h)
      }
      // 2.5D east wall face (narrow, if tile right is not building)
      const eastExposed = x === W - 1 || tiles[y]![x + 1]!.type !== 'building'
      if (eastExposed) {
        ctx.fillStyle = C.wallFace
        ctx.globalAlpha = 0.7
        ctx.fillRect(px + tileSize - 4, py, 4, tileSize)
        ctx.globalAlpha = 1
      }
    }
  }

  // --- Pass 3: building shadows on ground (south & east) ---
  ctx.fillStyle = C.shadowSoft
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (tiles[y]![x]!.type !== 'building') continue
      const px = x * tileSize
      const py = y * tileSize
      const southOpen = y === H - 1 || tiles[y + 1]![x]!.type !== 'building'
      if (southOpen) ctx.fillRect(px, py + tileSize, tileSize, 6)
      const eastOpen = x === W - 1 || tiles[y]![x + 1]!.type !== 'building'
      if (eastOpen) ctx.fillRect(px + tileSize, py, 5, tileSize)
    }
  }

  // --- Pass 4: nature & props ---
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tiles[y]![x]!
      const px = x * tileSize
      const py = y * tileSize
      const h = hash(x, y, 13)

      if (t.type === 'tree') drawTree(ctx, px, py, tileSize, h)
      else if (t.type === 'bush') drawBush(ctx, px, py, tileSize, h)
      else if (t.type === 'rubble') {
        drawGrass(ctx, px, py, tileSize, x, y, h)
        drawRubble(ctx, px, py, tileSize, h)
      } else if (t.type === 'barrel') {
        drawGrass(ctx, px, py, tileSize, x, y, h)
        drawBarrel(ctx, px, py, tileSize, h)
      } else if (t.type === 'wreck') {
        drawRoadTile(ctx, px, py, tileSize, tiles, x, y, h)
        drawWreck(ctx, px, py, tileSize, h)
      } else if (t.type === 'lamp') {
        drawSidewalk(ctx, px, py, tileSize, h)
        drawLampPost(ctx, px, py, tileSize)
      } else if (t.type === 'barricade') {
        drawRoadTile(ctx, px, py, tileSize, tiles, x, y, h)
        drawBarricade(ctx, px, py, tileSize, h)
      }
    }
  }

  return canvas
}

// --- ground tiles ---

function drawGrass(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, gx: number, gy: number, h: number) {
  const base = C.grass[h % C.grass.length]!
  ctx.fillStyle = base
  ctx.fillRect(x, y, s, s)

  // subtle patches (not checkerboard)
  const patch = hash(gx, gy, 31) % 7
  if (patch < 2) {
    ctx.fillStyle = C.grass[(h + 2) % C.grass.length]!
    ctx.fillRect(x + (h % 8), y + ((h >> 4) % 8), s / 2, s / 2)
  }

  // grass blades
  ctx.strokeStyle = C.grass[(h + 1) % C.grass.length]!
  ctx.lineWidth = 1
  const blades = h % 4
  for (let i = 0; i < blades; i++) {
    const bx = x + ((h >> (i * 4)) % (s - 4)) + 2
    const by = y + ((h >> (i * 4 + 2)) % (s - 6)) + 3
    ctx.beginPath()
    ctx.moveTo(bx, by + 4)
    ctx.lineTo(bx + (i % 2 === 0 ? 1 : -1), by)
    ctx.stroke()
  }

  // rare dry patch / flower
  const dry = hash(gx, gy, 57) % 40
  if (dry === 0) {
    ctx.fillStyle = C.grassDry[h % 2]!
    ctx.globalAlpha = 0.5
    ctx.fillRect(x + (h % 10), y + ((h >> 5) % 10), 6, 4)
    ctx.globalAlpha = 1
  } else if (dry === 5) {
    // dead flower
    ctx.fillStyle = '#7a6a4a'
    ctx.fillRect(x + (h % 14) + 4, y + ((h >> 6) % 14) + 4, 2, 2)
  }
}

function drawDirt(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  ctx.fillStyle = C.dirt
  ctx.fillRect(x, y, s, s)
  ctx.fillStyle = C.dirtDark
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + ((h >> (i * 5)) % (s - 5)), y + ((h >> (i * 5 + 2)) % (s - 4)), 4, 2)
  }
  // pebbles
  ctx.fillStyle = C.rubble[0]!
  ctx.fillRect(x + (h % 12) + 6, y + ((h >> 7) % 12) + 6, 2, 2)
}

function drawRoadTile(ctx: CanvasRenderingContext2D, x: number, y: number, s: number,
  tiles: Tile[][], tx: number, ty: number, h: number) {
  // base asphalt with subtle variation
  const v = h % 3
  ctx.fillStyle = v === 0 ? C.asphalt : v === 1 ? C.asphaltDark : C.asphaltLight
  ctx.fillRect(x, y, s, s)

  // asphalt speckle
  ctx.fillStyle = C.asphaltDark
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(x + ((h >> (i * 4)) % (s - 2)), y + ((h >> (i * 4 + 2)) % (s - 2)), 2, 1)
  }

  const isRoad = (dx: number, dy: number) => {
    const nx = tx + dx, ny = ty + dy
    return ny >= 0 && ny < tiles.length && nx >= 0 && nx < tiles[0]!.length &&
      (tiles[ny]![nx]!.type === 'road' || tiles[ny]![nx]!.type === 'wreck' || tiles[ny]![nx]!.type === 'barricade')
  }
  const horiz = isRoad(-1, 0) || isRoad(1, 0)
  const vert = isRoad(0, -1) || isRoad(0, 1)

  // center markings
  if (horiz && !vert) {
    if (tx % 3 !== 0) {
      ctx.fillStyle = C.lineYellow
      ctx.globalAlpha = 0.7
      ctx.fillRect(x + s * 0.25, y + s / 2 - 1, s * 0.5, 3)
      ctx.globalAlpha = 1
    }
  } else if (vert && !horiz) {
    if (ty % 3 !== 0) {
      ctx.fillStyle = C.lineYellow
      ctx.globalAlpha = 0.7
      ctx.fillRect(x + s / 2 - 1, y + s * 0.25, 3, s * 0.5)
      ctx.globalAlpha = 1
    }
  }

  // edge lines where road meets sidewalk
  if (horiz) {
    const aboveWalk = ty > 0 && tiles[ty - 1]![tx]!.type === 'sidewalk'
    const belowWalk = ty < tiles.length - 1 && tiles[ty + 1]![tx]!.type === 'sidewalk'
    if (aboveWalk) { ctx.fillStyle = C.lineWhite; ctx.globalAlpha = 0.4; ctx.fillRect(x, y + 1, s, 2); ctx.globalAlpha = 1 }
    if (belowWalk) { ctx.fillStyle = C.lineWhite; ctx.globalAlpha = 0.4; ctx.fillRect(x, y + s - 3, s, 2); ctx.globalAlpha = 1 }
  }

  // cracks
  const crack = hash(tx, ty, 71) % 12
  if (crack < 3) {
    ctx.strokeStyle = C.crack
    ctx.lineWidth = 1
    ctx.beginPath()
    const cx = x + (h % (s - 8)) + 4
    const cy = y + ((h >> 5) % (s - 8)) + 4
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + 6, cy + 4)
    ctx.lineTo(cx + 4, cy + 9)
    ctx.stroke()
  }

  // manhole
  if (hash(tx, ty, 91) % 23 === 0) {
    ctx.fillStyle = C.metalDark
    ctx.beginPath()
    ctx.arc(x + s / 2, y + s / 2, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = C.metal
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(x + s / 2, y + s / 2, 4, 0, Math.PI * 2)
    ctx.stroke()
  }

  // puddle (reflective)
  if (hash(tx, ty, 111) % 19 === 0) {
    ctx.fillStyle = C.water
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.ellipse(x + s / 2, y + s / 2, s / 3, s / 5, 0.3, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = C.waterLight
    ctx.globalAlpha = 0.4
    ctx.fillRect(x + s / 3, y + s / 2 - 2, 6, 2)
    ctx.globalAlpha = 1
  }
}

function drawSidewalk(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  ctx.fillStyle = C.sidewalk
  ctx.fillRect(x, y, s, s)

  // slabs
  ctx.strokeStyle = C.sidewalkJoint
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, s / 2 - 1, s - 1)
  ctx.strokeRect(x + s / 2 + 0.5, y + 0.5, s / 2 - 1, s - 1)

  // crack
  if (h % 9 === 0) {
    ctx.strokeStyle = C.sidewalkCrack
    ctx.beginPath()
    ctx.moveTo(x + (h % 10) + 4, y + ((h >> 4) % 10) + 4)
    ctx.lineTo(x + (h % 10) + 12, y + ((h >> 4) % 10) + 10)
    ctx.stroke()
  }

  // weeds in joints
  if (h % 13 === 0) {
    ctx.strokeStyle = C.bush[0]!
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x + s / 2, y + s - 2)
    ctx.lineTo(x + s / 2 - 2, y + s - 7)
    ctx.moveTo(x + s / 2, y + s - 2)
    ctx.lineTo(x + s / 2 + 2, y + s - 6)
    ctx.stroke()
  }
}

function drawWater(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, gx: number, gy: number, h: number) {
  ctx.fillStyle = C.water
  ctx.fillRect(x, y, s, s)
  // ripples
  ctx.strokeStyle = C.waterLight
  ctx.globalAlpha = 0.4
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x + (h % 8), y + (h % 10) + 4)
  ctx.lineTo(x + (h % 8) + 10, y + (h % 10) + 4)
  ctx.moveTo(x + ((h >> 4) % 8), y + ((h >> 5) % 10) + 14)
  ctx.lineTo(x + ((h >> 4) % 8) + 8, y + ((h >> 5) % 10) + 14)
  ctx.stroke()
  ctx.globalAlpha = 1
}

// --- building parts ---

function drawSouthWall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tx: number, ty: number, seed: number) {
  // wall face (darker, gives 2.5D depth)
  const wallSet = seed % 3 === 0 ? C.wallBrick : seed % 3 === 1 ? C.wallConcrete : C.wallBeige
  ctx.fillStyle = wallSet[seed % wallSet.length]!
  ctx.fillRect(x, y, w, h)

  // brick lines
  ctx.strokeStyle = C.wallFace
  ctx.globalAlpha = 0.4
  ctx.lineWidth = 0.5
  ctx.beginPath()
  ctx.moveTo(x, y + h / 2)
  ctx.lineTo(x + w, y + h / 2)
  ctx.stroke()
  ctx.globalAlpha = 1

  // window or door on the face
  const kind = hash(tx, ty, 131) % 5
  if (kind === 0) {
    // door
    ctx.fillStyle = C.doorFrame
    ctx.fillRect(x + w / 2 - 6, y + 1, 12, h - 1)
    ctx.fillStyle = C.door
    ctx.fillRect(x + w / 2 - 5, y + 2, 10, h - 2)
    ctx.fillStyle = '#8a7a5a'
    ctx.fillRect(x + w / 2 + 2, y + h / 2, 2, 2)
  } else if (kind < 4) {
    // window on face
    ctx.fillStyle = C.windowDark
    ctx.fillRect(x + w / 2 - 5, y + 2, 10, h - 4)
    ctx.fillStyle = C.wallFaceLight
    ctx.fillRect(x + w / 2 - 5, y + 2, 10, 1)
  }
}

function drawRoofVent(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = C.metalDark
  ctx.fillRect(x, y, 10, 8)
  ctx.fillStyle = C.metal
  ctx.fillRect(x + 1, y + 1, 8, 2)
  ctx.fillRect(x + 1, y + 4, 8, 2)
}

function drawRoofAC(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = C.metal
  ctx.fillRect(x, y, 12, 10)
  ctx.fillStyle = C.metalDark
  ctx.beginPath()
  ctx.arc(x + 6, y + 5, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = C.metalDark
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, 11, 9)
}

// --- nature ---

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  const cx = x + s / 2
  const cy = y + s / 2
  const dead = h % 6 === 0

  // shadow
  ctx.fillStyle = C.shadowSoft
  ctx.beginPath()
  ctx.ellipse(cx + 5, cy + s / 2 - 3, s / 2.6, s / 6, 0, 0, Math.PI * 2)
  ctx.fill()

  if (dead) {
    ctx.strokeStyle = C.canopyDead[0]!
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy + s / 2 - 4)
    ctx.lineTo(cx, cy - s / 6)
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(cx, cy + 2)
    ctx.lineTo(cx - 9, cy - 8)
    ctx.moveTo(cx, cy - 3)
    ctx.lineTo(cx + 8, cy - 12)
    ctx.moveTo(cx, cy - 8)
    ctx.lineTo(cx - 5, cy - 16)
    ctx.moveTo(cx, cy - 8)
    ctx.lineTo(cx + 5, cy - 17)
    ctx.stroke()
    return
  }

  // trunk
  ctx.fillStyle = C.trunk
  ctx.fillRect(cx - 3, cy + 2, 6, s / 2 - 4)
  ctx.fillStyle = C.trunkDark
  ctx.fillRect(cx + 1, cy + 2, 2, s / 2 - 4)

  // canopy layers (back to front, dark to light)
  ctx.fillStyle = C.canopy[0]!
  ctx.beginPath()
  ctx.arc(cx - 5, cy - 2, s / 2.8, 0, Math.PI * 2)
  ctx.arc(cx + 5, cy - 3, s / 3, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = C.canopy[1]!
  ctx.beginPath()
  ctx.arc(cx, cy - 6, s / 2.6, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = C.canopy[2]!
  ctx.beginPath()
  ctx.arc(cx - 3, cy - 8, s / 3.4, 0, Math.PI * 2)
  ctx.fill()

  // highlight
  ctx.fillStyle = C.canopy[3]!
  ctx.beginPath()
  ctx.arc(cx + 2, cy - 10, s / 5, 0, Math.PI * 2)
  ctx.fill()
}

function drawBush(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  const cx = x + s / 2
  const cy = y + s / 2
  ctx.fillStyle = C.shadowSoft
  ctx.beginPath()
  ctx.ellipse(cx + 2, cy + s / 3, s / 3, s / 7, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = C.bush[0]!
  ctx.beginPath()
  ctx.arc(cx - 4, cy + 2, s / 3.5, 0, Math.PI * 2)
  ctx.arc(cx + 4, cy + 1, s / 3.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = C.bush[1]!
  ctx.beginPath()
  ctx.arc(cx, cy - 2, s / 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = C.bush[2]!
  ctx.beginPath()
  ctx.arc(cx - 1, cy - 4, s / 4.5, 0, Math.PI * 2)
  ctx.fill()
}

function drawRubble(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  // concrete chunks
  ctx.fillStyle = C.rubble[0]!
  ctx.fillRect(x + 4, y + s - 12, s - 10, 9)
  ctx.fillStyle = C.rubble[1]!
  ctx.fillRect(x + 6 + (h % 5), y + s - 16, 9, 6)
  ctx.fillStyle = C.rubble[2]!
  ctx.fillRect(x + s - 14 + (h % 4), y + s - 13, 7, 5)
  // rebar
  ctx.strokeStyle = C.rust
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x + 10, y + s - 14)
  ctx.lineTo(x + 17, y + s - 20)
  ctx.moveTo(x + s - 12, y + s - 12)
  ctx.lineTo(x + s - 8, y + s - 18)
  ctx.stroke()
  // small debris
  ctx.fillStyle = C.rubble[1]!
  ctx.fillRect(x + 3 + (h % 6), y + s - 6, 3, 2)
  ctx.fillRect(x + s - 8 + (h % 5), y + s - 5, 2, 2)
}

function drawBarrel(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  const cx = x + s / 2
  const cy = y + s / 2
  const rusty = h % 2 === 0
  ctx.fillStyle = C.shadowSoft
  ctx.beginPath()
  ctx.ellipse(cx + 2, cy + s / 3, s / 3.2, s / 6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = rusty ? '#6a4632' : '#4a5a44'
  ctx.beginPath()
  ctx.ellipse(cx, cy, s / 3.2, s / 2.4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = rusty ? '#54382a' : '#3a4836'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(cx, cy - 4, s / 3.2, s / 8, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(cx, cy + 4, s / 3.2, s / 8, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = rusty ? '#7a543e' : '#5a6c52'
  ctx.beginPath()
  ctx.ellipse(cx - 2, cy - 2, s / 5, s / 6, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawWreck(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  ctx.save()
  ctx.translate(x + s / 2, y + s / 2)
  ctx.rotate(((h % 8) - 4) * 0.12)
  const vw = s * 1.5, vh = s * 0.75
  // shadow
  ctx.fillStyle = C.shadow
  ctx.beginPath()
  ctx.ellipse(0, vh / 2 + 2, vw / 2.2, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  // body
  ctx.fillStyle = h % 2 === 0 ? '#4a4a50' : '#5a4638'
  rr(ctx, -vw / 2, -vh / 2, vw, vh, 3)
  ctx.fill()
  ctx.fillStyle = '#3a3a40'
  ctx.fillRect(-vw / 2 + 2, 0, vw - 4, vh / 2 - 2)
  // damaged panels
  ctx.fillStyle = '#2a2a30'
  ctx.fillRect(-vw / 4, -vh / 2 + 2, vw / 5, vh / 3)
  ctx.fillRect(vw / 6, vh / 2 - 6, vw / 4, 4)
  // broken glass
  ctx.fillStyle = '#181c22'
  ctx.fillRect(vw / 2 - 8, -vh / 2 + 3, 5, vh - 6)
  // rust
  ctx.fillStyle = C.rust
  ctx.globalAlpha = 0.5
  ctx.fillRect(-vw / 6, -2, 8, 5)
  ctx.fillRect(vw / 4, -vh / 3, 5, 4)
  ctx.globalAlpha = 1
  // wheels (one missing sometimes)
  ctx.fillStyle = '#1a1a1e'
  if (h % 3 !== 0) ctx.fillRect(-vw / 2 + 3, vh / 2 - 2, 7, 4)
  ctx.fillRect(vw / 2 - 10, vh / 2 - 2, 7, 4)
  ctx.restore()
}

function drawLampPost(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const cx = x + s / 2
  ctx.fillStyle = C.shadowSoft
  ctx.beginPath()
  ctx.ellipse(cx + 5, y + s - 4, 7, 3, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = C.metalDark
  ctx.fillRect(cx - 2, y + 6, 4, s - 10)
  ctx.fillRect(cx - 2, y + 5, 11, 3)
  ctx.fillStyle = C.metal
  ctx.fillRect(cx + 5, y + 3, 8, 6)
  ctx.fillStyle = '#3a3a42'
  ctx.fillRect(cx + 6, y + 8, 6, 2)
}

function drawBarricade(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, h: number) {
  // concrete jersey barrier
  ctx.fillStyle = C.shadowSoft
  ctx.beginPath()
  ctx.ellipse(x + s / 2 + 3, y + s - 5, s / 2.4, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6a6a6a'
  rr(ctx, x + 3, y + s / 3, s - 6, s / 2.2, 2)
  ctx.fill()
  ctx.fillStyle = '#7a7a7a'
  ctx.fillRect(x + 3, y + s / 3, s - 6, 3)
  // stripes
  ctx.fillStyle = h % 2 === 0 ? '#8a4a3a' : '#4a5a7a'
  ctx.fillRect(x + 5, y + s / 2, s - 10, 3)
  // chips
  ctx.fillStyle = '#5a5a5a'
  ctx.fillRect(x + 6 + (h % 8), y + s / 2 + 5, 4, 2)
}

// === DYNAMIC: CHARACTERS ===

export interface CharacterRenderOpts {
  direction: 'up' | 'down' | 'left' | 'right'
  bodyColor: string
  bodyShade: string
  hairColor: string
  pantsColor: string
  isPlayer: boolean
  walking: boolean
  time: number
  inVehicle: boolean
  hasHat?: boolean
}

export function renderCharacter(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, o: CharacterRenderOpts) {
  if (o.inVehicle) return
  const cx = x + w / 2
  const step = o.walking ? Math.sin(o.time / 90) : 0
  const side = o.direction === 'left' || o.direction === 'right'

  // shadow
  ctx.fillStyle = C.shadow
  ctx.beginPath()
  ctx.ellipse(cx, y + h - 2, w / 2.4, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()

  // legs
  ctx.fillStyle = o.pantsColor
  if (side) {
    ctx.fillRect(cx - 2 + step * 2, y + h - 10, 4, 8)
    ctx.fillRect(cx - 2 - step * 2, y + h - 10, 4, 8)
  } else {
    ctx.fillRect(cx - 5, y + h - 10 + Math.max(0, step), 4, 8 - Math.max(0, step))
    ctx.fillRect(cx + 1, y + h - 10 + Math.max(0, -step), 4, 8 - Math.max(0, -step))
  }
  // boots
  ctx.fillStyle = '#26262c'
  ctx.fillRect(cx - 6, y + h - 3, 5, 3)
  ctx.fillRect(cx + 1, y + h - 3, 5, 3)

  // torso (jacket)
  ctx.fillStyle = o.bodyColor
  rr(ctx, cx - w / 2 + 3, y + 8, w - 6, h - 16, 3)
  ctx.fill()
  // torso shading
  ctx.fillStyle = o.bodyShade
  ctx.fillRect(cx + w / 2 - 6, y + 9, 3, h - 18)
  // chest highlight / strap
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  ctx.fillRect(cx - w / 2 + 4, y + 9, w - 10, 3)
  ctx.strokeStyle = o.bodyShade
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx - w / 2 + 4, y + 10)
  ctx.lineTo(cx + w / 2 - 5, y + h - 9)
  ctx.stroke()

  // arms
  ctx.fillStyle = o.bodyColor
  if (side) {
    ctx.fillRect(cx - 1.5 + (o.direction === 'right' ? step * 2 : -step * 2), y + 11, 3, 8)
    ctx.fillStyle = C.skin
    ctx.fillRect(cx - 1.5 + (o.direction === 'right' ? step * 2 : -step * 2), y + 19, 3, 3)
  } else {
    ctx.fillRect(cx - w / 2 + 1, y + 11 - step, 3, 8)
    ctx.fillRect(cx + w / 2 - 4, y + 11 + step, 3, 8)
    ctx.fillStyle = C.skin
    ctx.fillRect(cx - w / 2 + 1, y + 19 - step, 3, 3)
    ctx.fillRect(cx + w / 2 - 4, y + 19 + step, 3, 3)
  }

  // head
  ctx.fillStyle = C.skin
  ctx.beginPath()
  ctx.arc(cx, y + 6, w / 3.1, 0, Math.PI * 2)
  ctx.fill()
  // head shade
  ctx.fillStyle = C.skinShade
  ctx.beginPath()
  ctx.arc(cx + 1.5, y + 6.5, w / 3.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = C.skin
  ctx.beginPath()
  ctx.arc(cx - 1, y + 5.5, w / 4, 0, Math.PI * 2)
  ctx.fill()

  // hair
  ctx.fillStyle = o.hairColor
  if (o.direction === 'up') {
    ctx.beginPath()
    ctx.arc(cx, y + 5.5, w / 3, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.arc(cx, y + 4.5, w / 3.1, Math.PI, 0)
    ctx.fill()
    ctx.fillRect(cx - w / 3, y + 3, (w / 3) * 2, 3)
    if (o.direction === 'left') ctx.fillRect(cx - w / 3, y + 3, 3, 6)
    if (o.direction === 'right') ctx.fillRect(cx + w / 3 - 3, y + 3, 3, 6)
  }
  if (o.hasHat) {
    ctx.fillStyle = '#3a3a42'
    ctx.fillRect(cx - w / 3 - 1, y + 1, (w / 3) * 2 + 2, 4)
    ctx.fillRect(cx - w / 3 + 1, y - 2, (w / 3) * 2 - 2, 4)
  }

  // face
  ctx.fillStyle = '#22222a'
  if (o.direction === 'down') {
    ctx.fillRect(cx - 3, y + 5, 2, 2)
    ctx.fillRect(cx + 1, y + 5, 2, 2)
  } else if (o.direction === 'left') {
    ctx.fillRect(cx - 4, y + 5, 2, 2)
  } else if (o.direction === 'right') {
    ctx.fillRect(cx + 2, y + 5, 2, 2)
  }

  // player ring
  if (o.isPlayer) {
    ctx.strokeStyle = 'rgba(196,149,106,0.45)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(cx, y + h / 2, w / 2 + 4, 0, Math.PI * 2)
    ctx.stroke()
  }
}

// === DYNAMIC: VEHICLES ===

export interface VehicleRenderOpts {
  direction: 'up' | 'down' | 'left' | 'right'
  fuel: number
  maxFuel: number
  health: number
  maxHealth: number
  isPlayerVehicle: boolean
  moving: boolean
  time: number
}

export function renderVehicle(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, o: VehicleRenderOpts) {
  const fuelP = o.fuel / o.maxFuel
  const hpP = o.health / o.maxHealth
  const rot = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[o.direction]

  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate(rot)
  const vw = h * 1.9, vh = h * 0.95
  const vx = -vw / 2, vy = -vh / 2

  // shadow
  ctx.fillStyle = C.shadow
  ctx.beginPath()
  ctx.ellipse(0, vh / 2 + 3, vw / 2.1, 5, 0, 0, Math.PI * 2)
  ctx.fill()

  // wheels
  ctx.fillStyle = '#17171c'
  ctx.fillRect(vx + 5, vy - 2, 11, 5)
  ctx.fillRect(vx + vw - 16, vy - 2, 11, 5)
  ctx.fillRect(vx + 5, vy + vh - 3, 11, 5)
  ctx.fillRect(vx + vw - 16, vy + vh - 3, 11, 5)
  ctx.fillStyle = '#3c3c44'
  ctx.fillRect(vx + 8, vy - 1, 5, 3)
  ctx.fillRect(vx + vw - 13, vy - 1, 5, 3)
  ctx.fillRect(vx + 8, vy + vh - 2, 5, 3)
  ctx.fillRect(vx + vw - 13, vy + vh - 2, 5, 3)

  // body
  ctx.fillStyle = '#8a4a38'
  rr(ctx, vx, vy + 1, vw, vh - 2, 5)
  ctx.fill()
  // lower shade
  ctx.fillStyle = '#6e3a2c'
  rr(ctx, vx + 1, vy + vh / 2, vw - 2, vh / 2 - 2, 4)
  ctx.fill()
  // hood highlight
  ctx.fillStyle = 'rgba(255,255,255,0.07)'
  ctx.fillRect(vx + vw - 18, vy + 3, 15, vh - 6)

  // damage
  if (hpP < 0.7) {
    ctx.fillStyle = C.rust
    ctx.globalAlpha = 0.6
    ctx.fillRect(vx + 8, vy + 5, 7, 5)
    ctx.fillRect(vx + vw - 22, vy + vh - 12, 9, 6)
    ctx.globalAlpha = 1
  }
  if (hpP < 0.4) {
    ctx.fillStyle = '#22222a'
    ctx.fillRect(vx + vw / 3, vy + 3, 11, 6)
  }

  // windshield
  ctx.fillStyle = '#243444'
  rr(ctx, vx + vw - 20, vy + 4, 11, vh - 8, 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(120,160,200,0.35)'
  ctx.fillRect(vx + vw - 18, vy + 6, 3, vh - 12)
  // rear window
  ctx.fillStyle = '#243444'
  rr(ctx, vx + 3, vy + 5, 8, vh - 10, 2)
  ctx.fill()
  // side windows
  ctx.fillStyle = '#243444'
  ctx.fillRect(vx + 14, vy + 2, 9, 3)
  ctx.fillRect(vx + 14, vy + vh - 5, 9, 3)

  // roof rack
  ctx.strokeStyle = '#3c3c44'
  ctx.lineWidth = 1.5
  ctx.strokeRect(vx + 13, vy + 5, vw - 36, vh - 10)
  ctx.beginPath()
  ctx.moveTo(vx + 13 + (vw - 36) / 3, vy + 5)
  ctx.lineTo(vx + 13 + (vw - 36) / 3, vy + vh - 5)
  ctx.moveTo(vx + 13 + 2 * (vw - 36) / 3, vy + 5)
  ctx.lineTo(vx + 13 + 2 * (vw - 36) / 3, vy + vh - 5)
  ctx.stroke()

  // lights
  ctx.fillStyle = o.moving && fuelP > 0 ? '#f0e0a8' : '#5a5a52'
  ctx.fillRect(vx + vw - 3, vy + 4, 3, 5)
  ctx.fillRect(vx + vw - 3, vy + vh - 9, 3, 5)
  ctx.fillStyle = '#7a2626'
  ctx.fillRect(vx, vy + 4, 3, 5)
  ctx.fillRect(vx, vy + vh - 9, 3, 5)

  // bumpers
  ctx.fillStyle = '#32323a'
  ctx.fillRect(vx + vw - 2, vy + 2, 2, vh - 4)
  ctx.fillRect(vx, vy + 2, 2, vh - 4)

  ctx.restore()

  // fuel bar (screen-aligned)
  const bx = x, by = y - 11
  ctx.fillStyle = 'rgba(0,0,0,0.65)'
  ctx.fillRect(bx - 1, by - 1, w + 2, 6)
  ctx.fillStyle = fuelP > 0.3 ? '#4a8a4a' : '#c44a4a'
  ctx.fillRect(bx, by, w * fuelP, 4)
  ctx.fillStyle = '#dfe6e9'
  ctx.font = '9px monospace'
  ctx.textAlign = 'left'
  ctx.fillText('⛽', bx, by - 3)

  if (o.isPlayerVehicle) {
    ctx.strokeStyle = 'rgba(196,149,106,0.5)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.strokeRect(x - 4, y - 4, w + 8, h + 8)
    ctx.setLineDash([])
  }
}

// === LIGHTING & EFFECTS ===

let lightCanvas: HTMLCanvasElement | null = null

export function renderLighting(
  ctx: CanvasRenderingContext2D, w: number, h: number,
  timeOfDay: number, camX: number, camY: number,
  lights: { x: number; y: number; r: number }[]
) {
  let darkness = 0
  if (timeOfDay >= 21 || timeOfDay < 5) darkness = 0.62
  else if (timeOfDay >= 19) darkness = ((timeOfDay - 19) / 2) * 0.62
  else if (timeOfDay < 7) darkness = ((7 - timeOfDay) / 2) * 0.62

  if (darkness <= 0.02) return

  if (!lightCanvas) lightCanvas = document.createElement('canvas')
  if (lightCanvas.width !== w || lightCanvas.height !== h) {
    lightCanvas.width = w
    lightCanvas.height = h
  }
  const lc = lightCanvas.getContext('2d')!
  lc.clearRect(0, 0, w, h)
  lc.fillStyle = `rgba(6,10,32,${darkness})`
  lc.fillRect(0, 0, w, h)

  // punch holes for lights
  lc.globalCompositeOperation = 'destination-out'
  for (const l of lights) {
    const sx = l.x - camX
    const sy = l.y - camY
    if (sx < -l.r || sy < -l.r || sx > w + l.r || sy > h + l.r) continue
    const g = lc.createRadialGradient(sx, sy, 4, sx, sy, l.r)
    g.addColorStop(0, 'rgba(0,0,0,0.95)')
    g.addColorStop(0.5, 'rgba(0,0,0,0.5)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    lc.fillStyle = g
    lc.beginPath()
    lc.arc(sx, sy, l.r, 0, Math.PI * 2)
    lc.fill()
  }
  lc.globalCompositeOperation = 'source-over'

  ctx.drawImage(lightCanvas, 0, 0)

  // warm glow on top of holes
  ctx.globalCompositeOperation = 'lighter'
  for (const l of lights) {
    const sx = l.x - camX
    const sy = l.y - camY
    if (sx < -l.r || sy < -l.r || sx > w + l.r || sy > h + l.r) continue
    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, l.r * 0.8)
    g.addColorStop(0, `rgba(216,168,80,${0.16 * (darkness / 0.62)})`)
    g.addColorStop(1, 'rgba(216,168,80,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(sx, sy, l.r * 0.8, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

export function renderWeather(ctx: CanvasRenderingContext2D, w: number, h: number, weather: string, time: number) {
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(150,180,220,0.28)'
    ctx.lineWidth = 1
    for (let i = 0; i < 60; i++) {
      const rx = (i * 73 + time / 8) % w
      const ry = (i * 137 + time / 4) % h
      ctx.beginPath()
      ctx.moveTo(rx, ry)
      ctx.lineTo(rx - 2, ry + 9)
      ctx.stroke()
    }
  } else if (weather === 'fog') {
    ctx.fillStyle = 'rgba(170,175,185,0.14)'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 5; i++) {
      const fx = (i * 220 + time / 60) % (w + 240) - 120
      const fy = (i * 160) % h
      const g = ctx.createRadialGradient(fx, fy, 10, fx, fy, 90)
      g.addColorStop(0, 'rgba(175,180,190,0.1)')
      g.addColorStop(1, 'rgba(175,180,190,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(fx, fy, 90, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

export function renderVignette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) / 2.4, w / 2, h / 2, Math.max(w, h) / 1.1)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(0,0,0,0.42)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

export function renderMinimap(ctx: CanvasRenderingContext2D, x: number, y: number, size: number,
  tiles: Tile[][], playerX: number, playerY: number) {
  const mw = tiles[0]!.length, mh = tiles.length
  const scale = size / Math.max(mw, mh)

  ctx.fillStyle = 'rgba(8,8,12,0.82)'
  rr(ctx, x - 3, y - 3, size + 6, size + 6, 4)
  ctx.fill()
  ctx.strokeStyle = 'rgba(196,149,106,0.5)'
  ctx.lineWidth = 1
  rr(ctx, x - 3, y - 3, size + 6, size + 6, 4)
  ctx.stroke()

  for (let ty = 0; ty < mh; ty++) {
    for (let tx = 0; tx < mw; tx++) {
      const t = tiles[ty]![tx]!
      let color = '#2a3626'
      if (t.type === 'road' || t.type === 'wreck' || t.type === 'barricade') color = '#4a4a52'
      else if (t.type === 'sidewalk' || t.type === 'lamp') color = '#565660'
      else if (t.type === 'building') color = '#181820'
      else if (t.type === 'tree' || t.type === 'bush') color = '#2e4a28'
      else if (t.type === 'water') color = '#2a3e52'
      else if (t.type === 'path') color = '#5a4c3a'
      ctx.fillStyle = color
      ctx.fillRect(x + tx * scale, y + ty * scale, Math.ceil(scale), Math.ceil(scale))
    }
  }

  // player pulse
  const px = x + (playerX / 32) * scale
  const py = y + (playerY / 32) * scale
  ctx.fillStyle = '#c4956a'
  ctx.beginPath()
  ctx.arc(px, py, 2.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(196,149,106,0.6)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(px, py, 5, 0, Math.PI * 2)
  ctx.stroke()
}