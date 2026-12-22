import { useRef, useState, type PointerEvent } from 'react'
import { Lightbulb, Link2, StickyNote, Trash2, Unlink } from 'lucide-react'
import { evidenceArt, portrait } from '../../lib/art'
import type { BoardCard, Case, CaseState } from '../../types'
import { addCard, BOARD } from './boardUtils'

export function Board({ c, state, save }: { c: Case; state: CaseState; save(s: CaseState): void }) {
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; x: number; y: number } | null>(null)
  const [linking, setLinking] = useState(false)
  const [first, setFirst] = useState<string | null>(null)
  const canvas = useRef<HTMLDivElement>(null)

  const pos = (card: BoardCard) => (drag?.id === card.id ? drag : card)
  const point = (e: PointerEvent) => { const r = canvas.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v))

  const down = (e: PointerEvent, card: BoardCard) => {
    if (linking) {
      if (!first) return setFirst(card.id)
      if (first !== card.id && !state.links.some(([a, b]) => (a === first && b === card.id) || (b === first && a === card.id)))
        save({ ...state, links: [...state.links, [first, card.id]] })
      return setFirst(null)
    }
    if ((e.target as HTMLElement).closest('textarea,button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = point(e)
    setDrag({ id: card.id, dx: p.x - card.x, dy: p.y - card.y, x: card.x, y: card.y })
  }
  const move = (e: PointerEvent) => {
    if (!drag) return
    const p = point(e)
    setDrag({ ...drag, x: clamp(p.x - drag.dx, BOARD.w - BOARD.cw), y: clamp(p.y - drag.dy, BOARD.h - BOARD.ch) })
  }
  const up = () => {
    if (!drag) return
    save({ ...state, cards: state.cards.map((x) => (x.id === drag.id ? { ...x, x: drag.x, y: drag.y } : x)) })
    setDrag(null)
  }
  const remove = (id: string) => save({ ...state, cards: state.cards.filter((x) => x.id !== id), links: state.links.filter((l) => !l.includes(id)) })

  const body = (card: BoardCard) => {
    if (card.kind === 'note' || card.kind === 'theory')
      return <textarea defaultValue={card.text} aria-label={card.kind === 'note' ? 'Заметка' : 'Версия'} placeholder={card.kind === 'note' ? 'Заметка…' : 'Моя версия событий…'}
        onBlur={(e) => e.target.value !== card.text && save({ ...state, cards: state.cards.map((x) => (x.id === card.id ? { ...x, text: e.target.value } : x)) })}
        className="h-20 w-full resize-none bg-transparent font-type text-sm outline-none" />
    const ev = card.kind === 'evidence' ? c.evidence.find((x) => x.id === card.ref) : undefined
    const sus = card.kind === 'suspect' ? c.suspects.find((x) => x.id === card.ref) : undefined
    const src = ev ? ev.image || evidenceArt(ev.type, c.id + ev.id) : sus ? sus.image || portrait(c.id + sus.name) : ''
    return <div className="pointer-events-none flex gap-2">{src && <img src={src} alt="" className="h-16 w-16 rounded object-cover" />}<span className="text-sm leading-tight">{ev?.name ?? sus?.name ?? 'Удалённый материал'}</span></div>
  }
  const center = (id: string) => { const card = state.cards.find((x) => x.id === id); if (!card) return null; const p = pos(card); return { x: p.x + BOARD.cw / 2, y: p.y + BOARD.ch / 2 } }
  const style = { evidence: 'bg-panel', suspect: 'bg-[#2a2030]', note: 'bg-[#3a3424]', theory: 'bg-[#3a2024]' }
  const label = { evidence: 'Улика', suspect: 'Подозреваемый', note: 'Заметка', theory: 'Версия' }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <button className="btn-ghost" onClick={() => save(addCard(state, { kind: 'note', text: '' }))}><StickyNote size={16} />Заметка</button>
        <button className="btn-ghost" onClick={() => save(addCard(state, { kind: 'theory', text: '' }))}><Lightbulb size={16} />Версия</button>
        <button className={linking ? 'btn-primary' : 'btn-ghost'} aria-pressed={linking} onClick={() => { setLinking(!linking); setFirst(null) }}><Link2 size={16} />{linking ? 'Готово' : 'Соединить'}</button>
        <button className="btn-ghost" disabled={!state.links.length} onClick={() => save({ ...state, links: state.links.slice(0, -1) })}><Unlink size={16} />Убрать связь</button>
        <select aria-label="Добавить на доску" className="field !w-auto" value="" onChange={(e) => { const [kind, ref] = e.target.value.split(':'); save(addCard(state, { kind: kind as 'evidence', ref })) }}>
          <option value="">+ Улика или подозреваемый</option>
          {c.evidence.filter((e) => state.found.includes(e.id) && !state.cards.some((x) => x.kind === 'evidence' && x.ref === e.id)).map((e) => <option key={e.id} value={`evidence:${e.id}`}>{e.name}</option>)}
          {c.suspects.filter((s) => !state.cards.some((x) => x.kind === 'suspect' && x.ref === s.id)).map((s) => <option key={s.id} value={`suspect:${s.id}`}>{s.name}</option>)}
        </select>
      </div>
      {linking && <p className="mb-2 text-sm text-accent">{first ? 'Выберите вторую карточку' : 'Выберите первую карточку'}</p>}
      <div className="panel overflow-auto" style={{ maxHeight: '70vh' }}>
        <div ref={canvas} className="relative bg-[radial-gradient(#2a3142_1px,transparent_1px)] [background-size:24px_24px]" style={{ width: BOARD.w, height: BOARD.h }}>
          <svg className="pointer-events-none absolute inset-0" width={BOARD.w} height={BOARD.h}>
            {state.links.map(([a, b]) => { const p = center(a), q = center(b); return p && q && <line key={a + b} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#C83B3B" strokeWidth="2" /> })}
          </svg>
          {!state.cards.length && <p className="p-8 text-mute">Доска пуста. Добавьте улики, подозреваемых или заметки.</p>}
          {state.cards.map((card) => (
            <div key={card.id} data-card={card.kind} onPointerDown={(e) => down(e, card)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              className={`absolute touch-none select-none rounded-lg border p-2 shadow-lg ${style[card.kind]} ${first === card.id ? 'border-accent ring-2 ring-accent' : 'border-line'} ${linking ? 'cursor-crosshair' : 'cursor-grab'}`}
              style={{ left: pos(card).x, top: pos(card).y, width: BOARD.cw, height: BOARD.ch }}>
              <div className="mb-1 flex justify-between text-[10px] uppercase tracking-widest text-mute">{label[card.kind]}
                <button onClick={() => remove(card.id)} aria-label="Убрать с доски" className="cursor-pointer"><Trash2 size={12} /></button></div>
              <div className="h-[72px] overflow-hidden">{body(card)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
