import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { HUD } from '../HUD'
import { SquadPanel } from '../SquadPanel'
import { ResourcePanel } from '../ResourcePanel'
import { LocationPanel } from '../LocationPanel'
import { DialogueOverlay } from '../DialogueOverlay'
import { ActionBar } from '../ActionBar'
import { ChapterBanner } from '../ChapterBanner'

type Tab = 'squad' | 'resources' | 'location' | 'actions' | null

export function GameScreen() {
  const [activeTab, setActiveTab] = useState<Tab>(null)
  const activeDialogue = useGameStore(s => s.activeDialogue)

  return (
    <div className="game-screen-overlay">
      <ChapterBanner />
      
      {/* Top HUD - always visible */}
      <HUD />

      {/* Side panel - slides in when tab selected */}
      {activeTab && (
        <div className="side-panel">
          <button className="close-panel" onClick={() => setActiveTab(null)}>✕</button>
          <main className="panel-content">
            {activeTab === 'squad' && <SquadPanel />}
            {activeTab === 'resources' && <ResourcePanel />}
            {activeTab === 'location' && <LocationPanel />}
            {activeTab === 'actions' && <ActionBar />}
          </main>
        </div>
      )}

      {/* Bottom navigation */}
      <nav className="game-nav-floating">
        <button
          className={`nav-btn ${activeTab === 'squad' ? 'active' : ''}`}
          onClick={() => setActiveTab(activeTab === 'squad' ? null : 'squad')}
        >
          <span className="nav-icon">👥</span>
        </button>
        <button
          className={`nav-btn ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => setActiveTab(activeTab === 'resources' ? null : 'resources')}
        >
          <span className="nav-icon">📦</span>
        </button>
        <button
          className={`nav-btn ${activeTab === 'location' ? 'active' : ''}`}
          onClick={() => setActiveTab(activeTab === 'location' ? null : 'location')}
        >
          <span className="nav-icon">🗺️</span>
        </button>
        <button
          className={`nav-btn ${activeTab === 'actions' ? 'active' : ''}`}
          onClick={() => setActiveTab(activeTab === 'actions' ? null : 'actions')}
        >
          <span className="nav-icon">⚡</span>
        </button>
      </nav>

      {activeDialogue && <DialogueOverlay />}
    </div>
  )
}