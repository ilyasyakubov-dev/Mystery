import { Link } from 'react-router-dom'
import { Empty, Page } from '../components/ui'
export default function NotFound() { return <Page title="404 — след потерян"><Empty text="Такой страницы нет."><Link to="/" className="btn-primary">На главную</Link></Empty></Page> }
