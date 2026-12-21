import '@fontsource-variable/fraunces/full.css'
import './styles.css'
import { catalogue, experienceById, experiences, levelLabel, levelMeaning, promptText, starterIds } from './content'
import {
  type Day,
  diffDays,
  formatFull,
  formatRange,
  formatWeekday,
  formatWeekdayShort,
  dayOfMonth,
  isDay,
  lastDays,
  localToday,
} from './domain/dates'
import { type ReportView, projectReport } from './domain/report'
import { CALCULATION_VERSION, compare, dayByDay, summarise } from './domain/summary'
import { type DayRecord, type Experience, IMPACTS, type Impact, isImpact } from './domain/types'
import { coverageLine, describeForYou, plural } from './domain/words'
import { LocalDiary, MAX_CONCERN, MAX_PINNED, MAX_QUESTION, SaveError, StaleError, ValidationError } from './storage/diary'
import { esc, icons } from './ui/html'

// ---------------------------------------------------------------- setup

const diary = new LocalDiary(window.localStorage)
const app = document.getElementById('app')!
const today = (): Day => localToday()

type Route = { name: string; param: string; query: URLSearchParams }

function parseRoute(): Route {
  const hash = location.hash.replace(/^#\/?/, '')
  const [path = '', qs = ''] = hash.split('?')
  const [name = '', param = ''] = path.split('/')
  return { name: name || 'today', param: decodeURIComponent(param), query: new URLSearchParams(qs) }
}

function go(hash: string): void {
  if (location.hash === hash) render()
  else location.hash = hash
}

// ---------------------------------------------------------------- in-memory state

interface Draft {
  day: Day
  ratings: Record<string, Impact>
  baseRevision: number | null
  saving: boolean
}
let draft: Draft | null = null

function draftDirty(): boolean {
  if (!draft) return false
  const saved = diary.load(draft.day)?.ratings ?? {}
  const a = Object.entries(draft.ratings).sort()
  const b = Object.entries(saved).sort()
  return JSON.stringify(a) !== JSON.stringify(b)
}

interface ReportSelection {
  length: number
  experienceIds: Set<string>
  includeConcern: boolean
  questionIds: Set<string>
}
let selection: ReportSelection | null = null
let shownReport: ReportView | null = null

let toast = ''
let erasePending = false

// ---------------------------------------------------------------- shell

function shell(body: string, opts: { nav?: string | null; bare?: boolean } = {}): string {
  if (opts.bare) return body
  const nav = opts.nav === undefined ? null : opts.nav
  const tab = (name: string, label: string, icon: string) =>
    `<a href="#/${name === 'today' ? '' : name}" class="tab" ${nav === name ? 'aria-current="page"' : ''}>${icon}<span>${label}</span></a>`
  return `
    <header class="top">
      <a href="#/" class="wordmark" aria-label="Me, Lately, go to Today">Me<span class="comma">${icons.comma}</span><span class="sr-only">,</span> Lately</a>
      <a href="#/settings" class="icon-btn" aria-label="Settings">${icons.settings}</a>
    </header>
    <div class="toast" role="status" aria-live="polite">${toast ? `<p>${esc(toast)}</p>` : ''}</div>
    <main id="main" tabindex="-1">${body}</main>
    <nav class="tabs" aria-label="Main">
      ${tab('today', 'Today', icons.today)}
      ${tab('patterns', 'Patterns', icons.patterns)}
      ${tab('appointment', 'Appointment', icons.appointment)}
    </nav>`
}

function backLink(href: string, label: string): string {
  return `<a href="${href}" class="back">${icons.back}<span>${esc(label)}</span></a>`
}

function pips(v: Impact | null): string {
  if (v === null) return `<span class="pips none" aria-hidden="true"></span>`
  return `<span class="pips v${v}" aria-hidden="true"><i></i><i></i><i></i></span>`
}

function pinnedExperiences(extraIds: Iterable<string> = []): Experience[] {
  const ids = [...diary.prefs().pinned]
  for (const id of extraIds) if (!ids.includes(id)) ids.push(id)
  return ids.map(id => experienceById.get(id)).filter((e): e is Experience => !!e)
}

function trackedEverIds(): string[] {
  const ids = new Set<string>(diary.prefs().pinned)
  for (const r of diary.list()) for (const id of Object.keys(r.ratings)) ids.add(id)
  return [...ids].filter(id => experienceById.has(id))
}

// ---------------------------------------------------------------- views

function viewWelcome(): string {
  return shell(
    `<section class="hero">
      <div class="hero-comma" aria-hidden="true">${icons.comma}</div>
      <p class="eyebrow">A perimenopause and menopause journal</p>
      <h1>What have you noticed lately?</h1>
      <p class="lede">Note how things affected your day, in a few seconds. Over time it becomes a record you can bring to your GP.</p>
      <div class="actions">
        <a class="btn primary" href="#/setup?next=day">Record today</a>
        <a class="btn secondary" href="#/setup?next=appointment">Prepare for an appointment</a>
      </div>
    </section>`,
    { nav: 'today' },
  )
}

function viewSetup(route: Route): string {
  const prefs = diary.prefs()
  const first = !prefs.setupDone
  const chosen = new Set(prefs.pinned.length ? prefs.pinned : starterIds)
  const option = (e: Experience) => `
    <label class="choice">
      <input type="checkbox" name="pin" value="${esc(e.id)}" ${chosen.has(e.id) ? 'checked' : ''}>
      <span class="box" aria-hidden="true">${icons.check}</span>
      <span>${esc(e.label)}</span>
    </label>`
  const general = experiences.filter(e => !e.sensitive)
  const personal = experiences.filter(e => e.sensitive)
  return shell(
    `${first ? '' : backLink('#/settings', 'Settings')}
    ${
      first
        ? `<section class="card privacy">
            <h1>Before you start</h1>
            <ul class="points">
              <li>Your entries stay in this browser, on this device. Nothing is sent to us or anyone else.</li>
              <li>Anyone who can open this browser on your phone could see them.</li>
              <li>Clearing your browser data deletes them. On iPhone, Safari can also remove them if you don't open Me, Lately for a week.</li>
              <li>You can erase everything at any time in Settings.</li>
              <li>Me, Lately doesn't monitor your entries or assess symptoms. If something worries you, contact your GP practice or NHS 111.</li>
            </ul>
          </section>`
        : ''
    }
    <form class="setup" data-form="setup" data-next="${esc(route.query.get('next') ?? '')}">
      <h${first ? 2 : 1}>What would you like to keep track of?</h${first ? 2 : 1}>
      <p class="muted">Choose up to ${MAX_PINNED}. You can change this whenever you like. ${first ? '' : 'Unticking something keeps the days you have already recorded.'}</p>
      <fieldset class="choices"><legend class="sr-only">Experiences</legend>${general.map(option).join('')}</fieldset>
      <h3 class="subhead">More personal</h3>
      <fieldset class="choices"><legend class="sr-only">More personal experiences</legend>${personal.map(option).join('')}</fieldset>
      <p class="count" data-pin-count aria-live="polite"></p>
      <p class="error" data-error role="alert"></p>
      <button class="btn primary wide" type="submit">${first ? 'Start' : 'Save'}</button>
    </form>`,
    { nav: first ? null : 'today' },
  )
}

function viewToday(): string {
  const prefs = diary.prefs()
  if (!prefs.setupDone) return viewWelcome()
  const t = today()
  const rec = diary.load(t)
  const all = diary.list()
  const recent = all.filter(r => r.day !== t).slice(-5).reverse()

  let top: string
  if (rec) {
    const rows = pinnedExperiences(Object.keys(rec.ratings))
      .filter(e => rec.ratings[e.id] !== undefined)
      .map(e => {
        const v = rec.ratings[e.id]!
        return `<li><span class="exp">${esc(e.label)}</span><span class="val">${pips(v)}${esc(levelLabel(v))}</span></li>`
      })
      .join('')
    top = `<section>
      <p class="eyebrow">${esc(formatWeekday(t))}</p>
      <h1>Today</h1>
      <ul class="entry-list card">${rows}</ul>
      <div class="actions">
        <a class="btn primary" href="#/day/${t}">Edit today</a>
        <a class="btn secondary" href="#/appointment?add=1">Add a question for my GP</a>
      </div>
    </section>`
  } else {
    const last = all[all.length - 1]
    const gap = last ? diffDays(last.day, t) : 0
    const heading = !last ? 'What have you noticed lately?' : gap > 7 ? 'Welcome back.' : 'How are you today?'
    const sub = !last
      ? 'One rating is enough. Skip anything you like.'
      : gap > 7
        ? 'Start with today, or choose another date.'
        : 'One rating is enough.'
    top = `<section class="hero small">
      <div class="hero-comma" aria-hidden="true">${icons.comma}</div>
      <p class="eyebrow">${esc(formatWeekday(t))}</p>
      <h1>${heading}</h1>
      <p class="lede">${sub}</p>
      <div class="actions">
        <a class="btn primary" href="#/day/${t}">Record today</a>
        <a class="btn secondary" href="#/appointment">Prepare for an appointment</a>
      </div>
    </section>`
  }

  return shell(
    `${top}
    <form class="other-day" data-form="other-day">
      <label for="other-day">Record another day</label>
      <div class="row">
        <input type="date" id="other-day" name="day" max="${t}" required>
        <button class="btn quiet" type="submit">Open</button>
      </div>
    </form>
    ${
      recent.length
        ? `<section><h2 class="subhead">Recent days</h2><ul class="day-list">${recent.map(dayListItem).join('')}</ul></section>`
        : ''
    }`,
    { nav: 'today' },
  )
}

function dayListItem(r: DayRecord): string {
  const parts = Object.entries(r.ratings)
    .map(([id, v]) => `${experienceById.get(id)?.short ?? id}: ${levelLabel(v)}`)
    .join(' · ')
  return `<li><a href="#/day/${r.day}"><span class="date">${esc(formatWeekday(r.day))}</span><span class="muted">${esc(parts)}</span></a></li>`
}

function viewDay(route: Route): string {
  const t = today()
  const day = route.param
  if (!isDay(day)) return shell(`${backLink('#/', 'Today')}<h1>That date isn't valid.</h1>`, { nav: 'today' })
  if (day > t) {
    return shell(
      `${backLink('#/', 'Today')}<h1>${esc(formatWeekday(day))}</h1><p>You can't record a day that hasn't happened yet.</p>`,
      { nav: 'today' },
    )
  }
  if (!diary.prefs().setupDone) {
    go('#/setup?next=day')
    return ''
  }
  const rec = diary.load(day)
  if (!draft || draft.day !== day) {
    draft = { day, ratings: { ...(rec?.ratings ?? {}) }, baseRevision: rec?.revision ?? null, saving: false }
  }
  const prompt = promptText(diary.prefs().wording)
  const list = pinnedExperiences(Object.keys(rec?.ratings ?? {}))

  const block = (e: Experience) => {
    const v = draft!.ratings[e.id]
    return `<fieldset class="rate" data-exp="${esc(e.id)}">
      <legend><span class="exp-name">${esc(e.label)}</span><span class="prompt">${esc(prompt)}</span></legend>
      ${e.hint ? `<p class="hint">${esc(e.hint)}</p>` : ''}
      <div class="levels">
        ${IMPACTS.map(
          i => `<label class="level">
            <input type="radio" name="r-${esc(e.id)}" value="${i}" ${v === i ? 'checked' : ''}>
            <span class="pill">${pips(i)}<span class="lbl">${esc(levelLabel(i))}</span></span>
            <span class="sr-only">, ${esc(levelMeaning(i))}</span>
          </label>`,
        ).join('')}
      </div>
      <button type="button" class="link clear" data-action="clear" data-exp="${esc(e.id)}" ${v === undefined ? 'hidden' : ''}>Clear ${esc(e.short.toLowerCase())}</button>
    </fieldset>`
  }

  return shell(
    `${backLink('#/', 'Today')}
    <form class="checkin" data-form="checkin">
      <p class="eyebrow">${day === t ? 'Today' : rec ? 'Editing' : 'Recording'}</p>
      <h1>${esc(formatWeekday(day))}</h1>
      <div class="row date-row">
        <label for="change-day" class="muted">Change date</label>
        <input type="date" id="change-day" value="${day}" max="${t}" data-action="change-day">
      </div>
      ${list.length ? list.map(block).join('') : '<p>You are not tracking anything yet.</p>'}
      <p class="muted small"><a href="#/setup">Change what you track</a></p>
      <div class="savebar">
        <p class="error" data-error role="alert"></p>
        <div class="row">
          <button type="submit" class="btn primary wide" data-save></button>
        </div>
        ${rec ? `<button type="button" class="link danger" data-action="delete-day">Delete this day</button>` : ''}
      </div>
    </form>`,
    { nav: 'today' },
  )
}

function refreshCheckin(): void {
  if (!draft) return
  const btn = app.querySelector<HTMLButtonElement>('[data-save]')
  if (!btn) return
  const empty = Object.keys(draft.ratings).length === 0
  const exists = draft.baseRevision !== null
  const dirty = draftDirty()
  if (empty && exists) {
    btn.textContent = 'Delete this day'
    btn.classList.add('danger')
    btn.disabled = draft.saving
  } else {
    btn.textContent = draft.saving ? 'Saving…' : 'Save'
    btn.classList.remove('danger')
    btn.disabled = draft.saving || empty || (exists && !dirty)
  }
  for (const fs of app.querySelectorAll<HTMLElement>('fieldset.rate')) {
    const id = fs.dataset.exp!
    const clear = fs.querySelector<HTMLButtonElement>('[data-action="clear"]')
    if (clear) clear.hidden = draft.ratings[id] === undefined
  }
}

function viewPatterns(route: Route): string {
  if (!diary.prefs().setupDone) return viewWelcome()
  const t = today()
  const ids = trackedEverIds()
  const e = experienceById.get(route.query.get('e') ?? '') ?? experienceById.get(ids[0] ?? '')
  const n = [7, 28, 90].includes(Number(route.query.get('n'))) ? Number(route.query.get('n')) : 7
  if (!e) return shell(`<h1>Patterns</h1><p>Choose what to track first.</p><a class="btn primary" href="#/setup">Choose</a>`, { nav: 'patterns' })

  const rows = diary.list()
  const range = lastDays(t, n)
  const counts = summarise(rows, e.id, range)
  const days = dayByDay(rows, e.id, range)
  const ratedDays = days.filter(d => d.value !== null)
  const single = counts.rated === 1 && ratedDays[0] ? { day: ratedDays[0].day, value: ratedDays[0].value! } : undefined
  const lines = describeForYou(counts, e, levelLabel, single)
  const cmp = compare(rows, e.id, t, n)
  const q = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ e: e.id, n: String(n), ...patch })
    return `#/patterns?${p}`
  }

  const chips = ids
    .map(id => experienceById.get(id)!)
    .map(x => `<a class="chip" href="${q({ e: x.id })}" ${x.id === e.id ? 'aria-current="true"' : ''}>${esc(x.short)}</a>`)
    .join('')
  const lens = [7, 28, 90]
    .map(l => `<a class="chip" href="${q({ n: String(l) })}" ${l === n ? 'aria-current="true"' : ''}>${l} days</a>`)
    .join('')

  const cells = days
    .map(d => {
      const text = d.value === null ? 'not rated' : levelLabel(d.value)
      return `<a class="cell ${d.value === null ? 'missing' : ''}" href="#/day/${d.day}" aria-label="${esc(formatWeekday(d.day))}: ${esc(text)}">
        <span class="wd" aria-hidden="true">${esc(formatWeekdayShort(d.day).slice(0, n > 7 ? 1 : 3))}</span>
        ${pips(d.value)}
        <span class="dm" aria-hidden="true">${dayOfMonth(d.day)}</span>
      </a>`
    })
    .join('')

  const ongoing = `${formatRange(cmp.current.range)} (ongoing)`
  const compareText = cmp.show
    ? `<p>You chose Some or A lot on <strong>${cmp.current.counts.someOrALot} of ${cmp.current.counts.rated}</strong> rated days in ${esc(ongoing)}, and <strong>${cmp.previous.counts.someOrALot} of ${cmp.previous.counts.rated}</strong> in ${esc(formatRange(cmp.previous.range))}.</p>
       <p class="muted small">People tend to record more on difficult days, so treat this as a rough guide.</p>`
    : `<p class="muted">Comparison with ${esc(formatRange(cmp.previous.range))} is hidden. It needs at least ${cmp.needed} rated days in each period. So far there are ${cmp.current.counts.rated} and ${cmp.previous.counts.rated}.</p>`

  const history = rows.slice().reverse()

  return shell(
    `<h1>Patterns</h1>
    <div class="chips" role="group" aria-label="Experience">${chips}</div>
    <div class="chips" role="group" aria-label="Period">${lens}</div>
    <section class="card summary">
      <p class="eyebrow">${esc(e.label)} · ${esc(formatRange(range))}</p>
      <p class="big">${esc(lines[0] ?? '')}</p>
      ${lines[1] ? `<p>${esc(lines[1])}</p>` : ''}
      <p class="muted small">${esc(coverageLine(counts))}</p>
      <div class="grid ${n > 7 ? 'dense' : ''}">${cells}</div>
      <div class="legend" aria-hidden="true">
        <span>${pips(0)} None</span><span>${pips(1)} A little</span><span>${pips(2)} Some</span><span>${pips(3)} A lot</span><span>${pips(null)} Not rated</span>
      </div>
      <details class="how">
        <summary>How we worked this out</summary>
        <ul class="facts">
          <li>Period: ${esc(formatRange(range))}, ${counts.days} days.</li>
          <li>Days you rated ${esc(e.lower)}: ${counts.rated}. Days without a rating are unknown, not "none".</li>
          <li>Affected (A little, Some or A lot): ${counts.affected}.</li>
          <li>Some or A lot: ${counts.someOrALot}.</li>
        </ul>
        <ol class="daylist">${days
          .map(d => `<li><a href="#/day/${d.day}">${esc(formatWeekday(d.day))}</a> — ${d.value === null ? 'Not rated' : esc(levelLabel(d.value))}</li>`)
          .join('')}</ol>
        <p class="muted small">Something wrong? Tap a day to correct it. Calculation version ${CALCULATION_VERSION}.</p>
      </details>
    </section>
    <section class="card">
      <h2 class="subhead">Compared with the ${n} days before</h2>
      ${compareText}
    </section>
    ${history.length ? `<section><h2 class="subhead">All your days</h2><ul class="day-list">${history.map(dayListItem).join('')}</ul></section>` : ''}`,
    { nav: 'patterns' },
  )
}

