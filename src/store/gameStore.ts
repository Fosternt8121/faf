import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GameState, Difficulty, Character, Resource, Dialogue, DialogueOption, Consequence, StoryEvent } from '../types'
import { DIFFICULTY_CONFIGS } from '../types'
import { SQUAD_MEMBERS } from '../data/characters'
import { LOCATIONS, RESOURCE_TEMPLATES } from '../data/locations'
import { DIALOGUES } from '../data/dialogues'
import { CHAPTERS, STORY_EVENTS } from '../data/events'

function createInitialResources(difficulty: Difficulty): Resource[] {
  const config = DIFFICULTY_CONFIGS[difficulty]
  const resources: Resource[] = []
  const startIds = ['water', 'canned_food', 'medical_supplies', 'bandages']

  for (const id of startIds) {
    const template = RESOURCE_TEMPLATES[id as keyof typeof RESOURCE_TEMPLATES]
    if (template) {
      resources.push({
        id,
        name: template.name,
        icon: template.icon,
        amount: Math.floor(template.maxAmount * 0.3 * config.startingResources),
        maxAmount: template.maxAmount,
        dailyConsumption: template.dailyConsumption
      })
    }
  }
  return resources
}

function createInitialState(difficulty: Difficulty): GameState {
  return {
    difficulty,
    gameStarted: false,
    day: 1,
    hour: 8,
    chapter: 1,
    gameOver: false,
    gameOverReason: '',
    victory: false,
    characters: JSON.parse(JSON.stringify(SQUAD_MEMBERS)),
    resources: createInitialResources(difficulty),
    locations: JSON.parse(JSON.stringify(LOCATIONS)),
    currentLocation: 'bunker_start',
    chapters: JSON.parse(JSON.stringify(CHAPTERS)),
    events: JSON.parse(JSON.stringify(STORY_EVENTS)),
    activeDialogue: null,
    flags: {},
    totalDaysSurvived: 0,
    totalResourcesUsed: 0,
    totalPeopleLost: 0,
    missionsCompleted: 0
  }
}

interface GameActions {
  // Core
  startGame: (difficulty: Difficulty) => void
  resetGame: () => void

  // Time
  advanceHour: () => void
  advanceDay: () => void

  // Dialogue
  startDialogue: (dialogueId: string) => void
  chooseDialogueOption: (optionId: string) => void
  closeDialogue: () => void

  // Resources
  addResource: (resourceId: string, amount: number) => void
  useResource: (resourceId: string, amount: number) => boolean
  consumeDailyResources: () => void

  // Characters
  updateCharacterHealth: (charId: string, amount: number) => void
  updateCharacterMorale: (charId: string, amount: number) => void
  updateRelationship: (charId1: string, charId2: string, amount: number) => void
  healCharacter: (charId: string, amount: number) => void

  // Location
  moveToLocation: (locationId: string) => void
  discoverLocation: (locationId: string) => void
  setBase: (locationId: string) => void

  // Story
  completeEvent: (eventId: string) => void
  setFlag: (key: string, value: boolean | number | string) => void
  advanceChapter: () => void

  // Skills
  addSkillXp: (charId: string, skillId: string, xp: number) => void

  // Save/Load
  saveGame: () => void
  loadGame: () => boolean
  hasSave: () => boolean
}

