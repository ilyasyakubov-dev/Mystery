import type { EvidenceType } from '../types.ts'

/* Все изображения генерируются как SVG: без внешних ссылок и чужих прав. */
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11)
const uri = (w: number, h: number, body: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`

export function cover(id: string): string {
  const h = hash(id)
  const x = 80 + (h % 240)
  const towers = Array.from({ length: 14 }, (_, i) => {
    const th = 40 + ((h >> (i % 20)) % 90)
    const windows = i % 2 ? `<rect x="${i * 30 + 10}" y="${250 - th + 14}" width="6" height="9" fill="#d9b46a" opacity=".7"/>` : ''
    return `<rect x="${i * 30}" y="${250 - th}" width="28" height="${th}" fill="#0d1017"/>${windows}`
  }).join('')
  const rain = Array.from({ length: 50 }, (_, i) => `<path d="M${(i * 83 + h) % 400} ${(i * 47) % 230}l-5 16" stroke="#9fb0c8" opacity=".18"/>`).join('')
  return uri(400, 250, `<rect width="400" height="250" fill="hsl(${205 + (h % 40)},24%,19%)"/>
<circle cx="${x}" cy="80" r="44" fill="#d8d3c4" opacity=".85"/>${towers}${rain}
<g fill="#050609"><ellipse cx="${400 - x}" cy="158" rx="30" ry="7"/><path d="M${400 - x - 16} 158q2-24 16-24t16 24z"/><circle cx="${400 - x}" cy="168" r="11"/><path d="M${400 - x - 30} 250l10-64q20-12 40 0l10 64z"/></g>
<rect x="0" y="238" width="400" height="12" fill="#C83B3B" opacity=".8"/>`)
}

export function portrait(seed: string): string {
  const h = hash(seed)
  const skin = ['#d9b8a0', '#c49a7c', '#a87c62', '#e2c6b0'][h % 4]
  const hair = ['#1b1512', '#4a332a', '#8d8a86', '#6e3a24'][(h >> 3) % 4]
  const long = (h >> 6) % 2
  return uri(200, 200, `<rect width="200" height="200" fill="hsl(${h % 360},16%,24%)"/>
${long ? `<path d="M52 150q-8-110 48-112t48 112z" fill="${hair}"/>` : ''}
<path d="M34 200q6-58 66-58t66 58z" fill="#10131a"/><path d="M86 140l14 26 14-26z" fill="#e8e6e0"/>
<rect x="87" y="118" width="26" height="28" fill="${skin}"/><ellipse cx="100" cy="93" rx="35" ry="43" fill="${skin}"/>
<path d="M63 90q-2-48 37-48t37 48q-14-${18 + (h % 16)}-37-24q-20 8-37 24z" fill="${hair}"/>
<g fill="#20242c"><circle cx="86" cy="94" r="3.5"/><circle cx="114" cy="94" r="3.5"/></g>
<path d="M88 116q12 ${(h % 7) - 3} 24 0" stroke="#5b3430" stroke-width="2.5" fill="none"/>
${(h >> 9) % 3 === 0 ? '<g fill="none" stroke="#222" stroke-width="2.5"><circle cx="86" cy="94" r="11"/><circle cx="114" cy="94" r="11"/><path d="M97 94h6"/></g>' : ''}
<path d="M135 0h65v200h-90z" fill="#000" opacity=".25"/>`)
}

export function evidenceArt(type: EvidenceType, seed: string): string {
  const h = hash(seed)
  const lines = (x: number, y: number, n: number, w: number) =>
    Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * 14}" width="${w - ((h >> i) % 50)}" height="4" rx="2" fill="#5d5a52"/>`).join('')
  const art: Record<EvidenceType, string> = {
    photo: `<g transform="rotate(-3 200 125)"><rect x="80" y="30" width="240" height="190" fill="#ece9e0"/><rect x="92" y="42" width="216" height="145" fill="#2b313d"/><circle cx="${140 + (h % 120)}" cy="100" r="28" fill="#8b93a3"/><path d="M92 187l60-60 46 42 40-34 70 52z" fill="#141821"/></g>`,
    document: `<rect x="110" y="20" width="180" height="215" fill="#e6e0cf"/>${lines(130, 50, 11, 140)}<circle cx="250" cy="200" r="22" fill="none" stroke="#C83B3B" stroke-width="3"/>`,
    letter: `<rect x="70" y="50" width="260" height="160" fill="#ddd2b8"/><path d="M70 50l130 85 130-85" fill="none" stroke="#998d72" stroke-width="3"/><circle cx="200" cy="138" r="18" fill="#9d2f2f"/>`,
    record: `<rect x="75" y="55" width="250" height="145" rx="10" fill="#2a2f3a"/><circle cx="140" cy="115" r="32" fill="#e6e0cf"/><circle cx="260" cy="115" r="32" fill="#e6e0cf"/><circle cx="140" cy="115" r="9" fill="#111"/><circle cx="260" cy="115" r="9" fill="#111"/><rect x="120" y="165" width="160" height="18" fill="#C83B3B"/>`,
    item: `<ellipse cx="200" cy="195" rx="110" ry="18" fill="#000" opacity=".4"/><circle cx="165" cy="115" r="${38 + (h % 14)}" fill="none" stroke="#c7a55c" stroke-width="14"/><path d="M205 118h105v24h-16v-12h-16v18h-16v-18h-57z" fill="#c7a55c"/>`,
  }
  return uri(400, 250, `<rect width="400" height="250" fill="#20263a"/>${art[type]}`)
}
