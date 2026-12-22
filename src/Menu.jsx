import { load, stars, streak, duration } from './game.js'

export const Scene = () => (
  <svg viewBox="0 0 320 110" className="w-full rounded-2xl" role="img" aria-label="A city at night under a magnifying glass">
    <rect width="320" height="110" fill="#1e1b4b" />
    <circle cx="270" cy="28" r="15" fill="#fde68a" />
    <path d="M0 110V60h35V40h30v35h25V30h40v50h30V55h35v30h30V45h40v25h55v40z" fill="#020617" />
    <path d="M45 50h6v8h-6zM105 42h6v8h-6zM240 58h6v8h-6z" fill="#fbbf24" />
    <circle cx="175" cy="50" r="22" fill="#38bdf833" stroke="#f59e0b" strokeWidth="6" />
    <path d="M191 66l24 24" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" />
  </svg>
)

export default function Menu({ list, open }) {
  const saves = list.map((x) => ({ ...x, state: load({ case_id: x.case_id }) }))
  const next = new Date().setUTCHours(24, 0, 0, 0) - Date.now()
  const solved = saves.filter((x) => x.state.result)
  return (
    <div className="reveal space-y-4">
      <Scene />
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['🔥', streak(saves), 'day streak'], ['📁', solved.length, 'closed'], ['⏳', duration(next), 'until next Murder']].map(([icon, v, label]) => (
          <div key={label} className="card !text-center"><div className="h">{icon} {v}</div><div className="text-xs text-slate-400">{label}</div></div>
        ))}
      </div>
      <h2 className="h">Case files</h2>
      {[...saves].reverse().map(({ state, ...x }) => (
        <button key={x.file} onClick={() => open(x)} className="card flex items-center gap-3 hover:-translate-y-0.5 hover:border-amber-500">
          <span className="text-3xl">{state.result ? '✅' : state.started ? '🔎' : '🗂️'}</span>
          <span className="flex-1">
            <span className="block font-display">{x.title}</span>
            <span className="text-sm text-slate-400">#{x.number} · {x.date}</span>
          </span>
          <span className="text-sm text-amber-500">
            {state.result ? `${'★'.repeat((state.result.stars ?? 0))}${'☆'.repeat(3 - (state.result.stars ?? 0))}` : state.started ? 'Resume' : 'New'}
          </span>
        </button>
      ))}
    </div>
  )
}
