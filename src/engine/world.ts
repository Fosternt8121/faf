import type { Character, Resource, Location, Dialogue, DialogueOption, Consequence, StoryEvent, Chapter, Difficulty, DifficultyConfig } from '../types'
import {
  createStaticLayer,
  renderCharacter,
  renderVehicle,
  renderLighting,
  renderWeather,
  renderVignette,
  renderMinimap
} from './renderer'

// Re-export all types
export type { Character, Resource, Location, Dialogue, DialogueOption, Consequence, StoryEvent, Chapter, Difficulty, DifficultyConfig }

// Game world types
export interface Tile {
  x: number
  y: number
  type: 'ground' | 'road' | 'building' | 'water' | 'tree' | 'rubble' | 'door' | 'sidewalk' | 'path' | 'bush' | 'barrel' | 'wreck' | 'lamp' | 'barricade'
  walkable: boolean
  interactable: boolean
  resourceId?: string
  locationId?: string
  vehicleId?: string
}

export interface Entity {
  id: string
  type: 'player' | 'npc' | 'vehicle' | 'item' | 'enemy'
  x: number
  y: number
  width: number
  height: number
  speed: number
  direction: 'up' | 'down' | 'left' | 'right'
  data?: Record<string, unknown>
}

export interface Vehicle extends Entity {
  type: 'vehicle'
  fuel: number
  maxFuel: number
  speed: number
  maxSpeed: number
  health: number
  maxHealth: number
  occupants: string[]
  capacity: number
}

export interface Player extends Entity {
  type: 'player'
  characterId: string
  health: number
  maxHealth: number
  inventory: string[]
  inVehicle: string | null
}

export interface WorldState {
  tiles: Tile[][]
  entities: Entity[]
  vehicles: Vehicle[]
  player: Player
  camera: { x: number; y: number; zoom: number }
  currentLocation: string
  timeOfDay: number
  weather: 'clear' | 'rain' | 'fog' | 'night'
  lights: { x: number; y: number; r: number }[]
  staticLayer: HTMLCanvasElement
}

export interface InputState {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
  action: boolean
  interact: boolean
}

export interface GameWorld extends WorldState {
  input: InputState
  lastUpdate: number
  fps: number
}

export const TILE_SIZE = 32

