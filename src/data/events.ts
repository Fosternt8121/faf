import type { StoryEvent, Chapter } from '../types'

export const CHAPTERS: Chapter[] = [
  {
    id: 1,
    title: 'Глава I: Тишина',
    subtitle: 'Первые дни',
    synopsis: 'Отряд выживает в бункере под больницей. Ресурсы тают, город молчит. Нужно решить — остаться или выйти в неизвестность.',
    startDay: 1,
    completed: false,
    active: true
  },
  {
    id: 2,
    title: 'Глава II: Голоса в тоннелях',
    subtitle: 'Метро',
    synopsis: 'Сигнал из метро приводит отряд к выжившим. Но доверие — валюта, которая дорожает с каждым днём. И за дверями что-то стучит.',
    startDay: 5,
    completed: false,
    active: false
  },
  {
    id: 3,
    title: 'Глава III: Радиоточка',
    subtitle: 'Связь',
    synopsis: 'Попытка выйти на связь с остальным миром. Каждый ответ — новая надежда. Каждая тишина — новый вопрос.',
    startDay: 10,
    completed: false,
    active: false
  },
  {
    id: 4,
    title: 'Глава IV: Военные',
    subtitle: 'Кордон',
    synopsis: 'Кордон и база — что там осталось от армии? Оружие, припасы, и, возможно, ответ на вопрос — что это было.',
    startDay: 15,
    completed: false,
    active: false
  },
  {
    id: 5,
    title: 'Глава V: Правда',
    subtitle: 'Лаборатория',
    synopsis: 'Под землёй — ответы. То, что было найдено. То, что было выпущено. И вопрос — можно ли это остановить.',
    startDay: 20,
    completed: false,
    active: false
  },
  {
    id: 6,
    title: 'Глава VI: Последний свет',
    subtitle: 'Финал',
    synopsis: 'Три пути. Один выбор. Отряд — это те, с кем ты идёшь до конца. Или нет.',
    startDay: 25,
    completed: false,
    active: false
  }
]

export const STORY_EVENTS: StoryEvent[] = [
  // Chapter 1
  {
    id: 'ch1_intro',
    title: 'Первые дни',
    description: 'Отряд заперт в бункере. Ресурсы тают.',
    type: 'main',
    chapter: 1,
    dialogueId: 'intro_bunker',
    conditions: [{ type: 'day', target: 'day', value: 1 }],
    consequences: [],
    priority: 10,
    once: true,
    completed: false,
    available: true
  },
  {
    id: 'ch1_hospital_explore',
    title: 'Экспедиция в больницу',
    description: 'Нужны медикаменты. Больница рядом, но не так безопасна, как кажется.',
    type: 'main',
    chapter: 1,
    dialogueId: 'hospital_arrival',
    conditions: [
      { type: 'flag', target: 'intro_plan_hospital', value: true },
      { type: 'location', target: 'hospital_ruins', value: true }
    ],
    consequences: [],
    priority: 8,
    once: true,
    completed: false,
    available: false
  },
  {
    id: 'ch1_wanderer',
    title: 'Странник на перекрёстке',
    description: 'Кто-то движется на улице. Живой или уже... нет?',
    type: 'random',
    chapter: 1,
    dialogueId: 'random_wanderer',
    conditions: [
      { type: 'day', target: 'day', value: 3 },
      { type: 'flag', target: 'wanderer_encountered', value: false }
    ],
    consequences: [{ type: 'flag', target: 'wanderer_encountered', value: true }],
    priority: 5,
    once: true,
    completed: false,
    available: false
  },
  {
    id: 'ch1_attack',
    title: 'Ночная атака',
    description: 'Они пришли ночью. Стучат в двери. Не останавливаются.',
    type: 'crisis',
    chapter: 1,
    dialogueId: 'crisis_attack',
    conditions: [
      { type: 'day', target: 'day', value: 4 },
      { type: 'flag', target: 'attack_happened', value: false }
    ],
    consequences: [{ type: 'flag', target: 'attack_happened', value: true }],
    priority: 9,
    once: true,
    completed: false,
    available: false
  },
  {
    id: 'ch1_night_talk',
    title: 'Ночной разговор',
    description: 'Тимур не спит. Командир — тоже.',
    type: 'side',
    chapter: 1,
    dialogueId: 'night_talk_commander',
    conditions: [
      { type: 'morale', target: 'medic', value: 50 },
      { type: 'day', target: 'day', value: 2 }
    ],
    consequences: [],
    priority: 3,
    once: true,
    completed: false,
    available: false
  },
  // Chapter 2
  {
    id: 'ch2_metro',
    title: 'Спуск в метро',
    description: 'Выжившие внизу. Или то, что от них осталось.',
    type: 'main',
    chapter: 2,
    dialogueId: 'metro_survivors_meeting',
    conditions: [
      { type: 'chapter', target: 'chapter', value: 2 },
      { type: 'flag', target: 'metro_visited', value: false }
    ],
    consequences: [{ type: 'flag', target: 'metro_visited', value: true }],
    priority: 10,
    once: true,
    completed: false,
    available: false
  },
  // Chapter 3
  {
    id: 'ch3_radio',
    title: 'Запуск передатчика',
    description: 'Радиовышка ждёт. Дима готов. Вопрос — что сказать миру.',
    type: 'main',
    chapter: 3,
    dialogueId: 'radio_tower_arrival',
    conditions: [
      { type: 'chapter', target: 'chapter', value: 3 },
      { type: 'flag', target: 'radio_repaired', value: false }
    ],
    consequences: [{ type: 'flag', target: 'radio_repaired', value: true }],
    priority: 10,
    once: true,
    completed: false,
    available: false
  },
  // Chapter 5 - final
  {
    id: 'ch5_final',
    title: 'Последний выбор',
    description: 'Три пути. Один отряд. Решай, командир.',
    type: 'main',
    chapter: 5,
    dialogueId: 'final_choice',
    conditions: [
      { type: 'chapter', target: 'chapter', value: 5 }
    ],
    consequences: [],
    priority: 10,
    once: true,
    completed: false,
    available: false
  },
  // Random events pool
  {
    id: 'random_supply_cache',
    title: 'Тайник',
    description: 'Нина нашла засохший тайник — кто-то прятал припасы перед концом света.',
    type: 'random',
    chapter: 1,
    conditions: [
      { type: 'day', target: 'day', value: 2 }
    ],
    consequences: [
      { type: 'resource', target: 'canned_food', value: 10 },
      { type: 'resource', target: 'water', value: 8 }
    ],
    priority: 3,
    once: true,
    completed: false,
    available: false
  },
  {
    id: 'random_morale_low',
    title: 'Тревога',
    description: 'Отряд на грани. Мораль падает — нужны решения.',
    type: 'crisis',
    chapter: 1,
    conditions: [
      { type: 'morale', target: 'all', value: 30 }
    ],
    consequences: [],
    priority: 7,
    once: false,
    completed: false,
    available: false
  },
  {
    id: 'random_scout_findings',
    title: 'Находка разведчика',
    description: 'Нина带回ет с новой информацией об окрестностях.',
    type: 'side',
    chapter: 1,
    conditions: [
      { type: 'day', target: 'day', value: 3 },
      { type: 'location', target: 'apartment_block', value: true }
    ],
    consequences: [
      { type: 'unlock', target: 'greenhouse_factory', value: true }
    ],
    priority: 4,
    once: true,
    completed: false,
    available: false
  }
]