function viewAppointment(route: Route): string {
  if (!diary.prefs().setupDone) {
    go('#/setup?next=appointment')
    return ''
  }
  const agenda = diary.agenda()
  const unused = catalogue.questionPrompts.filter(p => !agenda.questions.some(q => q.text === p))
  return shell(
    `<h1>Your appointment</h1>
    <p class="lede">Write down what matters, so you don't go blank on the day.</p>
    <section class="card">
      <label class="q-label" for="concern">What would you most like help with?</label>
      <textarea id="concern" data-action="concern" maxlength="${MAX_CONCERN}" rows="4" placeholder="For example: I'm struggling to concentrate at work after broken sleep.">${esc(agenda.concern)}</textarea>
      <p class="muted small" data-concern-status aria-live="polite"></p>
    </section>
    <section class="card">
      <h2 class="q-label">My questions</h2>
      ${
        agenda.questions.length
          ? `<ol class="questions">${agenda.questions
              .map(
                (qn, i) => `<li>
                  <label class="sr-only" for="q-${esc(qn.id)}">Question ${i + 1}</label>
                  <textarea id="q-${esc(qn.id)}" rows="2" maxlength="${MAX_QUESTION}" data-action="edit-question" data-id="${esc(qn.id)}">${esc(qn.text)}</textarea>
                  <button type="button" class="link danger" data-action="remove-question" data-id="${esc(qn.id)}">Remove<span class="sr-only"> question ${i + 1}</span></button>
                </li>`,
              )
              .join('')}</ol>`
          : '<p class="muted">No questions yet.</p>'
      }
      <form data-form="add-question" class="add-q">
        <label for="new-q" class="sr-only">New question</label>
        <textarea id="new-q" name="q" rows="2" maxlength="${MAX_QUESTION}" placeholder="Type a question"></textarea>
        <button class="btn secondary" type="submit">Add question</button>
      </form>
      ${
        unused.length
          ? `<p class="muted small">Ideas you can add:</p><div class="chips">${unused
              .map(p => `<button type="button" class="chip add" data-action="add-prompt" data-text="${esc(p)}">+ ${esc(p)}</button>`)
              .join('')}</div>`
          : ''
      }
    </section>
    <a class="btn primary wide" href="#/summary">Prepare my summary</a>`,
    { nav: 'appointment' },
  )
}