// === STRUCTURED CITY GENERATOR ===
export function generateWorld(locationId: string): WorldState {
  const W = 64
  const H = 48
  const tiles: Tile[][] = []

  const mkTile = (x: number, y: number, type: Tile['type'], walkable = true, interactable = false): Tile => ({
    x, y, type, walkable, interactable
  })

  // fill with grass
  for (let y = 0; y < H; y++) {
    tiles[y] = []
    for (let x = 0; x < W; x++) {
tiles[y]![x] = mkTile(x, y, 'ground')
    }
  }

  // --- road grid ---
  const vRoads = [12, 13, 30, 31, 48, 49]   // vertical road tile columns
  const hRoads = [14, 15, 32, 33]           // horizontal road tile rows

  const isVRoad = (x: number) => vRoads.includes(x)
  const isHRoad = (y: number) => hRoads.includes(y)

  for (const x of vRoads) for (let y = 0; y < H; y++) tiles[y]![x] = mkTile(x, y, 'road')
  for (const y of hRoads) for (let x = 0; x < W; x++) tiles[y]![x] = mkTile(x, y, 'road')

  // --- sidewalks around roads ---
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (tiles[y]![x]!.type !== 'ground') continue
      const nearRoad =
        (x > 0 && isVRoad(x - 1)) || (x < W - 1 && isVRoad(x + 1)) ||
        (y > 0 && isHRoad(y - 1)) || (y < H - 1 && isHRoad(y + 1))
      if (nearRoad) tiles[y]![x] = mkTile(x, y, 'sidewalk')
    }
  }

  // --- city blocks between roads ---
  const blockXRanges = [[1, 11], [14, 29], [32, 47], [50, 62]]
  const blockYRanges = [[1, 13], [16, 31], [34, 46]]

  let blockSeed = 0
  for (const yr of blockYRanges) {
    for (const xr of blockXRanges) {
      const x0 = xr[0]!, x1 = xr[1]!
      const y0 = yr[0]!, y1 = yr[1]!
      const bh = (y1 - y0 + 1)
      const bw = (x1 - x0 + 1)
      if (bh < 4 || bw < 4) continue

      const roll = (blockSeed * 2654435761 >>> 0) % 100
      blockSeed++

      if (roll < 55) {
        // building complex
        fillBuildingBlock(tiles, x0, y0, x1, y1, blockSeed)
      } else if (roll < 75) {
        // park
        fillPark(tiles, x0, y0, x1, y1, blockSeed)
      } else if (roll < 88) {
        // parking lot
        fillParking(tiles, x0, y0, x1, y1, blockSeed)
      } else {
        // rubble field
        fillRubbleField(tiles, x0, y0, x1, y1, blockSeed)
      }
    }
  }

  // --- street lamps along sidewalks near roads ---
  const lights: { x: number; y: number; r: number }[] = []
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      if (tiles[y]![x]!.type !== 'sidewalk') continue
      const h = (x * 31 + y * 17) % 100
      if (h > 4) continue
      // lamp must face a road
      const facesRoad = isVRoad(x - 1) || isVRoad(x + 1) || isHRoad(y - 1) || isHRoad(y + 1)
      if (!facesRoad) continue
      tiles[y]![x] = mkTile(x, y, 'lamp', true, false)
      lights.push({ x: x * TILE_SIZE + TILE_SIZE / 2 + 8, y: y * TILE_SIZE + TILE_SIZE / 2, r: 90 })
    }
  }

  // --- entities ---
  const entities: Entity[] = []
  const vehicles: Vehicle[] = []

  // player spawn: center intersection area
  const spawnX = 30 * TILE_SIZE + TILE_SIZE
  const spawnY = 22 * TILE_SIZE
  const player: Player = {
    id: 'player',
    type: 'player',
    characterId: 'commander',
    x: spawnX,
    y: spawnY,
    width: 22,
    height: 26,
    speed: 2.6,
    direction: 'down',
    health: 100,
    maxHealth: 100,
    inventory: [],
    inVehicle: null
  }
  entities.push(player)

  // vehicle parked on the road near spawn
  const vehicle: Vehicle = {
    id: 'vehicle_1',
    type: 'vehicle',
    x: 30 * TILE_SIZE + 4,
    y: 18 * TILE_SIZE + 4,
    width: 44,
    height: 26,
    speed: 0,
    maxSpeed: 5.5,
    direction: 'right',
    fuel: 78,
    maxFuel: 100,
    health: 85,
    maxHealth: 100,
    occupants: [],
    capacity: 4
  }
  vehicles.push(vehicle)
  entities.push(vehicle)

  // squad NPCs near spawn
  const squad = [
    { id: 'doc', dx: -2, dy: 1 },
    { id: 'engineer', dx: 2, dy: 2 },
    { id: 'scout', dx: -3, dy: 3 },
    { id: 'medic', dx: 3, dy: -1 }
  ]
  for (const s of squad) {
    entities.push({
      id: `npc_${s.id}`,
      type: 'npc',
      x: spawnX + s.dx * TILE_SIZE,
      y: spawnY + s.dy * TILE_SIZE,
      width: 22,
      height: 26,
      speed: 0,
      direction: 'down',
      data: { characterId: s.id }
    })
  }

  return {
    tiles,
    entities,
    vehicles,
    player,
    camera: { x: player.x - 300, y: player.y - 220, zoom: 1 },
    currentLocation: locationId,
    timeOfDay: 10,
    weather: 'clear',
    lights,
    staticLayer: createStaticLayer(tiles, TILE_SIZE)
  }
}

