import { useGameStore } from './store/gameStore'
import { TitleScreen } from './components/screens/TitleScreen'
import { GameScreen } from './components/screens/GameScreen'
import { GameWorldCanvas } from './components/screens/GameWorldCanvas'
import { GameOverScreen } from './components/screens/GameOverScreen'

export default function App() {
  const { gameStarted, gameOver, activeDialogue } = useGameStore()

  if (!gameStarted) {
    return <TitleScreen />
  }

  if (gameOver) {
    return <GameOverScreen />
  }

  // Show game world as main view, dialogs as overlay
  return (
    <>
      <GameWorldCanvas />
      <GameScreen />
    </>
  )
}