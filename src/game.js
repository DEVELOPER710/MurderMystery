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
  if (s.result.stars !== undefined) return s.result.stars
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
    ...(s.finishedAt && s.startedAt ? [`⏱️ ${duration(s.finishedAt - s.startedAt)}`] : []),
    `🏆 ${n}/3 Stars — ${RANKS[n]}`,
  ].join('\n')
}

export function duration(ms) {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60
  return h ? `${h}h ${m}m` : `${m}m ${s % 60}s`
}
// Consecutive case dates solved, ending today (or yesterday if today's is still open).
export function streak(saves) {
  const done = new Set(saves.filter((x) => x.state.result).map((x) => x.date))
  let t = Date.parse(new Date().toISOString().slice(0, 10))
  const day = () => new Date(t).toISOString().slice(0, 10)
  if (!done.has(day())) t -= 864e5
  let n = 0
  for (; done.has(day()); t -= 864e5) n++
  return n
}