// --- block fillers ---

function fillBuildingBlock(tiles: Tile[][], x0: number, y0: number, x1: number, y1: number, seed: number) {
  const bw = x1 - x0 + 1
  const bh = y1 - y0 + 1

  // 1-2 buildings per block
  const numBuildings = (seed % 2 === 0) ? 1 : 2
  const margin = 2

  if (numBuildings === 1) {
    const w = bw - margin * 2 - (seed % 3)
    const h = bh - margin * 2 - ((seed >> 2) % 3)
    const bx = x0 + margin + ((seed >> 4) % 2)
    const by = y0 + margin + ((seed >> 6) % 2)
    makeBuilding(tiles, bx, by, Math.max(4, w), Math.max(4, h), seed)
  } else {
    const half = Math.floor(bw / 2) - 1
    makeBuilding(tiles, x0 + margin, y0 + margin, half, bh - margin * 2 - ((seed >> 3) % 2), seed)
    makeBuilding(tiles, x0 + half + 2, y0 + margin + ((seed >> 5) % 2), bw - half - margin - 3, bh - margin * 2 - ((seed >> 3) % 2), seed + 7)
  }
}

function makeBuilding(tiles: Tile[][], bx: number, by: number, w: number, h: number, seed: number) {
  for (let y = by; y < by + h; y++) {
    for (let x = bx; x < bx + w; x++) {
      if (y < 0 || y >= tiles.length || x < 0 || x >= (tiles[0]?.length ?? 0)) continue
      if (tiles[y]![x]!.type !== 'ground' && tiles[y]![x]!.type !== 'sidewalk') continue
      tiles[y]![x] = { x, y, type: 'building', walkable: false, interactable: false }
    }
  }
  // door on south wall (bottom row), facing sidewalk
  const doorX = bx + 1 + (seed % Math.max(1, w - 2))
  const doorY = by + h - 1
  if (doorY + 1 < tiles.length && doorX >= 0 && doorX < (tiles[0]?.length ?? 0) && tiles[doorY + 1]?.[doorX]) {
    const below = tiles[doorY + 1]![doorX]!
    if (below.type === 'sidewalk' || below.type === 'ground') {
      tiles[doorY]![doorX] = { x: doorX, y: doorY, type: 'building', walkable: false, interactable: true, resourceId: 'door_' + doorX + '_' + doorY }
    }
  }
}

function fillPark(tiles: Tile[][], x0: number, y0: number, x1: number, y1: number, seed: number) {
  const bw = x1 - x0 + 1
  const bh = y1 - y0 + 1

  // dirt path crossing the park
  const pathY = y0 + Math.floor(bh / 2)
  for (let x = x0; x <= x1; x++) {
    if (pathY >= 0 && pathY < tiles.length && x >= 0 && x < (tiles[0]?.length ?? 0) && tiles[pathY]![x]!.type === 'ground') tiles[pathY]![x] = { x, y: pathY, type: 'path', walkable: true, interactable: false }
  }
  const pathX = x0 + Math.floor(bw / 2)
  for (let y = y0; y <= y1; y++) {
    if (y >= 0 && y < tiles.length && pathX >= 0 && pathX < (tiles[0]?.length ?? 0) && tiles[y]![pathX]!.type === 'ground') tiles[y]![pathX] = { x: pathX, y, type: 'path', walkable: true, interactable: false }
  }

  // pond
  if (seed % 3 === 0) {
    const px = x0 + 2 + (seed % 3)
    const py = y0 + 2 + ((seed >> 3) % 3)
    for (let y = py; y < py + 3 && y <= y1; y++) {
      for (let x = px; x < px + 4 && x <= x1; x++) {
        if (y >= 0 && y < tiles.length && x >= 0 && x < (tiles[0]?.length ?? 0) && (tiles[y]![x]!.type === 'ground' || tiles[y]![x]!.type === 'path')) {
          tiles[y]![x] = { x, y, type: 'water', walkable: false, interactable: false }
        }
      }
    }
  }

  // trees & bushes
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (y < 0 || y >= tiles.length || x < 0 || x >= (tiles[0]?.length ?? 0)) continue
      if (tiles[y]![x]!.type !== 'ground') continue
      const h = (x * 41 + y * 59 + seed * 7) % 100
      if (h < 10) tiles[y]![x] = { x, y, type: 'tree', walkable: false, interactable: false }
      else if (h < 18) tiles[y]![x] = { x, y, type: 'bush', walkable: false, interactable: false }
    }
  }
}

