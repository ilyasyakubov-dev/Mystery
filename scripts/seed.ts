import { seedCases } from '../src/data/index.ts'
const q = (v: unknown) => `$json$${JSON.stringify(v)}$json$::jsonb`
for (const { case: c, solution } of seedCases) {
  console.log(`insert into public.cases (id, data) values ('${c.id}', ${q(c)}) on conflict (id) do update set data = excluded.data;`)
  console.log(`insert into public.case_solutions (case_id, data) values ('${c.id}', ${q(solution)}) on conflict (case_id) do update set data = excluded.data;`)
}
