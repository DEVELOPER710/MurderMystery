export const MARK = { key_clue: '🟩', alibi_link: '🟨', red_herring: '⬜' }
export const RANKS = ['Cold Case', 'Lucky Hunch', 'Sharp Investigator', 'Master Detective']
export const fresh = () => ({ started: false, picks: {}, result: null })
const key = (c) => `murder-mystery:${c.case_id}`

export function load(c) {
  try { return JSON.parse(localStorage.getItem(key(c))) || fresh() } catch { return fresh() }
}
export function save(c, s) {
  try { localStorage.setItem(key(c), JSON.stringify(s)) } catch { /* storage blocked: play continues unsaved */ }
}
export const chosen = (suspect, picks) =>
  (picks[suspect.id] || []).map((id, i) => suspect.rounds[i].options.find((o) => o.id === id))

export function stars(c, s) {
  if (s.result.culprit !== c.culprit_id) return 0
  if (s.result.verdict !== c.correct_verdict_id) return 1
  const keys = c.suspects.flatMap((x) => chosen(x, s.picks)).filter((o) => o.clue_type === 'key_clue')
  return keys.length >= 3 ? 3 : 2
}
export function shareText(c, s) {
  const n = stars(c, s)
  return [
    `🕵️ Murder Mystery — Case #${String(c.case_number).padStart(2, '0')}: ${c.title}`,
    ...c.suspects.map((x) => `👤 ${x.name.split(' ')[0]}: ${chosen(x, s.picks).map((o) => MARK[o.clue_type]).join(' ')}`),
    `🏆 ${n}/3 Stars — ${RANKS[n]}`,
  ].join('\n')
}