function buildReport(): ReportView {
  const sel = selection!
  return projectReport(
    { rows: diary.list(), agenda: diary.agenda(), revision: diary.revision() },
    {
      range: lastDays(today(), sel.length),
      experienceIds: trackedEverIds().filter(id => sel.experienceIds.has(id)),
      includeConcern: sel.includeConcern,
      questionIds: [...sel.questionIds],
    },
    experiences,
    levelLabel,
    today(),
  )
}

function reportHtml(v: ReportView, editable: boolean): string {
  const remove = (kind: string, id = '') =>
    editable ? `<button type="button" class="link remove" data-action="report-remove" data-kind="${kind}" data-id="${esc(id)}">Remove</button>` : ''
  return `<article class="report" aria-label="Summary preview">
    ${
      v.concern
        ? `<section><div class="rh"><h3>What I'd like to discuss</h3>${remove('concern')}</div><p>${esc(v.concern)}</p></section>`
        : ''
    }
    ${
      v.experiences.length
        ? `<section><h3>My record · ${esc(v.rangeLabel)}</h3>${v.experiences
            .map(e => `<div class="rx"><p>${e.lines.map(esc).join(' ')}</p>${remove('exp', e.id)}</div>`)
            .join('')}</section>`
        : ''
    }
    ${
      v.questions.length
        ? `<section><h3>My questions</h3><ol>${v.questions.map(q => `<li><span>${esc(q.text)}</span>${remove('question', q.id)}</li>`).join('')}</ol></section>`
        : ''
    }
    ${v.isEmpty ? '<p class="muted">Nothing selected yet. Choose what to include above.</p>' : `<footer>${esc(v.footer)}</footer>`}
  </article>`
}

function viewSummary(route: Route): string {
  if (!diary.prefs().setupDone) {
    go('#/setup?next=appointment')
    return ''
  }
  if (!selection || route.query.get('keep') !== '1') {
    selection = { length: 28, experienceIds: new Set(), includeConcern: false, questionIds: new Set() }
  }
  const sel = selection
  const agenda = diary.agenda()
  const range = lastDays(today(), sel.length)
  const rows = diary.list()
  const ids = trackedEverIds()
  const view = buildReport()
  shownReport = view

  const box = (attrs: string, checked: boolean, label: string, extra = '', disabled = false) => `
    <label class="choice ${disabled ? 'disabled' : ''}">
      <input type="checkbox" ${attrs} ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
      <span class="box" aria-hidden="true">${icons.check}</span>
      <span>${label}${extra ? `<span class="muted small block">${extra}</span>` : ''}</span>
    </label>`

  return shell(
    `${backLink('#/appointment', 'Appointment')}
    <h1>Your summary</h1>
    <p class="lede">Only the items you choose will appear in your summary.</p>
    <section class="card">
      <h2 class="subhead">Period</h2>
      <div class="chips" role="group" aria-label="Period">${[7, 28, 90]
        .map(l => `<button type="button" class="chip" data-action="sel-length" data-n="${l}" ${l === sel.length ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${l} days</button>`)
        .join('')}</div>
      <p class="muted small">${esc(formatRange(range))}</p>
      <h2 class="subhead">Include</h2>
      <fieldset class="choices">
        <legend class="sr-only">What to include</legend>
        ${box('data-sel="concern"', sel.includeConcern, "What I'd like to discuss", agenda.concern.trim() ? '' : 'Nothing written yet', !agenda.concern.trim())}
        ${ids
          .map(id => {
            const e = experienceById.get(id)!
            const c = summarise(rows, id, range)
            return box(`data-sel="exp" value="${esc(id)}"`, sel.experienceIds.has(id), esc(e.label), `Rated on ${c.rated} ${plural(c.rated, 'day', 'days')}${e.sensitive ? ' · personal' : ''}`)
          })
          .join('')}
        ${agenda.questions.map(qn => box(`data-sel="question" value="${esc(qn.id)}"`, sel.questionIds.has(qn.id), esc(qn.text))).join('')}
      </fieldset>
    </section>
    <h2 class="subhead">Preview</h2>
    <div data-preview>${reportHtml(view, true)}</div>
    <button type="button" class="btn primary wide" data-action="show" ${view.isEmpty ? 'disabled' : ''}>Show on screen</button>
    <p class="muted small center">Saving as PDF is coming next.</p>`,
    { nav: 'appointment' },
  )
}

function viewShow(): string {
  const v = shownReport
  if (!v || !selection || v.sourceRevision !== diary.revision()) {
    toast = 'Something changed, so check your summary again.'
    go('#/summary?keep=1')
    return ''
  }
  return shell(
    `<div class="show">
      <div class="show-bar"><button type="button" class="btn secondary" data-action="show-done">Done</button></div>
      <p class="eyebrow">Prepared by me</p>
      ${reportHtml(v, false)}
    </div>`,
    { bare: true },
  )
}

function viewSettings(): string {
  const prefs = diary.prefs()
  const tracked = pinnedExperiences().map(e => esc(e.label)).join(', ') || 'Nothing yet'
  return shell(
    `<h1>Settings</h1>
    <section class="card">
      <h2 class="subhead">What you track</h2>
      <p>${tracked}</p>
      <a class="btn secondary" href="#/setup">Change</a>
    </section>
    <section class="card">
      <h2 class="subhead">Your data</h2>
      <p>Your entries are stored only in this browser on this device. They aren't encrypted or backed up. Clearing browser data deletes them, and on iPhone Safari can remove them after a week without a visit.</p>
      ${
        erasePending
          ? `<div class="confirm" role="alertdialog" aria-labelledby="erase-q">
              <p id="erase-q"><strong>Erase everything?</strong> This deletes all your days, questions and settings from this browser. It can't be undone.</p>
              <div class="row"><button type="button" class="btn danger" data-action="erase-confirm">Erase everything</button><button type="button" class="btn quiet" data-action="erase-cancel">Cancel</button></div>
            </div>`
          : `<button type="button" class="btn danger-outline" data-action="erase">Erase everything</button>`
      }
    </section>
    <section class="card">
      <h2 class="subhead">Getting help</h2>
      <p>Me, Lately doesn't monitor your entries and can't tell how urgent something is. If you're worried about a symptom, contact your GP practice. For urgent advice, call 111 or visit <a href="https://111.nhs.uk/" target="_blank" rel="noopener noreferrer">111.nhs.uk</a> (opens in your browser). In an emergency, call 999.</p>
    </section>
    <section class="card">
      <h2 class="subhead">For testing</h2>
      <fieldset class="choices">
        <legend>Question under each experience</legend>
        ${(['a', 'b'] as const)
          .map(
            w => `<label class="choice radio"><input type="radio" name="wording" value="${w}" data-action="wording" ${prefs.wording === w ? 'checked' : ''}><span class="box" aria-hidden="true">${icons.check}</span><span>“${esc(promptText(w))}”</span></label>`,
          )
          .join('')}
      </fieldset>
    </section>
    <p class="muted small center">Me, Lately · early test version · catalogue v${catalogue.version} · scale v${catalogue.scale.version}<br>Not clinically reviewed yet. Not a medical device.</p>`,
    { nav: null },
  )
}

// ---------------------------------------------------------------- render + routing

let lastHash = location.hash
let currentRoute: Route = parseRoute()

function render(): void {
  const route = parseRoute()
  currentRoute = route
  if (route.name !== 'day') draft = null
  if (route.name !== 'settings') erasePending = false
  let html: string
  try {
    switch (route.name) {
      case 'setup':
        html = viewSetup(route)
        break
      case 'day':
        html = viewDay(route)
        break
      case 'patterns':
        html = viewPatterns(route)
        break
      case 'appointment':
        html = viewAppointment(route)
        break
      case 'summary':
        html = viewSummary(route)
        break
      case 'show':
        html = viewShow()
        break
      case 'settings':
        html = viewSettings()
        break
      default:
        html = viewToday()
    }
  } catch (err) {
    html = shell(`<h1>Something went wrong</h1><p>${esc(err instanceof Error ? err.message : String(err))}</p>`)
  }
  if (!html) return // a view redirected
  app.innerHTML = html
  document.body.classList.toggle('showing', route.name === 'show')
  toast = ''
  afterRender(route)
}

function afterRender(route: Route): void {
  if (route.name === 'day') refreshCheckin()
  if (route.name === 'setup') updatePinCount()
  if (route.name === 'appointment' && route.query.get('add')) document.getElementById('new-q')?.focus()
}

function focusMain(): void {
  const h1 = app.querySelector('h1') as HTMLElement | null
  if (h1) {
    h1.setAttribute('tabindex', '-1')
    h1.focus({ preventScroll: true })
  }
  window.scrollTo(0, 0)
}

window.addEventListener('hashchange', () => {
  // Leaving a check-in with unsaved changes: ask first.
  if (currentRoute.name === 'day' && draftDirty()) {
    const next = parseRoute()
    const sameDay = next.name === 'day' && next.param === draft?.day
    if (!sameDay && !confirm('Discard your unsaved changes?')) {
      history.replaceState(null, '', lastHash || '#/')
      return
    }
    draft = null
  }
  lastHash = location.hash
  render()
  focusMain()
})

window.addEventListener('beforeunload', e => {
  if (currentRoute.name === 'day' && draftDirty()) e.preventDefault()
})

// "Today" can change while the app sits in the background.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ['today', 'patterns'].includes(currentRoute.name)) render()
})

// ---------------------------------------------------------------- events

function showError(msg: string): void {
  const el = app.querySelector<HTMLElement>('[data-error]')
  if (el) el.textContent = msg
}

function updatePinCount(): void {
  const boxes = [...app.querySelectorAll<HTMLInputElement>('input[name="pin"]')]
  const n = boxes.filter(b => b.checked).length
  for (const b of boxes) b.disabled = !b.checked && n >= MAX_PINNED
  const el = app.querySelector('[data-pin-count]')
  if (el) el.textContent = `${n} of ${MAX_PINNED} chosen`
}

function saveDraft(): void {
  if (!draft || draft.saving) return
  const d = draft
  const empty = Object.keys(d.ratings).length === 0
  d.saving = true
  refreshCheckin()
  try {
    if (empty && d.baseRevision !== null) {
      if (!confirm(`Delete ${formatFull(d.day)}? This removes every rating for that day.`)) return
      diary.remove(d.day, d.baseRevision)
      toast = `Deleted ${formatFull(d.day)}.`
    } else {
      diary.save({ day: d.day, ratings: d.ratings }, d.baseRevision, today())
      toast = 'Saved.'
    }
    draft = null
    go('#/')
  } catch (err) {
    if (err instanceof StaleError) showError(err.message)
    else if (err instanceof SaveError) showError("This entry hasn't been saved. Please try again.")
    else if (err instanceof ValidationError) showError(err.message)
    else showError("This entry hasn't been saved. Please try again.")
  } finally {
    if (draft === d) {
      d.saving = false
      refreshCheckin()
    }
  }
}

app.addEventListener('submit', e => {
  const form = e.target as HTMLFormElement
  e.preventDefault()
  switch (form.dataset.form) {
    case 'setup': {
      const pinned = [...form.querySelectorAll<HTMLInputElement>('input[name="pin"]:checked')].map(b => b.value)
      if (pinned.length === 0) return showError('Choose at least one thing to track.')
      try {
        const wasFirst = !diary.prefs().setupDone
        diary.setPrefs({ pinned, setupDone: true })
        const next = form.dataset.next
        if (!wasFirst) toast = 'Saved.'
        go(next === 'appointment' ? '#/appointment' : next === 'day' ? `#/day/${today()}` : wasFirst ? '#/' : '#/settings')
      } catch (err) {
        showError(err instanceof Error ? err.message : 'Could not save.')
      }
      return
    }
    case 'checkin':
      return saveDraft()
    case 'other-day': {
      const v = (form.elements.namedItem('day') as HTMLInputElement).value
      if (isDay(v) && v <= today()) go(`#/day/${v}`)
      return
    }
    case 'add-question': {
      const ta = form.elements.namedItem('q') as HTMLTextAreaElement
      try {
        diary.addQuestion(ta.value)
        render()
        document.getElementById('new-q')?.focus()
      } catch (err) {
        if (!(err instanceof ValidationError)) alert('Your question has not been saved. Please try again.')
      }
      return
    }
  }
})

