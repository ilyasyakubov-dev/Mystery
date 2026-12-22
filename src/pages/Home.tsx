import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { cover } from '../lib/art'
import type { PlatformStats } from '../types'
import { CaseGrid } from '../components/cases/CaseCard'
import { Reveal, Stat } from '../components/ui'

const Heading = ({ text }: { text: string }) => (
  <div className="mb-6 flex items-end justify-between"><h2 className="text-2xl md:text-3xl">{text}</h2><Link to="/cases" className="text-sm text-accent">Все дела</Link></div>
)

export default function Home() {
  const { cases } = useApp()
  const [stats, setStats] = useState<PlatformStats>()
  useEffect(() => { api.stats().then(setStats).catch(() => {}) }, [])
  const popularIds = ['lighthouse', 'express', 'clock']
  const popular = [...cases].sort((a, b) => Number(popularIds.includes(b.id)) - Number(popularIds.includes(a.id))).slice(0, 3)
  const latest = [...cases].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 3)
  return (
    <main>
      <section className="relative overflow-hidden border-b border-line/60">
        <img src={cover('lighthouse')} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/85 to-bg/30" />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="relative mx-auto max-w-6xl px-4 py-24 md:py-36">
          <p className="mb-4 font-type text-sm uppercase tracking-[0.3em] text-accent">Совершенно секретно</p>
          <h1 className="max-w-3xl text-5xl font-bold leading-[1.05] md:text-7xl">EVERY SECRET HAS A STORY</h1>
          <p className="mt-6 max-w-xl text-lg text-mute">Ищите улики, допрашивайте подозреваемых, ловите их на лжи и восстанавливайте картину преступления.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/cases" className="btn-primary !px-6 !py-3">Start Investigation <ArrowRight size={18} /></Link><Link to="/about" className="btn-ghost !px-6 !py-3">Как играть</Link></div>
        </motion.div>
      </section>
      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-14">
        <Reveal><Heading text="Популярные расследования" /><CaseGrid cases={popular} /></Reveal>
        <Reveal><Heading text="Последние добавленные дела" /><CaseGrid cases={latest} /></Reveal>
        {stats && <Reveal className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat value={stats.cases} label="Дел в архиве" /><Stat value={stats.users} label="Детективов" /><Stat value={stats.solved} label="Раскрыто" /><Stat value={stats.attempts} label="Версий выдвинуто" />
        </Reveal>}
      </div>
    </main>
  )
}
