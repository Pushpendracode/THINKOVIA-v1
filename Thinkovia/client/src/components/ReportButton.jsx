import { useEffect, useState } from 'react'
import { api } from '../api.js'

const REASONS = [
  { value: 'spam', label: 'Spam' },
  { value: 'abuse', label: 'Abuse or harassment' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'other', label: 'Something else' },
]

export default function ReportButton({ targetType, targetId }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('spam')
  const [details, setDetails] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api('/reports', {
        method: 'POST',
        body: { targetType, targetId, reason, details: details.trim() },
      })
      setDone(true)
      setOpen(false)
    } catch (err) {
      if (err.status === 409) {
        // Already reported earlier, so treat it as done
        setDone(true)
        setOpen(false)
      } else {
        setError(err.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return <span className="text-xs text-slate-400">Reported</span>
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError('')
          setOpen(true)
        }}
        className="text-xs font-medium text-slate-500 hover:text-red-600 hover:underline"
      >
        Report
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setOpen(false)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-label="Report this post"
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5 text-left text-sm shadow-xl"
          >
            <h3 className="text-base font-semibold text-slate-900">Report this post</h3>

            {error && (
              <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-700">
                {error}
              </div>
            )}

            <fieldset className="space-y-2">
              <legend className="mb-1 font-medium text-slate-700">What is wrong with it?</legend>
              {REASONS.map((r) => (
                <label key={r.value} className="flex items-center gap-2 text-slate-700">
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                  />
                  {r.label}
                </label>
              ))}
            </fieldset>

            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Add details (optional)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Sending...' : 'Submit report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}