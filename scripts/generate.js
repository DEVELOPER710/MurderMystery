import { readFile, writeFile } from 'node:fs/promises'
import { validate } from './validate.js'

const BUFFER = 10
const dir = new URL('../public/cases/', import.meta.url)
const read = async (f) => JSON.parse(await readFile(new URL(f, dir), 'utf8'))
const write = (f, d) => writeFile(new URL(f, dir), JSON.stringify(d, null, 2) + '\n')
const { GEMINI_API_KEY: key, GEMINI_MODEL } = process.env
if (!key) throw new Error('GEMINI_API_KEY is not set')

const list = await read('index.json')
const sample = await read('case_01.json')
const today = new Date().toISOString().slice(0, 10)
const nextDay = (d) => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10)

async function generate() {
  const prompt = `Write a new, original, fair murder mystery as JSON with exactly the structure of this example:
${JSON.stringify(sample)}
Rules: new setting, names and method; vary which suspect is guilty. The culprit must be deducible from the answers, and the solution may only cite facts found in them. 4 suspects, 3 rounds, 3 options each, unique ids, at least 4 key_clue options. Verdict options describe pieces of evidence, at least two of them pointing at the culprit, so choosing the culprit does not reveal the proof.
Do not reuse these titles: ${list.map((x) => x.title).join('; ')}`
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL || 'gemini-3.5-flash-lite'}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
  })
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`)
  const c = JSON.parse((await res.json()).candidates[0].content.parts[0].text)
  validate(c)
  return c
}

let fails = 0
while (list.filter((x) => x.date > today).length < BUFFER && fails < 10) {
  try {
    const c = await generate()
    const last = list.at(-1).date
    const date = last < today ? today : nextDay(last)
    const number = list.at(-1).number + 1
    const file = `case_${date}.json`
    await write(file, { ...c, case_id: `d-${date}`, case_number: number })
    list.push({ date, number, title: c.title, file })
    await write('index.json', list)
    console.log('Added', date, c.title)
  } catch (e) {
    fails++
    console.error(e.message)
  }
  await new Promise((r) => setTimeout(r, 30000))
}
if (fails) process.exitCode = 1
