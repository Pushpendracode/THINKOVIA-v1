import { useState } from 'react'

export default function AnswerForm({ onSubmit }) {
  const [body, setBody] = useState('')
  const [codeSnippet, setCodeSnippet] = useState('')
  const [showCode, setShowCode] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (body.trim().length < 10) {
      return setError('Answer must be at least 10 characters')
    }

    setSubmitting(true)
    try {
      await onSubmit({ body: body.trim(), codeSnippet })
      setBody('')
      setCodeSnippet('')
      setShowCode(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
    >
      <h3 className="font-semibold text-slate-900">Your answer</h3>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        maxLength={3000}
        placeholder="Explain how you would solve it..."
        className={inputClass}
      />

      {showCode ? (
        <textarea
          value={codeSnippet}
          onChange={(e) => setCodeSnippet(e.target.value)}
          rows={5}
          maxLength={5000}
          placeholder="Paste your code here (optional)"
          className={`${inputClass} font-mono text-sm`}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowCode(true)}
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          + Add a code snippet
        </button>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Posting...' : 'Post answer'}
      </button>
    </form>
  )
}