function fillParking(tiles: Tile[][], x0: number, y0: number, x1: number, y1: number, seed: number) {
  // asphalt
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (y < 0 || y >= tiles.length || x < 0 || x >= (tiles[0]?.length ?? 0)) continue
      if (tiles[y]![x]!.type === 'ground') tiles[y]![x] = { x, y, type: 'road', walkable: true, interactable: false }
    }
  }
  // wrecked cars
  const count = 2 + (seed % 3)
  for (let i = 0; i < count; i++) {
    const wx = x0 + 1 + ((seed * (i + 3) * 13) % Math.max(1, x1 - x0 - 2))
    const wy = y0 + 1 + ((seed * (i + 5) * 17) % Math.max(1, y1 - y0 - 2))
    if (tiles[wy]?.[wx]?.type === 'road') {
      tiles[wy]![wx] = { x: wx, y: wy, type: 'wreck', walkable: false, interactable: false }
    }
  }
}

function fillRubbleField(tiles: Tile[][], x0: number, y0: number, x1: number, y1: number, seed: number) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (y < 0 || y >= tiles.length || x < 0 || x >= (tiles[0]?.length ?? 0)) continue
      if (tiles[y]![x]!.type !== 'ground') continue
      const h = (x * 67 + y * 71 + seed * 11) % 100
      if (h < 12) tiles[y]![x] = { x, y, type: 'rubble', walkable: true, interactable: false }
      else if (h < 16) tiles[y]![x] = { x, y, type: 'tree', walkable: false, interactable: false }
      else if (h < 20) tiles[y]![x] = { x, y, type: 'barrel', walkable: false, interactable: true }
    }
  }
}