app.addEventListener('change', e => {
  const el = e.target as HTMLInputElement
  if (el.name === 'pin') return updatePinCount()
  if (el.type === 'radio' && el.name.startsWith('r-') && draft) {
    const id = el.name.slice(2)
    const v = Number(el.value)
    if (isImpact(v)) draft.ratings[id] = v
    showError('')
    return refreshCheckin()
  }
  if (el.dataset.action === 'change-day') {
    if (isDay(el.value) && el.value <= today()) go(`#/day/${el.value}`)
    return
  }
  if (el.dataset.action === 'wording') {
    diary.setPrefs({ wording: el.value === 'b' ? 'b' : 'a' })
    return
  }
  if (el.dataset.action === 'edit-question') {
    try {
      diary.updateQuestion(el.dataset.id!, el.value)
      if (!el.value.trim()) render()
    } catch {
      alert('Your question has not been saved. Please try again.')
    }
    return
  }
  if (el.dataset.sel && selection) {
    if (el.dataset.sel === 'concern') selection.includeConcern = el.checked
    if (el.dataset.sel === 'exp') toggle(selection.experienceIds, el.value, el.checked)
    if (el.dataset.sel === 'question') toggle(selection.questionIds, el.value, el.checked)
    refreshPreview()
  }
})

function rerenderSummary(): void {
  const y = window.scrollY
  history.replaceState(null, '', '#/summary?keep=1')
  lastHash = location.hash
  render()
  window.scrollTo(0, y)
}

