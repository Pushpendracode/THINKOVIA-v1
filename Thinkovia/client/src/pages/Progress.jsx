import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { timeAgo } from '../utils/time.js'
import ReportButton from '../components/ReportButton.jsx'
import BlockButton from '../components/BlockButton.jsx'
import UserName from '../components/UserName.jsx'
import Celebration from '../components/Celebration.jsx'
import ShareStreakButton from '../components/ShareStreakButton.jsx'

const formatDay = (key) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

export default function Progress() {
  const { user } = useAuth()

  const [mine, setMine] = useState(null)
  const [feed, setFeed] = useState(null)
  const [page, setPage] = useState(1)
  const [feedLoading, setFeedLoading] = useState(true)
  const [tab, setTab] = useState('community')
  const [refreshKey, setRefreshKey] = useState(0)
  const [pageError, setPageError] = useState('')
  const [celebration, setCelebration] = useState(null)

  const [text, setText] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    api('/progress/me')
      .then((res) => {
        if (!active) return
        setMine(res)
        setPageError('')
      })
      .catch((err) => {
        if (active) setPageError(err.message)
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  useEffect(() => {
    let active = true

    api(`/progress?page=${page}&limit=10`)
      .then((res) => {
        if (!active) return
        setFeed(res)
        setPageError('')
      })
      .catch((err) => {
        if (active) setPageError(err.message)
      })
      .finally(() => {
        if (active) setFeedLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, refreshKey])

  const handlePost = async (e) => {
    e.preventDefault()
    setFormError('')

    if (text.trim().length < 5) {
      return setFormError('Write at least 5 characters')
    }

    setSubmitting(true)
    try {
      const data = await api('/progress', { method: 'POST', body: { body: text.trim() } })
      setText('')
      if (data.milestone) setCelebration(data.milestone)
      if (page !== 1) {
        setFeedLoading(true)
        setPage(1)
      }
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setFormError(err.message)
      if (err.status === 409) setRefreshKey((k) => k + 1)
    } finally {
      setSubmitting(false)
    }
  }

  const changePage = (next) => {
    setFeedLoading(true)
    setPage(next)
    window.scrollTo({ top: 0 })
  }

  const handleBlocked = (userId) => {
    setFeed((f) => (f ? { ...f, entries: f.entries.filter((e) => e.user?._id !== userId) } : f))
  }

  const streak = mine?.streak
  const postedToday = streak?.postedToday

  let streakMessage = ''
  if (streak) {
    if (postedToday) {
      streakMessage = 'You posted today. Come back tomorrow to keep your streak alive!'
    } else if (streak.current > 0) {
      streakMessage = 'Post today to keep your streak going.'
    } else {
      streakMessage = 'Post today to start your streak.'
    }
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-slate-900">Daily progress</h1>

      {pageError && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {pageError}
        </div>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        {!streak ? (
          <p className="text-slate-500">Loading your streak...</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-3xl font-bold text-orange-500">🔥 {streak.current}</p>
                <p className="text-xs text-slate-500">day streak</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-800">{streak.longest}</p>
                <p className="text-xs text-slate-500">longest streak</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">{streakMessage}</p>

            {streak.current > 0 && (
              <div className="mt-3">
                <ShareStreakButton streak={streak.current} />
              </div>
            )}
          </>
        )}

        <form onSubmit={handlePost} className="mt-4 space-y-3">
          {formError && (
            <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </div>
          )}

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={500}
            disabled={postedToday || submitting}
            placeholder={
              postedToday
                ? 'You already posted today. See you tomorrow!'
                : 'What did you learn or build today?'
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">{text.length}/500</span>
            <button
              type="submit"
              disabled={postedToday || submitting || !streak}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Posting...' : "Post today's progress"}
            </button>
          </div>
        </form>
      </section>

      <div className="flex gap-2">
        {[
          { value: 'community', label: 'Community' },
          { value: 'mine', label: 'My days' },
        ].map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              tab === t.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'community' ? (
        <section className="space-y-3">
          {feedLoading ? (
            <p className="py-6 text-center text-slate-500">Loading...</p>
          ) : !feed || feed.entries.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
              <p className="text-slate-700">No progress posts yet. Be the first!</p>
            </div>
          ) : (
            feed.entries.map((entry) => {
              const isMine = entry.user?._id === user.id
              return (
                <article
                  key={entry._id}
                  className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
                >
                  <p className="whitespace-pre-wrap text-slate-800">{entry.body}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <UserName user={entry.user} you={isMine} />
                      <span>· {timeAgo(entry.createdAt)}</span>
                    </span>
                    {!isMine && entry.user && (
                      <div className="flex items-center gap-3">
                        <ReportButton targetType="progress" targetId={entry._id} />
                        <BlockButton
                          userId={entry.user._id}
                          userName={entry.user.name}
                          onBlocked={handleBlocked}
                        />
                      </div>
                    )}
                  </div>
                </article>
              )
            })
          )}

          {feed && feed.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => changePage(page - 1)}
                disabled={page <= 1 || feedLoading}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ← Previous
              </button>
              <span className="text-sm text-slate-500">
                Page {feed.page} of {feed.totalPages}
              </span>
              <button
                onClick={() => changePage(page + 1)}
                disabled={page >= feed.totalPages || feedLoading}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next →
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="space-y-3">
          {!mine ? (
            <p className="py-6 text-center text-slate-500">Loading...</p>
          ) : mine.entries.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
              <p className="text-slate-700">You have not posted any progress yet.</p>
            </div>
          ) : (
            mine.entries.map((entry) => (
              <article
                key={entry._id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
              >
                <p className="text-xs font-semibold text-indigo-600">{formatDay(entry.dayKey)}</p>
                <p className="mt-1 whitespace-pre-wrap text-slate-800">{entry.body}</p>
              </article>
            ))
          )}
        </section>
      )}

      {celebration && (
        <Celebration milestone={celebration} onClose={() => setCelebration(null)} />
      )}
    </div>
  )
}