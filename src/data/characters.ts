import type { Character } from '../types'

export const SQUAD_MEMBERS: Character[] = [
  {
    id: 'commander',
    name: 'Алексей Волков',
    role: 'Командир',
    isPlayer: true,
    portrait: '/portraits/commander.svg',
    health: 100,
    maxHealth: 100,
    morale: 70,
    hunger: 80,
    injuries: [],
    skills: [
      { id: 'leadership', name: 'Лидерство', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'tactics', name: 'Тактика', level: 2, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'negotiation', name: 'Переговоры', level: 2, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'survival', name: 'Выживание', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 }
    ],
    traits: ['Решительный', 'Ответственный'],
    bio: 'Бывший военный. Потерял всё в первый день. Теперь отвечает за жизни четырёх человек, которые доверяют ему свою жизнь.',
    mood: 'neutral',
    relationship: { doc: 60, engineer: 50, scout: 55, medic: 45 },
    alive: true,
    location: 'bunker_start'
  },
  {
    id: 'doc',
    name: 'Елена Форте',
    role: 'Врач',
    isPlayer: false,
    portrait: '/portraits/doc.svg',
    health: 90,
    maxHealth: 100,
    morale: 60,
    hunger: 70,
    injuries: [],
    skills: [
      { id: 'medicine', name: 'Медицина', level: 4, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'biology', name: 'Биология', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'pharmacy', name: 'Фармация', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 }
    ],
    traits: ['Эмпатичная', 'Скептичная'],
    bio: 'Хирург из городской больницы. Видела слишком много смерти. Верит, что наука поможет выжить, но иногда сомневается в человечестве.',
    mood: 'neutral',
    relationship: { commander: 60, engineer: 40, scout: 50, medic: 70 },
    alive: true,
    location: 'bunker_start'
  },
  {
    id: 'engineer',
    name: 'Дмитрий Козлов',
    role: 'Инженер',
    isPlayer: false,
    portrait: '/portraits/engineer.svg',
    health: 95,
    maxHealth: 100,
    morale: 65,
    hunger: 75,
    injuries: [],
    skills: [
      { id: 'engineering', name: 'Инженерия', level: 4, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'mechanics', name: 'Механика', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'electronics', name: 'Электроника', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 }
    ],
    traits: ['Технарь', 'Прагматик'],
    bio: 'Инженер-энергетик. Разбирает всё, что движется. Мечтает запустить генератор и вернуть свет. Верит, что техника — единственный путь к выживанию.',
    mood: 'neutral',
    relationship: { commander: 50, doc: 40, scout: 45, medic: 55 },
    alive: true,
    location: 'bunker_start'
  },
  {
    id: 'scout',
    name: 'Нина Стрельцова',
    role: 'Разведчик',
    isPlayer: false,
    portrait: '/portraits/scout.svg',
    health: 85,
    maxHealth: 100,
    morale: 75,
    hunger: 60,
    injuries: [],
    skills: [
      { id: 'stealth', name: 'Скрытность', level: 4, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'tracking', name: 'Слежка', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'combat', name: 'Бой', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'navigation', name: 'Навигация', level: 4, maxLevel: 10, xp: 0, xpToNext: 100 }
    ],
    traits: ['Дерзкая', 'Свободолюбивая'],
    bio: 'Бывшая охотница из тайги. Знает каждый лес и каждую тропу. В городе чувствует себя как рыба в воде — но только если город мёртв. Не любит сидеть на месте.',
    mood: 'happy',
    relationship: { commander: 55, doc: 50, engineer: 45, medic: 60 },
    alive: true,
    location: 'bunker_start'
  },
  {
    id: 'medic',
    name: 'Тимур Гареев',
    role: 'Санитар',
    isPlayer: false,
    portrait: '/portraits/medic.svg',
    health: 90,
    maxHealth: 100,
    morale: 55,
    hunger: 65,
    injuries: [],
    skills: [
      { id: 'firstaid', name: 'Первая помощь', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'logistics', name: 'Логистика', level: 3, maxLevel: 10, xp: 0, xpToNext: 100 },
      { id: 'cooking', name: 'Кулинария', level: 2, maxLevel: 10, xp: 0, xpToNext: 100 }
    ],
    traits: ['Добрый', 'Тревожный'],
    bio: 'Молодой санитар. В гражданку пошёл после армии. Хранит фотографии семьи, которые больше некому найти. Боится потерять рассудок.',
    mood: 'sad',
    relationship: { commander: 45, doc: 70, engineer: 55, scout: 60 },
    alive: true,
    location: 'bunker_start'
  }
]