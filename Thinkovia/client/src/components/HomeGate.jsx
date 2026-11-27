import { useAuth } from '../context/AuthContext.jsx'
import Layout from './Layout.jsx'
import Home from '../pages/Home.jsx'
import Landing from '../pages/Landing.jsx'

// "/" shows the landing page to visitors and the doubts feed to logged-in users
export default function HomeGate() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading...
      </div>
    )
  }

  if (!user) return <Landing />

  return (
    <Layout>
      <Home />
    </Layout>
  )
}