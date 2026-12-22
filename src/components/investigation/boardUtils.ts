import type { BoardCard, CaseState } from '../../types'
export const BOARD = { w: 1100, h: 760, cw: 180, ch: 110 }
export function addCard(state: CaseState, card: Pick<BoardCard, 'kind' | 'ref' | 'text'>): CaseState {
  const n = state.cards.length
  const x = 20 + (n % 5) * 210 + (Math.floor(n / 20) * 14)
  const y = 20 + (Math.floor(n / 5) % 4) * 180
  return { ...state, cards: [...state.cards, { ...card, id: `${Date.now().toString(36)}${n}`, x, y }] }
}