export type GameStore = GameState & GameActions

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...createInitialState('normal'),

      startGame: (difficulty: Difficulty) => {
        const state = createInitialState(difficulty)
        state.gameStarted = true
        set(state)
      },

      resetGame: () => {
        set(createInitialState('normal'))
      },

      advanceHour: () => {
        const state = get()
        if (state.gameOver) return

        const newHour = state.hour + 1
        if (newHour >= 24) {
          get().advanceDay()
          return
        }

        set({ hour: newHour })

        // Check for events at certain hours
        if (newHour === 20 || newHour === 4) {
          // Night events
          const lowMoraleChar = state.characters.find(c => c.alive && c.morale < 30)
          if (lowMoraleChar) {
            // Character might break
            if (Math.random() < 0.1 * DIFFICULTY_CONFIGS[state.difficulty].moraleDecay) {
              const newMorale = Math.max(0, lowMoraleChar.morale - 5)
              set({
                characters: state.characters.map(c =>
                  c.id === lowMoraleChar.id ? { ...c, morale: newMorale, mood: 'broken' as const } : c
                )
              })
            }
          }
        }
      },

      advanceDay: () => {
        const state = get()
        if (state.gameOver) return

        const newDay = state.day + 1
        const config = DIFFICULTY_CONFIGS[state.difficulty]

        // Consume resources
        get().consumeDailyResources()

        // Update hunger and morale
        const updatedChars = state.characters.map(c => {
          if (!c.alive) return c

          let newHunger = Math.max(0, c.hunger - 5)
          let newMorale = c.morale
          let newMood = c.mood

          // Low hunger affects health
          let newHealth = c.health
          if (newHunger < 20) {
            newHealth = Math.max(0, newHealth - 3)
          }

          // Morale decay
          newMorale = Math.max(0, newMorale - Math.floor(2 * config.moraleDecay))

          // Mood based on morale
          if (newMorale > 70) newMood = 'happy'
          else if (newMorale > 40) newMood = 'neutral'
          else if (newMorale > 20) newMood = 'sad'
          else if (newMorale > 10) newMood = 'fearful'
          else newMood = 'broken'

          // Death check
          if (newHealth <= 0) {
            return { ...c, alive: false, health: 0 }
          }

          return {
            ...c,
            hunger: newHunger,
            morale: newMorale,
            health: newHealth,
            mood: newMood
          }
        })

        // Check game over conditions
        const aliveCount = updatedChars.filter(c => c.alive).length
        let gameOver = false
        let gameOverReason = ''

        if (aliveCount === 0) {
          gameOver = true
          gameOverReason = 'Весь отряд погиб. Тишина.'
        }

        // Check if all resources are gone
        const totalFood = get().resources
          .filter(r => r.dailyConsumption > 0)
          .reduce((sum, r) => sum + r.amount, 0)
        if (totalFood === 0 && aliveCount > 0) {
          // Grace period - one more day
        }

        // Update chapter based on day
        const currentChapter = state.chapters
          .filter(ch => ch.startDay <= newDay)
          .pop()
        const newChapter = currentChapter ? currentChapter.id : state.chapter

        // Mark chapters
        const updatedChapters = state.chapters.map(ch => ({
          ...ch,
          completed: ch.id < newChapter,
          active: ch.id === newChapter
        }))

        // Check for available events
        const updatedEvents = state.events.map(event => {
          if (event.completed && event.once) return event
          if (!event.available) {
            // Check conditions
            const available = checkEventConditions(event, {
              day: newDay,
              chapter: newChapter,
              flags: state.flags,
              characters: updatedChars
            })
            return { ...event, available }
          }
          return event
        })

        set({
          day: newDay,
          hour: 8,
          chapter: newChapter,
          characters: updatedChars,
          chapters: updatedChapters,
          events: updatedEvents,
          totalDaysSurvived: state.totalDaysSurvived + 1,
          gameOver,
          gameOverReason
        })

        // Auto-trigger available main events
        const mainEvent = updatedEvents.find(e =>
          e.type === 'main' && e.available && !e.completed && e.once
        )
        if (mainEvent && mainEvent.dialogueId) {
          get().startDialogue(mainEvent.dialogueId)
        }
      },

      startDialogue: (dialogueId: string) => {
        if (DIALOGUES[dialogueId]) {
          set({ activeDialogue: dialogueId })
        }
      },

      chooseDialogueOption: (optionId: string) => {
        const state = get()
        if (!state.activeDialogue) return

        const dialogue = DIALOGUES[state.activeDialogue]
        if (!dialogue) return

        const option = dialogue.options.find(o => o.id === optionId)
        if (!option) return

        // Apply consequences
        applyConsequences(state, option.consequences, set, get)

        // Handle next dialogue
        if (option.nextDialogue) {
          set({ activeDialogue: option.nextDialogue })
        } else if (option.isFinal) {
          // Complete the current event
          const currentEvent = state.events.find(e => e.dialogueId === state.activeDialogue)
          if (currentEvent) {
            get().completeEvent(currentEvent.id)
          }
          set({ activeDialogue: null })
        }
      },

      closeDialogue: () => {
        set({ activeDialogue: null })
      },

      addResource: (resourceId: string, amount: number) => {
        const state = get()
        const existing = state.resources.find(r => r.id === resourceId)
        if (existing) {
          set({
            resources: state.resources.map(r =>
              r.id === resourceId
                ? { ...r, amount: Math.min(r.maxAmount, r.amount + amount) }
                : r
            )
          })
        } else {
          // New resource type
          const template = RESOURCE_TEMPLATES[resourceId as keyof typeof RESOURCE_TEMPLATES]
          if (template) {
            set({
              resources: [
                ...state.resources,
                {
                  id: resourceId,
                  name: template.name,
                  icon: template.icon,
                  amount: Math.min(template.maxAmount, amount),
                  maxAmount: template.maxAmount,
                  dailyConsumption: template.dailyConsumption
                }
              ]
            })
          }
        }
      },

      useResource: (resourceId: string, amount: number) => {
        const state = get()
        const resource = state.resources.find(r => r.id === resourceId)
        if (!resource || resource.amount < amount) return false

        set({
          resources: state.resources.map(r =>
            r.id === resourceId ? { ...r, amount: r.amount - amount } : r
          ),
          totalResourcesUsed: state.totalResourcesUsed + amount
        })
        return true
      },

      consumeDailyResources: () => {
        const state = get()
        const config = DIFFICULTY_CONFIGS[state.difficulty]
        const aliveCount = state.characters.filter(c => c.alive).length

        set({
          resources: state.resources.map(r => ({
            ...r,
            amount: Math.max(0, r.amount - Math.ceil(r.dailyConsumption * aliveCount * config.consumptionMultiplier))
          }))
        })
      },

      updateCharacterHealth: (charId: string, amount: number) => {
        const state = get()
        set({
          characters: state.characters.map(c =>
            c.id === charId
              ? { ...c, health: Math.max(0, Math.min(c.maxHealth, c.health + amount)) }
              : c
          )
        })
      },

      updateCharacterMorale: (charId: string, amount: number) => {
        const state = get()
        set({
          characters: state.characters.map(c =>
            c.id === charId
              ? { ...c, morale: Math.max(0, Math.min(100, c.morale + amount)) }
              : c
          )
        })
      },

      updateRelationship: (charId1: string, charId2: string, amount: number) => {
        const state = get()
        set({
          characters: state.characters.map(c => {
            if (c.id === charId1) {
              const rel = { ...c.relationship }
              rel[charId2] = Math.max(-100, Math.min(100, (rel[charId2] || 0) + amount))
              return { ...c, relationship: rel }
            }
            if (c.id === charId2) {
              const rel = { ...c.relationship }
              rel[charId1] = Math.max(-100, Math.min(100, (rel[charId1] || 0) + amount))
              return { ...c, relationship: rel }
            }
            return c
          })
        })
      },

      healCharacter: (charId: string, amount: number) => {
        const state = get()
        // Check if we have medical supplies
        const medical = state.resources.find(r => r.id === 'medical_supplies')
        if (!medical || medical.amount < 1) return

        get().useResource('medical_supplies', 1)
        get().updateCharacterHealth(charId, amount)
      },

      moveToLocation: (locationId: string) => {
        const state = get()
        const location = state.locations.find(l => l.id === locationId)
        if (!location) return

        // Move all alive characters
        set({
          currentLocation: locationId,
          characters: state.characters.map(c => ({
            ...c,
            location: locationId
          })),
          locations: state.locations.map(l =>
            l.id === locationId ? { ...l, visited: true } : l
          )
        })
      },

      discoverLocation: (locationId: string) => {
        const state = get()
        set({
          locations: state.locations.map(l =>
            l.id === locationId ? { ...l, discovered: true } : l
          )
        })
      },

      setBase: (locationId: string) => {
        const state = get()
        set({
          locations: state.locations.map(l => ({
            ...l,
            isBase: l.id === locationId,
            baseQuality: l.id === locationId ? Math.max(l.baseQuality, 50) : 0
          }))
        })
      },

      completeEvent: (eventId: string) => {
        const state = get()
        set({
          events: state.events.map(e =>
            e.id === eventId ? { ...e, completed: true } : e
          ),
          missionsCompleted: state.missionsCompleted + 1
        })
      },

      setFlag: (key: string, value: boolean | number | string) => {
        const state = get()
        set({
          flags: { ...state.flags, [key]: value }
        })
      },

      advanceChapter: () => {
        const state = get()
        const nextChapter = Math.min(6, state.chapter + 1)
        set({
          chapter: nextChapter,
          chapters: state.chapters.map(ch => ({
            ...ch,
            completed: ch.id < nextChapter,
            active: ch.id === nextChapter
          }))
        })
      },

      addSkillXp: (charId: string, skillId: string, xp: number) => {
        const state = get()
        set({
          characters: state.characters.map(c => {
            if (c.id !== charId) return c
            const skills = c.skills.map(s => {
              if (s.id !== skillId) return s
              let newXp = s.xp + xp
              let newLevel = s.level
              let xpToNext = s.xpToNext

              while (newXp >= xpToNext && newLevel < s.maxLevel) {
                newXp -= xpToNext
                newLevel++
                xpToNext = Math.floor(xpToNext * 1.5)
              }

              return { ...s, xp: newXp, level: newLevel, xpToNext }
            })
            return { ...c, skills }
          })
        })
      },

      saveGame: () => {
        // Zustand persist handles this automatically
      },

      loadGame: () => {
        // Zustand persist handles this automatically
        return true
      },

      hasSave: () => {
        const state = get()
        return state.day > 1 || state.totalDaysSurvived > 0
      }
    }),
    {
      name: 'squad-last-light-save',
      partialize: (state) => ({
        difficulty: state.difficulty,
        gameStarted: state.gameStarted,
        day: state.day,
        hour: state.hour,
        chapter: state.chapter,
        gameOver: state.gameOver,
        gameOverReason: state.gameOverReason,
        victory: state.victory,
        characters: state.characters,
        resources: state.resources,
        locations: state.locations,
        currentLocation: state.currentLocation,
        chapters: state.chapters,
        events: state.events,
        flags: state.flags,
        totalDaysSurvived: state.totalDaysSurvived,
        totalResourcesUsed: state.totalResourcesUsed,
        totalPeopleLost: state.totalPeopleLost,
        missionsCompleted: state.missionsCompleted
      })
    }
  )
)

