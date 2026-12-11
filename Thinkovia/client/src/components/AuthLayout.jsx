import { Link } from 'react-router-dom'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        <Link to="/" aria-label="THINKOVIA home" className="flex justify-center">
          <img
            src="/thinkovia-primary-color-light.svg"
            alt="THINKOVIA"
            className="h-24 w-auto"
          />
        </Link>
        <p className="mt-2 text-center text-sm text-slate-500">
          Ask doubts. Share progress. Grow together.
        </p>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </div>
      </div>
    </div>
  )
}