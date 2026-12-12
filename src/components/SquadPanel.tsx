import { useState } from 'react'
import { useGameStore } from '../store/gameStore'
import type { Character } from '../types'

export function SquadPanel() {
  const characters = useGameStore(s => s.characters)
  const [selectedChar, setSelectedChar] = useState<Character | null>(null)

  return (
    <div className="panel squad-panel">
      <h2 className="panel-title">Отряд</h2>
      <div className="squad-list">
        {characters.map(char => (
          <button
            key={char.id}
            className={`squad-card ${!char.alive ? 'dead' : ''} ${selectedChar?.id === char.id ? 'selected' : ''}`}
            onClick={() => setSelectedChar(selectedChar?.id === char.id ? null : char)}
          >
            <div className="squad-portrait">
              <span className="portrait-placeholder">{char.name[0]}</span>
            </div>
            <div className="squad-info">
              <span className="squad-name">{char.name}</span>
              <span className="squad-role">{char.role}</span>
              <div className="squad-bars">
                <div className="bar health-bar">
                  <div className="bar-fill" style={{ width: `${(char.health / char.maxHealth) * 100}%` }} />
                  <span className="bar-label">❤️ {char.health}</span>
                </div>
                <div className="bar morale-bar">
                  <div className="bar-fill" style={{ width: `${char.morale}%` }} />
                  <span className="bar-label">💬 {char.morale}%</span>
                </div>
                <div className="bar hunger-bar">
                  <div className="bar-fill" style={{ width: `${char.hunger}%` }} />
                  <span className="bar-label">🍖 {char.hunger}%</span>
                </div>
              </div>
            </div>
            <div className="squad-mood">
              {char.mood === 'happy' && '😊'}
              {char.mood === 'neutral' && '😐'}
              {char.mood === 'sad' && '😢'}
              {char.mood === 'angry' && '😠'}
              {char.mood === 'fearful' && '😨'}
              {char.mood === 'broken' && '💀'}
            </div>
          </button>
        ))}
      </div>

      {selectedChar && (
        <div className="char-detail">
          <div className="char-detail-header">
            <h3>{selectedChar.name}</h3>
            <span className="char-role-badge">{selectedChar.role}</span>
          </div>
          <p className="char-bio">{selectedChar.bio}</p>
          <div className="char-traits">
            {selectedChar.traits.map(t => (
              <span key={t} className="trait-badge">{t}</span>
            ))}
          </div>
          <div className="char-skills">
            <h4>Навыки</h4>
            {selectedChar.skills.map(skill => (
              <div key={skill.id} className="skill-row">
                <span className="skill-name">{skill.name}</span>
                <div className="skill-bar">
                  <div className="skill-fill" style={{ width: `${(skill.level / skill.maxLevel) * 100}%` }} />
                </div>
                <span className="skill-level">{skill.level}/{skill.maxLevel}</span>
              </div>
            ))}
          </div>
          <div className="char-relationships">
            <h4>Отношения</h4>
            {Object.entries(selectedChar.relationship).map(([charId, value]) => {
              const other = characters.find(c => c.id === charId)
              if (!other) return null
              return (
                <div key={charId} className="rel-row">
                  <span className="rel-name">{other.name}</span>
                  <div className="rel-bar">
                    <div
                      className={`rel-fill ${value < 0 ? 'negative' : ''}`}
                      style={{ width: `${Math.abs(value)}%` }}
                    />
                  </div>
                  <span className={`rel-value ${value < 0 ? 'negative' : ''}`}>
                    {value > 0 ? '+' : ''}{value}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}