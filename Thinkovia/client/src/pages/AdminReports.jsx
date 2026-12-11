import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { timeAgo } from '../utils/time.js'

const TABS = [
  { value: 'open', label: 'Open' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'dismissed', label: 'Dismissed' },
]

const TYPE_LABEL = {
  doubt: 'Doubt',
  answer: 'Answer',
  progress: 'Progress post',
}

const REASON_STYLE = {
  spam: 'bg-amber-100 text-amber-800',
  abuse: 'bg-red-100 text-red-700',
  inappropriate: 'bg-red-100 text-red-700',
  other: 'bg-slate-100 text-slate-700',
}

export default function AdminReports() {
  const { user } = useAuth()
  const [status, setStatus] = useState('open')
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    let active = true

    api(`/admin/reports?status=${status}`)
      .then((res) => {
        if (!active) return
        setReports(res.reports)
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
  }, [status])

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  const changeTab = (value) => {
    if (value === status) return
    setLoading(true)
    setStatus(value)
  }

  const setReportStatus = async (report, newStatus) => {
    setBusyId(report._id)
    setError('')
    try {
      await api(`/admin/reports/${report._id}`, {
        method: 'PATCH',
        body: { status: newStatus },
      })
      setReports((list) => list.filter((r) => r._id !== report._id))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  const removeContent = async (report) => {
    const ok = window.confirm('Permanently delete this post? This cannot be undone.')
    if (!ok) return

    setBusyId(report._id)
    setError('')
    try {
      await api(`/admin/reports/${report._id}/remove`, { method: 'POST' })
      // Every report about the same post is now reviewed
      setReports((list) => list.filter((r) => r.targetId !== report.targetId))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Reports</h1>

      <div className="flex gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => changeTab(tab.value)}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              status === tab.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            {tab.label}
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
      ) : reports.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-700">No {status} reports. All clear! 🎉</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div
              key={report._id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-700">
                  {TYPE_LABEL[report.targetType] ?? report.targetType}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-medium capitalize ${
                    REASON_STYLE[report.reason] ?? REASON_STYLE.other
                  }`}
                >
                  {report.reason}
                </span>
                {report.reportCount > 1 && (
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-medium text-red-700">
                    {report.reportCount} reports on this post
                  </span>
                )}
                <span className="text-slate-500">{timeAgo(report.createdAt)}</span>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {report.snippet || '(no text saved)'}
              </p>

              {report.details && (
                <p className="mt-2 text-sm text-slate-600">
                  <span className="font-medium">Reporter note:</span> {report.details}
                </p>
              )}

              <p className="mt-2 text-xs text-slate-500">
                Posted by{' '}
                {report.targetAuthor ? (
                  <Link
                    to={`/users/${report.targetAuthor._id}`}
                    className="font-medium text-indigo-600 hover:underline"
                  >
                    {report.targetAuthor.name}
                  </Link>
                ) : (
                  'a deleted user'
                )}
                {' · '}Reported by {report.reporter?.name ?? 'a deleted user'}
              </p>

              {status === 'open' && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {report.targetType === 'doubt' && (
                    <Link
                      to={`/doubts/${report.targetId}`}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      View
                    </Link>
                  )}
                  <button
                    onClick={() => setReportStatus(report, 'dismissed')}
                    disabled={busyId === report._id}
                    className="rounded-lg border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={() => setReportStatus(report, 'reviewed')}
                    disabled={busyId === report._id}
                    className="rounded-lg border border-green-600 px-3 py-1 text-sm font-medium text-green-700 hover:bg-green-50 disabled:opacity-60"
                  >
                    Mark reviewed
                  </button>
                  <button
                    onClick={() => removeContent(report)}
                    disabled={busyId === report._id}
                    className="rounded-lg bg-red-600 px-3 py-1 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    Remove post
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}