function toggle(set: Set<string>, v: string, on: boolean): void {
  if (on) set.add(v)
  else set.delete(v)
}

function refreshPreview(): void {
  const view = buildReport()
  shownReport = view
  const box = app.querySelector('[data-preview]')
  if (box) box.innerHTML = reportHtml(view, true)
  const show = app.querySelector<HTMLButtonElement>('[data-action="show"]')
  if (show) show.disabled = view.isEmpty
}

let concernTimer: number | undefined
app.addEventListener('input', e => {
  const el = e.target as HTMLTextAreaElement
  if (el.dataset.action !== 'concern') return
  const status = app.querySelector('[data-concern-status]')
  if (status) status.textContent = ''
  window.clearTimeout(concernTimer)
  concernTimer = window.setTimeout(() => {
    try {
      diary.setConcern(el.value)
      if (status) status.textContent = 'Saved'
    } catch {
      if (status) status.textContent = "This hasn't been saved. Keep this page open and try again."
    }
  }, 500)
})

app.addEventListener('click', e => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('[data-action]')
  if (!el) return
  const action = el.dataset.action
  switch (action) {
    case 'clear': {
      if (!draft) return
      const id = el.dataset.exp!
      delete draft.ratings[id]
      for (const r of app.querySelectorAll<HTMLInputElement>(`input[name="r-${CSS.escape(id)}"]`)) r.checked = false
      refreshCheckin()
      return
    }
    case 'delete-day': {
      if (!draft || draft.baseRevision === null) return
      if (!confirm(`Delete ${formatFull(draft.day)}? This removes every rating for that day.`)) return
      try {
        diary.remove(draft.day, draft.baseRevision)
        toast = `Deleted ${formatFull(draft.day)}.`
        draft = null
        go('#/')
      } catch (err) {
        showError(err instanceof StaleError ? err.message : "This day hasn't been deleted. Please try again.")
      }
      return
    }
    case 'remove-question':
      try {
        diary.removeQuestion(el.dataset.id!)
        render()
      } catch {
        alert('Could not remove the question. Please try again.')
      }
      return
    case 'add-prompt':
      try {
        diary.addQuestion(el.dataset.text ?? '')
        render()
      } catch {
        alert('Your question has not been saved. Please try again.')
      }
      return
    case 'sel-length':
      if (selection) {
        selection.length = Number(el.dataset.n) || 28
        rerenderSummary()
      }
      return
    case 'report-remove':
      if (!selection) return
      if (el.dataset.kind === 'concern') selection.includeConcern = false
      if (el.dataset.kind === 'exp') selection.experienceIds.delete(el.dataset.id!)
      if (el.dataset.kind === 'question') selection.questionIds.delete(el.dataset.id!)
      rerenderSummary()
      return
    case 'show': {
      // Rebuild from current data so a stale preview can never be shown.
      const fresh = buildReport()
      if (fresh.isEmpty) return
      shownReport = fresh
      go('#/show')
      return
    }
    case 'show-done':
      go('#/summary?keep=1')
      return
    case 'erase':
      erasePending = true
      render()
      app.querySelector<HTMLButtonElement>('[data-action="erase-cancel"]')?.focus()
      return
    case 'erase-cancel':
      erasePending = false
      render()
      return
    case 'erase-confirm':
      try {
        diary.eraseAll()
        erasePending = false
        draft = null
        selection = null
        shownReport = null
        toast = 'Everything has been erased from this browser.'
        go('#/')
      } catch {
        alert('Could not erase. Please try again.')
      }
      return
  }
})

render()
