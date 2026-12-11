import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import GuestRoute from './components/GuestRoute.jsx'
import Layout from './components/Layout.jsx'
import HomeGate from './components/HomeGate.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Rules from './pages/Rules.jsx'
import NewDoubt from './pages/NewDoubt.jsx'
import DoubtDetail from './pages/DoubtDetail.jsx'
import Progress from './pages/Progress.jsx'
import Blocked from './pages/Blocked.jsx'
import Profile from './pages/Profile.jsx'
import AdminReports from './pages/AdminReports.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeGate />} />
      <Route path="/rules" element={<Rules />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/doubts/new" element={<NewDoubt />} />
          <Route path="/doubts/:id" element={<DoubtDetail />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/blocked" element={<Blocked />} />
          <Route path="/users/:id" element={<Profile />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}