import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { api } from '../lib/api'
import { achievements, level } from '../lib/progression'
import type { Case, CaseResult, CaseState, CaseStatus, Note, Profile } from '../types'

interface Ctx {
  user: Profile | null; cases: Case[]; states: CaseState[]; results: CaseResult[]; loading: boolean; recovery: boolean
  refresh(): Promise<void>
  toast(text: string): void
  patchProfile(patch: Parameters<typeof api.updateProfile>[0]): Promise<void>
  saveState(state: CaseState): void
  toggleFavorite(id: string): void
  statusOf(id: string): CaseStatus
  checkProgress(): Promise<void>
}
const AppContext = createContext<Ctx>(null!)
export const useApp = () => useContext(AppContext)

export const emptyState = (caseId: string): CaseState => ({ caseId, found: [], asked: [], exposed: [], cards: [], links: [], updatedAt: new Date().toISOString() })

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null)
  const [cases, setCases] = useState<Case[]>([])
  const [states, setStates] = useState<CaseState[]>([])
  const [results, setResults] = useState<CaseResult[]>([])
  const [loading, setLoading] = useState(true)
  const [recovery, setRecovery] = useState(false)
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([])
  const ref = useRef({ user, states, cases })
  ref.current = { user, states, cases }
  const queue = useRef(Promise.resolve())

  const toast = useCallback((text: string) => {
    const id = Math.random()
    setToasts((t) => [...t, { id, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])
  const fail = useCallback((e: unknown) => toast(e instanceof Error ? e.message : 'Что-то пошло не так'), [toast])

  const refresh = useCallback(async () => {
    try {
      const [u, c] = await Promise.all([api.current(), api.listCases()])
      const [s, r] = u ? await Promise.all([api.listStates(), api.listResults()]) : [[], []]
      setUser(u); setCases(c); setStates(s); setResults(r)
      ref.current = { user: u, states: s, cases: c }
    } catch (e) { fail(e) } finally { setLoading(false) }
  }, [fail])

  useEffect(() => { void refresh(); return api.onPasswordRecovery(() => setRecovery(true)) }, [refresh])

  const patchProfile: Ctx['patchProfile'] = useCallback(async (patch) => {
    try { setUser(await api.updateProfile(patch)) } catch (e) { fail(e) }
  }, [fail])

  const saveState = useCallback((state: CaseState) => {
    const next = { ...state, updatedAt: new Date().toISOString() }
    ref.current.states = [...ref.current.states.filter((s) => s.caseId !== next.caseId), next]
    setStates(ref.current.states)
    queue.current = queue.current.then(() => api.saveState(next)).catch(fail)
  }, [fail])

  /** Новые достижения и уровни превращаются в уведомления. */
  const checkProgress = useCallback(async () => {
    const u = await api.current()
    if (!u) return
    const [r, s] = await Promise.all([api.listResults(), api.listStates()])
    setResults(r)
    const have = new Set(u.notes.map((n) => n.id))
    const note = (id: string, title: string, text: string): Note => ({ id, title, text, date: new Date().toISOString(), read: false, link: '/profile' })
    const fresh = [
      ...achievements(r, s, ref.current.cases, u.favorites).filter((a) => a.done).map((a) => note(`ach-${a.id}`, `Достижение: ${a.title}`, a.text)),
      ...(level(u.xp) > 1 ? [note(`lvl-${level(u.xp)}`, `Уровень ${level(u.xp)}`, 'Ваш ранг детектива вырос.')] : []),
    ].filter((n) => !have.has(n.id))
    if (fresh.length) {
      if (u.prefs.notifications) fresh.forEach((n) => toast(n.title))
      setUser(await api.updateProfile({ notes: [...fresh, ...u.notes].slice(0, 50) }))
    } else setUser(u)
  }, [toast])

  const toggleFavorite = useCallback((id: string) => {
    const u = ref.current.user
    if (!u) return toast('Войдите, чтобы сохранять избранное')
    const favorites = u.favorites.includes(id) ? u.favorites.filter((x) => x !== id) : [...u.favorites, id]
    ref.current.user = { ...u, favorites }
    setUser(ref.current.user)
    void patchProfile({ favorites }).then(checkProgress)
  }, [patchProfile, checkProgress, toast])

  const statusOf = (id: string): CaseStatus => {
    const r = results.find((x) => x.caseId === id)
    if (r?.solved || r?.revealed) return 'Completed'
    return r?.attempts || states.some((s) => s.caseId === id) ? 'In Progress' : 'New'
  }

  return (
    <AppContext.Provider value={{ user, cases, states, results, loading, recovery, refresh, toast, patchProfile, saveState, toggleFavorite, statusOf, checkProgress }}>
      <MotionConfig reducedMotion={user?.prefs.reducedMotion ? 'always' : 'user'}>
        {children}
        <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-xs flex-col gap-2">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div key={t.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="panel border-l-2 !border-l-accent px-4 py-3 text-sm">{t.text}</motion.div>
            ))}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </AppContext.Provider>
  )
}
