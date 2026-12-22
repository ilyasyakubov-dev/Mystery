import { createClient } from '@supabase/supabase-js'
import type { CaseResult, Profile } from '../../types'
import type { Api } from './types'

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
let recovery: () => void = () => {}
let recovering = false
sb.auth.onAuthStateChange((event) => { if (event === 'PASSWORD_RECOVERY') { recovering = true; recovery() } })

/* eslint-disable @typescript-eslint/no-explicit-any */
function unwrap<T = any>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  if (error) throw new Error(error.message)
  return data as T
}
const uid = async () => {
  const id = (await sb.auth.getSession()).data.session?.user.id
  if (!id) throw new Error('Войдите в аккаунт')
  return id
}
const toProfile = (r: any, email = ''): Profile => ({
  id: r.id, username: r.username, email: r.email ?? email, avatar: r.avatar, bio: r.bio, role: r.role, blocked: r.blocked,
  xp: r.xp, favorites: r.favorites, prefs: r.prefs, notes: r.notes, createdAt: r.created_at,
})
const toResult = (r: any): CaseResult => ({ caseId: r.case_id, attempts: r.attempts, bestScore: r.best_score, solved: r.solved, revealed: r.revealed, xp: r.xp, updatedAt: r.updated_at })

export const api: Api = {
  mode: 'supabase',
  async current() {
    const user = (await sb.auth.getSession()).data.session?.user
    if (!user) return null
    const row = unwrap(await sb.from('profiles').select('*').eq('id', user.id).single())
    if (row.blocked) { await sb.auth.signOut(); return null }
    return toProfile(row, user.email)
  },
  onPasswordRecovery(cb) { recovery = cb; if (recovering) cb(); return () => { recovery = () => {} } },
  async signUp(email, password, username) {
    const data = unwrap(await sb.auth.signUp({ email, password, options: { data: { username }, emailRedirectTo: location.origin } }))
    return data.session ? null : 'Проверьте почту и подтвердите регистрацию.'
  },
  async signIn(email, password) { unwrap(await sb.auth.signInWithPassword({ email, password })) },
  async signOut() { await sb.auth.signOut() },
  async resetPassword(email) {
    unwrap(await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset` }))
    return 'Письмо со ссылкой отправлено.'
  },
  async updatePassword(password) { unwrap(await sb.auth.updateUser({ password })); recovering = false },
  async updateProfile(patch) {
    unwrap(await sb.from('profiles').update(patch).eq('id', await uid()))
    return (await this.current())!
  },
  async listCases() { return unwrap<any[]>(await sb.from('cases').select('data').order('id')).map((r) => r.data) },
  async listStates() { return unwrap<any[]>(await sb.from('case_states').select('data').eq('user_id', await uid())).map((r) => r.data) },
  async saveState(state) { unwrap(await sb.from('case_states').upsert({ user_id: await uid(), case_id: state.caseId, data: state })) },
  async listResults() { return unwrap<any[]>(await sb.from('results').select('*').eq('user_id', await uid())).map(toResult) },
  async solve(caseId, answer) { return unwrap(await sb.rpc('solve_case', { p_case: caseId, p_answer: answer })) },
  async reveal(caseId) { return unwrap(await sb.rpc('reveal_case', { p_case: caseId })) },
  async leaderboard() { return unwrap(await sb.rpc('leaderboard')) },
  async stats() { return unwrap(await sb.rpc('platform_stats')) },
  async getSolution(id) { return unwrap<any>(await sb.from('case_solutions').select('data').eq('case_id', id).single()).data },
  async saveCase({ case: c, solution }) { unwrap(await sb.rpc('admin_save_case', { p_case: c, p_solution: solution })) },
  async deleteCase(id) { unwrap(await sb.from('cases').delete().eq('id', id)) },
  async listUsers() { return unwrap<any[]>(await sb.rpc('admin_users')).map((r) => toProfile(r)) },
  async updateUser(id, patch) { unwrap(await sb.rpc('admin_update_user', { p_id: id, p_role: patch.role ?? null, p_blocked: patch.blocked ?? null })) },
  async deleteUser(id) { unwrap(await sb.rpc('admin_delete_user', { p_id: id })) },
}
