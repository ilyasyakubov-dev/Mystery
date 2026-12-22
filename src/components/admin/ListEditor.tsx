import { Plus, Trash2 } from 'lucide-react'

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Field { key: string; label: string; type?: 'area' | 'number' | 'select'; options?: [string, string][]; list?: Field[]; prefix?: string; optional?: boolean }

export function Fields({ fields, value, onChange }: { fields: Field[]; value: any; onChange(v: any): void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fields.map((f) => {
        const set = (v: unknown) => onChange({ ...value, [f.key]: v })
        if (f.list) return <div key={f.key} className="sm:col-span-2"><ListEditor title={f.label} fields={f.list} prefix={f.prefix!} items={value[f.key] ?? []} onChange={set} /></div>
        const props = { className: 'field', required: !f.optional, value: value[f.key] ?? '' }
        return (
          <label key={f.key} className={f.type === 'area' ? 'sm:col-span-2' : ''}><span className="label">{f.label}</span>
            {f.type === 'area' ? <textarea rows={2} {...props} onChange={(e) => set(e.target.value)} />
              : f.type === 'select' ? <select {...props} onChange={(e) => set(e.target.value)}><option value="">—</option>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              : <input type={f.type ?? 'text'} min={f.type === 'number' ? 1 : undefined} {...props} onChange={(e) => set(f.type === 'number' ? Number(e.target.value) : e.target.value)} />}
          </label>
        )
      })}
    </div>
  )
}

export function ListEditor({ title, fields, items, onChange, prefix }: { title: string; fields: Field[]; items: any[]; onChange(v: any[]): void; prefix: string }) {
  return (
    <fieldset className="rounded-lg border border-line p-3">
      <legend className="px-1 text-sm font-semibold">{title} ({items.length})</legend>
      {items.map((item, i) => (
        <details key={item.id ?? i} className="mb-2 rounded-lg bg-panel/50 p-2" open={!Object.keys(item).some((k) => k !== 'id' && item[k])}>
          <summary className="cursor-pointer text-sm">{item.name || item.q || item.time || `Новая запись ${i + 1}`}</summary>
          <div className="mt-3 space-y-2"><Fields fields={fields} value={item} onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))} />
            <button type="button" className="btn-ghost" onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 size={14} />Удалить</button></div>
        </details>
      ))}
      <button type="button" className="btn-ghost" onClick={() => onChange([...items, { id: `${prefix}${Date.now().toString(36)}` }])}><Plus size={14} />Добавить</button>
    </fieldset>
  )
}
