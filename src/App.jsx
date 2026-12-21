import { useEffect, useState } from 'react'
import { MARK, RANKS, load, save, chosen, stars, shareText } from './game.js'

const Badge = ({ name }) => (
  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-amber-500 font-display text-amber-500">
    {name.split(' ').map((w) => w[0]).join('')}
  </span>
)

function Briefing({ c }) {
  const b = c.briefing
  return (
    <dl className="space-y-3 border-l-4 border-amber-500 pl-4">
      {[['Victim', b.victim], ['Cause of death', b.cause_of_death], ['Crime scene', b.crime_scene], ['Timeline anchor', b.timeline_anchor]].map(([k, v]) => (
        <div key={k}><dt className="font-display text-amber-500">{k}</dt><dd>{v}</dd></div>
      ))}
    </dl>
  )
}

function Notebook({ c, picks, close }) {
  const [tab, setTab] = useState('clues')
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && close()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [close])
  return (
    <div className="fixed inset-0 z-10 bg-black/70" onClick={close}>
      <aside role="dialog" aria-label="Detective Notebook" onClick={(e) => e.stopPropagation()}
        className="drawer ml-auto h-full w-[90%] max-w-md overflow-y-auto bg-slate-900 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="h">Detective Notebook</h2>
          <button onClick={close} aria-label="Close notebook" className="p-2 text-xl">✕</button>
        </div>
        <div className="mb-4 flex gap-2">
          {[['clues', 'Clues'], ['brief', 'Case briefing']].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`card text-center ${tab === id ? 'pick' : ''}`}>{label}</button>
          ))}
        </div>
        {tab === 'brief' ? <Briefing c={c} /> : c.suspects.map((s) => (
          <section key={s.id} className="mb-4">
            <h3 className="font-display">{s.name}</h3>
            <ul className="list-disc pl-5">
              {chosen(s, picks).map((o) => <li key={o.id}>{o.notebook_summary}</li>)}
            </ul>
            {!picks[s.id] && <p className="text-slate-400">Question this suspect to add clues.</p>}
          </section>
        ))}
      </aside>
    </div>
  )
}

