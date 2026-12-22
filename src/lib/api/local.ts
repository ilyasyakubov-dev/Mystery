/* Демо-режим: всё хранится в localStorage этого браузера. Не для продакшена. */
import type { CaseBundle, CaseResult, CaseState, Profile } from '../../types'
import { seedCases } from '../../data'
import { score, xpFor } from '../scoring'
import { rating } from '../progression'
import type { Api } from './types'

type User = Profile & { hash: string }
interface DB { users: User[]; cases: CaseBundle[]; states: Record<string, CaseState[]>; results: Record<string, CaseResult[]>; session: string | null }

const KEY = 'mystery-db-v1'
const hash = (s: string) => String([...s].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381))
const now = () => new Date().toISOString()
const newUser = (email: string, password: string, username: string, extra: Partial<User> = {}): User => ({
  id: crypto.randomUUID?.() ?? String(Math.random()).slice(2), email, hash: hash(password), username, avatar: username, bio: '', role: 'user', blocked: false,
  xp: 0, favorites: [], prefs: { notifications: true, reducedMotion: false, publicProfile: true },
  notes: [{ id: 'welcome', title: 'Добро пожаловать', text: 'Начните с дела дня или выберите любое в архиве.', date: now(), read: false, link: '/daily' }],
  createdAt: now(), ...extra,
})

function initial(): DB {
  const bots: [string, number, number][] = [['Шерлок_М', 1650, 8], ['NoirFox', 1120, 6], ['Марпл', 760, 4], ['Пуаро42', 430, 3], ['Следопыт', 210, 2]]
  const results: DB['results'] = {}
  const users = bots.map(([name, xp, n], i) => {
    const u = newUser(`${i}@demo.bot`, String(Math.random()), name, { id: `bot${i}`, xp })
    results[u.id] = seedCases.slice(0, n).map((b) => ({ caseId: b.case.id, attempts: 1, bestScore: 92 - i * 4, solved: true, revealed: false, xp: Math.round(xp / n), updatedAt: now() }))
    return u
  })
  users.push(newUser('admin@mystery.app', 'admin123', 'Администратор', { id: 'admin', role: 'admin', prefs: { notifications: true, reducedMotion: false, publicProfile: false } }))
  users.push(newUser('detective@mystery.app', 'demo123', 'Детектив', { id: 'demo' }))
  return { users, cases: seedCases, states: {}, results, session: null }
}

let db: DB
try { db = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? initial() } catch { db = initial() }
const save = () => localStorage.setItem(KEY, JSON.stringify(db))

const me = () => {
  const u = db.users.find((x) => x.id === db.session)
  if (!u || u.blocked) throw new Error('Войдите в аккаунт')
  return u
}
const admin = () => { if (me().role !== 'admin') throw new Error('Нет прав администратора') }
const publicUser = ({ hash: _, ...p }: User): Profile => structuredClone(p)
const bundle = (id: string) => {
  const b = db.cases.find((x) => x.case.id === id)
  if (!b) throw new Error('Дело не найдено')
  return b
}
const resultFor = (caseId: string) => {
  const list = (db.results[me().id] ??= [])
  let r = list.find((x) => x.caseId === caseId)
  if (!r) list.push((r = { caseId, attempts: 0, bestScore: 0, solved: false, revealed: false, xp: 0, updatedAt: now() }))
  return r
}

export const api: Api = {
  mode: 'demo',
  async current() {
    const u = db.users.find((x) => x.id === db.session && !x.blocked)
    return u ? publicUser(u) : null
  },
  onPasswordRecovery: () => () => {},
  async signUp(email, password, username) {
    if (db.users.some((u) => u.email === email.toLowerCase())) throw new Error('Этот email уже зарегистрирован')
    const u = newUser(email.toLowerCase(), password, username)
    db.users.push(u); db.session = u.id; save()
    return null
  },
  async signIn(email, password) {
    const u = db.users.find((x) => x.email === email.toLowerCase() && x.hash === hash(password))
    if (!u) throw new Error('Неверный email или пароль')
    if (u.blocked) throw new Error('Аккаунт заблокирован')
    db.session = u.id; save()
  },
  async signOut() { db.session = null; save() },
  async resetPassword(email, newPassword) {
    const u = db.users.find((x) => x.email === email.toLowerCase())
    if (!u || !newPassword) throw new Error('Аккаунт с таким email не найден')
    u.hash = hash(newPassword); save()
    return 'Пароль изменён. Теперь можно войти.'
  },
  async updatePassword(password) { me().hash = hash(password); save() },
  async updateProfile(patch) { const u = me(); Object.assign(u, patch); save(); return publicUser(u) },
  async listCases() { return structuredClone(db.cases.map((b) => b.case)) },
  async listStates() { return structuredClone(db.states[me().id] ?? []) },
  async saveState(state) {
    const id = me().id
    db.states[id] = [...(db.states[id] ?? []).filter((s) => s.caseId !== state.caseId), structuredClone(state)]
    save()
  },
  async listResults() { return structuredClone(db.results[me().id] ?? []) },
  async solve(caseId, answer) {
    const { case: c, solution } = bundle(caseId)
    const r = resultFor(caseId)
    const v = score(answer, solution)
    r.attempts++
    let xpGained = 0
    if (v.solved && !r.solved && !r.revealed) { xpGained = xpFor(c.difficulty, v.score, r.attempts); r.solved = true; r.xp = xpGained; me().xp += xpGained }
    r.bestScore = Math.max(r.bestScore, v.score); r.updatedAt = now(); save()
    return { ...v, xpGained, solution: v.solved || r.revealed ? solution : undefined }
  },
  async reveal(caseId) { const r = resultFor(caseId); r.revealed = true; r.updatedAt = now(); save(); return bundle(caseId).solution },
  async leaderboard() {
    return db.users.filter((u) => u.prefs.publicProfile && !u.blocked).map((u) => {
      const res = db.results[u.id] ?? []
      return { id: u.id, username: u.username, avatar: u.avatar, xp: u.xp, solved: res.filter((r) => r.solved).length, rating: rating(res) }
    }).sort((a, b) => b.rating - a.rating)
  },
  async stats() {
    const all = Object.values(db.results).flat()
    return { cases: db.cases.length, users: db.users.length, solved: all.filter((r) => r.solved).length, attempts: all.reduce((n, r) => n + r.attempts, 0) }
  },
  async getSolution(id) { admin(); return structuredClone(bundle(id).solution) },
  async saveCase(b) {
    admin()
    const i = db.cases.findIndex((x) => x.case.id === b.case.id)
    if (i >= 0) db.cases[i] = b
    else db.cases.push(b)
    save()
  },
  async deleteCase(id) { admin(); db.cases = db.cases.filter((b) => b.case.id !== id); save() },
  async listUsers() { admin(); return db.users.map(publicUser) },
  async updateUser(id, patch) { admin(); Object.assign(db.users.find((u) => u.id === id)!, patch); save() },
  async deleteUser(id) {
    admin()
    db.users = db.users.filter((u) => u.id !== id); delete db.states[id]; delete db.results[id]; save()
  },
}
