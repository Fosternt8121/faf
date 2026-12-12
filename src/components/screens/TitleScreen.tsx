import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import type { Difficulty } from '../../types'
import { DIFFICULTY_CONFIGS } from '../../types'

const difficulties: Difficulty[] = ['easy', 'normal', 'hard', 'nightmare']

export function TitleScreen() {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('normal')
  const [showDifficulty, setShowDifficulty] = useState(false)
  const startGame = useGameStore(s => s.startGame)
  const totalDaysSurvived = useGameStore(s => s.totalDaysSurvived)
  const hasSave = totalDaysSurvived > 0

  return (
    <div className="title-screen">
      <div className="title-bg" />
      <div className="title-content">
        <div className="title-logo">
          <h1 className="title-main">SQUAD</h1>
          <h2 className="title-sub">LAST LIGHT</h2>
          <div className="title-line" />
          <p className="title-tagline">Пять человек. Один город. Ни пути назад.</p>
        </div>

        <div className="title-buttons">
          {!showDifficulty ? (
            <>
              <button className="btn btn-primary" onClick={() => setShowDifficulty(true)}>
                Новая игра
              </button>
              {hasSave && (
                <p className="save-hint">Найдено сохранение — игра загрузится автоматически</p>
              )}
            </>
          ) : (
            <div className="difficulty-select">
              <h3>Выберите сложность</h3>
              <div className="difficulty-list">
                {difficulties.map(d => {
                  const config = DIFFICULTY_CONFIGS[d]
                  return (
                    <button
                      key={d}
                      className={`difficulty-card ${selectedDifficulty === d ? 'selected' : ''}`}
                      onClick={() => setSelectedDifficulty(d)}
                    >
                      <span className="difficulty-name">{config.name}</span>
                      <span className="difficulty-desc">{config.description}</span>
                    </button>
                  )
                })}
              </div>
              <div className="difficulty-actions">
                <button className="btn btn-secondary" onClick={() => setShowDifficulty(false)}>
                  Назад
                </button>
                <button className="btn btn-primary" onClick={() => startGame(selectedDifficulty)}>
                  Начать выживание
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="title-footer">
          <p>PWA • Работает офлайн • Сохранение в браузере</p>
        </div>
      </div>
    </div>
  )
}