// === PHYSICS & MOVEMENT ===
export function updateWorld(world: GameWorld, deltaTime: number): GameWorld {
  const { input, player, tiles, vehicles } = world
  const dt = Math.min(deltaTime / 16.67, 3)

  let newX = player.x
  let newY = player.y
  let newDirection = player.direction

  if (player.inVehicle) {
    const vehicle = vehicles.find(v => v.id === player.inVehicle)
    if (vehicle && vehicle.fuel > 0) {
      if (input.up) vehicle.speed = Math.min(vehicle.speed + 0.18 * dt, vehicle.maxSpeed)
      else if (input.down) vehicle.speed = Math.max(vehicle.speed - 0.25 * dt, -vehicle.maxSpeed / 2)
      else vehicle.speed *= Math.pow(0.96, dt) // friction
      if (Math.abs(vehicle.speed) < 0.05) vehicle.speed = 0

      vehicle.fuel = Math.max(0, vehicle.fuel - Math.abs(vehicle.speed) * 0.012 * dt)

      let vx = vehicle.x
      let vy = vehicle.y
      if (input.left) { vx -= vehicle.speed * dt; newDirection = 'left' }
      if (input.right) { vx += vehicle.speed * dt; newDirection = 'right' }
      if (input.up && !input.left && !input.right) { vy -= vehicle.speed * dt * 0.75; newDirection = 'up' }
      if (input.down && !input.left && !input.right) { vy += vehicle.speed * dt * 0.75; newDirection = 'down' }
      if (input.left && input.up) { vy -= vehicle.speed * dt * 0.5; newDirection = 'up' }
      if (input.right && input.up) { vy -= vehicle.speed * dt * 0.5; newDirection = 'up' }

      // vehicle collision with buildings (sample center)
      const cvx = Math.floor((vx + vehicle.width / 2) / TILE_SIZE)
      const cvy = Math.floor((vy + vehicle.height / 2) / TILE_SIZE)
      if (cvx >= 0 && cvx < (tiles[0]?.length ?? 0) && cvy >= 0 && cvy < tiles.length) {
        const t = tiles[cvy]![cvx]!
        if (!t.walkable && t.type !== 'wreck') {
          // bounce: reduce speed, don't move
          vehicle.speed *= -0.3
          vehicle.health = Math.max(0, vehicle.health - 2)
        } else {
          vehicle.x = Math.max(0, Math.min(vx, (tiles[0]?.length ?? 0) * TILE_SIZE - vehicle.width))
          vehicle.y = Math.max(0, Math.min(vy, tiles.length * TILE_SIZE - vehicle.height))
          vehicle.direction = newDirection
        }
      }

      newX = vehicle.x + vehicle.width / 2 - player.width / 2
      newY = vehicle.y + vehicle.height / 2 - player.height / 2
    } else {
      // out of fuel: exit
      player.inVehicle = null
    }
  } else {
    let moveX = 0
    let moveY = 0
    if (input.up) { moveY = -player.speed * dt; newDirection = 'up' }
    if (input.down) { moveY = player.speed * dt; newDirection = 'down' }
    if (input.left) { moveX = -player.speed * dt; newDirection = 'left' }
    if (input.right) { moveX = player.speed * dt; newDirection = 'right' }

    // diagonal normalization
    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.7071
      moveY *= 0.7071
    }

    // collision: check target tile at feet
    const feetX = Math.floor((newX + moveX + player.width / 2) / TILE_SIZE)
    const feetY = Math.floor((newY + moveY + player.height - 2) / TILE_SIZE)
    if (feetX >= 0 && feetX < (tiles[0]?.length ?? 0) && feetY >= 0 && feetY < tiles.length) {
      const t = tiles[feetY]?.[feetX]
      if (t && t.walkable) {
        newX += moveX
        newY += moveY
      } else {
        // try axis-separated movement (slide along walls)
        const tx = Math.floor((newX + moveX + player.width / 2) / TILE_SIZE)
        const ty = Math.floor((newY + player.height - 2) / TILE_SIZE)
        if (tx >= 0 && tx < (tiles[0]?.length ?? 0) && ty >= 0 && ty < tiles.length && tiles[ty]?.[tx]?.walkable) {
          newX += moveX
        }
        const tx2 = Math.floor((newX + player.width / 2) / TILE_SIZE)
        const ty2 = Math.floor((newY + moveY + player.height - 2) / TILE_SIZE)
        if (tx2 >= 0 && tx2 < (tiles[0]?.length ?? 0) && ty2 >= 0 && ty2 < tiles.length && tiles[ty2]?.[tx2]?.walkable) {
          newY += moveY
        }
      }
    }
  }

  player.x = Math.max(0, Math.min(newX, (tiles[0]?.length ?? 0) * TILE_SIZE - player.width))
  player.y = Math.max(0, Math.min(newY, tiles.length * TILE_SIZE - player.height))
  player.direction = newDirection

  // camera follow with smoothing
  const targetCamX = player.x - 300
  const targetCamY = player.y - 220
  world.camera.x += (targetCamX - world.camera.x) * 0.12 * dt
  world.camera.y += (targetCamY - world.camera.y) * 0.12 * dt

  // time flows
  world.timeOfDay = (world.timeOfDay + 0.0012 * dt) % 24

  return world
}

