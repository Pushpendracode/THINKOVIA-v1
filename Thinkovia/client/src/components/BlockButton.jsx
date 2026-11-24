import { useState } from 'react'
import { api } from '../api.js'

export default function BlockButton({ userId, userName, onBlocked }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleClick = async () => {
    const ok = window.confirm(
      `Block ${userName}? You will no longer see each other's posts. You can unblock from the Blocked page.`
    )
    if (!ok) return

    setBusy(true)
    setError('')
    try {
      await api(`/users/${userId}/block`, { method: 'POST' })
      onBlocked(userId)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className="text-xs font-medium text-slate-500 hover:text-red-600 hover:underline disabled:opacity-60"
      >
        {busy ? 'Blocking...' : 'Block'}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </>
  )
}