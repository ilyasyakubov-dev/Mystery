export type Difficulty = 'Easy' | 'Medium' | 'Hard'
export type CaseStatus = 'New' | 'In Progress' | 'Completed'
export type EvidenceType = 'photo' | 'document' | 'letter' | 'record' | 'item'

export interface Question { id: string; q: string; a: string; contradicts?: string; reveal?: string }
export interface Suspect { id: string; name: string; age: number; role: string; bio: string; motive: string; alibi: string; relations: string; image?: string; questions: Question[] }
export interface Evidence { id: string; type: EvidenceType; name: string; spot: string; desc: string; content: string; image?: string }
export interface TimelineEvent { time: string; text: string }
export interface Case {
  id: string; title: string; category: string; difficulty: Difficulty; minutes: number; addedAt: string
  location: string; summary: string; story: string; situation: string; cover?: string
  timeline: TimelineEvent[]; suspects: Suspect[]; evidence: Evidence[]
  motiveOptions: string[]; eventOptions: string[]; keyCount: number
}
export interface Solution { culprit: string; motive: string; events: string[]; evidence: string[]; explanation: string }
export interface CaseBundle { case: Case; solution: Solution }

export interface BoardCard { id: string; kind: 'evidence' | 'suspect' | 'note' | 'theory'; ref?: string; text?: string; x: number; y: number }
export interface CaseState { caseId: string; found: string[]; asked: string[]; exposed: string[]; cards: BoardCard[]; links: [string, string][]; updatedAt: string }

export interface Answer { culprit: string; motive: string; events: string[]; evidence: string[]; explanation: string }
export interface Breakdown { culprit: boolean; motive: boolean; events: number; evidence: number }
export interface CaseResult { caseId: string; attempts: number; bestScore: number; solved: boolean; revealed: boolean; xp: number; updatedAt: string }
export interface Verdict { score: number; solved: boolean; xpGained: number; breakdown: Breakdown; solution?: Solution }

export interface Note { id: string; title: string; text: string; date: string; read: boolean; link?: string }
export interface Prefs { notifications: boolean; reducedMotion: boolean; publicProfile: boolean }
export interface Profile {
  id: string; username: string; email: string; avatar: string; bio: string; role: 'user' | 'admin'; blocked: boolean
  xp: number; favorites: string[]; prefs: Prefs; notes: Note[]; createdAt: string
}
export interface LeaderRow { id: string; username: string; avatar: string; xp: number; solved: number; rating: number }
export interface PlatformStats { cases: number; users: number; solved: number; attempts: number }