// === INTERACTION ===
export function checkInteraction(world: GameWorld): { type: string; data?: unknown } | null {
  const { player, tiles, vehicles, entities } = world
  const pcx = player.x + player.width / 2
  const pcy = player.y + player.height / 2
  const range = 44

  // vehicle
  for (const vehicle of vehicles) {
    const vx = vehicle.x + vehicle.width / 2
    const vy = vehicle.y + vehicle.height / 2
    if (Math.hypot(pcx - vx, pcy - vy) < range + vehicle.width / 2) {
      if (player.inVehicle === vehicle.id) return { type: 'exit_vehicle', data: { vehicleId: vehicle.id } }
      if (vehicle.occupants.length < vehicle.capacity) return { type: 'enter_vehicle', data: { vehicleId: vehicle.id } }
    }
  }

  // NPC
  for (const entity of entities) {
    if (entity.type !== 'npc') continue
    const ex = entity.x + entity.width / 2
    const ey = entity.y + entity.height / 2
    if (Math.hypot(pcx - ex, pcy - ey) < range) {
      return { type: 'talk_npc', data: { npcId: entity.id, characterId: (entity.data as { characterId?: string })?.characterId } }
    }
  }

  // interactable tile (door, barrel)
  const tx = Math.floor(pcx / TILE_SIZE)
  const ty = Math.floor(pcy / TILE_SIZE)
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy
      if (ny < 0 || ny >= tiles.length || nx < 0 || nx >= (tiles[0]?.length ?? 0)) continue
      const t = tiles[ny]?.[nx]
      if (t && t.interactable) {
        return { type: 'interact_tile', data: { x: nx, y: ny, tileType: t.type, resourceId: t.resourceId } }
      }
    }
  }

  return null
}

