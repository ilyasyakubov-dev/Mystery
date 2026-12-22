import { useEffect, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'

export function Modal({ title, onClose, children }: { title: string; onClose(): void; children: ReactNode }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3" onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()} className="panel max-h-[92vh] w-full max-w-2xl overflow-y-auto !bg-card p-5">
        <div className="mb-4 flex items-start justify-between gap-4"><h2 className="text-2xl">{title}</h2>
          <button onClick={onClose} aria-label="Закрыть" className="cursor-pointer text-mute hover:text-ink"><X /></button></div>
        {children}
      </motion.div>
    </div>
  )
}
