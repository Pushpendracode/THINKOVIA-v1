import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import DoubtCard from '../components/DoubtCard.jsx'
import WelcomeChecklist from '../components/WelcomeChecklist.jsx'
import Highlights from '../components/Highlights.jsx'

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'solved', label: 'Solved' },
]

export default function Home() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const params = new URLSearchParams({ page: String(page), limit: '10' })
    if (status) params.set('status', status)

    api(`/doubts?${params}`)
      .then((res) => {
        if (!active) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, status])

  const changeStatus = (value) => {
    if (value === status) return
    setLoading(true)
    setPage(1)
    setStatus(value)
  }

  const changePage = (next) => {
    setLoading(true)
    setPage(next)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="space-y-4">
      <WelcomeChecklist />

      <Highlights />

      <div className="flex items-center justify-between gap-3">
        <h1 id="doubts-list" className="text-2xl font-bold text-slate-900">Doubts</h1>
        <Link
          to="/doubts/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Ask a doubt
        </Link>
      </div>

      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => changeStatus(f.value)}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              status === f.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-slate-500">Loading...</p>
      ) : data && data.doubts.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-700">No doubts here yet. Be the first to ask!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data?.doubts.map((doubt) => (
            <DoubtCard key={doubt._id} doubt={doubt} />
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => changePage(page - 1)}
            disabled={page <= 1 || loading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ← Previous
          </button>
          <span className="text-sm text-slate-500">
            Page {data.page} of {data.totalPages}
          </span>
          <button
            onClick={() => changePage(page + 1)}
            disabled={page >= data.totalPages || loading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}