// === MAIN RENDER ===
export function renderWorld(ctx: CanvasRenderingContext2D, world: GameWorld, canvasWidth: number, canvasHeight: number) {
  const { tiles, entities, vehicles, camera, player } = world
  const time = world.lastUpdate

  ctx.fillStyle = '#141a12'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  // --- static layer (visible portion) ---
  const layer = world.staticLayer
  const sx = Math.max(0, Math.floor(camera.x))
  const sy = Math.max(0, Math.floor(camera.y))
  const sw = Math.min(layer.width - sx, canvasWidth + 2)
  const sh = Math.min(layer.height - sy, canvasHeight + 2)
  if (sw > 0 && sh > 0) {
    ctx.drawImage(layer, sx, sy, sw, sh, sx - camera.x, sy - camera.y, sw, sh)
  }

  ctx.save()
  ctx.translate(-camera.x, -camera.y)

  // --- dynamic entities sorted by Y (depth) ---
  const drawables: { y: number; draw: () => void }[] = []

  for (const vehicle of vehicles) {
    drawables.push({
      y: vehicle.y + vehicle.height,
      draw: () => renderVehicle(ctx, vehicle.x, vehicle.y, vehicle.width, vehicle.height, {
        direction: vehicle.direction,
        fuel: vehicle.fuel,
        maxFuel: vehicle.maxFuel,
        health: vehicle.health,
        maxHealth: vehicle.maxHealth,
        isPlayerVehicle: player.inVehicle === vehicle.id,
        moving: Math.abs(vehicle.speed) > 0.2,
        time
      })
    })
  }

  for (const entity of entities) {
    if (entity.type === 'player') {
      const walking = world.input.up || world.input.down || world.input.left || world.input.right
      drawables.push({
        y: entity.y + entity.height,
        draw: () => renderCharacter(ctx, entity.x, entity.y, entity.width, entity.height, {
          direction: entity.direction,
          bodyColor: '#3e5470',
          bodyShade: '#2e4058',
          hairColor: '#3a2a1e',
          pantsColor: '#33333c',
          isPlayer: true,
          walking,
          time,
          inVehicle: !!player.inVehicle
        })
      })
    } else if (entity.type === 'npc') {
      const looks: Record<string, { body: string; shade: string; hair: string; pants: string; hat?: boolean }> = {
        doc: { body: '#3a6a52', shade: '#2c523e', hair: '#5a4232', pants: '#3a3a42' },
        engineer: { body: '#7a6a34', shade: '#5e5228', hair: '#2a2a2a', pants: '#3c3630' },
        scout: { body: '#7a4434', shade: '#5e3428', hair: '#6a5240', pants: '#33333c', hat: true },
        medic: { body: '#4a4a72', shade: '#38385a', hair: '#3a2a1e', pants: '#2e2e36' }
      }
      const charId = (entity.data as { characterId?: string })?.characterId || 'doc'
      const l = looks[charId] || looks.doc
      drawables.push({
        y: entity.y + entity.height,
        draw: () => {
          renderCharacter(ctx, entity.x, entity.y, entity.width, entity.height, {
            direction: entity.direction,
            bodyColor: l!.body,
            bodyShade: l!.shade,
            hairColor: l!.hair,
            pantsColor: l!.pants,
            isPlayer: false,
            walking: false,
            time,
            inVehicle: false,
            hasHat: l!.hat
          })
          // name label
          const names: Record<string, string> = { doc: 'Елена', engineer: 'Дима', scout: 'Нина', medic: 'Тимур' }
          const name = names[charId]
          if (name) {
            ctx.font = '9px monospace'
            ctx.textAlign = 'center'
            const tw = ctx.measureText(name).width
            const lx = entity.x + entity.width / 2
            const ly = entity.y - 8
            ctx.fillStyle = 'rgba(0,0,0,0.6)'
            ctx.fillRect(lx - tw / 2 - 3, ly - 8, tw + 6, 11)
            ctx.fillStyle = '#dfe6e9'
            ctx.fillText(name, lx, ly)
          }
        }
      })
    }
  }

  drawables.sort((a, b) => a.y - b.y)
  for (const d of drawables) d.draw()

  ctx.restore()

  // --- lighting ---
  renderLighting(ctx, canvasWidth, canvasHeight, world.timeOfDay, camera.x, camera.y, world.lights)

  // --- weather ---
  renderWeather(ctx, canvasWidth, canvasHeight, world.weather, time)

  // --- vignette ---
  renderVignette(ctx, canvasWidth, canvasHeight)

  // --- HUD ---
  renderHUD(ctx, world, canvasWidth, canvasHeight)

  // --- minimap ---
  renderMinimap(ctx, canvasWidth - 138, 52, 124, tiles, player.x, player.y)
}

