import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

const STEPS = [
  { key: 'askedDoubt', label: 'Ask your first doubt', to: '/doubts/new', cta: 'Ask' },
  { key: 'answeredDoubt', label: "Answer someone's doubt", scrollTo: 'doubts-list', cta: 'Browse' },
  { key: 'postedProgress', label: 'Post your progress and start a streak', to: '/progress', cta: 'Post' },
]

export default function WelcomeChecklist() {
  const [state, setState] = useState(null)

  useEffect(() => {
    let active = true
    api('/users/me/onboarding')
      .then((res) => {
        if (active) setState(res)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  if (!state || state.dismissed) return null

  const doneCount = STEPS.filter((s) => state.steps[s.key]).length
  const allDone = doneCount === STEPS.length

  const dismiss = async () => {
    setState((prev) => ({ ...prev, dismissed: true }))
    try {
      await api('/users/me/onboarding/dismiss', { method: 'POST' })
    } catch {
      // hidden for this session even if the request fails
    }
  }

  const scrollToTarget = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const ctaClass =
    'rounded-lg bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 hover:bg-indigo-100'

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-indigo-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {allDone ? "You're all set! 🎉" : 'Welcome to THINKOVIA 👋'}
          </h2>
          <p className="text-sm text-slate-600">
            {allDone
              ? 'You finished your first steps. Keep your streak going!'
              : `${doneCount} of ${STEPS.length} first steps done`}
          </p>
        </div>
        <button
          onClick={dismiss}
          className="text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          {allDone ? 'Close' : 'Dismiss'}
        </button>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${(doneCount / STEPS.length) * 100}%` }}
        />
      </div>

      <ul className="mt-4 space-y-2">
        {STEPS.map((s) => {
          const done = state.steps[s.key]
          return (
            <li key={s.key} className="flex items-center justify-between gap-3">
              <span className={`text-sm ${done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                <span className="mr-2">{done ? '✅' : '⬜'}</span>
                {s.label}
              </span>
              {!done &&
                (s.scrollTo ? (
                  <button onClick={() => scrollToTarget(s.scrollTo)} className={ctaClass}>
                    {s.cta}
                  </button>
                ) : (
                  <Link to={s.to} className={ctaClass}>
                    {s.cta}
                  </Link>
                ))}
            </li>
          )
        })}
      </ul>
    </div>
  )
}