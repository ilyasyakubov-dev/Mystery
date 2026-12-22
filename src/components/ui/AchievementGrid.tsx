import { Award, Lock } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { achievements } from '../../lib/progression'

export function AchievementGrid() {
  const { results, states, cases, user } = useApp()
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {achievements(results, states, cases, user?.favorites ?? []).map((a) => (
        <div key={a.id} className={`panel flex gap-3 p-4 ${a.done ? '!border-accent/70' : 'opacity-60'}`}>
          {a.done ? <Award className="shrink-0 text-accent" /> : <Lock className="shrink-0 text-mute" />}
          <div><h3>{a.title}</h3><p className="text-sm text-mute">{a.text}</p><p className="text-xs">{a.progress}</p></div>
        </div>
      ))}
    </div>
  )
}
