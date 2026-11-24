import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function Blocked() {
  const [blocked, setBlocked] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')

  useEffect(() => {
    let active = true

    api('/users/blocked')
      .then((res) => {
        if (active) setBlocked(res.blocked)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })

    return () => {
      active = false
    }
  }, [])

  const unblock = async (id) => {
    setError('')
    setBusyId(id)
    try {
      await api(`/users/${id}/block`, { method: 'DELETE' })
      setBlocked((list) => list.filter((u) => u._id !== id))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId('')
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Blocked users</h1>
        <p className="mt-1 text-sm text-slate-500">
          You and these people cannot see each other's posts. Unblock anyone to see them again.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {!blocked ? (
        <p className="py-6 text-center text-slate-500">Loading...</p>
      ) : blocked.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-700">You have not blocked anyone.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {blocked.map((u) => (
            <li
              key={u._id}
              className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200"
            >
              <span className="font-medium text-slate-800">{u.name}</span>
              <button
                onClick={() => unblock(u._id)}
                disabled={busyId === u._id}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyId === u._id ? 'Unblocking...' : 'Unblock'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}