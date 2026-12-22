import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogOut, Menu, Settings, Shield, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/api'
import { Avatar } from '../ui'
import { Logo } from './Logo'

const links = [['/cases', 'Дела'], ['/daily', 'Дело дня'], ['/favorites', 'Избранное'], ['/leaderboard', 'Лидеры'], ['/achievements', 'Достижения']]

export function Header() {
  const { user, refresh } = useApp()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => setOpen(false), [pathname])
  const unread = user?.notes.filter((n) => !n.read).length ?? 0
  const logout = async () => { await api.signOut(); await refresh(); navigate('/') }
  const nav = links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `py-1 hover:text-ink ${isActive ? 'text-ink' : 'text-mute'}`}>{label}</NavLink>)
  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Logo />
        <nav className="hidden gap-5 text-sm lg:flex">{nav}</nav>
        <div className="flex items-center gap-2">
          {user ? <>
            <Link to="/notifications" aria-label="Уведомления" className="relative p-2"><Bell size={20} />{unread > 0 && <span className="absolute right-0 top-0 rounded-full bg-accent px-1.5 text-[10px]">{unread}</span>}</Link>
            <Link to="/profile" aria-label="Профиль"><Avatar seed={user.avatar} size={32} /></Link>
            {user.role === 'admin' && <Link to="/admin" aria-label="Админ-панель" className="hidden p-2 sm:block"><Shield size={20} /></Link>}
            <Link to="/settings" aria-label="Настройки" className="hidden p-2 sm:block"><Settings size={20} /></Link>
            <button onClick={logout} aria-label="Выйти" className="hidden cursor-pointer p-2 sm:block"><LogOut size={20} /></button>
          </> : <><Link to="/login" className="btn-ghost">Login</Link><Link to="/register" className="btn-primary max-sm:hidden">Register</Link></>}
          <button className="cursor-pointer p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Меню" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && <nav className="flex flex-col gap-3 border-t border-line px-4 py-4 lg:hidden">{nav}
        {user ? <>
          <NavLink to="/settings" className="text-mute">Настройки</NavLink>
          {user.role === 'admin' && <NavLink to="/admin" className="text-mute">Админ-панель</NavLink>}
          <button onClick={logout} className="cursor-pointer text-left text-mute">Выйти</button>
        </> : <NavLink to="/register" className="text-mute">Register</NavLink>}
      </nav>}
    </header>
  )
}
