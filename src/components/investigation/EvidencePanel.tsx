import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pin, Search } from 'lucide-react'
import { evidenceArt } from '../../lib/art'
import type { Case, CaseState, Evidence } from '../../types'
import { Modal } from '../ui/Modal'
import { addCard } from './boardUtils'

export const typeName = { photo: 'Фотография', document: 'Документ', letter: 'Письмо', record: 'Запись', item: 'Предмет' }

export function EvidencePanel({ c, state, save }: { c: Case; state: CaseState; save(s: CaseState): void }) {
  const [open, setOpen] = useState<Evidence | null>(null)
  const art = (e: Evidence) => e.image || evidenceArt(e.type, c.id + e.id)
  const onBoard = (id: string) => state.cards.some((x) => x.kind === 'evidence' && x.ref === id)
  const inspect = (e: Evidence) => { if (!state.found.includes(e.id)) save({ ...state, found: [...state.found, e.id] }); setOpen(e) }
  const found = c.evidence.filter((e) => state.found.includes(e.id)).length
  return (
    <>
      <p className="mb-4 text-sm text-mute">Осматривайте места, чтобы найти улики. Найдено: {found} из {c.evidence.length}</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.evidence.map((e) => state.found.includes(e.id) ? (
          <motion.button layout initial={{ rotateY: 60, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} key={e.id} onClick={() => setOpen(e)} className="panel cursor-pointer overflow-hidden text-left hover:border-accent/60">
            <img src={art(e)} alt={e.name} className="aspect-[8/5] w-full object-cover" />
            <div className="p-3"><span className="chip">{typeName[e.type]}</span><h3 className="mt-2 text-lg">{e.name}</h3>{onBoard(e.id) && <p className="text-xs text-accent">На доске</p>}</div>
          </motion.button>
        ) : (
          <button key={e.id} onClick={() => inspect(e)} className="panel flex min-h-44 cursor-pointer flex-col items-center justify-center gap-3 border-dashed p-4 text-center hover:border-accent">
            <Search className="text-accent" /><span>{e.spot}</span><span className="text-xs text-mute">Осмотреть</span>
          </button>
        ))}
      </div>
      {open && <Modal title={open.name} onClose={() => setOpen(null)}>
        <img src={art(open)} alt={open.name} className="mb-4 w-full rounded-lg" />
        <p className="text-sm text-mute">{typeName[open.type]} · {open.spot}. {open.desc}</p>
        <blockquote className="my-4 rounded-lg bg-[#e6e0cf] p-4 font-type text-[#1d1b16]">{open.content}</blockquote>
        <button className="btn-primary" disabled={onBoard(open.id)} onClick={() => save(addCard(state, { kind: 'evidence', ref: open.id }))}>
          <Pin size={16} />{onBoard(open.id) ? 'Уже на доске' : 'Добавить на доску'}</button>
      </Modal>}
    </>
  )
}
