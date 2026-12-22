import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle } from 'lucide-react'
import { portrait } from '../../lib/art'
import type { Case, CaseState, Question } from '../../types'

export function Interrogation({ c, state, save, suspectId, onSelect }: { c: Case; state: CaseState; save(s: CaseState): void; suspectId: string; onSelect(id: string): void }) {
  const s = c.suspects.find((x) => x.id === suspectId) ?? c.suspects[0]
  const [miss, setMiss] = useState<string | null>(null)
  if (!s) return null
  const key = (q: Question) => `${s.id}:${q.id}`
  const asked = state.asked.filter((k) => k.startsWith(`${s.id}:`)).map((k) => s.questions.find((q) => key(q) === k)).filter((q): q is Question => !!q)
  const present = (q: Question, evidenceId: string) => {
    if (!evidenceId) return
    if (q.contradicts === evidenceId) { setMiss(null); save({ ...state, exposed: [...state.exposed, key(q)] }) }
    else setMiss(q.id)
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <div className="flex gap-2 overflow-x-auto lg:flex-col">
        {c.suspects.map((x) => (
          <button key={x.id} onClick={() => onSelect(x.id)} className={`panel flex min-w-40 cursor-pointer items-center gap-2 p-2 text-left ${x.id === s.id ? '!border-accent' : ''}`}>
            <img src={x.image || portrait(c.id + x.name)} alt="" className="h-10 w-10 rounded-full" /><span className="text-sm">{x.name}</span>
          </button>
        ))}
      </div>
      <div className="panel space-y-4 p-4">
        {!asked.length && <p className="text-mute">Выберите вопрос. Если ответ кажется ложным, предъявите найденную улику.</p>}
        {asked.map((q) => (
          <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
            <p className="ml-auto w-fit max-w-[85%] rounded-lg bg-panel px-3 py-2 text-sm">{q.q}</p>
            <p className="w-fit max-w-[85%] rounded-lg border border-line px-3 py-2 font-type">{q.a}</p>
            {state.exposed.includes(key(q)) ? (
              <div className="max-w-[85%] rounded-lg border border-accent bg-accent/10 px-3 py-2"><p className="flex items-center gap-2 text-xs uppercase tracking-widest text-accent"><AlertTriangle size={14} />Противоречие вскрыто</p><p className="mt-1 font-type">{q.reveal}</p></div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <select aria-label={`Предъявить улику: ${q.q}`} className="field !w-auto !py-1 text-xs" value="" onChange={(e) => present(q, e.target.value)}>
                  <option value="">Предъявить улику…</option>
                  {c.evidence.filter((e) => state.found.includes(e.id)).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                {miss === q.id && <span className="text-xs text-mute">«И что это доказывает?»</span>}
              </div>
            )}
          </motion.div>
        ))}
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          {s.questions.filter((q) => !state.asked.includes(key(q))).map((q) => (
            <button key={q.id} className="btn-ghost !justify-start text-left" onClick={() => save({ ...state, asked: [...state.asked, key(q)] })}>{q.q}</button>
          ))}
          {asked.length === s.questions.length && <p className="text-sm text-mute">Все вопросы заданы.</p>}
        </div>
      </div>
    </div>
  )
}
