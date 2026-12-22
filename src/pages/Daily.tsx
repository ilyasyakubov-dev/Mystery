import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { cover } from '../lib/art'
import { dailyCase } from '../lib/progression'
import { Empty, Page } from '../components/ui'

export default function Daily() {
  const { cases } = useApp()
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const c = dailyCase(cases)
  const left = 864e5 - (now % 864e5)
  const time = [left / 36e5, (left / 6e4) % 60, (left / 1e3) % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':')
  return (
    <Page title="Ежедневное загадочное дело" sub={`Следующее через ${time}`}>
      {!c ? <Empty text="В архиве пока нет дел." /> : (
        <div className="panel grid overflow-hidden md:grid-cols-2">
          <img src={c.cover || cover(c.id)} alt="" className="h-full w-full object-cover" />
          <div className="space-y-4 p-6"><span className="chip">{c.difficulty} · {c.category}</span><h2 className="text-3xl">{c.title}</h2><p className="text-mute">{c.story}</p>
            <Link to={`/cases/${c.id}`} className="btn-primary">Start Investigation</Link></div>
        </div>
      )}
    </Page>
  )
}