// Helper functions
function applyConsequences(
  state: GameState,
  consequences: Consequence[],
  _set: (fn: Partial<GameStore>) => void,
  get: () => GameStore
) {
  for (const consequence of consequences) {
    switch (consequence.type) {
      case 'resource': {
        const amount = consequence.value as number
        if (amount > 0) {
          get().addResource(consequence.target, amount)
        } else {
          get().useResource(consequence.target, Math.abs(amount))
        }
        break
      }
      case 'health': {
        const amount = consequence.value as number
        if (consequence.target === 'all') {
          state.characters.forEach(c => {
            if (c.alive) get().updateCharacterHealth(c.id, amount)
          })
        } else {
          get().updateCharacterHealth(consequence.target, amount)
        }
        break
      }
      case 'morale': {
        const amount = consequence.value as number
        if (consequence.target === 'all') {
          state.characters.forEach(c => {
            if (c.alive) get().updateCharacterMorale(c.id, amount)
          })
        } else {
          get().updateCharacterMorale(consequence.target, amount)
        }
        break
      }
      case 'relationship': {
        const amount = consequence.value as number
        // Update relationship between speaker and target
        const dialogue = state.activeDialogue ? DIALOGUES[state.activeDialogue] : null
        if (dialogue) {
          get().updateRelationship(dialogue.speaker, consequence.target, amount)
        }
        break
      }
      case 'flag': {
        get().setFlag(consequence.target, consequence.value as boolean)
        break
      }
      case 'unlock': {
        get().discoverLocation(consequence.target)
        break
      }
      case 'injury': {
        const charId = consequence.target
        const char = state.characters.find(c => c.id === charId)
        if (char) {
          get().updateCharacterHealth(charId, -(consequence.value as number))
        }
        break
      }
      case 'item': {
        get().addResource(consequence.target, consequence.value as number)
        break
      }
    }
  }
}

