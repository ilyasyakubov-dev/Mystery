import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { Page } from '../components/ui'

export type Mode = 'login' | 'register' | 'forgot' | 'reset'
const title = { login: 'Login', register: 'Register', forgot: 'Восстановление доступа', reset: 'Новый пароль' }

export default function Auth({ mode }: { mode: Mode }) {
  const { refresh, toast, user, recovery } = useApp()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/profile'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const demo = api.mode === 'demo'
  const needEmail = mode !== 'reset'
  const needPassword = mode !== 'forgot' || demo

  const act = async (fn: () => Promise<void>) => {
    setBusy(true); setMessage('')
    try { await fn() } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) }
  }
  const enter = async () => { await refresh(); navigate(from, { replace: true }) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void act(async () => {
      if (mode === 'login') { await api.signIn(email, password); await enter() }
      else if (mode === 'register') { const note = await api.signUp(email, password, username.trim()); if (note) setMessage(note); else await enter() }
      else if (mode === 'forgot') setMessage(await api.resetPassword(email, demo ? password : undefined))
      else { await api.updatePassword(password); toast('Пароль изменён'); await refresh(); navigate('/profile') }
    })
  }
  const quick = (mail: string, pass: string) => void act(async () => { await api.signIn(mail, pass); await enter() })

  if (mode === 'reset' && !demo && !user && !recovery) return <Page title={title.reset}><p className="text-mute">Откройте эту страницу по ссылке из письма. <Link to="/forgot" className="text-accent">Отправить письмо</Link></p></Page>
  return (
    <Page title={title[mode]}>
      <form onSubmit={submit} className="panel mx-auto max-w-md space-y-4 p-6">
        {mode === 'register' && <label className="block"><span className="label">Имя детектива</span><input className="field" required minLength={2} maxLength={32} value={username} onChange={(e) => setUsername(e.target.value)} /></label>}
        {needEmail && <label className="block"><span className="label">Email</span><input type="email" className="field" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>}
        {needPassword && <label className="block"><span className="label">{mode === 'login' || mode === 'register' ? 'Пароль' : 'Новый пароль'}</span><input type="password" className="field" required minLength={mode === 'login' ? 1 : 6} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>}
        {mode === 'forgot' && demo && <p className="text-xs text-mute">Демо-режим: письма не отправляются, пароль меняется сразу.</p>}
        {message && <p role="alert" className="text-sm text-accent">{message}</p>}
        <button className="btn-primary w-full" disabled={busy}>{{ login: 'Войти', register: 'Создать аккаунт', forgot: demo ? 'Сменить пароль' : 'Отправить ссылку', reset: 'Сохранить' }[mode]}</button>
        <div className="flex justify-between text-sm text-mute">{mode === 'login' ? <><Link to="/register">Регистрация</Link><Link to="/forgot">Забыли пароль?</Link></> : <Link to="/login">Ко входу</Link>}</div>
        {demo && mode === 'login' && <div className="grid grid-cols-2 gap-2 border-t border-line pt-4">
          <button type="button" className="btn-ghost" onClick={() => quick('detective@mystery.app', 'demo123')}>Демо-детектив</button>
          <button type="button" className="btn-ghost" onClick={() => quick('admin@mystery.app', 'admin123')}>Демо-админ</button></div>}
      </form>
    </Page>
  )
}
