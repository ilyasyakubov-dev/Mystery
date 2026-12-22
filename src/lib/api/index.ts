import type { Api } from './types'

/* Условие подставляется при сборке, поэтому в Supabase-версии демо-ответы не попадают в бандл. */
export const api: Api = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ? (await import('./supabase')).api
  : (await import('./local')).api