function checkEventConditions(
  event: StoryEvent,
  context: {
    day: number
    chapter: number
    flags: Record<string, boolean | number | string>
    characters: Character[]
  }
): boolean {
  for (const condition of event.conditions) {
    switch (condition.type) {
      case 'day':
        if (context.day < (condition.value as number)) return false
        break
      case 'chapter':
        if (context.chapter < (condition.value as number)) return false
        break
      case 'flag': {
        const flagValue = context.flags[condition.target]
        if (flagValue !== condition.value) return false
        break
      }
      case 'morale': {
        if (condition.target === 'all') {
          const avgMorale = context.characters
            .filter(c => c.alive)
            .reduce((sum, c) => sum + c.morale, 0) / Math.max(1, context.characters.filter(c => c.alive).length)
          if (avgMorale > (condition.value as number)) return false
        } else {
          const char = context.characters.find(c => c.id === condition.target)
          if (!char || char.morale > (condition.value as number)) return false
        }
        break
      }
      case 'location': {
        const loc = context.flags[condition.target]
        if (!loc) return false
        break
      }
    }
  }
  return true
}

// Utility to get available dialogues for current state
export function getAvailableEvents(state: GameState): StoryEvent[] {
  return state.events.filter(e =>
    e.available && !e.completed && e.type !== 'random'
  )
}

