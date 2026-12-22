import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CaseGrid } from '../components/cases/CaseCard'
import { Empty, Page } from '../components/ui'

export default function Favorites() {
  const { cases, user } = useApp()
  const list = cases.filter((c) => user?.favorites.includes(c.id))
  return <Page title="Избранные расследования">{list.length ? <CaseGrid cases={list} /> : <Empty text="Пока пусто. Нажмите на сердце у любого дела."><Link to="/cases" className="btn-primary">К архиву</Link></Empty>}</Page>
}
