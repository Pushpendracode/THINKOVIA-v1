import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function NewDoubt() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', body: '', codeSnippet: '', tags: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const title = form.title.trim()
    const body = form.body.trim()
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    if (title.length < 5) return setError('Title must be at least 5 characters')
    if (body.length < 10) return setError('Please describe your doubt in at least 10 characters')
    if (tags.length > 5) return setError('You can add up to 5 tags')

    setSubmitting(true)
    try {
      const data = await api('/doubts', {
        method: 'POST',
        body: { title, body, codeSnippet: form.codeSnippet, tags },
      })
      navigate(`/doubts/${data.doubt._id}`)
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h1 className="text-xl font-bold text-slate-900">Ask a doubt</h1>
      <p className="mt-1 text-sm text-slate-500">
        The clearer your question, the faster someone can help.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {error && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700">
            Title
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            maxLength={150}
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Why does my useEffect run twice?"
            className={inputClass}
          />
          <p className="mt-1 text-right text-xs text-slate-400">{form.title.length}/150</p>
        </div>

        <div>
          <label htmlFor="body" className="block text-sm font-medium text-slate-700">
            Describe your doubt
          </label>
          <textarea
            id="body"
            name="body"
            required
            rows={6}
            maxLength={3000}
            value={form.body}
            onChange={handleChange}
            placeholder="What are you trying to do? What did you try? What happened?"
            className={inputClass}
          />
          <p className="mt-1 text-right text-xs text-slate-400">{form.body.length}/3000</p>
        </div>

        <div>
          <label htmlFor="codeSnippet" className="block text-sm font-medium text-slate-700">
            Code (optional)
          </label>
          <textarea
            id="codeSnippet"
            name="codeSnippet"
            rows={6}
            maxLength={5000}
            value={form.codeSnippet}
            onChange={handleChange}
            placeholder="Paste the code that is giving you trouble"
            className={`${inputClass} font-mono text-sm`}
          />
        </div>

        <div>
          <label htmlFor="tags" className="block text-sm font-medium text-slate-700">
            Tags (optional)
          </label>
          <input
            id="tags"
            name="tags"
            type="text"
            value={form.tags}
            onChange={handleChange}
            placeholder="react, hooks"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-500">Up to 5, separated by commas.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Posting...' : 'Post doubt'}
          </button>
          <Link to="/" className="text-sm text-slate-600 hover:underline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}