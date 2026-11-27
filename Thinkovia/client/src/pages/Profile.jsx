import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import FoundingBadge from '../components/FoundingBadge.jsx'
import BlockButton from '../components/BlockButton.jsx'
import StreakBadges from '../components/StreakBadges.jsx'
import ShareStreakButton from '../components/ShareStreakButton.jsx'

const formatMonth = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-0.5 text-xs text-slate-500">{label}</p>
    </div>
  )
}

function ProfileView({ id }) {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    api(`/users/${id}/profile`)
      .then((res) => {
        if (active) setProfile(res.profile)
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
  }, [id])

  if (loading) {
    return <p className="py-10 text-center text-slate-500">Loading...</p>
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-slate-700">{error}</p>
        <Link to="/" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          ← Back to doubts
        </Link>
      </div>
    )
  }

  const { name, memberSince, foundingMemberNumber, isMe, streak, stats } = profile

  return (
    <div className="space-y-5">
      <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
        ← Back to doubts
      </Link>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-2xl font-bold text-white"
          >
            {name.trim().charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-slate-900">
              {name}
              {isMe && <span className="ml-2 text-sm font-medium text-slate-400">(you)</span>}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <FoundingBadge number={foundingMemberNumber} />
              <span>Member since {formatMonth(memberSince)}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center gap-8">
          <div>
            <p className="text-3xl font-bold text-orange-500">🔥 {streak.current}</p>
            <p className="text-xs text-slate-500">day streak</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-slate-800">{streak.longest}</p>
            <p className="text-xs text-slate-500">longest streak</p>
          </div>
          {streak.postedToday && (
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
              ✓ Posted today
            </span>
          )}
        </div>

        {isMe && !streak.postedToday && (
          <Link
            to="/progress"
            className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline"
          >
            Post today's progress →
          </Link>
        )}

        {isMe && streak.current > 0 && (
          <div className="mt-4">
            <ShareStreakButton streak={streak.current} />
          </div>
        )}
      </section>

      <StreakBadges longest={streak.longest} />

      <section className="grid grid-cols-3 gap-3">
        <Stat label="Doubts asked" value={stats.doubts} />
        <Stat label="Answers given" value={stats.answers} />
        <Stat label="Best answers" value={stats.bestAnswers} />
      </section>

      <div className="flex items-center gap-4 text-sm">
        {isMe ? (
          <Link to="/blocked" className="font-medium text-slate-600 hover:underline">
            Manage blocked users
          </Link>
        ) : (
          <BlockButton
            userId={profile.id}
            userName={name}
            onBlocked={() => navigate('/', { replace: true })}
          />
        )}
      </div>
    </div>
  )
}

export default function Profile() {
  const { id } = useParams()
  // The key makes React start fresh when you move from one profile to another
  return <ProfileView key={id} id={id} />
}