import { useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, CheckCircle2, XCircle } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/api'
import type { Case, CaseState, Solution, Verdict } from '../../types'
import { Modal } from '../ui/Modal'

export function SolveForm({ c, state, onClose }: { c: Case; state: CaseState; onClose(): void }) {
  const { results, checkProgress, toast } = useApp()
  const [culprit, setCulprit] = useState('')
  const [motive, setMotive] = useState('')
  const [events, setEvents] = useState(c.eventOptions)
  const [evidence, setEvidence] = useState<string[]>([])
  const [explanation, setExplanation] = useState('')
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [solution, setSolution] = useState<Solution | null>(null)
  const [busy, setBusy] = useState(false)
  const found = c.evidence.filter((e) => state.found.includes(e.id))
  const revealed = results.find((r) => r.caseId === c.id)?.revealed

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    try { await fn() } catch (e) { toast((e as Error).message) } finally { setBusy(false) }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    void run(async () => {
      const v = await api.solve(c.id, { culprit, motive, events, evidence, explanation })
      setVerdict(v); setSolution(v.solution ?? null); await checkProgress()
    })
  }
  const shift = (i: number, d: number) => setEvents((list) => { const n = [...list];[n[i], n[i + d]] = [n[i + d], n[i]]; return n })
  const Mark = ({ ok, text }: { ok: boolean; text: string }) => <li className="flex items-center gap-2">{ok ? <CheckCircle2 size={16} className="text-emerald-400" /> : <XCircle size={16} className="text-accent" />}{text}</li>

  return (
    <Modal title={verdict ? (verdict.solved ? 'Дело раскрыто' : 'Версия не подтвердилась') : 'Solve Case'} onClose={onClose}>
      {!verdict ? (
        <form onSubmit={submit} className="space-y-5">
          {revealed && <p className="text-sm text-accent">Решение уже открыто — опыт за это дело не начисляется.</p>}
          <label className="block"><span className="label">Преступник</span>
            <select required className="field" value={culprit} onChange={(e) => setCulprit(e.target.value)}><option value="">Выберите…</option>{c.suspects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label className="block"><span className="label">Мотив</span>
            <select required className="field" value={motive} onChange={(e) => setMotive(e.target.value)}><option value="">Выберите…</option>{c.motiveOptions.map((m) => <option key={m}>{m}</option>)}</select></label>
          <div><span className="label">Расставьте события по порядку</span>
            <ol className="space-y-2">{events.map((ev, i) => (
              <li key={ev} className="flex items-center gap-2 rounded-lg bg-panel p-2 text-sm"><span className="text-accent">{i + 1}</span><span className="flex-1">{ev}</span>
                <button type="button" aria-label={`Выше: ${ev}`} disabled={!i} onClick={() => shift(i, -1)} className="cursor-pointer p-1 disabled:opacity-30"><ArrowUp size={16} /></button>
                <button type="button" aria-label={`Ниже: ${ev}`} disabled={i === events.length - 1} onClick={() => shift(i, 1)} className="cursor-pointer p-1 disabled:opacity-30"><ArrowDown size={16} /></button></li>))}</ol></div>
          <label className="block"><span className="label">Объясните, как всё было</span>
            <textarea required minLength={20} rows={3} className="field" value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Минимум 20 символов" /></label>
          <fieldset><legend className="label">Главные доказательства: {evidence.length} из {c.keyCount}</legend>
            {found.length < c.keyCount && <p className="text-sm text-accent">Найдите хотя бы {c.keyCount} улики на вкладке «Улики».</p>}
            <div className="grid gap-2 sm:grid-cols-2">{found.map((e) => (
              <label key={e.id} className="flex items-center gap-2 rounded-lg bg-panel p-2 text-sm"><input type="checkbox" className="accent-[#C83B3B]" checked={evidence.includes(e.id)}
                disabled={!evidence.includes(e.id) && evidence.length >= c.keyCount}
                onChange={(x) => setEvidence(x.target.checked ? [...evidence, e.id] : evidence.filter((id) => id !== e.id))} />{e.name}</label>))}</div></fieldset>
          <button className="btn-primary w-full" disabled={busy || evidence.length !== c.keyCount}>Отправить версию</button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="text-center"><div className="font-display text-6xl">{verdict.score}<span className="text-2xl text-mute">/100</span></div>
            <p className="text-accent">{verdict.score === 100 ? 'Блестящее расследование' : verdict.solved ? 'Хорошая работа' : 'Нужно ещё подумать'}{verdict.xpGained > 0 && ` · +${verdict.xpGained} XP`}</p></div>
          <ul className="space-y-1 text-sm">
            <Mark ok={verdict.breakdown.culprit} text="Преступник" /><Mark ok={verdict.breakdown.motive} text="Мотив" />
            <Mark ok={verdict.breakdown.events === c.eventOptions.length} text={`Последовательность: ${verdict.breakdown.events} из ${c.eventOptions.length}`} />
            <Mark ok={verdict.breakdown.evidence === c.keyCount} text={`Доказательства: ${verdict.breakdown.evidence} из ${c.keyCount}`} />
          </ul>
          {solution ? (
            <div className="rounded-lg bg-panel p-4 text-sm"><h3 className="mb-2 text-lg">Правильное решение</h3>
              <p><b>{c.suspects.find((s) => s.id === solution.culprit)?.name}</b>. {solution.motive}.</p>
              <p className="mt-2 text-mute">{solution.explanation}</p>
              <ol className="mt-2 list-decimal pl-5 text-mute">{solution.events.map((e) => <li key={e}>{e}</li>)}</ol>
              <p className="mt-2 text-mute">Улики: {solution.evidence.map((id) => c.evidence.find((e) => e.id === id)?.name).join(', ')}</p></div>
          ) : (
            <div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => setVerdict(null)}>Попробовать снова</button>
              <button className="btn-ghost" disabled={busy} onClick={() => confirm('Открыть решение? Опыт за это дело будет потерян.') && void run(async () => { setSolution(await api.reveal(c.id)); await checkProgress() })}>Показать решение</button></div>
          )}
        </div>
      )}
    </Modal>
  )
}
