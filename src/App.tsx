import { useEffect, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from './context/AppContext'
import { Header } from './components/layout/Header'
import { Footer } from './components/layout/Footer'
import Home from './pages/Home'
import Cases from './pages/Cases'
import CaseRoom from './pages/CaseRoom'
import Daily from './pages/Daily'
import Favorites from './pages/Favorites'
import Leaderboard from './pages/Leaderboard'
import Achievements from './pages/Achievements'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'
import Auth from './pages/Auth'
import About from './pages/About'
import NotFound from './pages/NotFound'
import Admin from './pages/admin/Admin'
import CaseEditor from './pages/admin/CaseEditor'

function Private({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { user } = useApp()
  const { pathname, search } = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: pathname + search }} />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { loading, recovery } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => { scrollTo(0, 0) }, [pathname])
  useEffect(() => { if (recovery) navigate('/reset') }, [recovery, navigate])
  if (loading) return <div className="grid min-h-screen place-items-center text-mute">Открываем архив…</div>
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex-1">
        <Routes key={pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/cases" element={<Cases />} />
          <Route path="/cases/:id" element={<Private><CaseRoom /></Private>} />
          <Route path="/daily" element={<Daily />} />
          <Route path="/about" element={<About />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/favorites" element={<Private><Favorites /></Private>} />
          <Route path="/achievements" element={<Private><Achievements /></Private>} />
          <Route path="/profile" element={<Private><Profile /></Private>} />
          <Route path="/notifications" element={<Private><Notifications /></Private>} />
          <Route path="/settings" element={<Private><Settings /></Private>} />
          {(['login', 'register', 'forgot', 'reset'] as const).map((m) => <Route key={m} path={`/${m}`} element={<Auth mode={m} />} />)}
          <Route path="/admin/:section?" element={<Private admin><Admin /></Private>} />
          <Route path="/admin/case/new" element={<Private admin><CaseEditor /></Private>} />
          <Route path="/admin/case/:id" element={<Private admin><CaseEditor /></Private>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}
