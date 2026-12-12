// Core game types

export type Difficulty = 'easy' | 'normal' | 'hard' | 'nightmare'

export interface Resource {
  id: string
  name: string
  icon: string
  amount: number
  maxAmount: number
  dailyConsumption: number // per squad member
}

export interface Skill {
  id: string
  name: string
  level: number
  maxLevel: number
  xp: number
  xpToNext: number
}

export interface Character {
  id: string
  name: string
  role: string
  isPlayer: boolean // true = commander (player)
  portrait: string
  health: number
  maxHealth: number
  morale: number // 0-100
  hunger: number // 0-100
  injuries: string[]
  skills: Skill[]
  traits: string[]
  bio: string
  mood: 'happy' | 'neutral' | 'sad' | 'angry' | 'fearful' | 'broken'
  relationship: Record<string, number> // -100 to 100
  alive: boolean
  location: string // current location id
}

export interface Location {
  id: string
  name: string
  description: string
  type: 'base' | 'explorable' | 'dangerous' | 'hub' | 'story'
  dangerLevel: number // 1-5
  resources: string[] // resource ids found here
  discovered: boolean
  visited: boolean
  connections: string[] // location ids
  isBase: boolean
  baseQuality: number // 0-100 if it's a base
  ambience: string // CSS class for atmosphere
  image?: string
}

export interface DialogueOption {
  id: string
  text: string
  requirements?: {
    skill?: string
    minLevel?: number
    resource?: string
    minAmount?: number
    trait?: string
    relationshipMin?: number
    flag?: string
  }
  consequences: Consequence[]
  nextDialogue?: string
  isFinal?: boolean
}

export interface Consequence {
  type: 'resource' | 'health' | 'morale' | 'relationship' | 'unlock' | 'flag' | 'injury' | 'death' | 'item'
  target: string
  value: number | string | boolean
}

export interface Dialogue {
  id: string
  speaker: string // character id
  text: string
  options: DialogueOption[]
  background?: string
  portrait?: string
}

export interface StoryEvent {
  id: string
  title: string
  description: string
  type: 'main' | 'side' | 'random' | 'crisis'
  chapter: number
  dialogueId?: string
  conditions: EventCondition[]
  consequences: Consequence[]
  priority: number
  once: boolean
  completed: boolean
  available: boolean
}

export interface EventCondition {
  type: 'flag' | 'resource' | 'chapter' | 'morale' | 'health' | 'location' | 'day'
  target: string
  value: number | string | boolean
}

export interface Chapter {
  id: number
  title: string
  subtitle: string
  synopsis: string
  startDay: number
  completed: boolean
  active: boolean
}

export interface GameState {
  // Meta
  difficulty: Difficulty
  gameStarted: boolean
  day: number
  hour: number // 0-23
  chapter: number
  gameOver: boolean
  gameOverReason: string
  victory: boolean

  // Squad
  characters: Character[]

  // Resources
  resources: Resource[]

  // World
  locations: Location[]
  currentLocation: string

  // Story
  chapters: Chapter[]
  events: StoryEvent[]
  activeDialogue: string | null
  flags: Record<string, boolean | number | string>

  // Stats
  totalDaysSurvived: number
  totalResourcesUsed: number
  totalPeopleLost: number
  missionsCompleted: number
}

export interface DifficultyConfig {
  name: string
  description: string
  resourceMultiplier: number // resource spawn multiplier
  consumptionMultiplier: number // resource consumption multiplier
  dangerMultiplier: number // enemy/danger multiplier
  eventFrequency: number // how often events trigger
  startingResources: number // starting resource bonus/penalty
  moraleDecay: number // morale loss multiplier
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    name: 'Новобранец',
    description: 'Ресурсов много, опасности редки. Для тех, кто хочет насладиться сюжетом.',
    resourceMultiplier: 1.5,
    consumptionMultiplier: 0.7,
    dangerMultiplier: 0.6,
    eventFrequency: 0.8,
    startingResources: 1.3,
    moraleDecay: 0.7
  },
  normal: {
    name: 'Выживальщик',
    description: 'Сбалансированный режим. Ресурсы ограничены, но доступны.',
    resourceMultiplier: 1.0,
    consumptionMultiplier: 1.0,
    dangerMultiplier: 1.0,
    eventFrequency: 1.0,
    startingResources: 1.0,
    moraleDecay: 1.0
  },
  hard: {
    name: 'Ветеран',
    description: 'Ресурсов мало, опасность высока. Каждое решение на вес золота.',
    resourceMultiplier: 0.7,
    consumptionMultiplier: 1.3,
    dangerMultiplier: 1.5,
    eventFrequency: 1.2,
    startingResources: 0.7,
    moraleDecay: 1.3
  },
  nightmare: {
    name: 'Кошмар',
    description: 'Мир не прощает ошибок. Ресурсов почти нет, опасность повсюду.',
    resourceMultiplier: 0.4,
    consumptionMultiplier: 1.6,
    dangerMultiplier: 2.0,
    eventFrequency: 1.5,
    startingResources: 0.4,
    moraleDecay: 1.6
  }
}