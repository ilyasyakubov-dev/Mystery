import type { Case } from '../../types'
export function Overview({ c }: { c: Case }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <section className="panel p-5"><h2 className="mb-2 text-xl">История происшествия</h2><p className="text-mute">{c.story}</p></section>
        <section className="panel p-5"><h2 className="mb-2 text-xl">Обстановка</h2><p className="text-mute">{c.situation}</p>
          <p className="mt-3 text-sm">Подозреваемые: {c.suspects.map((s) => s.name).join(', ')}</p></section>
      </div>
      <section className="panel p-5"><h2 className="mb-4 text-xl">Хронология</h2>
        <ol className="border-l border-accent/50 pl-5">{c.timeline.map((t, i) => (
          <li key={i} className="relative pb-5 last:pb-0"><span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
            <div className="font-type text-sm text-accent">{t.time}</div><div>{t.text}</div></li>))}</ol>
      </section>
    </div>
  )
}
