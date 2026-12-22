import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/api'
import type { PlatformStats, Profile } from '../../types'
import { Avatar, Page, Stat } from '../../components/ui'

export default function Admin() {
  const { section = 'cases' } = useParams()
  const { cases, user, refresh, toast } = useApp()
  const [users, setUsers] = useState<Profile[]>([])
  const [stats, setStats] = useState<PlatformStats>()
  const load = useCallback(() => Promise.all([api.listUsers().then(setUsers), api.stats().then(setStats)]).catch((e) => toast(e.message)), [toast])
  useEffect(() => { void load() }, [load, section])
  const act = async (fn: () => Promise<void>, done: string) => {
    try { await fn(); await Promise.all([load(), refresh()]); toast(done) } catch (e) { toast((e as Error).message) }
  }
  const byDifficulty = ['Easy', 'Medium', 'Hard'].map((d) => [d, cases.filter((c) => c.difficulty === d).length] as const)
  return (
    <Page title="Админ-панель" actions={<Link to="/admin/case/new" className="btn-primary">Добавить дело</Link>}>
      <nav className="mb-6 flex gap-2">{[['cases', 'Дела'], ['users', 'Пользователи'], ['stats', 'Статистика']].map(([k, l]) => <NavLink key={k} to={`/admin/${k}`} className={section === k ? 'btn-primary' : 'btn-ghost'}>{l}</NavLink>)}</nav>
      {section === 'cases' && <div className="space-y-2">{cases.map((c) => (
        <div key={c.id} className="panel flex flex-wrap items-center justify-between gap-2 p-3"><div><b>{c.title}</b><div className="text-xs text-mute">{c.category} · {c.difficulty} · улик: {c.evidence.length}</div></div>
          <div className="flex gap-2"><Link to={`/cases/${c.id}`} className="btn-ghost">Открыть</Link><Link to={`/admin/case/${c.id}`} className="btn-ghost">Изменить</Link>
            <button className="btn-ghost text-accent" onClick={() => confirm(`Удалить дело «${c.title}»? Прогресс игроков по нему тоже пропадёт.`) && void act(() => api.deleteCase(c.id), 'Дело удалено')}>Удалить</button></div></div>))}</div>}
      {section === 'users' && <div className="space-y-2">{users.map((u) => (
        <div key={u.id} className="panel flex flex-wrap items-center gap-3 p-3"><Avatar seed={u.avatar} />
          <div className="min-w-0 flex-1"><b>{u.username}</b> {u.blocked && <span className="chip !text-accent">заблокирован</span>}<div className="truncate text-xs text-mute">{u.email} · {u.role} · {u.xp} XP</div></div>
          {u.id !== user?.id && <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => void act(() => api.updateUser(u.id, { role: u.role === 'admin' ? 'user' : 'admin' }), 'Роль изменена')}>{u.role === 'admin' ? 'Снять админа' : 'Сделать админом'}</button>
            <button className="btn-ghost" onClick={() => void act(() => api.updateUser(u.id, { blocked: !u.blocked }), 'Готово')}>{u.blocked ? 'Разблокировать' : 'Заблокировать'}</button>
            <button className="btn-ghost text-accent" onClick={() => confirm(`Удалить пользователя ${u.username}?`) && void act(() => api.deleteUser(u.id), 'Пользователь удалён')}>Удалить</button></div>}
        </div>))}</div>}
      {section === 'stats' && stats && <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4"><Stat value={stats.cases} label="Дел" /><Stat value={stats.users} label="Пользователей" /><Stat value={stats.solved} label="Раскрытий" /><Stat value={stats.attempts} label="Попыток" /></div>
        <div className="panel space-y-3 p-5"><h2 className="text-xl">Дела по сложности</h2>{byDifficulty.map(([d, n]) => <div key={d} className="flex items-center gap-3 text-sm"><span className="w-20">{d}</span><div className="h-3 flex-1 rounded bg-panel"><div className="h-full rounded bg-accent" style={{ width: `${(n / (cases.length || 1)) * 100}%` }} /></div><span>{n}</span></div>)}</div>
      </div>}
    </Page>
  )
}
