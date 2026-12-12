import { useGameStore } from '../store/gameStore'

export function LocationPanel() {
  const locations = useGameStore(s => s.locations)
  const currentLocation = useGameStore(s => s.currentLocation)
  const moveToLocation = useGameStore(s => s.moveToLocation)
  const discoverLocation = useGameStore(s => s.discoverLocation)

  const current = locations.find(l => l.id === currentLocation)
  const discoveredLocations = locations.filter(l => l.discovered)
  const connectedLocations = current
    ? locations.filter(l => current.connections.includes(l.id))
    : []

  return (
    <div className="panel location-panel">
      <h2 className="panel-title">Карта</h2>

      <div className="current-location">
        <div className={`location-card current ${current?.ambience || ''}`}>
          <h3>📍 {current?.name || 'Неизвестно'}</h3>
          <p className="location-desc">{current?.description}</p>
          <div className="location-meta">
            <span className={`danger-badge danger-${current?.dangerLevel || 1}`}>
              Опасность: {'⚠️'.repeat(current?.dangerLevel || 1)}
            </span>
            {current?.isBase && (
              <span className="base-badge">
                🏠 База (качество: {current.baseQuality}%)
              </span>
            )}
          </div>
          {current && current.resources.length > 0 && (
            <div className="location-resources">
              <span>Ресурсы:</span>
              {current.resources.map(r => (
                <span key={r} className="loc-resource-tag">{r}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {connectedLocations.length > 0 && (
        <div className="connected-locations">
          <h4>Соседние локации</h4>
          <div className="location-grid">
            {connectedLocations.map(loc => (
              <button
                key={loc.id}
                className={`location-card ${loc.discovered ? 'discovered' : 'unknown'} ${loc.isBase ? 'is-base' : ''}`}
                onClick={() => {
                  if (loc.discovered) {
                    moveToLocation(loc.id)
                  } else {
                    discoverLocation(loc.id)
                  }
                }}
              >
                <span className="loc-name">
                  {loc.discovered ? loc.name : '???'}
                </span>
                {loc.discovered && (
                  <>
                    <span className="loc-type">
                      {loc.type === 'dangerous' ? '⚠️' : loc.type === 'hub' ? '🏘️' : loc.type === 'story' ? '📖' : '🔍'}
                    </span>
                    <span className={`danger-badge danger-${loc.dangerLevel}`}>
                      {'⚠️'.repeat(loc.dangerLevel)}
                    </span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="all-locations">
        <h4>Известные локации ({discoveredLocations.length}/{locations.length})</h4>
        <div className="location-list-compact">
          {discoveredLocations.map(loc => (
            <button
              key={loc.id}
              className={`loc-list-item ${loc.id === currentLocation ? 'current' : ''} ${loc.isBase ? 'base' : ''}`}
              onClick={() => moveToLocation(loc.id)}
            >
              <span className="loc-list-name">{loc.name}</span>
              {loc.isBase && <span className="loc-list-base">🏠</span>}
              {loc.id === currentLocation && <span className="loc-list-here">← здесь</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}