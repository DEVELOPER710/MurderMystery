export function validate(c) {
  const need = (ok, what) => { if (!ok) throw new Error(`Invalid case: ${what}`) }
  const text = (v) => typeof v === 'string' && v.trim().length > 0
  need(text(c.title) && text(c.solution_explanation), 'title or solution')
  need(['victim', 'cause_of_death', 'crime_scene', 'timeline_anchor'].every((k) => text(c.briefing?.[k])), 'briefing')
  need(c.suspects?.length === 4, 'needs 4 suspects')
  const ids = []
  for (const s of c.suspects) {
    need(['id', 'name', 'role', 'relation'].every((k) => text(s[k])) && s.rounds?.length === 3, 'suspect')
    ids.push(s.id)
    s.rounds.forEach((r, i) => {
      need(r.round === i + 1 && r.options?.length === 3, 'round')
      for (const o of r.options) {
        need(['id', 'question', 'answer', 'notebook_summary'].every((k) => text(o[k])), 'option text')
        need(['key_clue', 'alibi_link', 'red_herring'].includes(o.clue_type), 'clue_type')
        ids.push(o.id)
      }
    })
  }
  need(c.verdict_options?.length === 4 && c.verdict_options.every((v) => text(v.id) && text(v.text)), 'verdicts')
  ids.push(...c.verdict_options.map((v) => v.id))
  need(new Set(ids).size === ids.length, 'duplicate ids')
  need(c.suspects.some((s) => s.id === c.culprit_id), 'culprit')
  need(c.verdict_options.some((v) => v.id === c.correct_verdict_id), 'correct verdict')
}
