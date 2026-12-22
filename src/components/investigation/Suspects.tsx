import { MessageSquare } from 'lucide-react'
import { portrait } from '../../lib/art'
import type { Case } from '../../types'

export function Suspects({ c, onTalk }: { c: Case; onTalk(id: string): void }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {c.suspects.map((s) => (
        <article key={s.id} className="panel overflow-hidden">
          <img src={s.image || portrait(c.id + s.name)} alt={s.name} className="aspect-square max-h-64 w-full object-cover" />
          <div className="space-y-3 p-4">
            <div><h3 className="text-xl">{s.name}, {s.age}</h3><p className="text-sm text-accent">{s.role}</p></div>
            {([['Биография', s.bio], ['Возможный мотив', s.motive], ['Алиби', s.alibi], ['Отношения', s.relations]] as const).map(([k, v]) => (
              <div key={k}><span className="label">{k}</span><p className="text-sm">{v}</p></div>
            ))}
            <button className="btn-ghost w-full" onClick={() => onTalk(s.id)}><MessageSquare size={16} />Допросить</button>
          </div>
        </article>
      ))}
    </div>
  )
}
