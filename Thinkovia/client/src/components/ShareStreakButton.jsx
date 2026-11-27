import { useState } from 'react'

export default function ShareStreakButton({ streak }) {
  const [copied, setCopied] = useState(false)

  const url = window.location.origin
  const message = `I'm on a ${streak}-day learning streak on THINKOVIA 🔥 Ask doubts, share progress, grow together.`
  const fullMessage = `${message} Join the beta: ${url}`
  const canShare = typeof navigator.share === 'function'

  const share = async () => {
    try {
      await navigator.share({ title: 'THINKOVIA', text: message, url })
    } catch {
      // the person closed the share sheet
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard not available
    }
  }

  const primary =
    'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
  const secondary =
    'rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50'

  if (canShare) {
    return (
      <button type="button" onClick={share} className={primary}>
        Share my streak
      </button>
    )
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(fullMessage)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={primary}
      >
        Share on WhatsApp
      </a>
      <button type="button" onClick={copy} className={secondary}>
        {copied ? 'Copied!' : 'Copy text'}
      </button>
    </div>
  )
}