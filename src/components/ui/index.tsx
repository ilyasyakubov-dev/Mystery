import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { portrait } from '../../lib/art'

export const Reveal = ({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay, duration: 0.4 }}>{children}</motion.div>
)
export const Page = ({ title, sub, children, actions }: { title: string; sub?: string; children: ReactNode; actions?: ReactNode }) => (
  <motion.main initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-6xl px-4 py-10">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl md:text-4xl">{title}</h1>{sub && <p className="mt-2 text-mute">{sub}</p>}</div>
      {actions}
    </div>
    {children}
  </motion.main>
)
export const Stat = ({ value, label }: { value: ReactNode; label: string }) => (
  <div className="panel p-5 text-center"><div className="font-display text-3xl">{value}</div><div className="mt-1 text-xs uppercase tracking-widest text-mute">{label}</div></div>
)
export const Avatar = ({ seed, size = 40 }: { seed: string; size?: number }) => (
  <img src={seed.startsWith('https://') ? seed : portrait(seed)} width={size} height={size} alt="" className="shrink-0 rounded-full border border-line object-cover" style={{ width: size, height: size }} />
)
export const Empty = ({ text, children }: { text: string; children?: ReactNode }) => (
  <div className="panel p-10 text-center text-mute"><p>{text}</p>{children && <div className="mt-4">{children}</div>}</div>
)
