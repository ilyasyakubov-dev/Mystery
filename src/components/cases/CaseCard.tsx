import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock, FileSearch, Heart } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cover } from '../../lib/art'
import type { Case } from '../../types'

export function CaseCard({ c }: { c: Case }) {
  const { statusOf, user, toggleFavorite } = useApp()
  const fav = user?.favorites.includes(c.id)
  return (
    <motion.article whileHover={{ y: -5 }} className="panel group relative overflow-hidden hover:border-accent/60">
      <Link to={`/cases/${c.id}`} className="block">
        <img src={c.cover || cover(c.id)} alt="" loading="lazy" className="aspect-[8/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        <div className="relative space-y-3 bg-card p-4">
          <div className="flex flex-wrap gap-2"><span className="chip !border-accent/60 !text-ink">{c.difficulty}</span><span className="chip">{c.category}</span><span className="chip">{statusOf(c.id)}</span></div>
          <h3 className="text-xl">{c.title}</h3>
          <p className="line-clamp-2 min-h-10 text-sm text-mute">{c.summary}</p>
          <div className="flex gap-4 text-xs text-mute"><span className="flex items-center gap-1"><FileSearch size={14} />Улик: {c.evidence.length}</span><span className="flex items-center gap-1"><Clock size={14} />≈ {c.minutes} мин</span></div>
        </div>
      </Link>
      <button onClick={() => toggleFavorite(c.id)} aria-label={fav ? 'Убрать из избранного' : 'В избранное'} aria-pressed={fav}
        className="absolute right-3 top-3 cursor-pointer rounded-full bg-bg/80 p-2 hover:bg-bg"><Heart size={18} className={fav ? 'fill-accent text-accent' : ''} /></button>
    </motion.article>
  )
}
export const CaseGrid = ({ cases }: { cases: Case[] }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cases.map((c) => <CaseCard key={c.id} c={c} />)}</div>
)
