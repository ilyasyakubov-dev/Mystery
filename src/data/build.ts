import type { CaseBundle, Difficulty, EvidenceType } from '../types.ts'

type Q = [q: string, a: string, contradictsEvidence?: number, reveal?: string]
export interface Draft {
  id: string; title: string; category: string; difficulty: Difficulty; minutes: number; addedAt: string
  location: string; summary: string; story: string; situation: string
  timeline: [string, string][]
  suspects: [name: string, age: number, role: string, bio: string, motive: string, alibi: string, relations: string, questions: Q[]][]
  evidence: [type: EvidenceType, name: string, spot: string, desc: string, content: string][]
  culprit: number; motives: string[]; events: string[]; key: number[]; explanation: string
}

/** Детерминированное перемешивание, чтобы правильный вариант не стоял первым. */
function mix<T>(list: T[], seed: string): T[] {
  let h = 7
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0
    const j = (h >>> 16) % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  if (out.every((v, i) => v === list[i])) out.push(out.shift()!)
  return out
}

/** Номера подозреваемых и улик в черновике начинаются с 1. */
export function build(d: Draft): CaseBundle {
  const { culprit, motives, events, key, explanation, suspects, evidence, timeline, ...meta } = d
  return {
    case: {
      ...meta,
      timeline: timeline.map(([time, text]) => ({ time, text })),
      suspects: suspects.map(([name, age, role, bio, motive, alibi, relations, qs], i) => ({
        id: `s${i + 1}`, name, age, role, bio, motive, alibi, relations,
        questions: qs.map(([q, a, c, reveal], j) => ({ id: `s${i + 1}q${j + 1}`, q, a, ...(c ? { contradicts: `e${c}`, reveal } : {}) })),
      })),
      evidence: evidence.map(([type, name, spot, desc, content], i) => ({ id: `e${i + 1}`, type, name, spot, desc, content })),
      motiveOptions: mix(motives, d.id), eventOptions: mix(events, d.title), keyCount: key.length,
    },
    solution: { culprit: `s${culprit}`, motive: motives[0], events, evidence: key.map((n) => `e${n}`), explanation },
  }
}
