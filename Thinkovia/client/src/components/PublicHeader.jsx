import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function PublicHeader() {
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" aria-label="THINKOVIA home">
          <img
            src="/thinkovia-horizontal-color-light.svg"
            alt="THINKOVIA"
            className="h-8 w-auto"
            width="147"
            height="32"
          />
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          {user ? (
            <Link
              to="/"
              className="rounded-lg bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              Open app
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700"
              >
                Join the beta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}