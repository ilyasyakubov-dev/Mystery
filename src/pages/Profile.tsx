import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { level, levelFloor, rank, rating } from '../lib/progression'
import { AchievementGrid } from '../components/ui/AchievementGrid'
import { Avatar, Empty, Page, Stat } from '../components/ui'

export default function Profile() {
  const { user, results, states, cases, statusOf } = useApp()
  if (!user) return null
  const lvl = level(user.xp)
  const solved = results.filter((r) => r.solved).length
  const tried = results.filter((r) => r.attempts > 0)
  const attempts = tried.reduce((n, r) => n + r.attempts, 0)
  const history = cases.filter((c) => statusOf(c.id) !== 'New')
  const date = (id: string) => [results.find((r) => r.caseId === id)?.updatedAt, states.find((s) => s.caseId === id)?.updatedAt].filter(Boolean).sort().pop()
  return (
    <Page title="Личный кабинет" actions={<Link to="/settings" className="btn-ghost">Настройки профиля</Link>}>
      <div className="panel mb-6 flex flex-wrap items-center gap-5 p-5">
        <Avatar seed={user.avatar} size={88} />
        <div className="min-w-52 flex-1">
          <h2 className="text-2xl">{user.username}</h2><p className="text-accent">{rank(lvl)} · уровень {lvl}</p>
          {user.bio && <p className="text-sm text-mute">{user.bio}</p>}
          <div className="mt-3 h-2 overflow-hidden rounded bg-panel"><div className="h-full bg-accent" style={{ width: `${((user.xp - levelFloor(lvl)) / (levelFloor(lvl + 1) - levelFloor(lvl))) * 100}%` }} /></div>
          <p className="mt-1 text-xs text-mute">{user.xp} XP · до следующего уровня {levelFloor(lvl + 1) - user.xp}</p>
        </div>
      </div>
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat value={solved} label="Раскрыто дел" /><Stat value={rating(results)} label="Общий рейтинг" />
        <Stat value={tried.length ? `${Math.round((solved / tried.length) * 100)}%` : '—'} label="Успешность" /><Stat value={attempts} label="Выдвинуто версий" />
      </div>
      <h2 className="mb-3 text-2xl">История расследований</h2>
      {!history.length ? <Empty text="Вы ещё не начинали расследования."><Link to="/cases" className="btn-primary">Start Investigation</Link></Empty> : (
        <div className="mb-8 space-y-2">{history.map((c) => {
          const r = results.find((x) => x.caseId === c.id)
          return <Link key={c.id} to={`/cases/${c.id}`} className="panel flex flex-wrap justify-between gap-2 p-3 hover:border-accent/60">
            <span>{c.title}</span><span className="text-sm text-mute">{r?.solved ? 'Раскрыто' : r?.revealed ? 'Решение открыто' : 'В работе'} · лучший балл {r?.bestScore ?? 0} · попыток {r?.attempts ?? 0} · {date(c.id) && new Date(date(c.id)!).toLocaleDateString('ru')}</span></Link>
        })}</div>
      )}
      <h2 className="mb-3 mt-8 text-2xl">Достижения</h2><AchievementGrid />
    </Page>
  )
}
