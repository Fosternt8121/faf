import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import {
  generateWorld,
  updateWorld,
  renderWorld,
  checkInteraction,
  createTouchControls,
  type GameWorld,
  type InputState
} from '../../engine/world'

export function GameWorldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<GameWorld | null>(null)
  const sizeRef = useRef({ w: 800, h: 600 })
  const inputRef = useRef<InputState>({
    up: false, down: false, left: false, right: false,
    action: false, interact: false
  })
  const [interactionPrompt, setInteractionPrompt] = useState<string | null>(null)

  const currentLocation = useGameStore(s => s.currentLocation)
  const startDialogue = useGameStore(s => s.startDialogue)
  const activeDialogue = useGameStore(s => s.activeDialogue)

  // dialogue pause flag to avoid stale closure issues
  const dialogueOpenRef = useRef(false)
  dialogueOpenRef.current = !!activeDialogue

  // Initialize world
  useEffect(() => {
    const world = generateWorld(currentLocation)
    worldRef.current = {
      ...world,
      input: inputRef.current,
      lastUpdate: performance.now(),
      fps: 60
    }
  }, [currentLocation])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (dialogueOpenRef.current) return
      switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': inputRef.current.up = true; e.preventDefault(); break
        case 's': case 'arrowdown': inputRef.current.down = true; e.preventDefault(); break
        case 'a': case 'arrowleft': inputRef.current.left = true; e.preventDefault(); break
        case 'd': case 'arrowright': inputRef.current.right = true; e.preventDefault(); break
        case 'e': case ' ': inputRef.current.interact = true; e.preventDefault(); break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': inputRef.current.up = false; break
        case 's': case 'arrowdown': inputRef.current.down = false; break
        case 'a': case 'arrowleft': inputRef.current.left = false; break
        case 'd': case 'arrowright': inputRef.current.right = false; break
        case 'e': case ' ': inputRef.current.interact = false; break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // Touch controls
  useEffect(() => {
    if (!containerRef.current) return
    const cleanup = createTouchControls(containerRef.current, (input) => {
      Object.assign(inputRef.current, input)
    })
    return cleanup
  }, [])

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let lastTime = performance.now()
    let promptCooldown = 0

    const gameLoop = (currentTime: number) => {
      const world = worldRef.current
      if (!world) {
        animationId = requestAnimationFrame(gameLoop)
        return
      }

      const deltaTime = Math.min(currentTime - lastTime, 50)
      lastTime = currentTime
      world.lastUpdate = currentTime

      // pause world updates while dialogue is open
      if (!dialogueOpenRef.current) {
        world.input = inputRef.current
        Object.assign(world, updateWorld(world, deltaTime))
      }

      // interactions
      if (!dialogueOpenRef.current) {
        const interaction = checkInteraction(world)
        if (interaction) {
          switch (interaction.type) {
            case 'enter_vehicle':
              setInteractionPrompt(prev => prev ?? 'E — сесть в машину')
              break
            case 'exit_vehicle':
              setInteractionPrompt(prev => prev ?? 'E — выйти из машины')
              break
            case 'talk_npc':
              setInteractionPrompt(prev => prev ?? 'E — поговорить')
              break
            case 'interact_tile':
              setInteractionPrompt(prev => prev ?? 'E — осмотреть')
              break
          }
          if (inputRef.current.interact && promptCooldown <= 0) {
            promptCooldown = 20 // frames of cooldown
            if (interaction.type === 'enter_vehicle') {
              const vehicleId = (interaction.data as { vehicleId?: string })?.vehicleId
              const vehicle = world.vehicles.find(v => v.id === vehicleId)
              if (vehicle && vehicle.occupants.length < vehicle.capacity) {
                vehicle.occupants.push('player')
                world.player.inVehicle = vehicleId ?? null
                setInteractionPrompt(null)
              }
            } else if (interaction.type === 'exit_vehicle') {
              const vehicleId = (interaction.data as { vehicleId?: string })?.vehicleId
              const vehicle = world.vehicles.find(v => v.id === vehicleId)
              if (vehicle) {
                vehicle.occupants = vehicle.occupants.filter(id => id !== 'player')
                vehicle.speed = 0
                world.player.inVehicle = null
                world.player.x = vehicle.x + vehicle.width + 8
                world.player.y = vehicle.y + 4
                setInteractionPrompt(null)
              }
            } else if (interaction.type === 'talk_npc') {
              const charId = (interaction.data as { characterId?: string })?.characterId
              const dialogueMap: Record<string, string> = {
                doc: 'night_talk_commander',
                engineer: 'intro_engineer_radio',
                scout: 'intro_nina_response',
                medic: 'night_talk_commander'
              }
              const dialogueId = charId ? dialogueMap[charId] : undefined
              if (dialogueId) startDialogue(dialogueId)
              setInteractionPrompt(null)
            } else if (interaction.type === 'interact_tile') {
              const data = interaction.data as { tileType?: string }
              if (data.tileType === 'barrel') {
                // loot barrel
                const store = useGameStore.getState()
                store.addResource('scrap_metal', 3)
                store.setFlag('barrel_looted_' + Math.random(), true)
              }
              setInteractionPrompt(null)
            }
          }
        } else {
          setInteractionPrompt(null)
        }
      } else {
        setInteractionPrompt(null)
      }

      if (promptCooldown > 0) promptCooldown--
      inputRef.current.interact = false

      // render (logical size, ctx already scaled by dpr)
      renderWorld(ctx, world, sizeRef.current.w, sizeRef.current.h)

      animationId = requestAnimationFrame(gameLoop)
    }

    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [startDialogue])

  // Resize canvas to device pixels
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      sizeRef.current = { w, h }
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div ref={containerRef} className="game-world-container">
      <canvas ref={canvasRef} className="game-canvas" />

      {interactionPrompt && (
        <div className="interaction-prompt">{interactionPrompt}</div>
      )}
    </div>
  )
}