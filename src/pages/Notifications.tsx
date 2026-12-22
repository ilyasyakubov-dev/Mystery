import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Empty, Page } from '../components/ui'

export default function Notifications() {
  const { user, patchProfile } = useApp()
  if (!user) return null
  const set = (notes: typeof user.notes) => void patchProfile({ notes })
  return (
    <Page title="Уведомления" actions={<div className="flex gap-2">
      <button className="btn-ghost" disabled={user.notes.every((n) => n.read)} onClick={() => set(user.notes.map((n) => ({ ...n, read: true })))}>Прочитать все</button>
      <button className="btn-ghost" disabled={!user.notes.some((n) => n.read)} onClick={() => set(user.notes.filter((n) => !n.read))}>Удалить прочитанные</button></div>}>
      {!user.notes.length ? <Empty text="Уведомлений нет." /> : (
        <ul className="space-y-2">{user.notes.map((n) => (
          <li key={n.id} className={`panel flex flex-wrap items-center justify-between gap-3 p-4 ${n.read ? 'opacity-60' : '!border-accent/60'}`}>
            <div><h3>{n.title}</h3><p className="text-sm text-mute">{n.text}</p><p className="text-xs text-mute">{new Date(n.date).toLocaleString('ru')}</p></div>
            <div className="flex gap-2">
              {n.link && <Link to={n.link} className="btn-ghost" onClick={() => set(user.notes.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}>Открыть</Link>}
              {!n.read && <button className="btn-ghost" onClick={() => set(user.notes.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}>Прочитано</button>}
            </div>
          </li>))}</ul>
      )}
    </Page>
  )
}
