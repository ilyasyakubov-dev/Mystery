import { Link } from 'react-router-dom'
import { Page, Reveal } from '../components/ui'
const steps = [['Изучите дело', 'История, обстановка и хронология.'], ['Найдите улики', 'Осматривайте места и читайте документы.'], ['Постройте доску', 'Перетаскивайте карточки, соединяйте их и записывайте версии.'], ['Допросите', 'Поймайте на лжи, предъявив нужную улику.'], ['Solve Case', 'Назовите виновного, мотив, порядок событий и доказательства. Для раскрытия нужен верный преступник и от 70 баллов.']]
export default function About() {
  return <Page title="Как играть"><div className="space-y-3">{steps.map(([h, t], i) => <Reveal key={h} delay={i * 0.05} className="panel flex gap-4 p-5"><span className="font-display text-3xl text-accent">{i + 1}</span><div><h2 className="text-xl">{h}</h2><p className="text-mute">{t}</p></div></Reveal>)}</div><Link to="/cases" className="btn-primary mt-6">Start Investigation</Link></Page>
}
