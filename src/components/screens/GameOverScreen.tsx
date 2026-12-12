import { useGameStore } from '../../store/gameStore'

export function GameOverScreen() {
  const { gameOverReason, totalDaysSurvived, totalPeopleLost, missionsCompleted, resetGame } = useGameStore()

  return (
    <div className="gameover-screen">
      <div className="gameover-content">
        <h1 className="gameover-title">КОНЕЦ</h1>
        <p className="gameover-reason">{gameOverReason}</p>

        <div className="gameover-stats">
          <div className="stat">
            <span className="stat-value">{totalDaysSurvived}</span>
            <span className="stat-label">дней выжил отряд</span>
          </div>
          <div className="stat">
            <span className="stat-value">{totalPeopleLost}</span>
            <span className="stat-label">погибло</span>
          </div>
          <div className="stat">
            <span className="stat-value">{missionsCompleted}</span>
            <span className="stat-label">миссий выполнено</span>
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => resetGame()}>
          Попробовать снова
        </button>
      </div>
    </div>
  )
}