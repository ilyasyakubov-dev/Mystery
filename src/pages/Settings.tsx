import { useState, type FormEvent } from 'react'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { Avatar, Page } from '../components/ui'

export default function Settings() {
  const { user, patchProfile, toast } = useApp()
  const [username, setUsername] = useState(user!.username)
  const [bio, setBio] = useState(user!.bio)
  const [avatar, setAvatar] = useState(user!.avatar)
  const [prefs, setPrefs] = useState(user!.prefs)
  const [password, setPassword] = useState('')
  const save = async (e: FormEvent) => { e.preventDefault(); await patchProfile({ username: username.trim(), bio, avatar, prefs }); toast('Профиль сохранён') }
  const change = async (e: FormEvent) => {
    e.preventDefault()
    try { await api.updatePassword(password); setPassword(''); toast('Пароль изменён') } catch (err) { toast((err as Error).message) }
  }
  const options = [['notifications', 'Всплывающие уведомления'], ['reducedMotion', 'Меньше анимаций'], ['publicProfile', 'Показывать меня в таблице лидеров']] as const
  return (
    <Page title="Настройки профиля">
      <div className="max-w-xl space-y-6">
        <form onSubmit={save} className="panel space-y-4 p-5">
          <div><span className="label">Аватар</span><div className="flex flex-wrap gap-2">{[user!.username, 'ворон', 'лиса', 'сова', 'туман', 'ключ'].map((seed, i) => (
            <button type="button" key={seed + i} aria-label={`Аватар ${i + 1}`} aria-pressed={avatar === seed} onClick={() => setAvatar(seed)} className={`cursor-pointer rounded-full border-2 ${avatar === seed ? 'border-accent' : 'border-transparent'}`}><Avatar seed={seed} size={52} /></button>))}</div></div>
          <label className="block"><span className="label">Имя пользователя</span><input className="field" required minLength={2} maxLength={32} value={username} onChange={(e) => setUsername(e.target.value)} /></label>
          <label className="block"><span className="label">О себе</span><textarea className="field" maxLength={200} value={bio} onChange={(e) => setBio(e.target.value)} /></label>
          {options.map(([k, label]) => <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#C83B3B]" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} />{label}</label>)}
          <button className="btn-primary">Сохранить</button>
        </form>
        <form onSubmit={change} className="panel space-y-3 p-5">
          <label className="block"><span className="label">Новый пароль</span><input type="password" className="field" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label>
          <button className="btn-ghost">Сменить пароль</button>
        </form>
      </div>
    </Page>
  )
}
