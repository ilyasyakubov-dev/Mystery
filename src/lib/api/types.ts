import type { Answer, Case, CaseBundle, CaseResult, CaseState, LeaderRow, PlatformStats, Profile, Solution, Verdict } from '../../types'

export interface Api {
  mode: 'demo' | 'supabase'
  current(): Promise<Profile | null>
  onPasswordRecovery(cb: () => void): () => void
  signUp(email: string, password: string, username: string): Promise<string | null>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  resetPassword(email: string, newPassword?: string): Promise<string>
  updatePassword(password: string): Promise<void>
  updateProfile(patch: Partial<Pick<Profile, 'username' | 'avatar' | 'bio' | 'favorites' | 'prefs' | 'notes'>>): Promise<Profile>
  listCases(): Promise<Case[]>
  listStates(): Promise<CaseState[]>
  saveState(state: CaseState): Promise<void>
  listResults(): Promise<CaseResult[]>
  solve(caseId: string, answer: Answer): Promise<Verdict>
  reveal(caseId: string): Promise<Solution>
  leaderboard(): Promise<LeaderRow[]>
  stats(): Promise<PlatformStats>
  getSolution(caseId: string): Promise<Solution>
  saveCase(bundle: CaseBundle): Promise<void>
  deleteCase(id: string): Promise<void>
  listUsers(): Promise<Profile[]>
  updateUser(id: string, patch: Partial<Pick<Profile, 'role' | 'blocked'>>): Promise<void>
  deleteUser(id: string): Promise<void>
}
