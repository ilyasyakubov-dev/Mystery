import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import { level } from '../lib/progression'
import type { LeaderRow } from '../types'
import { Avatar, Empty, Page } from '../components/ui'

export default function Leaderboard() {
  const { user, toast } = useApp()
  const [rows, setRows] = useState<LeaderRow[]>()
  const [sort, setSort] = useState<'rating' | 'solved' | 'xp'>('rating')
  useEffect(() => { api.leaderboard().then(setRows).catch((e) => toast(e.message)) }, [toast])
  const list = [...(rows ?? [])].sort((a, b) => b[sort] - a[sort])
  return (
    <Page title="Таблица лидеров" actions={<select aria-label="Сортировка" className="field !w-auto" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="rating">По рейтингу</option><option value="solved">По раскрытым делам</option><option value="xp">По опыту</option></select>}>
      {!rows ? <Empty text="Загрузка…" /> : !list.length ? <Empty text="Пока нет участников." /> : (
        <ol className="space-y-2">{list.map((r, i) => (
          <li key={r.id} className={`panel flex items-center gap-3 p-3 ${r.id === user?.id ? '!border-accent' : ''}`}>
            <span className="w-8 text-center font-display text-xl">{i + 1}</span><Avatar seed={r.avatar} />
            <div className="min-w-0 flex-1"><div className="truncate font-semibold">{r.username}</div><div className="text-xs text-mute">Уровень {level(r.xp)} · дел: {r.solved}</div></div>
            <div className="text-right"><div className="font-display text-xl">{r.rating}</div><div className="text-xs text-mute">{r.xp} XP</div></div>
          </li>))}</ol>
      )}
    </Page>
  )
}
