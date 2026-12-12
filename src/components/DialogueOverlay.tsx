import { useGameStore, getDialogueById, getOptionAvailable } from '../store/gameStore'
import { DIALOGUES } from '../data/dialogues'

export function DialogueOverlay() {
  const activeDialogueId = useGameStore(s => s.activeDialogue)
  const characters = useGameStore(s => s.characters)
  const state = useGameStore()
  const chooseOption = useGameStore(s => s.chooseDialogueOption)

  if (!activeDialogueId) return null

  const dialogue = getDialogueById(activeDialogueId)
  if (!dialogue) return null

  const speaker = characters.find(c => c.id === dialogue.speaker)
  const isNarrator = dialogue.speaker === 'narrator'

  return (
    <div className="dialogue-overlay">
      <div className="dialogue-backdrop" />
      <div className="dialogue-box">
        {!isNarrator && speaker && (
          <div className="dialogue-speaker">
            <div className="speaker-portrait">
              <span className="speaker-initial">{speaker.name[0]}</span>
            </div>
            <div className="speaker-info">
              <span className="speaker-name">{speaker.name}</span>
              <span className="speaker-role">{speaker.role}</span>
            </div>
          </div>
        )}

        <div className="dialogue-text">
          {dialogue.text.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <div className="dialogue-options">
          {dialogue.options.map(option => {
            const available = getOptionAvailable(option, state)
            return (
              <button
                key={option.id}
                className={`dialogue-option ${!available ? 'locked' : ''}`}
                onClick={() => available && chooseOption(option.id)}
                disabled={!available}
              >
                <span className="option-text">{option.text}</span>
                {option.requirements && !available && (
                  <span className="option-lock">
                    🔒 {formatRequirement(option.requirements)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function formatRequirement(req: NonNullable<import('../types').DialogueOption['requirements']>): string {
  if (req.skill) return `Навык: ${req.skill} ур.${req.minLevel || 1}+`
  if (req.resource) return `Нужно: ${req.resource} (${req.minAmount || 1}+)`
  if (req.trait) return `Черта: ${req.trait}`
  if (req.relationshipMin) return `Отношения: ${req.relationshipMin}+`
  return 'Недоступно'
}