import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Gavel, Heart } from 'lucide-react'
import { emptyState, useApp } from '../context/AppContext'
import type { CaseState } from '../types'
import { Board } from '../components/investigation/Board'
import { EvidencePanel } from '../components/investigation/EvidencePanel'
import { Interrogation } from '../components/investigation/Interrogation'
import { Overview } from '../components/investigation/Overview'
import { SolveForm } from '../components/investigation/SolveForm'
import { Suspects } from '../components/investigation/Suspects'
import { Empty, Page } from '../components/ui'

const tabs = [['overview', 'Дело'], ['evidence', 'Улики'], ['board', 'Доска'], ['suspects', 'Подозреваемые'], ['interrogation', 'Допросы']]

export default function CaseRoom() {
  const { id = '' } = useParams()
  const { cases, states, user, statusOf, toggleFavorite, saveState, checkProgress } = useApp()
  const [params, setParams] = useSearchParams()
  const [solving, setSolving] = useState(false)
  const c = cases.find((x) => x.id === id)
  if (!c) return <Page title="Дело не найдено"><Empty text="Возможно, оно удалено из архива."><Link to="/cases" className="btn-primary">К архиву</Link></Empty></Page>
  const tab = params.get('tab') ?? 'overview'
  const state = states.find((s) => s.caseId === id) ?? emptyState(id)
  const save = (next: CaseState) => {
    saveState(next)
    if (next.found !== state.found || next.exposed !== state.exposed || next.links !== state.links) setTimeout(() => void checkProgress().catch(() => {}), 0)
  }
  const fav = user?.favorites.includes(id)
  return (
    <Page title={c.title} sub={`${c.location} · ${c.difficulty} · ${statusOf(id)} · ≈ ${c.minutes} мин`} actions={
      <div className="flex gap-2"><button className="btn-ghost" onClick={() => toggleFavorite(id)} aria-pressed={fav}><Heart size={16} className={fav ? 'fill-accent text-accent' : ''} />{fav ? 'В избранном' : 'В избранное'}</button>
        <button className="btn-primary" onClick={() => setSolving(true)}><Gavel size={16} />Solve Case</button></div>}>
      <div role="tablist" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map(([key, label]) => <button key={key} role="tab" aria-selected={tab === key} onClick={() => setParams({ tab: key })}
          className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-2 text-sm ${tab === key ? 'border-accent' : 'border-transparent text-mute'}`}>{label}</button>)}
      </div>
      {tab === 'overview' && <Overview c={c} />}
      {tab === 'evidence' && <EvidencePanel c={c} state={state} save={save} />}
      {tab === 'board' && <Board c={c} state={state} save={save} />}
      {tab === 'suspects' && <Suspects c={c} onTalk={(s) => setParams({ tab: 'interrogation', s })} />}
      {tab === 'interrogation' && <Interrogation c={c} state={state} save={save} suspectId={params.get('s') ?? ''} onSelect={(s) => setParams({ tab: 'interrogation', s })} />}
      {solving && <SolveForm c={c} state={state} onClose={() => setSolving(false)} />}
    </Page>
  )
}
