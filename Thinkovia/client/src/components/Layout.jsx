import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-6">{children ?? <Outlet />}</main>
    </div>
  )
}