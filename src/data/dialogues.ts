import type { Dialogue } from '../types'

export const DIALOGUES: Record<string, Dialogue> = {
  // === CHAPTER 1: НАЧАЛО ===
  intro_bunker: {
    id: 'intro_bunker',
    speaker: 'commander',
    text: 'Три дня. Три дня как мы заперты здесь. Воды осталось на два дня, консервы — на три. Елена говорит, что в больнице ещё есть аптечка. Тимур молчит — он всегда молчит, когда испуган. Нина уже рвётся на улицу. Дима крутит в руках рацию — молчит, но косится на дверь.\n\nНам нужно решений. И нужно их быстро.',
    options: [
      {
        id: 'intro_1',
        text: '«Нина, собери людей. Идём в больницу за медикаментами.»',
        requirements: { skill: 'leadership', minLevel: 1 },
        consequences: [
          { type: 'morale', target: 'all', value: 5 },
          { type: 'flag', target: 'intro_plan_hospital', value: true }
        ],
        nextDialogue: 'intro_nina_response',
        isFinal: false
      },
      {
        id: 'intro_2',
        text: '«Кто-нибудь слышал что-нибудь снаружи? Может, рация что-то ловит?»',
        requirements: { skill: 'tactics', minLevel: 1 },
        consequences: [
          { type: 'flag', target: 'intro_radio_check', value: true },
          { type: 'morale', target: 'engineer', value: 10 }
        ],
        nextDialogue: 'intro_engineer_radio',
        isFinal: false
      },
      {
        id: 'intro_3',
        text: '«Тимур, ты был в парке в тот день. Расскажи — что ты видел?»',
        requirements: { trait: 'Эмпатичная' },
        consequences: [
          { type: 'morale', target: 'medic', value: -5 },
          { type: 'flag', target: 'intro_timur_memory', value: true }
        ],
        nextDialogue: 'intro_timur_story',
        isFinal: false
      }
    ]
  },

  intro_nina_response: {
    id: 'intro_nina_response',
    speaker: 'scout',
    text: 'Нина ухмыляется, поправляя ремень с ножами:\n\n— Вот это по-нашему. Только давай без геройства. Я обнюхаю подходы, проверю окна. Если там не чисто... — она замирает, слушая, — ...тихо. Слишком тихо для больницы.\n\nОна берёт рюкзак и направляется к двери, но останавливается:\n\n— С нами пойдёшь? Или здесь останешься, бункер охранять?',
    options: [
      {
        id: 'intro_nina_1',
        text: '«Пойду сам. Командир не оставляет тыл.»',
        consequences: [
          { type: 'morale', target: 'scout', value: 10 },
          { type: 'morale', target: 'all', value: 5 },
          { type: 'flag', target: 'commander_goes_along', value: true }
        ],
        isFinal: true
      },
      {
        id: 'intro_nina_2',
        text: '«Останусь. Но ты вернись через три часа. Без оружия, только информация.»',
        requirements: { skill: 'tactics', minLevel: 2 },
        consequences: [
          { type: 'flag', target: 'scout_goes_alone', value: true },
          { type: 'morale', target: 'scout', value: -5 }
        ],
        isFinal: true
      }
    ]
  },

  intro_engineer_radio: {
    id: 'intro_engineer_radio',
    speaker: 'engineer',
    text: 'Дима оживает, видя интерес к рации:\n\n— Слушай, я не просто так её крутил. Три дня назад — до того, как всё закончилось — я поймал странный сигнал. Повторяющийся, на частоте 121.5. Это же авиационная частота бедствия...\n\nОн оживляется:\n\n— Если передать ответный сигнал — кто-нибудь может услышать. Но для этого нужен генератор и антенна. Генератор в подвале, но кабель где-то в городе. Я могу сделать, если найдём медный провод.',
    options: [
      {
        id: 'intro_radio_1',
        text: '«Хорошая идея. Давай найдём провод — попробуем выйти на связь.»',
        consequences: [
          { type: 'flag', target: 'radio_quest_accepted', value: true },
          { type: 'morale', target: 'engineer', value: 15 },
          { type: 'unlock', target: 'radio_tower', value: true }
        ],
        isFinal: true
      },
      {
        id: 'intro_radio_2',
        text: '«Сначала еда и вода. Рация подождёт.»',
        consequences: [
          { type: 'morale', target: 'engineer', value: -10 },
          { type: 'flag', target: 'radio_quest_deferred', value: true }
        ],
        isFinal: true
      }
    ]
  },

  intro_timur_story: {
    id: 'intro_timur_story',
    speaker: 'medic',
    text: 'Тимур долго молчит. Потом садится на койку и смотрит в пол:\n\n— Я был в парке. Сестрой... нет, неважно. Я видел, как люди начинали вести себя... странно. Не злые — пустые. Как будто кто-то выключил их изнутри. А потом... — он сглатывает, — потом один из них укусил другого. Не драка. Букльно укусил. Как животное.\n\nОн поднимает глаза:\n\n— Это не радиация, командир. И не вирус из лаборатории. Это что-то другое. И оно распространяется быстрее, чем мы думаем.',
    options: [
      {
        id: 'intro_timur_1',
        text: '«Спасибо, что рассказал. Это важно. Держись, Тимур.»',
        requirements: { relationshipMin: 50 },
        consequences: [
          { type: 'morale', target: 'medic', value: 15 },
          { type: 'relationship', target: 'medic', value: 10 },
          { type: 'flag', target: 'knows_about_infection', value: true }
        ],
        isFinal: true
      },
      {
        id: 'intro_timur_2',
        text: '«Не нагнетай панику. Это просто слухи.»',
        consequences: [
          { type: 'morale', target: 'medic', value: -15 },
          { type: 'relationship', target: 'medic', value: -10 }
        ],
        isFinal: true
      }
    ]
  },

  // === CHAPTER 1: БОЛЬНИЦА ===
  hospital_arrival: {
    id: 'hospital_arrival',
    speaker: 'narrator',
    text: 'Больница встречает вас запахом гнили и хлорки. Двери распахнуты — кто-то ушёл быстро, или его вынесли. На полу — следы ботинок, много. В холле — дежурный пост, перевёрнутый стол, разбросанные карты города.\n\nНина шепчет из-за угла:\n\n— Здесь были. Недавно. Но их нет.',
    options: [
      {
        id: 'hosp_1',
        text: '«Идём на второй этаж — там хирургия и аптека.»',
        consequences: [
          { type: 'flag', target: 'hospital_second_floor', value: true }
        ],
        nextDialogue: 'hospital_second_floor',
        isFinal: false
      },
      {
        id: 'hosp_2',
        text: '«Осмотримся сначала. Нина, проверь подвалы.»',
        requirements: { skill: 'stealth', minLevel: 2 },
        consequences: [
          { type: 'flag', target: 'hospital_careful', value: true },
          { type: 'morale', target: 'scout', value: 5 }
        ],
        nextDialogue: 'hospital_careful',
        isFinal: false
      },
      {
        id: 'hosp_3',
        text: '«Кто-то был здесь недавно. Может, это засада.»',
        requirements: { skill: 'tactics', minLevel: 3 },
        consequences: [
          { type: 'flag', target: 'hospital_alert', value: true },
          { type: 'morale', target: 'all', value: -5 }
        ],
        isFinal: true
      }
    ]
  },

  hospital_second_floor: {
    id: 'hospital_second_floor',
    speaker: 'narrator',
    text: 'Второй этаж — операционный блок. Двери палат распахнуты, куртки и халаты на полу. В одной из палат — медицинская тележка с ящиками. Один ящик заперт на кодовый замок.\n\nЕлена осмотрывает помещение:\n\n— Здесь работали. Быстро. Аккуратно. Кто-то собрал самое необходимое и ушёл. Но кодовый замок... — она стучит по нему, — если найдём код, внутри могут быть серьёзные медикаменты.',
    options: [
      {
        id: 'hosp2_1',
        text: '«Попробуй подобрать замок, Елена.»',
        requirements: { skill: 'medicine', minLevel: 3 },
        consequences: [
          { type: 'resource', target: 'medical_supplies', value: 15 },
          { type: 'resource', target: 'antibiotics', value: 5 },
          { type: 'flag', target: 'medicine_found', value: true }
        ],
        isFinal: true
      },
      {
        id: 'hosp2_2',
        text: '«Ищем код. Где-то здесь должен быть журнал или бейдж.»',
        consequences: [
          { type: 'flag', target: 'searching_for_code', value: true }
        ],
        nextDialogue: 'hospital_find_code',
        isFinal: false
      },
      {
        id: 'hosp2_3',
        text: '«Взломать. Диме понадобится пара минут.»',
        requirements: { skill: 'mechanics', minLevel: 2 },
        consequences: [
          { type: 'resource', target: 'medical_supplies', value: 10 },
          { type: 'morale', target: 'engineer', value: -5 },
          { type: 'flag', target: 'lock_broken', value: true }
        ],
        isFinal: true
      }
    ]
  },

  hospital_find_code: {
    id: 'hospital_find_code',
    speaker: 'doc',
    text: 'Елена роется в обломках у поста медсестёр. Находит помятый бейдж — «Главврач Смирнов А.В.» — и рядом, в ящике стола, потёртый стикер:\n\n— Код от медицинского сейфа. 7-2-1-9. И... — она находит страницу из журнала, — записи странные. «Пациенты проявляют агрессию без видимой причины». «Советую эвакуацию». «Связь с Центром потеряна».\n\nОна смотрит на вас:\n\n— Это было до того, как всё рухнуло. Мы не первые, кто обнаружил проблему.',
    options: [
      {
        id: 'code_1',
        text: '«Открой сейф. Забираем всё.»',
        consequences: [
          { type: 'resource', target: 'medical_supplies', value: 20 },
          { type: 'resource', target: 'antibiotics', value: 8 },
          { type: 'resource', target: 'painkillers', value: 10 },
          { type: 'flag', target: 'knows_about_outbreak', value: true }
        ],
        isFinal: true
      },
      {
        id: 'code_2',
        text: '«Нужно прочитать все записи. Это важно для выживания.»',
        requirements: { skill: 'biology', minLevel: 2 },
        consequences: [
          { type: 'resource', target: 'medical_supplies', value: 15 },
          { type: 'flag', target: 'full_journal_read', value: true },
          { type: 'morale', target: 'doc', value: 10 }
        ],
        isFinal: true
      }
    ]
  },

  hospital_careful: {
    id: 'hospital_careful',
    speaker: 'scout',
    text: 'Нина исчезает на десять минут. Возвращается с лицом, которое вы ещё не видели:\n\n— В подвале — следы. Много. Кто-то собирался уходить и не смог. Двери заварены изнутри. И... — она понижает голос, — на стене написано. Кровью: «ОНИ НЕ ЛЮДИ». Буквы большие, дрожащие.\n\nПауза:\n\n— Наверху чисто. Слишком чисто. Кто-то убирал следы. Я предлагаю: берём всё, что найдём, и уходим. Сейчас.',
    options: [
      {
        id: 'careful_1',
        text: '«Практично. Быстро обыскиваем и уходим.»',
        consequences: [
          { type: 'resource', target: 'medical_supplies', value: 12 },
          { type: 'morale', target: 'scout', value: 10 },
          { type: 'flag', target: 'hospital_quick_exit', value: true }
        ],
        isFinal: true
      },
      {
        id: 'careful_2',
        text: '«Нет. Мы задержимся. Мне нужны ответы.»',
        requirements: { skill: 'leadership', minLevel: 3 },
        consequences: [
          { type: 'morale', target: 'scout', value: -10 },
          { type: 'flag', target: 'hospital_stay_longer', value: true }
        ],
        nextDialogue: 'hospital_deep_search',
        isFinal: false
      }
    ]
  },

  hospital_deep_search: {
    id: 'hospital_deep_search',
    speaker: 'narrator',
    text: 'Вы поднимаетесь вглубь больницы. За закрытыми дверями — тишина, которая давит на барабанные перепонки. Елена находит кабинет заведующего. На столе — ноутбук, обесточенный, но с батареей.\n\nНа экране — последняя запись, сделанная трём дням назад:\n\n«Если кто-то читает это: НЕ идите в метро. НЕ верьте радиовещание. Они говорят, что там безопасно. Это ложь. Там — они. И они организуются.»\n\nЕлена бледнеет:\n\n— Они организуются. Это не просто... животные. У них есть структура.',
    options: [
      {
        id: 'deep_1',
        text: '«Мы идём в метро. Мне нужно знать, что там.»',
        consequences: [
          { type: 'flag', target: 'metro_mission_planned', value: true },
          { type: 'morale', target: 'all', value: -10 },
          { type: 'unlock', target: 'metro_entrance', value: true }
        ],
        isFinal: true
      },
      {
        id: 'deep_2',
        text: '«Вернёмся. Подготовимся. Потом пойдём.»',
        consequences: [
          { type: 'morale', target: 'all', value: 5 },
          { type: 'flag', target: 'prepare_before_metro', value: true }
        ],
        isFinal: true
      }
    ]
  },

  // === СЛУЧАЙНОЕ СОБЫТИЕ: Странник ===
  random_wanderer: {
    id: 'random_wanderer',
    speaker: 'narrator',
    text: 'Нина возвращаются с разведки быстрее обычного. На лице — дикое учение:\n\n— Командир. На улице человек. Не... они. Живой. Стоит посередине перекрёстка и смотрит на небо. Не двигается уже минут двадцать.\n\nТимур нервно сглатывает:\n\n— Может, это ловушка? Или... или он один из них, который ещё думает, что он человек?',
    options: [
      {
        id: 'wanderer_1',
        text: '«Пойдём сами. Осторожно. Нина — прикрой.»',
        consequences: [
          { type: 'flag', target: 'approach_wanderer', value: true }
        ],
        nextDialogue: 'wanderer_meeting',
        isFinal: false
      },
      {
        id: 'wanderer_2',
        text: '«Останься здесь. Не подходи. Мы не знаем, что это.»',
        consequences: [
          { type: 'morale', target: 'medic', value: 5 },
          { type: 'morale', target: 'scout', value: -5 },
          { type: 'flag', target: 'wanderer_avoided', value: true }
        ],
        isFinal: true
      },
      {
        id: 'wanderer_3',
        text: '«Крикну с расстояния. Предложь подойти.»',
        requirements: { skill: 'negotiation', minLevel: 2 },
        consequences: [
          { type: 'flag', target: 'wanderer_called', value: true }
        ],
        nextDialogue: 'wanderer_meeting',
        isFinal: false
      }
    ]
  },

  wanderer_meeting: {
    id: 'wanderer_meeting',
    speaker: 'narrator',
    text: 'Человек — молодой, лет двадцати пяти, в рваной куртке не по размеру. Глаза — пустые, но когда он видит вас, в них появляется... что-то. Жизнь?\n\nОн открывает рот, голос хриплый, будто давно не использовал:\n\n— Вы... живые? Вы правда живые?\n\nТимур делает шаг вперёд, но командир поднимает руку:\n\n— Как тебя зовут? И... что случилось?',
    options: [
      {
        id: 'wanderer_talk',
        text: '«Мы — отряд выживших. Мы ищем безопасное место. Ты знаешь где-то такое?»',
        requirements: { skill: 'negotiation', minLevel: 2 },
        consequences: [
          { type: 'flag', target: 'wanderer_info', value: true },
          { type: 'morale', target: 'all', value: 10 }
        ],
        nextDialogue: 'wanderer_info',
        isFinal: false
      },
      {
        id: 'wanderer_help',
        text: '«Мы можем забрать тебя с собой. Но будет опасно.»',
        consequences: [
          { type: 'flag', target: 'wanderer_joined', value: true },
          { type: 'morale', target: 'medic', value: 15 },
          { type: 'morale', target: 'scout', value: -10 }
        ],
        isFinal: true
      },
      {
        id: 'wanderer_leave',
        text: '«Беги. Пока можешь. Мы не можем тебе помочь.»',
        consequences: [
          { type: 'morale', target: 'all', value: -5 },
          { type: 'flag', target: 'wanderer_rejected', value: true }
        ],
        isFinal: true
      }
    ]
  },

  wanderer_info: {
    id: 'wanderer_info',
    speaker: 'narrator',
    text: 'Мальчик — зовут его Костя — говорит, что знает место. На окраине города, за промзоной, есть бункер прежнего правительства. Он видел, как туда заходили люди с оружием — грузовик с автоматом Калашникова.\n\n— Там... там свет. И генератор. Они говорят, это «Зона Безопасности». Но... — он смотрит в землю, — я шёл оттуда. Они не очень... добрые. Забирают всё. А потом — люди пропадают.\n\nЕлена тихо:\n\n— Значит, есть организованная группа. Это хорошо. И плохо.',
    options: [
      {
        id: 'info_1',
        text: '«Нам нужно туда. С оружием и без — нас там не记住.»',
        consequences: [
          { type: 'flag', target: 'know_about_safe_zone', value: true },
          { type: 'unlock', target: 'military_checkpoint', value: true },
          { type: 'morale', target: 'all', value: 5 }
        ],
        isFinal: true
      },
      {
        id: 'info_2',
        text: '«Останься с нами, Костя. Мы защитим тебя.»',
        consequences: [
          { type: 'flag', target: 'kostya_recruited', value: true },
          { type: 'morale', target: 'medic', value: 20 },
          { type: 'morale', target: 'commander', value: 5 },
          { type: 'resource', target: 'canned_food', value: -5 }
        ],
        isFinal: true
      }
    ]
  },

  // === КРИЗИС: Нападение ===
  crisis_attack: {
    id: 'crisis_attack',
    speaker: 'narrator',
    text: 'Ночь. Вы только-usнули, как Тимур вбегает — бледный, в поту:\n\n— Они... у периметра. Я слышал скрежет. Много. Это не животные — они... стучат. В металл. Как будто... пробуют двери.\n\nНина уже у оружия:\n\n— Сколько? — командир, решение нужно сейчас.',
    options: [
      {
        id: 'attack_1',
        text: '«Все на позиции! Дим — баррикады, Нина — крыша, Остальные — холл.»',
        requirements: { skill: 'tactics', minLevel: 3 },
        consequences: [
          { type: 'morale', target: 'all', value: 10 },
          { type: 'flag', target: 'defense_organized', value: true }
        ],
        nextDialogue: 'crisis_defense',
        isFinal: false
      },
      {
        id: 'attack_2',
        text: '«Тихо. Никто не двигается. Ждём рассвета.»',
        consequences: [
          { type: 'morale', target: 'all', value: -10 },
          { type: 'flag', target: 'defense_passive', value: true }
        ],
        nextDialogue: 'crisis_wait',
        isFinal: false
      },
      {
        id: 'attack_3',
        text: '«Бежим. Бросаем всё. Уходим через метро.»',
        requirements: { skill: 'survival', minLevel: 2 },
        consequences: [
          { type: 'resource', target: 'canned_food', value: -20 },
          { type: 'resource', target: 'medical_supplies', value: -10 },
          { type: 'morale', target: 'all', value: -20 },
          { type: 'flag', target: 'abandoned_bunker', value: true }
        ],
        isFinal: true
      }
    ]
  },

  crisis_defense: {
    id: 'crisis_defense',
    speaker: 'scout',
    text: 'Нина на крыше, стреляет точно — один выстрел, один труп. В прицеле — уже семь фигур внизу. Они медленные, но их всё больше.\n\n— Командир! Они не горят, не падают... они не чувствуют боль. Это... они не люди.\n\nЕлена кричит из медпункта:\n\n— У меня нет патронов! Используй ножи, используй всё что есть!\n\nПервая волна врезается в баррикаду. Металл гнётся.',
    options: [
      {
        id: 'defense_1',
        text: '«Тимур —医药кабинет. Держи дверь. Все остальные — на баррикаду!»',
        consequences: [
          { type: 'health', target: 'medic', value: -20 },
          { type: 'morale', target: 'all', value: 5 },
          { type: 'flag', target: 'defense_fought', value: true }
        ],
        nextDialogue: 'crisis_aftermath',
        isFinal: false
      },
      {
        id: 'defense_2',
        text: '«Нина, у тебя есть время? Попробуй поджечь их —Benzin + спички.»',
        requirements: { resource: 'fuel', minAmount: 5 },
        consequences: [
          { type: 'resource', target: 'fuel', value: -5 },
          { type: 'morale', target: 'scout', value: 15 },
          { type: 'flag', target: 'fire_trap_used', value: true }
        ],
        nextDialogue: 'crisis_aftermath',
        isFinal: false
      }
    ]
  },

  crisis_wait: {
    id: 'crisis_wait',
    speaker: 'narrator',
    text: 'Вы стоите в темноте. Скрежет металла за стеной. Чьи-то дыхания. Чьи-то шаги.\n\nЧас. Два. Три.\n\nНа рассвете — тишина. Они ушли. Но оставили после себя: поцарапанная дверь, кровь на стенах, и... Тимур пропал.\n\nНа стене — бурые отпечатки ладоней. И следы тащащего тела.',
    options: [
      {
        id: 'wait_1',
        text: '«Ищем Тимура. Немедленно.»',
        consequences: [
          { type: 'morale', target: 'all', value: -15 },
          { type: 'flag', target: 'timur_missing', value: true }
        ],
        isFinal: true
      },
      {
        id: 'wait_2',
        text: '«...Запираем бункер. Уходим. Сейчас.»',
        consequences: [
          { type: 'resource', target: 'canned_food', value: -30 },
          { type: 'morale', target: 'all', value: -25 },
          { type: 'flag', target: 'timur_lost', value: true },
          { type: 'flag', target: 'abandoned_bunker', value: true }
        ],
        isFinal: true
      }
    ]
  },

  crisis_aftermath: {
    id: 'crisis_aftermath',
    speaker: 'narrator',
    text: 'Рассвет. Тела — внизу, в куче у стены. Не все. Некоторые ушли. Бункер цел, но баррикады разрушены. Тимур ранен — осколок металла в плече, но жив.\n\nЕлена перевязывает его, не отрываясь:\n\n— Мы выжили. Но надолго ли? Они будут снова. И в следующий раз их будет больше.\n\nНина смотрит на восток:\n\n— Там, за холмом. Дым. Может, это их лагерь. Может — другие выжившие. Нужно разобраться.',
    options: [
      {
        id: 'after_1',
        text: '«Укрепляем defenses. Готовим ловушки. И — разведка к дыму.»',
        consequences: [
          { type: 'morale', target: 'all', value: 10 },
          { type: 'flag', target: 'fortify_bunker', value: true },
          { type: 'flag', target: 'scout_smoke_mission', value: true }
        ],
        isFinal: true
      },
      {
        id: 'after_2',
        text: '«Мы здесь не задержимся. Нужно новое место. Лучше защищённое.»',
        consequences: [
          { type: 'flag', target: 'need_new_base', value: true },
          { type: 'morale', target: 'all', value: -5 }
        ],
        isFinal: true
      }
    ]
  },

  // === СЮЖЕТ: Радиовышка ===
  radio_tower_arrival: {
    id: 'radio_tower_arrival',
    speaker: 'narrator',
    text: 'Радиовышка — металлическая решётка высотой метров триста. На вершине — антенный массив, обесточенный. Внизу — строение операторской: столы, приборы, полки с инструментами.\n\nДима уже оживает:\n\n— Это... это то, что нужно. Если я починю передатчик и подключу генератор — мы сможем передавать. На все частоты.\n\nНо он смотрит на холм, где стоит вышка:\n\n— Подход открытый. Любой, кто на холме — нас видит. Нина права — нужна скрытность.',
    options: [
      {
        id: 'radio_1',
        text: '«Нина — прикрытие. Дима — работа. Елена и Тимур — материалы.»',
        requirements: { skill: 'leadership', minLevel: 3 },
        consequences: [
          { type: 'flag', target: 'radio_mission_started', value: true },
          { type: 'morale', target: 'engineer', value: 15 }
        ],
        nextDialogue: 'radio_repair',
        isFinal: false
      },
      {
        id: 'radio_2',
        text: '«Слишком опасно. Вернёмся и подготовимся.»',
        consequences: [
          { type: 'morale', target: 'engineer', value: -10 }
        ],
        isFinal: true
      }
    ]
  },

  radio_repair: {
    id: 'radio_repair',
    speaker: 'engineer',
    text: 'Дима работает быстро и уверенно. Паяльник, wire, какой-то самодельный усилитель из частей рации и штепселя.\n\nЧас. Два. Третий.\n\n— Готово! — его голос дрожит от волнения. — Передатчик работает. Но... — он смотрит на осциллограф, — сигнал идёт далеко. Очень далеко. Любой, кто слушает — услышит нас.\n\nОн смотрит на вас:\n\n— Вопрос в том, что мы скажем. И — кому.',
    options: [
      {
        id: 'repair_1',
        text: '«Скажу всем: есть безопасное место. Координаты нашего бункера.»',
        consequences: [
          { type: 'flag', target: 'broadcast_position', value: true },
          { type: 'morale', target: 'all', value: 10 },
          { type: 'flag', target: 'survivors_know_location', value: true }
        ],
        isFinal: true
      },
      {
        id: 'repair_2',
        text: '«Скажу: мы ищем выживших. Спросим, кому нужна помощь.»',
        consequences: [
          { type: 'flag', target: 'broadcast_help', value: true },
          { type: 'morale', target: 'all', value: 15 },
          { type: 'flag', target: 'help_broadcast', value: true }
        ],
        isFinal: true
      },
      {
        id: 'repair_3',
        text: '«Ничего не говорим. Просто слушаем. Собираем информацию.»',
        requirements: { skill: 'tactics', minLevel: 3 },
        consequences: [
          { type: 'flag', target: 'broadcast_listen_only', value: true },
          { type: 'morale', target: 'engineer', value: -5 },
          { type: 'flag', target: 'intel_gathered', value: true }
        ],
        isFinal: true
      }
    ]
  },

  // === СЮЖЕТ: Метро — выжившие ===
  metro_survivors_meeting: {
    id: 'metro_survivors_meeting',
    speaker: 'narrator',
    text: 'Тоннели метро. Фонари, костёр из бочки с горящим мазутом. Люди — лет тридцать. Дети. Старики. Все с оружием, но не направляют его на вас — пока.\n\nИз тени выходит женщина — лет сорока, шрам через губу, спокойная как скала:\n\n— Вы — новые. Это хорошо или плохо — решим позже. Меня зовут Марина. Здесь — наши. Мы торгуем, мы защищаемся, мы не верим чужим.\n\nОна смотрит на отряд:\n\n— Что вам нужно? И — что вы можете предложить?',
    options: [
      {
        id: 'marina_1',
        text: '«Нам нужно место для базы. Мы можем защищать — но нам нужны припасы.»',
        requirements: { skill: 'negotiation', minLevel: 3 },
        consequences: [
          { type: 'flag', target: 'marina_trade_proposed', value: true },
          { type: 'morale', target: 'all', value: 5 }
        ],
        nextDialogue: 'marina_negotiation',
        isFinal: false
      },
      {
        id: 'marina_2',
        text: '«Мы ищем информацию. Что произошло? Что там, наверху?»',
        consequences: [
          { type: 'flag', target: 'marina_info_sought', value: true }
        ],
        nextDialogue: 'marina_intel',
        isFinal: false
      },
      {
        id: 'marina_3',
        text: '«Мы заберём всё, что нужно. Без торга.»',
        consequences: [
          { type: 'morale', target: 'all', value: -20 },
          { type: 'flag', target: 'marina_threatened', value: true },
          { type: 'resource', target: 'ammunition', value: 20 }
        ],
        isFinal: true
      }
    ]
  },

  marina_negotiation: {
    id: 'marina_negotiation',
    speaker: 'narrator',
    text: 'Марина слушает, не перебивая. Потом:\n\n— Место. У нас есть тоннель — но он не для слабых. Нужно платить. Не деньгами — деньгами больше нечем. Припасами, оружием, labor.\n\nОна показывает на женщину с ребёнком:\n\n— Мы держимся, потому что каждый полезен. Вы — пятеро. Вы можете быть полезны. Но доверие — не бесплатно.\n\nПауза:\n\n— Докажите. Сделайте что-то. У нас проблема — южный тоннел. Там... они. Каждый вечер приходят больше. Если решите эту проблему — я дам вам всё.',
    options: [
      {
        id: 'marina_deal',
        text: '«Договорились. Покажем, на что способны.»',
        consequences: [
          { type: 'flag', target: 'marina_ally', value: true },
          { type: 'morale', target: 'all', value: 10 },
          { type: 'unlock', target: 'metro_deep', value: true }
        ],
        isFinal: true
      },
      {
        id: 'marina_counter',
        text: '«Встречное предложение: мы делим информацию и ресурсы. Вы — еду, мы — охрану периметра.»',
        requirements: { skill: 'leadership', minLevel: 4 },
        consequences: [
          { type: 'flag', target: 'marina_partnership', value: true },
          { type: 'morale', target: 'all', value: 15 },
          { type: 'resource', target: 'canned_food', value: 20 },
          { type: 'resource', target: 'water', value: 15 }
        ],
        isFinal: true
      }
    ]
  },

  marina_intel: {
    id: 'marina_intel',
    speaker: 'narrator',
    text: 'Марина смотрит на вас долгим взглядом:\n\n— Информацию — платно. Но я скажу бесплатно, потому что мне это нужно тоже.\n\nОна рисует на пыльном полу:\n\n— Три месяца назад — вспышка. Не вирус — что-то другое. Люди меняются. Не сразу — сначала поведение, потом... они. Армия блокировала город. Потом — молчание. Радиомолчание.\n\n— Но есть слухи. На военной базе за рекой — что-то работает. Генераторы, связь, может эвакуация. Или... эксперименты.',
    options: [
      {
        id: 'intel_1',
        text: '«Военная база. Это то, что нам нужно.»',
        consequences: [
          { type: 'flag', target: 'military_base_target', value: true },
          { type: 'unlock', target: 'military_base', value: true },
          { type: 'morale', target: 'all', value: 5 }
        ],
        isFinal: true
      },
      {
        id: 'intel_2',
        text: '«Что ещё ты знаешь? Что это — что с людьми?»',
        requirements: { skill: 'biology', minLevel: 3 },
        consequences: [
          { type: 'flag', target: 'deep_knowledge', value: true },
          { type: 'flag', target: 'knows_truth', value: true }
        ],
        nextDialogue: 'marina_truth',
        isFinal: false
      }
    ]
  },

  marina_truth: {
    id: 'marina_truth',
    speaker: 'narrator',
    text: 'Марина долго молчит. Потом говорит тихо:\n\n— Я была там. В лаборатории. Когда всё началось. Мы думали — это вирус. Но нет. Это... сеть. Они connected. Все они. Как рой. Один укусил — все знают. Один увидел — все идут.\n\n— И самое страшное: — она смотрит на вас, — я не уверена, что они — это другие. Я не уверена, что мы — это мы.\n\nОна встаёт:\n\n— Хватит. Иди. Думай о том, что делать.',
    options: [
      {
        id: 'truth_1',
        text: '«Марина... ты говоришь, мы можем...»',
        consequences: [
          { type: 'flag', target: 'existential_doubt', value: true },
          { type: 'morale', target: 'all', value: -15 },
          { type: 'flag', target: 'knows_truth', value: true }
        ],
        isFinal: true
      },
      {
        id: 'truth_2',
        text: '«Спасибо. Это важно. Мы вернёмся.»',
        consequences: [
          { type: 'morale', target: 'all', value: 5 },
          { type: 'flag', target: 'marina_ally', value: true }
        ],
        isFinal: true
      }
    ]
  },

  // === ФИНАЛЬНЫЙ ВЫБОР ===
  final_choice: {
    id: 'final_choice',
    speaker: 'narrator',
    text: 'Город горит на горизонте. Вы стоите на крыше последнего здания, что ещё стоит. В руках — рация, которая наконец-то поймала ответ. На столе — карта с тремя точками.\n\nТри пути. Три судьбы для отряда из пяти человек.\n\nМарина говорит: «Один из трёх. И ложь, и правда, и тишина — все три.»\n\nДима молчит. Елена смотрит на вас. Нина готова. Тимур — плачет, но молча.\n\nКомандир. Твой выбор.',
    options: [
      {
        id: 'final_military',
        text: '«Военная база. Мы пойдём до конца. Что бы там ни было.»',
        requirements: { flag: 'military_base_target' },
        consequences: [
          { type: 'flag', target: 'ending_military', value: true }
        ],
        isFinal: true
      },
      {
        id: 'final_survivors',
        text: '«К Марине. К людям. Мы строим здесь новый дом.»',
        requirements: { flag: 'marina_ally' },
        consequences: [
          { type: 'flag', target: 'ending_survivors', value: true }
        ],
        isFinal: true
      },
      {
        id: 'final_alone',
        text: '«Никто не придёт. Мы — сами по себе. Уходим из города. Навсегда.»',
        consequences: [
          { type: 'flag', target: 'ending_alone', value: true }
        ],
        isFinal: true
      }
    ]
  },

  // === Ночной разговор ===
  night_talk_commander: {
    id: 'night_talk_commander',
    speaker: 'commander',
    text: 'Ночь. Вы не спите. Сидите на крышке генератора, смотрите на звёзды — их больше, чем раньше, потому что меньше огней.\n\nШаги. Тимур садится рядом, молчит. Потом:\n\n— Командир... я не уверен, что мы справимся. Я не трус, я не боюсь умереть. Я боюсь, что это было... зря. Что мы все — просто ждём конца.\n\nОн смотрит на вас:\n\n— Вы верите, что всё будет хорошо?',
    options: [
      {
        id: 'night_1',
        text: '«Я верю, что мы справимся. Потому что мы — отряд. А отряд не бросает своих.»',
        requirements: { skill: 'leadership', minLevel: 3 },
        consequences: [
          { type: 'morale', target: 'medic', value: 20 },
          { type: 'relationship', target: 'medic', value: 15 },
          { type: 'morale', target: 'commander', value: 5 }
        ],
        isFinal: true
      },
      {
        id: 'night_2',
        text: '«Не знаю. Но я не отпущу тебя, пока ты жив.»',
        consequences: [
          { type: 'morale', target: 'medic', value: 10 },
          { type: 'relationship', target: 'medic', value: 10 }
        ],
        isFinal: true
      },
      {
        id: 'night_3',
        text: '«Не думай о будущем. Думай о сегодняшнем дне. Ешь, спи, работай. Остальное — потом.»',
        consequences: [
          { type: 'morale', target: 'medic', value: -5 },
          { type: 'relationship', target: 'medic', value: -5 }
        ],
        isFinal: true
      }
    ]
  }
}
