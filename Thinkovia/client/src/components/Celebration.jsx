import { useEffect } from 'react'
import ShareStreakButton from './ShareStreakButton.jsx'
import { MILESTONE_MESSAGES } from '../utils/milestones.js'

const COLORS = ['#f97316', '#4f46e5', '#22c55e', '#eab308', '#ec4899', '#06b6d4']

const PIECES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 8) * 0.12,
  duration: 2.2 + (i % 5) * 0.4,
  color: COLORS[i % COLORS.length],
  size: 6 + (i % 3) * 3,
}))

export default function Celebration({ milestone, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/50 px-4"
      onClick={onClose}
    >
      {PIECES.map((p, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.6,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${milestone} day streak`}
        onClick={(e) => e.stopPropagation()}
        className="pop-in relative w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <p className="text-5xl">
          <span className="anim-flame">🔥</span>
        </p>
        <h2 className="mt-2 text-3xl font-bold text-slate-900">{milestone}-day streak!</h2>
        <p className="mt-2 text-slate-600">{MILESTONE_MESSAGES[milestone]}</p>

        <div className="mt-5 flex flex-col items-center gap-3">
          <ShareStreakButton streak={milestone} />
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-slate-500 hover:underline"
          >
            Keep going
          </button>
        </div>
      </div>
    </div>
  )
}