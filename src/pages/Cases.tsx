import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { CaseGrid } from '../components/cases/CaseCard'
import { Empty, Page } from '../components/ui'

export default function Cases() {
  const { cases, statusOf } = useApp()
  const [params, setParams] = useSearchParams()
  const get = (k: string) => params.get(k) ?? ''
  const set = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p }, { replace: true })
  const q = get('q').toLowerCase()
  const list = cases.filter((c) =>
    `${c.title} ${c.summary} ${c.location}`.toLowerCase().includes(q)
    && (!get('difficulty') || c.difficulty === get('difficulty'))
    && (!get('category') || c.category === get('category'))
    && (!get('status') || statusOf(c.id) === get('status')))
  const filters: [string, string, string[]][] = [
    ['difficulty', 'Любая сложность', ['Easy', 'Medium', 'Hard']],
    ['category', 'Все категории', [...new Set(cases.map((c) => c.category))]],
    ['status', 'Любой статус', ['New', 'In Progress', 'Completed']],
  ]
  return (
    <Page title="Архив дел" sub={`Найдено: ${list.length}`}>
      <div className="mb-6 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="relative"><Search size={16} className="absolute left-3 top-2.5 text-mute" /><input aria-label="Поиск дел" className="field !pl-9" placeholder="Поиск по названию, сюжету, месту" value={get('q')} onChange={(e) => set('q', e.target.value)} /></label>
        {filters.map(([k, all, options]) => (
          <select key={k} aria-label={all} className="field" value={get(k)} onChange={(e) => set(k, e.target.value)}><option value="">{all}</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
        ))}
      </div>
      {list.length ? <CaseGrid cases={list} /> : <Empty text="Ничего не найдено."><button className="btn-ghost" onClick={() => setParams({})}>Сбросить фильтры</button></Empty>}
    </Page>
  )
}
