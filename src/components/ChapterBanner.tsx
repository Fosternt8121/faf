import { useState, useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

export function ChapterBanner() {
  const chapter = useGameStore(s => s.chapter)
  const chapters = useGameStore(s => s.chapters)
  const [show, setShow] = useState(false)

  const currentChapter = chapters.find(c => c.id === chapter)

  useEffect(() => {
    if (currentChapter) {
      setShow(true)
      const timer = setTimeout(() => setShow(false), 4000)
      return () => clearTimeout(timer)
    }
  }, [chapter])

  if (!currentChapter || !show) return null

  return (
    <div className="chapter-banner">
      <div className="chapter-banner-content">
        <span className="chapter-number">Глава {currentChapter.id}</span>
        <h2 className="chapter-title">{currentChapter.title}</h2>
        <p className="chapter-subtitle">{currentChapter.subtitle}</p>
        <p className="chapter-synopsis">{currentChapter.synopsis}</p>
      </div>
    </div>
  )
}