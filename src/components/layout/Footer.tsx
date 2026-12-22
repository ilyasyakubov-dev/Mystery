import { Link } from 'react-router-dom'
import { Logo } from './Logo'
export function Footer() {
  return (
    <footer className="mt-16 border-t border-line/60 bg-card/50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div><Logo /><p className="mt-3 text-sm text-mute">Вымышленные дела. Настоящая дедукция.</p></div>
        <div className="flex flex-col gap-2 text-sm text-mute"><Link to="/cases">Все расследования</Link><Link to="/daily">Дело дня</Link><Link to="/leaderboard">Таблица лидеров</Link></div>
        <div className="flex flex-col gap-2 text-sm text-mute"><Link to="/about">Как играть</Link><Link to="/profile">Личный кабинет</Link><Link to="/forgot">Восстановить доступ</Link></div>
      </div>
      <p className="border-t border-line/60 py-4 text-center text-xs text-mute">© 2026 MYSTERY. Все персонажи и события вымышлены.</p>
    </footer>
  )
}
