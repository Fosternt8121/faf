import { useGameStore } from '../store/gameStore'

export function HUD() {
  const { day, hour, chapter, difficulty, characters } = useGameStore()
  const aliveCount = characters.filter(c => c.alive).length
  const avgMorale = Math.round(
    characters.filter(c => c.alive).reduce((s, c) => s + c.morale, 0) / Math.max(1, aliveCount)
  )

  const hourStr = `${hour.toString().padStart(2, '0')}:00`
  const diffName = { easy: 'Новобранец', normal: 'Выживальщик', hard: 'Ветеран', nightmare: 'Кошмар' }[difficulty]

  return (
    <header className="hud">
      <div className="hud-left">
        <span className="hud-day">День {day}</span>
        <span className="hud-hour">{hourStr}</span>
      </div>
      <div className="hud-center">
        <span className="hud-chapter">Глава {chapter}</span>
        <span className="hud-diff">{diffName}</span>
      </div>
      <div className="hud-right">
        <span className="hud-squad" title="Выживших">
          👥 {aliveCount}/5
        </span>
        <span className={`hud-morale ${avgMorale < 30 ? 'low' : avgMorale < 60 ? 'mid' : ''}`} title="Средняя мораль">
          💬 {avgMorale}%
        </span>
      </div>
    </header>
  )
}