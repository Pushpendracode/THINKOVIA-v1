import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import FoundingBadge from './FoundingBadge.jsx'

const MEDALS = ['🥇', '🥈', '🥉']

export default function Highlights() {
  const { user } = useAuth()
  const [data, setData] = useState(null)

  useEffect(() => {
    let active = true
    api('/doubts/highlights')
      .then((res) => {
        if (active) setData(res)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  if (!data) return null

  const { doubt, leaderboard } = data

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold text-slate-900">💡 Doubt of the day</h2>

        {doubt ? (
          <>
            <p className="mt-0.5 text-xs text-slate-500">No answers yet. Can you help?</p>
            <Link
              to={`/doubts/${doubt._id}`}
              className="mt-3 block font-semibold text-indigo-700 hover:underline"
            >
              {doubt.title}
            </Link>
            {doubt.tags?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {doubt.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-slate-500">Asked by {doubt.author?.name}</p>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-600">
            Every recent doubt has an answer. Great work, everyone! 🎉
          </p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold text-slate-900">🏆 This week's top helpers</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          10 points per best answer, 3 per helpful vote. Resets every Monday.
        </p>

        {leaderboard.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            No scores yet this week. Answer a doubt and be the first on the board.
          </p>
        ) : (
          <ol className="mt-3 space-y-2">
            {leaderboard.map((row, i) => {
              const isMe = row.user._id === user?.id
              return (
                <li
                  key={row.user._id}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm ${
                    isMe ? 'bg-indigo-50' : ''
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-6 text-center">{MEDALS[i] ?? `${i + 1}.`}</span>
                    <Link
                      to={`/users/${row.user._id}`}
                      className="truncate font-medium text-slate-900 hover:underline"
                    >
                      {row.user.name}
                      {isMe && ' (you)'}
                    </Link>
                    <FoundingBadge number={row.user.foundingMemberNumber} compact />
                  </span>
                  <span className="shrink-0 font-semibold text-slate-700">{row.score} pts</span>
                </li>
              )
            })}
          </ol>
        )}
      </section>
    </div>
  )
}