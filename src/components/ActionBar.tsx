import { useGameStore, getAvailableEvents } from '../store/gameStore'
import { DIALOGUES } from '../data/dialogues'

export function ActionBar() {
  const state = useGameStore()
  const advanceDay = useGameStore(s => s.advanceDay)
  const advanceHour = useGameStore(s => s.advanceHour)
  const startDialogue = useGameStore(s => s.startDialogue)
  const healCharacter = useGameStore(s => s.healCharacter)

  const availableEvents = getAvailableEvents(state)
  const commander = state.characters.find(c => c.id === 'commander')
  const aliveChars = state.characters.filter(c => c.alive)

  const medicalSupplies = state.resources.find(r => r.id === 'medical_supplies')

  return (
    <div className="panel action-panel">
      <h2 className="panel-title">Действия</h2>

      <div className="action-section">
        <h3>Время</h3>
        <div className="action-buttons">
          <button className="action-btn" onClick={() => advanceHour()}>
            <span className="action-icon">⏰</span>
            <span>Пропустить час</span>
          </button>
          <button className="action-btn action-btn-primary" onClick={() => advanceDay()}>
            <span className="action-icon">🌅</span>
            <span>Пережить ночь</span>
          </button>
        </div>
      </div>

      {availableEvents.length > 0 && (
        <div className="action-section">
          <h3>Доступные события</h3>
          <div className="event-list">
            {availableEvents.map(event => (
              <button
                key={event.id}
                className="event-card"
                onClick={() => event.dialogueId && startDialogue(event.dialogueId)}
              >
                <span className="event-type">{event.type === 'main' ? '📖' : event.type === 'crisis' ? '🚨' : event.type === 'side' ? '💬' : '❓'}</span>
                <div className="event-info">
                  <span className="event-title">{event.title}</span>
                  <span className="event-desc">{event.description}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {commander && (
        <div className="action-section">
          <h3>Командир</h3>
          <div className="commander-info">
            <p>{commander.name} — {commander.role}</p>
            <p>Здоровье: {commander.health}/{commander.maxHealth} | Мораль: {commander.morale}%</p>
            {commander.injuries.length > 0 && (
              <p className="injuries">Травмы: {commander.injuries.join(', ')}</p>
            )}
          </div>
        </div>
      )}

      {medicalSupplies && medicalSupplies.amount > 0 && (
        <div className="action-section">
          <h3>Лечение</h3>
          <div className="heal-list">
            {aliveChars.filter(c => c.health < c.maxHealth).map(char => (
              <button
                key={char.id}
                className="heal-btn"
                onClick={() => healCharacter(char.id, 20)}
                disabled={!medicalSupplies || medicalSupplies.amount < 1}
              >
                <span>💊 {char.name}</span>
                <span className="heal-amount">+20 HP</span>
              </button>
            ))}
          </div>
          {aliveChars.every(c => c.health >= c.maxHealth) && (
            <p className="no-injuries">Все здоровы. Пока что.</p>
          )}
        </div>
      )}

      <div className="action-section">
        <h3>Отряд</h3>
        <div className="squad-status">
          {aliveChars.map(char => (
            <div key={char.id} className="squad-status-row">
              <span className="status-name">{char.name}</span>
              <span className="status-mood">
                {char.mood === 'happy' && '😊'}
                {char.mood === 'neutral' && '😐'}
                {char.mood === 'sad' && '😢'}
                {char.mood === 'angry' && '😠'}
                {char.mood === 'fearful' && '😨'}
                {char.mood === 'broken' && '💀'}
              </span>
              <span className="status-hp">❤️{char.health}</span>
              <span className="status-morale">💬{char.morale}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}