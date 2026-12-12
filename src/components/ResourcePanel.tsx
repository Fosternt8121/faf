import { useGameStore } from '../store/gameStore'

export function ResourcePanel() {
  const resources = useGameStore(s => s.resources)
  const aliveCount = useGameStore(s => s.characters.filter(c => c.alive).length)
  const difficulty = useGameStore(s => s.difficulty)

  const totalDailyConsumption = resources.reduce((sum, r) => {
    return sum + Math.ceil(r.dailyConsumption * aliveCount * (
      difficulty === 'easy' ? 0.7 : difficulty === 'normal' ? 1 : difficulty === 'hard' ? 1.3 : 1.6
    ))
  }, 0)

  return (
    <div className="panel resource-panel">
      <h2 className="panel-title">Ресурсы</h2>
      <div className="resource-summary">
        <span className="resource-daily">
          📉 Расход/день: ~{totalDailyConsumption}
        </span>
        <span className="resource-days">
          ⏱️ Хватит на: {totalDailyConsumption > 0 ? Math.floor(
            resources.filter(r => r.dailyConsumption > 0).reduce((s, r) => s + r.amount, 0) / totalDailyConsumption
          ) : '∞'} дней
        </span>
      </div>
      <div className="resource-list">
        {resources.map(res => {
          const percentage = (res.amount / res.maxAmount) * 100
          const isLow = percentage < 20
          const isCritical = percentage < 10

          return (
            <div key={res.id} className={`resource-card ${isLow ? 'low' : ''} ${isCritical ? 'critical' : ''}`}>
              <div className="resource-header">
                <span className="resource-icon">{res.icon}</span>
                <span className="resource-name">{res.name}</span>
                <span className="resource-amount">{res.amount}/{res.maxAmount}</span>
              </div>
              <div className="resource-bar">
                <div
                  className={`resource-fill ${isCritical ? 'critical' : isLow ? 'low' : ''}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              {res.dailyConsumption > 0 && (
                <div className="resource-consumption">
                  Расход: {res.dailyConsumption}/чел/день
                </div>
              )}
            </div>
          )
        })}
      </div>

      {resources.filter(r => r.dailyConsumption > 0).every(r => r.amount === 0) && (
        <div className="resource-warning">
          ⚠️ Все припасы исчерпаны! Отряд голодает.
        </div>
      )}
    </div>
  )
}