function renderHUD(ctx: CanvasRenderingContext2D, world: GameWorld, width: number, height: number) {
  const { player, vehicles, timeOfDay } = world

  // top bar
  ctx.fillStyle = 'rgba(0,0,0,0.72)'
  ctx.fillRect(0, 0, width, 42)
  ctx.fillStyle = 'rgba(196,149,106,0.25)'
  ctx.fillRect(0, 41, width, 1)

  ctx.fillStyle = '#dfe6e9'
  ctx.font = '13px monospace'
  ctx.textAlign = 'left'
  const hh = Math.floor(timeOfDay)
  const mm = Math.floor((timeOfDay % 1) * 60)
  const icon = timeOfDay >= 6 && timeOfDay < 20 ? '☀️' : '🌙'
  ctx.fillText(`${icon} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 12, 26)

  // health
  ctx.fillText('HP', 110, 26)
  ctx.fillStyle = '#14141a'
  ctx.fillRect(135, 14, 100, 14)
  ctx.fillStyle = player.health > 30 ? '#4a8a4a' : '#c44a4a'
  ctx.fillRect(135, 14, (player.health / player.maxHealth) * 100, 14)
  ctx.fillStyle = '#dfe6e9'
  ctx.font = '10px monospace'
  ctx.fillText(`${player.health}`, 240, 25)

  // vehicle info
  if (player.inVehicle) {
    const vehicle = vehicles.find(v => v.id === player.inVehicle)
    if (vehicle) {
      ctx.font = '13px monospace'
      ctx.fillStyle = '#dfe6e9'
      ctx.fillText(`🚗 ${Math.floor(Math.abs(vehicle.speed) * 12)} км/ч`, width - 220, 26)
      ctx.fillStyle = vehicle.fuel > 25 ? '#dfe6e9' : '#c44a4a'
      ctx.fillText(`⛽ ${Math.floor(vehicle.fuel)}%`, width - 100, 26)
    }
  }

  // bottom hint
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.font = '11px monospace'
  ctx.textAlign = 'center'
  if (player.inVehicle) {
    ctx.fillText('WASD / стики — езда · E — выйти', width / 2, height - 14)
  } else {
    ctx.fillText('WASD / стики — ходьба · E — действие', width / 2, height - 14)
  }
}

// === TOUCH CONTROLS ===
export function createTouchControls(container: HTMLElement, onInput: (input: Partial<InputState>) => void) {
  const joystick = document.createElement('div')
  joystick.className = 'touch-joystick'
  joystick.innerHTML = `<div class="joystick-base"><div class="joystick-stick"></div></div>`

  const actionBtn = document.createElement('button')
  actionBtn.className = 'touch-action-btn'
  actionBtn.textContent = 'E'

  container.appendChild(joystick)
  container.appendChild(actionBtn)

  const base = joystick.querySelector('.joystick-base') as HTMLElement
  const stick = joystick.querySelector('.joystick-stick') as HTMLElement
  let isDragging = false
  let startX = 0
  let startY = 0

  const handleStart = (e: TouchEvent | MouseEvent) => {
    isDragging = true
    const rect = base.getBoundingClientRect()
    startX = rect.left + rect.width / 2
    startY = rect.top + rect.height / 2
    e.preventDefault()
  }

  const handleMove = (e: TouchEvent | MouseEvent) => {
    if (!isDragging) return
    const touch = 'touches' in e ? e.touches[0] : (e as MouseEvent)
    if (!touch) return
    const dx = touch.clientX - startX
    const dy = touch.clientY - startY
    const dist = Math.hypot(dx, dy)
    const maxDist = 40

    if (dist > 12) {
      const angle = Math.atan2(dy, dx)
      const clamp = Math.min(dist, maxDist)
      const x = Math.cos(angle) * clamp
      const y = Math.sin(angle) * clamp
      stick.style.transform = `translate(${x}px, ${y}px)`
      const threshold = 14
      onInput({
        up: dy < -threshold,
        down: dy > threshold,
        left: dx < -threshold,
        right: dx > threshold
      })
    } else {
      stick.style.transform = 'translate(0, 0)'
      onInput({ up: false, down: false, left: false, right: false })
    }
  }

  const handleEnd = () => {
    isDragging = false
    stick.style.transform = 'translate(0, 0)'
    onInput({ up: false, down: false, left: false, right: false })
  }

  base.addEventListener('touchstart', handleStart, { passive: false })
  base.addEventListener('touchmove', handleMove, { passive: false })
  base.addEventListener('touchend', handleEnd)
  base.addEventListener('mousedown', handleStart)
  document.addEventListener('mousemove', handleMove)
  document.addEventListener('mouseup', handleEnd)

  actionBtn.addEventListener('touchstart', (e) => { e.preventDefault(); onInput({ interact: true }) }, { passive: false })
  actionBtn.addEventListener('click', () => onInput({ interact: true }))

  return () => {
    if (joystick.parentNode) container.removeChild(joystick)
    if (actionBtn.parentNode) container.removeChild(actionBtn)
    base.removeEventListener('touchstart', handleStart)
    base.removeEventListener('touchmove', handleMove)
    base.removeEventListener('touchend', handleEnd)
    base.removeEventListener('mousedown', handleStart)
    document.removeEventListener('mousemove', handleMove)
    document.removeEventListener('mouseup', handleEnd)
  }
}