function Interrogation({ c, picks, ask }) {
  const [id, setId] = useState(c.suspects[0].id)
  const s = c.suspects.find((x) => x.id === id)
  const asked = chosen(s, picks)
  const round = s.rounds[asked.length]
  return (
    <>
      <nav className="grid grid-cols-4 gap-1">
        {c.suspects.map((x) => (
          <button key={x.id} onClick={() => setId(x.id)} aria-pressed={x.id === id} className={`card !p-2 !text-center ${x.id === id ? 'pick' : ''}`}>
            <div>{x.name.split(' ')[0]}</div>
            <div className="text-amber-500" aria-label={`${picks[x.id]?.length || 0} of 3 asked`}>
              {x.rounds.map((_, i) => (i < (picks[x.id]?.length || 0) ? '●' : '○')).join(' ')}
            </div>
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <Badge name={s.name} />
        <div><h2 className="h">{s.name}</h2><p className="text-sm text-slate-400">{s.role}. {s.relation}</p></div>
      </div>
      {asked.map((o) => (
        <div key={o.id} className="reveal space-y-2">
          <p className="ml-8 rounded-lg rounded-br-none bg-amber-500/15 p-3 text-amber-200">{o.question}</p>
          <p className="mr-8 rounded-lg rounded-bl-none bg-slate-800 p-3">“{o.answer}”</p>
        </div>
      ))}
      {round ? (
        <div key={s.id + round.round} className="reveal space-y-2">
          <p className="font-display">Round {round.round} of 3: choose one question</p>
          {round.options.map((o) => (
            <button key={o.id} className="card hover:border-amber-500" onClick={() => ask(s.id, asked.length, o.id)}>{o.question}</button>
          ))}
        </div>
      ) : <p className="text-slate-400">You’ve finished questioning {s.name.split(' ')[0]}.</p>}
    </>
  )
}

function Verdict({ c, submit }) {
  const [culprit, setCulprit] = useState()
  const [verdict, setVerdict] = useState()
  return (
    <div className="reveal space-y-3 border-t border-amber-500 pt-4">
      <h2 className="h">Who killed the victim?</h2>
      <div className="grid grid-cols-2 gap-2">
        {c.suspects.map((s) => (
          <button key={s.id} aria-pressed={culprit === s.id} onClick={() => setCulprit(s.id)} className={`card ${culprit === s.id ? 'pick' : ''}`}>{s.name}</button>
        ))}
      </div>
      <h2 className="h">What is the key proof?</h2>
      {c.verdict_options.map((v) => (
        <button key={v.id} aria-pressed={verdict === v.id} onClick={() => setVerdict(v.id)} className={`card ${verdict === v.id ? 'pick' : ''}`}>{v.text}</button>
      ))}
      <button className="btn" disabled={!culprit || !verdict} onClick={() => submit({ culprit, verdict })}>Make final accusation</button>
      <p className="text-sm text-slate-400">You get one accusation.</p>
    </div>
  )
}

function Results({ c, state }) {
  const [msg, setMsg] = useState('Copy Result')
  const n = stars(c, state)
  const text = shareText(c, state)
  const copy = () => Promise.resolve()
    .then(() => navigator.clipboard.writeText(text))
    .then(() => setMsg('Copied'), () => setMsg('Copy failed: select the text above'))
  return (
    <div className="reveal space-y-4">
      <h2 className="h">{n ? 'Culprit caught' : 'The killer got away'}</h2>
      <p className="text-3xl text-amber-500">{'★'.repeat(n)}{'☆'.repeat(3 - n)} <span className="text-lg">{RANKS[n]}</span></p>
      <pre className="whitespace-pre-wrap border border-slate-700 p-3 font-body">{text}</pre>
      <button className="btn" onClick={copy}>{msg}</button>
      <h3 className="h">Case solution</h3>
      <p>The killer was <b>{c.suspects.find((s) => s.id === c.culprit_id).name}</b>. {c.solution_explanation}</p>
      <h3 className="h">Your 12 questions</h3>
      <p className="text-sm">🟩 Key clue 🟨 Alibi link ⬜ Red herring</p>
      {c.suspects.map((s) => (
        <div key={s.id}>
          <h4 className="font-display">{s.name}</h4>
          {chosen(s, state.picks).map((o) => <p key={o.id}>{MARK[o.clue_type]} {o.question}</p>)}
        </div>
      ))}
    </div>
  )
}

function Game({ c }) {
  const [state, setState] = useState(() => load(c))
  const [open, setOpen] = useState(false)
  const count = Object.values(state.picks).reduce((n, a) => n + a.length, 0)

  useEffect(() => {
    const sync = () => setState(load(c))
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [c])

  // Always apply changes to the saved copy, so a second tab can't overwrite answers.
  const update = (change) => {
    const next = change(load(c))
    save(c, next)
    setState(next)
  }
  const ask = (sid, round, oid) => update((s) => {
    const list = s.picks[sid] || []
    return s.result || list.length !== round ? s : { ...s, picks: { ...s.picks, [sid]: [...list, oid] } }
  })

  return (
    <main className="mx-auto max-w-[640px] space-y-4 p-4">
      <header className="flex items-center justify-between gap-2 border-b border-slate-700 pb-3">
        <h1 className="font-display text-2xl">Murder Mystery</h1>
        {state.started && !state.result && (
          <button className="card !w-auto pick" onClick={() => setOpen(true)}>Notebook ({count})</button>
        )}
      </header>

      {state.result ? <Results c={c} state={state} /> : !state.started ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-400">by DEVELOPER710</p>
          <h2 className="h">Case #{String(c.case_number).padStart(2, '0')}: {c.title}</h2>
          <Briefing c={c} />
          <div className="grid grid-cols-2 gap-2">
            {c.suspects.map((s) => (
              <div key={s.id} className="card space-y-1">
                <Badge name={s.name} />
                <h3 className="font-display">{s.name}</h3>
                <p className="text-sm text-amber-200">{s.role}</p>
                <p className="text-sm text-slate-400">{s.relation}</p>
              </div>
            ))}
          </div>
          <button className="btn" onClick={() => update((s) => ({ ...s, started: true }))}>Begin Interrogation</button>
        </div>
      ) : (
        <>
          <div>
            <p className="mb-1">{12 - count} of 12 questions left</p>
            <div className="flex gap-1" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => <span key={i} className={`h-2 flex-1 ${i < 12 - count ? 'bg-amber-500' : 'bg-slate-700'}`} />)}
            </div>
          </div>
          <Interrogation c={c} picks={state.picks} ask={ask} />
          {count === 12 && <Verdict c={c} submit={(result) => update((s) => (s.result ? s : { ...s, result }))} />}
        </>
      )}

      {open && <Notebook c={c} picks={state.picks} close={() => setOpen(false)} />}
      <footer className="pt-6 text-center text-sm text-slate-500">Murder Mystery • Created by DEVELOPER710</footer>
    </main>
  )
}

export default function App() {
  const [c, setCase] = useState()
  const [error, setError] = useState(false)
  useEffect(() => {
    fetch('./cases/case_01.json')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setCase, () => setError(true))
  }, [])
  if (c) return <Game c={c} />
  return <p className="p-6">{error ? 'The case file didn’t load. Refresh the page to try again.' : 'Opening the case file…'}</p>
}
