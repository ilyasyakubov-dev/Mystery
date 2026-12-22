import type { Answer, Breakdown, Difficulty, Solution } from '../types.ts'

export const BASE_XP: Record<Difficulty, number> = { Easy: 100, Medium: 200, Hard: 350 }

/** Та же формула продублирована в SQL-функции solve_case. */
export function score(a: Answer, s: Solution) {
  const b: Breakdown = {
    culprit: a.culprit === s.culprit,
    motive: a.motive === s.motive,
    events: s.events.filter((e, i) => a.events[i] === e).length,
    evidence: s.evidence.filter((e) => a.evidence.includes(e)).length,
  }
  const total = (b.culprit ? 40 : 0) + (b.motive ? 20 : 0)
    + Math.round((b.events / s.events.length) * 20) + Math.round((b.evidence / s.evidence.length) * 20)
  return { score: total, solved: b.culprit && total >= 70, breakdown: b }
}

export const xpFor = (d: Difficulty, total: number, attempt: number) =>
  Math.round((BASE_XP[d] * total * Math.max(0.4, 1 - (attempt - 1) * 0.2)) / 100)
