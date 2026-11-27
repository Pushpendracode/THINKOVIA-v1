import { Link } from 'react-router-dom'
import FoundingBadge from './FoundingBadge.jsx'

export default function UserName({ user, you = false }) {
  if (!user) return <span>Unknown</span>

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <Link
        to={`/users/${user._id}`}
        className="font-medium text-slate-700 hover:text-indigo-600 hover:underline"
      >
        {you ? 'You' : user.name}
      </Link>
      <FoundingBadge number={user.foundingMemberNumber} compact />
    </span>
  )
}