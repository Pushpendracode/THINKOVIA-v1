import { Link } from 'react-router-dom'

export default function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row">
        <p>© {new Date().getFullYear()} THINKOVIA. Beta.</p>
        <nav className="flex items-center gap-4">
          <Link to="/rules" className="hover:text-slate-800 hover:underline">
            Community rules and privacy
          </Link>
          <Link to="/login" className="hover:text-slate-800 hover:underline">
            Log in
          </Link>
        </nav>
      </div>
    </footer>
  )
}