export function getCharacterById(state: GameState, id: string): Character | undefined {
  return state.characters.find(c => c.id === id)
}

export function getAliveCharacters(state: GameState): Character[] {
  return state.characters.filter(c => c.alive)
}

export function getAvailableResources(state: GameState): Resource[] {
  return state.resources.filter(r => r.amount > 0)
}

export function getDialogueById(id: string): Dialogue | undefined {
  return DIALOGUES[id]
}

export function getOptionAvailable(option: DialogueOption, state: GameState): boolean {
  if (!option.requirements) return true

  const req = option.requirements
  const commander = state.characters.find(c => c.id === 'commander')

  if (req.skill && commander) {
    const skill = commander.skills.find(s => s.id === req.skill)
    if (!skill || skill.level < (req.minLevel || 1)) return false
  }

  if (req.resource) {
    const resource = state.resources.find(r => r.id === req.resource)
    if (!resource || resource.amount < (req.minAmount || 1)) return false
  }

  if (req.trait && commander) {
    if (!commander.traits.includes(req.trait)) return false
  }

  if (req.relationshipMin !== undefined) {
    const commanderRel = commander?.relationship ?? {}
    const anyOk = Object.values(commanderRel).some(v => v >= (req.relationshipMin ?? 0))
    if (!anyOk) return false
  }

  return true
}