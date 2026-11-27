import { Link } from 'react-router-dom'
import { timeAgo } from '../utils/time.js'
import FoundingBadge from './FoundingBadge.jsx'

export default function DoubtCard({ doubt }) {
  const solved = doubt.status === 'solved'

  return (
    <Link
      to={`/doubts/${doubt._id}`}
      className="block rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold text-slate-900">{doubt.title}</h2>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
            solved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
          }`}
        >
          {solved ? 'Solved' : 'Open'}
        </span>
      </div>

      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{doubt.body}</p>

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

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
        <span>{doubt.author?.name ?? 'Unknown'}</span>
        <FoundingBadge number={doubt.author?.foundingMemberNumber} compact />
        <span>
          · {timeAgo(doubt.createdAt)} · {doubt.answersCount}{' '}
          {doubt.answersCount === 1 ? 'answer' : 'answers'}
        </span>
      </div>
    </Link>
  )
}