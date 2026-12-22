import type { CaseBundle } from '../types.ts'
import { lighthouse, portrait, express, greenhouse, radio } from './cases/a.ts'
import { clock, manor, lab, theatre, archive } from './cases/b.ts'

export const seedCases: CaseBundle[] = [lighthouse, portrait, express, greenhouse, radio, clock, manor, lab, theatre, archive]
