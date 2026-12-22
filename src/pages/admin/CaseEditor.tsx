import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/api'
import type { Case, Solution } from '../../types'
import { Fields, type Field } from '../../components/admin/ListEditor'
import { Page } from '../../components/ui'

/* eslint-disable @typescript-eslint/no-explicit-any */
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)
const opts = (list: string[]): [string, string][] => list.map((x) => [x, x])

export default function CaseEditor() {
  const { id } = useParams()
  const { cases, refresh, toast } = useApp()
  const navigate = useNavigate()
  const [form, setForm] = useState<any>(null)

  useEffect(() => {
    const c = cases.find((x) => x.id === id)
    if (!c) { setForm({ difficulty: 'Easy', minutes: 30, addedAt: new Date().toISOString().slice(0, 10), timeline: [], suspects: [], evidence: [], motive: '', otherMotives: '', events: '', key: '', culprit: '', explanation: '' }); return }
    api.getSolution(c.id).then((s) => setForm({
      ...c, motive: s.motive, otherMotives: c.motiveOptions.filter((m) => m !== s.motive).join('\n'), events: s.events.join('\n'),
      culprit: s.culprit, explanation: s.explanation, evidence: c.evidence.map((e) => ({ ...e, isKey: s.evidence.includes(e.id) ? 'yes' : 'no' })),
    })).catch((e) => toast(e.message))
  }, [id]) // eslint-disable-line

  if (!form) return <Page title="Загрузка…"><span /></Page>
  const evidenceOptions: [string, string][] = form.evidence.map((e: any) => [e.id, e.name || e.id])
  const fields: Field[] = [
    { key: 'title', label: 'Название' }, { key: 'category', label: 'Категория' },
    { key: 'difficulty', label: 'Сложность', type: 'select', options: opts(['Easy', 'Medium', 'Hard']) }, { key: 'minutes', label: 'Минут на прохождение', type: 'number' },
    { key: 'location', label: 'Место' }, { key: 'cover', label: 'URL обложки (необязательно)', optional: true },
    { key: 'summary', label: 'Краткое описание', type: 'area' }, { key: 'story', label: 'История', type: 'area' }, { key: 'situation', label: 'Обстановка', type: 'area' },
    { key: 'timeline', label: 'Хронология', prefix: 't', list: [{ key: 'time', label: 'Время' }, { key: 'text', label: 'Событие' }] },
    { key: 'evidence', label: 'Улики', prefix: 'e', list: [
      { key: 'name', label: 'Название' }, { key: 'type', label: 'Тип', type: 'select', options: [['photo', 'Фото'], ['document', 'Документ'], ['letter', 'Письмо'], ['record', 'Запись'], ['item', 'Предмет']] },
      { key: 'spot', label: 'Где найти' }, { key: 'isKey', label: 'Главное доказательство', type: 'select', options: [['yes', 'Да'], ['no', 'Нет']] },
      { key: 'desc', label: 'Описание', type: 'area' }, { key: 'content', label: 'Содержимое', type: 'area' }, { key: 'image', label: 'URL изображения', optional: true }] },
    { key: 'suspects', label: 'Подозреваемые', prefix: 's', list: [
      { key: 'name', label: 'Имя' }, { key: 'age', label: 'Возраст', type: 'number' }, { key: 'role', label: 'Роль' }, { key: 'image', label: 'URL фото', optional: true },
      { key: 'bio', label: 'Биография', type: 'area' }, { key: 'motive', label: 'Мотив', type: 'area' }, { key: 'alibi', label: 'Алиби', type: 'area' }, { key: 'relations', label: 'Отношения', type: 'area' },
      { key: 'questions', label: 'Вопросы допроса', prefix: 'q', list: [
        { key: 'q', label: 'Вопрос' }, { key: 'a', label: 'Ответ', type: 'area' },
        { key: 'contradicts', label: 'Опровергается уликой', type: 'select', options: evidenceOptions, optional: true }, { key: 'reveal', label: 'Ответ после разоблачения', type: 'area', optional: true }] }] },
    { key: 'culprit', label: 'Виновный', type: 'select', options: form.suspects.map((s: any) => [s.id, s.name || s.id]) }, { key: 'motive', label: 'Верный мотив' },
    { key: 'otherMotives', label: 'Ложные мотивы (по одному в строке)', type: 'area' },
    { key: 'events', label: 'События в верном порядке (по одному в строке)', type: 'area' }, { key: 'explanation', label: 'Объяснение решения', type: 'area' },
  ]

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const { motive, otherMotives, events: ev, culprit, explanation, motiveOptions: _m, eventOptions: _e, keyCount: _k, key: _key, ...rest } = form
    const events = lines(ev)
    const key: string[] = rest.evidence.filter((x: any) => x.isKey === 'yes').map((x: any) => x.id)
    if (!rest.suspects.length || rest.suspects.some((s: any) => !s.questions?.length)) return toast('Нужны подозреваемые, у каждого — хотя бы один вопрос')
    if (!rest.suspects.some((s: any) => s.id === culprit)) return toast('Выберите виновного')
    if (!key.length) return toast('Отметьте главные доказательства')
    if (events.length < 2 || new Set(events).size !== events.length) return toast('Нужно минимум два разных события')
    if (!lines(otherMotives).length) return toast('Добавьте ложные мотивы')
    const sorted = (list: string[]) => [...list].sort((a, b) => a.localeCompare(b, 'ru'))
    const c: Case = {
      ...rest, id: id ?? `case-${Date.now().toString(36)}`, evidence: rest.evidence.map(({ isKey: _, ...x }: any) => x),
      motiveOptions: sorted([motive, ...lines(otherMotives)]), eventOptions: sorted(events).join() === events.join() ? [...events].reverse() : sorted(events), keyCount: key.length,
    }
    const solution: Solution = { culprit, motive, events, evidence: key, explanation }
    try { await api.saveCase({ case: c, solution }); await refresh(); toast('Дело сохранено'); navigate('/admin') } catch (err) { toast((err as Error).message) }
  }
  return (
    <Page title={id ? 'Редактирование дела' : 'Новое дело'}>
      <form onSubmit={submit} className="panel space-y-5 p-5"><Fields fields={fields} value={form} onChange={setForm} />
        <div className="flex gap-2"><button className="btn-primary">Сохранить</button><button type="button" className="btn-ghost" onClick={() => navigate('/admin')}>Отмена</button></div></form>
    </Page>
  )
}
