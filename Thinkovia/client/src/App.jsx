import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import GuestRoute from './components/GuestRoute.jsx'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Home from './pages/Home.jsx'
import NewDoubt from './pages/NewDoubt.jsx'
import DoubtDetail from './pages/DoubtDetail.jsx'
import Progress from './pages/Progress.jsx'
import Blocked from './pages/Blocked.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/doubts/new" element={<NewDoubt />} />
          <Route path="/doubts/:id" element={<DoubtDetail />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/blocked" element={<Blocked />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}