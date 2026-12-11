import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import FoundingBadge from './FoundingBadge.jsx'

const linkClass = ({ isActive }) =>
  `rounded-lg px-2.5 py-1.5 text-sm font-medium ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <Link to="/" aria-label="THINKOVIA home">
            <img
              src="/thinkovia-horizontal-color-light.svg"
              alt="THINKOVIA"
              className="h-7 w-auto"
            />
          </Link>
          <span className="hidden sm:inline">
            <FoundingBadge number={user?.foundingMemberNumber} compact />
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={linkClass}>
            Doubts
          </NavLink>
          <NavLink to="/progress" className={linkClass}>
            Progress
          </NavLink>
          <NavLink to={`/users/${user?.id}`} className={linkClass}>
            Profile
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin/reports" className={linkClass}>
              Reports
            </NavLink>
          )}

          <button
            onClick={logout}
            className="ml-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Log out
          </button>
        </nav>
      </div>
    </header>
  )
}