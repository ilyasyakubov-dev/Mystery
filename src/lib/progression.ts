import type { CaseResult, CaseState, Case } from '../types.ts'

export const level = (xp: number) => Math.floor(Math.sqrt(xp / 100)) + 1
export const levelFloor = (lvl: number) => (lvl - 1) ** 2 * 100
export const rank = (lvl: number) => ['Стажёр', 'Сыщик', 'Инспектор', 'Старший инспектор', 'Комиссар', 'Легенда'][Math.min(lvl - 1, 5)]
export const rating = (results: CaseResult[]) => results.reduce((n, r) => n + (r.solved ? r.bestScore * 10 : 0), 0)

export interface Achievement { id: string; title: string; text: string; done: boolean; progress: string }

export function achievements(results: CaseResult[], states: CaseState[], cases: Case[], favorites: string[]): Achievement[] {
  const solved = results.filter((r) => r.solved)
  const hard = solved.filter((r) => cases.find((c) => c.id === r.caseId)?.difficulty === 'Hard').length
  const sum = (f: (s: CaseState) => number) => states.reduce((n, s) => n + f(s), 0)
  const make = (id: string, title: string, text: string, have: number, need: number): Achievement =>
    ({ id, title, text, done: have >= need, progress: `${Math.min(have, need)}/${need}` })
  return [
    make('first', 'Первое дело', 'Раскройте одно дело', solved.length, 1),
    make('five', 'Опытный сыщик', 'Раскройте пять дел', solved.length, 5),
    make('all', 'Архив закрыт', 'Раскройте десять дел', solved.length, 10),
    make('perfect', 'Безупречно', 'Получите 100 баллов', solved.filter((r) => r.bestScore === 100).length, 1),
    make('sharp', 'С первой попытки', 'Раскройте дело с одной попытки', solved.filter((r) => r.attempts === 1).length, 1),
    make('hard', 'Крепкий орешек', 'Раскройте дело уровня Hard', hard, 1),
    make('liar', 'Детектор лжи', 'Вскройте 5 противоречий', sum((s) => s.exposed.length), 5),
    make('clues', 'Зоркий глаз', 'Найдите 20 улик', sum((s) => s.found.length), 20),
    make('board', 'Паутина связей', 'Проведите 10 связей на доске', sum((s) => s.links.length), 10),
    make('fav', 'Коллекционер загадок', 'Добавьте 3 дела в избранное', favorites.length, 3),
  ]
}

/** Одно и то же дело дня для всех, меняется в полночь по UTC. */
export const dailyCase = (cases: Case[]) =>
  cases.length ? [...cases].sort((a, b) => a.id.localeCompare(b.id))[Math.floor(Date.now() / 864e5) % cases.length] : undefined
