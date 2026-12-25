import { Preview } from './Photos'
import React, { useEffect, useState, useRef } from 'react'
import {
  Check,
  ChevronRight,
  ExternalLink,
  Upload,
  ArrowRight,
  Clock,
  AlertCircle,
  PlaneTakeoff,
  PlaneLanding,
  Volume2,
  Trash2,
} from 'lucide-react'
import { phrases, signs, getSteps } from './guide'
import { compareBags, load, save, verifyTrip, practice, localTime, before } from './trip'
import BagModel from './BagModel'
import PracticeStep from './PracticeStep'
import './panels.css'
const repo = 'https://github.com/Wai-999/Airport_Navigation_3D_Model'
const langNames = { en: 'English', my: 'မြန်မာ', ko: '한국어', th: 'ไทย' }
const targets = ['ICN → BKK', 'BKK → ICN']
export function speak(text, lang) {
  if (!window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = { en: 'en-US', my: 'my-MM', ko: 'ko-KR', th: 'th-TH' }[lang]
  u.rate = 0.93
  window.speechSynthesis.speak(u)
}
function Link({ href, children }) {
  return (
    <a className="offsite" target="_blank" rel="noreferrer" href={href}>
      {children} <ExternalLink size={14} />
    </a>
  )
}
function Tabs({ items, active, set }) {
  return (
    <div className="tabs">
      {items.map((name, i) => (
        <button key={name} onClick={() => set(i)} aria-pressed={active === i}>
          {name}
        </button>
      ))}
    </div>
  )
}
function Reminder({ children }) {
  return (
    <div className="reminder">
      <AlertCircle size={17} />
      <div>{children}</div>
    </div>
  )
}
function Board({ airport, arrival }) {
  const url =
    airport === 'ICN'
      ? 'https://www.airport.kr/ap_en/' + (arrival ? '1399' : '1396') + '/subview.do'
      : 'https://suvarnabhumi.airportthai.co.th/flight?type=' + (arrival ? 'a' : 'd')
  return (
    <Link href={url}>
      {airport} · Official {arrival ? 'arrivals' : 'departures'}
    </Link>
  )
}
function Manual({ id, step, details, setDetails, arrival, airport }) {
  const key = id + '-' + step,
    val = details[key],
    label = arrival ? 'Baggage belt' : step === 5 ? 'Gate' : 'Counter'
  const [text, input] = useState(val?.text || '')
  const [draft, change] = useState(!val)
  const saveValue = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setDetails((prev) => ({
      ...prev,
      [key]: {
        text: text.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    }))
    change(false)
  }
  return (
    <div className="manual">
      <h3>{label} · manual note</h3>
      {draft ? (
        <form className="pair" onSubmit={saveValue}>
          <input
            value={text}
            onChange={(e) => input(e.target.value)}
            placeholder={'Read the ' + label.toLowerCase() + ' on a display'}
            aria-label={label}
            maxLength={15}
          />
          <button type="submit" className="subbtn" disabled={!text.trim()}>
            Save
          </button>
        </form>
      ) : (
        <div className="pair">
          <strong>{val.text}</strong>
          <small>Entered at {val.time}</small>
          <button className="subbtn" onClick={() => change(true)}>
            Change
          </button>
        </div>
      )}
      <small>
        This session only. Check again at the airport. This note never authorizes access or changes the
        physical map.
      </small>
      {label === 'Gate' && val && !draft && (
        <Reminder>
          {airport === 'BKK' && /^s\s*1(0[1-9]|1\d|2[0-8])$/i.test(val.text)
            ? 'Confirm the SAT-1 connection before taking the automated train.'
            : airport === 'ICN' && /^1(0[1-9]|[12]\d|3[012])$/.test(val.text)
              ? 'Confirm the concourse shuttle with staff before the one-way ride.'
              : 'Follow the confirmed gate signs. If the gate changes, confirm the new concourse with staff.'}
        </Reminder>
      )}
      <Board {...{ airport, arrival }} />
    </div>
  )
}
export function Details({
  photos,
  item,
  lang,
  step,
  id,
  arrival,
  airport,
  flight,
  details,
  setDetails,
  show,
  next,
}) {
  const fields = {
    en: ['Look for', 'Have ready', 'Finish when'],
    ko: ['찾을 표지', '준비물', '완료 기준'],
    th: ['มองหา', 'เตรียม', 'เสร็จเมื่อ'],
    my: ['ရှာရန်', 'ပြင်ဆင်ရန်', 'ပြီးစီးချိန်'],
  }[lang]
  const [minutes, setMinutes] = useState(65)
  const isLate = airport === 'BKK' && arrival && step === 5
  return (
    <div className="panel">
      <div className="pair">
        <b>
          {airport} · {flight.flight}
        </b>
        <button className="smallBtn" onClick={() => speak(item.action + ' ' + item.detail, lang)}>
          <Volume2 size={16} />
          Listen
        </button>
      </div>
      <p className="lead">{item.action}</p>
      <Preview {...{ airport, arrival, step, lang }} open={photos} />
      <div className="facts">
        {[item.cue, item.prepare, item.done].map((s, i) => (
          <div key={i}>
            <small>{fields[i]}</small>
            <strong>{s}</strong>
          </div>
        ))}
      </div>
      <p>{item.detail}</p>
      <PracticeStep {...{ airport, arrival, step }} />
      {isLate && (
        <div className="manual">
          <h3>Late-night arrival</h3>
          <label>
            Practice time after landing · {minutes} min
            <input
              type="range"
              value={minutes}
              min={0}
              max={360}
              step={5}
              onChange={(e) => setMinutes(+e.target.value)}
            />
          </label>
          <b>
            Public exit ·{' '}
            {flight.arrive
              ? localTime(before(flight.arrive, -minutes), 'BKK')
              : new Date(Date.UTC(2000, 1, 1, 0, minutes)).toISOString().slice(11, 16) +
                ' ICT (midnight demo)'}
          </b>
          <small>
            Allow time for immigration and bags. Check departures with the operator before heading for the
            train. Ask for the official taxi queue if rail service has ended.
          </small>
        </div>
      )}
      {((arrival && step === 3) || (!arrival && [1, 2, 5].includes(step))) && (
        <Manual {...{ id, step: step === 2 ? 1 : step, details, setDetails, arrival, airport }} />
      )}
      <div className="pair">
        <Link href={item.source}>Official reference</Link>
        <button className="smallBtn" onClick={() => show('book')}>
          Ask for help <ChevronRight size={15} />
        </button>
      </div>
      <button className="primary" onClick={next}>
        {step === 5 ? 'Finish practice' : 'Complete step'} <Check size={17} />
      </button>
    </div>
  )
}
const checklist = [
  'Passport and booking',
  'Check entry requirements for your passport and destination',
  'Confirm terminal, counter and check-in deadline',
  'Check cabin bags and checked bag',
  'Review battery, power bank and liquid rules',
  'Charge phone and save the guide offline',
]
export function TripPanel({ trip, setTrip, leg, setDetails, show }) {
  const file = useRef(),
    [idx, index] = useState(leg),
    [message, msg] = useState(''),
    [remember, store] = useState(!!load('trip', null)),
    [now, time] = useState(Date.now()),
    [buffer, pad] = useState(180)
  const [checks, setChecks] = useState(() => load('checklist' + leg, []))
  const active = trip.name !== practice.name,
    l = trip.legs[idx],
    dep = idx ? 'BKK' : 'ICN',
    dest = idx ? 'ICN' : 'BKK'
  useEffect(() => {
    const it = setInterval(() => time(Date.now()), 10000)
    return () => clearInterval(it)
  }, [])
  function keep(value) {
    const saved = save('trip', value && active ? trip : null)
    if (!saved) {
      msg('Device storage is unavailable. Import again next session.')
      return
    }
    store(value)
  }
  async function importFile(e) {
    const f = e.target.files[0]
    if (!f) return
    try {
      if (f.size > 24000) throw Error('Choose the small private trip JSON file.')
      const value = verifyTrip(JSON.parse(await f.text()))
      setTrip(value)
      setDetails({})
      const ok = save('trip', remember ? value : null)
      msg(ok ? 'Trip imported on this device.' : 'Imported for this session. Storage unavailable.')
    } catch {
      msg('Could not read this file. Choose the Airpath private trip JSON.')
    }
    e.target.value = ''
  }
  const mins = Math.ceil((Date.parse(l.depart) - now) / 60000)
  function toggle(i) {
    const next = checks.includes(i) ? checks.filter((v) => v !== i) : checks.concat(i)
    setChecks(next)
    save('checklist' + idx, next)
  }
  return (
    <div className="panel">
      <Tabs
        items={targets}
        active={idx}
        set={(i) => {
          index(i)
          setChecks(load('checklist' + i, []))
        }}
      />
      <div className="darkcard">
        <div className="pair">
          <b>{l.flight}</b>
          <span>{active ? 'Imported · scheduled' : 'Practice only'}</span>
        </div>
        <p>{l.airline}</p>
        {active ? (
          <>
            <div className="time">
              <Clock />
              {localTime(before(l.depart, buffer), dep)} <small>Arrive by · plan</small>
            </div>
            <div className="time">
              <PlaneTakeoff />
              {localTime(l.depart, dep)} <small>Depart</small>
            </div>
            <div className="time">
              <PlaneLanding />
              {localTime(l.arrive, dest)} <small>Arrive</small>
            </div>
            <b>
              {mins > 0
                ? Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min to scheduled departure'
                : 'Scheduled departure has passed'}
            </b>
          </>
        ) : (
          <p>
            Import your trip to see flight times, countdowns and baggage allowances. Booking files stay on
            this device.
          </p>
        )}
      </div>
      {active && (
        <>
          <label>
            Airport arrival buffer · {buffer} min
            <input
              type="range"
              min="60"
              max="300"
              step="15"
              value={buffer}
              onChange={(e) => pad(+e.target.value)}
            />
          </label>
          <p>{l.note}</p>
          <Reminder>
            Planning times only. Confirm deadlines, changes and boarding time with the airline.
          </Reminder>
        </>
      )}
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        aria-label="Trip file"
        onChange={importFile}
        hidden
      />
      <div className="pair">
        <button className="primary" onClick={() => file.current.click()}>
          <Upload size={18} />
          {active ? 'Replace trip' : 'Import trip'}
        </button>
        {active && (
          <button
            className="subbtn"
            onClick={() => {
              save('trip', null)
              setTrip(practice)
              store(false)
              setDetails({})
              msg('Trip removed.')
            }}
          >
            <Trash2 size={16} />
            Erase
          </button>
        )}
      </div>
      <label className="checkitem">
        <input type="checkbox" checked={remember} onChange={(e) => keep(e.target.checked)} />
        Remember trip on this device
      </label>
      {message && <small role="status">{message}</small>}
      <div className="pair">
        <Board airport={dep} arrival={false} />
        <Board airport={dest} arrival />
      </div>
      <h3>Before you leave</h3>
      <div>
        {checklist.map((s, i) => (
          <label key={i} className="checkitem">
            <input type="checkbox" checked={checks.includes(i)} onChange={() => toggle(i)} />
            {s}
          </label>
        ))}
      </div>
      <Link href={repo + '/blob/main/RESEARCH.md'}>Travel sources and limitations</Link>
    </div>
  )
}
export function Talk({ lang, airport }) {
  const [tab, select] = useState(0),
    [target, choose] = useState(airport === 'ICN' ? 'ko' : 'th'),
    [shown, display] = useState(null)
  const list = tab ? signs : phrases
  return (
    <div className="panel">
      <Tabs
        items={['Phrases', 'Airport signs']}
        active={tab}
        set={(i) => {
          select(i)
          display(null)
        }}
      />
      <div className="pair">
        <label htmlFor="target">Show translation in</label>
        <select id="target" value={target} onChange={(e) => choose(e.target.value)}>
          {Object.entries(langNames).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      {shown !== null ? (
        <div className="showcard">
          <small>{list[shown][lang]}</small>
          <h2 lang={target}>{list[shown][target]}</h2>
          <button className="primary" onClick={() => speak(list[shown][target], target)}>
            <Volume2 size={18} />
            Read aloud
          </button>
          <button className="subbtn" onClick={() => display(null)}>
            Back to list
          </button>
        </div>
      ) : (
        <div className="options">
          {list.map((s, i) => (
            <button key={i} onClick={() => display(i)}>
              <div>
                <b>{s[lang]}</b>
                <small lang={target}>{s[target]}</small>
              </div>
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
      )}
      <small>
        Practice translations. On-site wording can vary. Audio depends on installed device voices.
      </small>
    </div>
  )
}
const quiz = [
  [
    'The departures board shows no counter. What do you do?',
    ['Use the gate number', 'Check the board again or ask airline staff', 'Join any airline queue'],
    1,
    'A gate tells you where to board. Counters are assigned separately.',
  ],
  [
    'Your boarding pass and the gate screen disagree.',
    ['Go straight to the old gate', 'Follow the crowd', 'Confirm your flight and new gate with staff'],
    2,
    'Match the flight, destination and departure time before changing concourse.',
  ],
  [
    'You land at midnight and collect your bag an hour later.',
    [
      'Check service hours now and find a verified alternative',
      'Assume the train still runs',
      'Take the first offer inside the hall',
    ],
    0,
    'Use the exit time and official pickup signs.',
  ],
  [
    'Which sign leads to checked suitcases?',
    [8, 9, 7],
    1,
    'Match your arrival flight to the belt on the display.',
  ],
  [
    'You turned into the wrong corridor after immigration.',
    ['Go back through the checkpoint', 'Use a staff door', 'Stop at a public sign and ask for directions'],
    2,
    'Controlled areas can have one-way passages.',
  ],
  [
    'Your cabin bags are over the combined weight.',
    [
      'Ask the airline how to repack or check items',
      'Ignore the second bag',
      'Assume two independent limits',
    ],
    0,
    'Keep restricted items in their permitted place.',
  ],
  [
    'You need a step-free route to another level. Which sign helps?',
    [14, 13, 11],
    1,
    'Check the lift directory and confirm the exit floor.',
  ],
  [
    'You have a bag to collect at your destination. Which sign comes first after landing?',
    [1, 0, 8],
    0,
    'Follow arrivals when this is your final destination.',
  ],
  [
    'Practice board · Demo 1 to Bangkok, 19:00. Which row matches?',
    ['Demo 2 · Bangkok · 19:00', 'Demo 1 · Bangkok · 19:00', 'Demo 1 · Seoul · 19:00'],
    1,
    'Check all three fields together.',
  ],
  [
    'Your checked suitcase is missing.',
    ['Leave for the city', 'Take a similar bag', 'Contact baggage services and show the receipt'],
    2,
    'Keep your baggage receipt handy and ask for help before leaving the hall.',
  ],
  [
    'You are at the confirmed check-in island. Where does the line start?',
    ['At the signed queue opening', 'Behind the desks', 'Across the belt barrier'],
    0,
    'Match your flight, airline and queue class before joining.',
  ],
]
export function Practice({ lang }) {
  const [i, index] = useState(0),
    [answer, pick] = useState(null)
  const [question, choices, correct, reason] = quiz[i]
  return (
    <div className="panel">
      <small>
        Rehearsal · {i + 1} of {quiz.length}
      </small>
      <h3>{question}</h3>
      <div className="options">
        {choices.map((a, k) => (
          <button className={answer === k ? 'chosen' : ''} key={k} onClick={() => pick(k)}>
            {typeof a === 'number' ? signs[a][lang] : a}
            {answer === k && <Check />}
          </button>
        ))}
      </div>
      {answer !== null && (
        <p role="status">
          <b>{correct === answer ? 'Correct. ' : 'Try again. '}</b>
          {reason}
        </p>
      )}
      <button
        disabled={answer !== correct}
        className="primary"
        onClick={() => {
          pick(null)
          index((i + 1) % quiz.length)
        }}
      >
        {i === quiz.length - 1 ? 'Practice again' : 'Next question'}
        <ArrowRight size={16} />
      </button>
    </div>
  )
}
const defaultBags = [
  [36, 25, 14, 2],
  [52, 36, 19, 7],
  [70, 45, 26, 13],
]
export function Bags({ trip, leg, show }) {
  const [idx, index] = useState(leg),
    [kind, choose] = useState(1),
    [entries, edit] = useState(() => load('measurements', [defaultBags, defaultBags]))
  const l = trip.legs[idx],
    bags = entries[idx],
    current = bags[kind],
    res = compareBags(bags, l),
    r = res[kind]
  function change(j, v) {
    const data = entries.map((a, i) =>
      i !== idx ? a : a.map((b, k) => (k !== kind ? b : b.map((n, p) => (p === j ? v : n)))),
    )
    edit(data)
    save('measurements', data)
  }
  const ok = res.every((row) => row.valid && !row.overWeight && !row.overSize)
  return (
    <div className="panel">
      <Tabs items={targets} active={idx} set={index} />
      <div className="pair">
        <b>{l.flight}</b>
        <small>
          {trip === practice || trip.name === practice.name
            ? 'Illustrative allowances'
            : 'Imported ticket limits'}
        </small>
      </div>
      <Tabs items={['Personal item', 'Carry-on', 'Checked']} active={kind} set={choose} />
      <div className="bagholder">
        <BagModel dims={current.map(Number)} kind={kind} />
        <small>Drag to rotate</small>
      </div>
      <div className="measures">
        {['Length', 'Width', 'Height', 'Weight'].map((name, j) => (
          <label key={j}>
            {name} <small>{j === 3 ? 'kg' : 'cm'}</small>
            <input
              type="number"
              min="0"
              max="300"
              step=".1"
              value={current[j]}
              onChange={(e) =>
                change(j, e.target.value === '' ? '' : Math.max(0, Math.min(300, Number(e.target.value))))
              }
            />
          </label>
        ))}
      </div>
      <div className="facts">
        <div>
          <small>{kind === 2 ? 'Total dimensions' : 'Maximum size'}</small>
          <strong>
            {kind === 2
              ? r.total + ' / ' + l.checkedCm + ' cm'
              : (kind === 0 ? l.personal : l.cabin).join(' × ') + ' cm'}
          </strong>
        </div>
        <div>
          <small>Combined cabin weight</small>
          <strong>
            {r.combined} / {l.combinedKg} kg
          </strong>
        </div>
        <div>
          <small>Checked weight</small>
          <strong>
            {bags[2][3] || 0} / {l.checkedKg} kg
          </strong>
        </div>
      </div>
      <div className={ok ? 'allow' : 'warning'}>
        {ok
          ? 'All three bags fit the entered limits.'
          : res.map((row, i) =>
              row.valid && !row.overWeight && !row.overSize ? null : (
                <div key={i}>
                  {['Personal item', 'Carry-on', 'Checked'][i]} ·{' '}
                  {!row.valid
                    ? 'Complete the measurements'
                    : [
                        row.overSize ? 'Over size limit' : '',
                        row.overWeight
                          ? i === 2
                            ? 'Over weight limit'
                            : 'Combined cabin weight exceeded'
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                </div>
              ),
            )}
      </div>
      {idx === 1 && trip.name !== practice.name && (
        <Reminder>
          Suvarnabhumi’s general guide lists a 7 kg carry-on. If this differs from your ticket, confirm the
          combined allowance with your airline.{' '}
          <Link href="https://suvarnabhumi.airportthai.co.th/service/airport-guide/detail/Departure_Procedure_MTB">
            Airport guide
          </Link>
        </Reminder>
      )}
      <small>
        Starter measurements are examples. Include wheels and handles. Confirm fare, piece limits and
        discrepancies directly with the airline. This comparison does not guarantee acceptance.
      </small>
      <div className="pair">
        <button className="smallBtn" onClick={() => show('trip')}>
          Manage trip
        </button>
        <Link href={repo + '/blob/main/RESEARCH.md'}>Baggage references</Link>
      </div>
    </div>
  )
}
export function About({ online, cached, airport, show }) {
  return (
    <div className="panel">
      <Reminder>
        Illustrative airport model. The sequence teaches what to do. Positions, distances and queue layouts
        are fictional. Always follow local signs, official screens and staff.
      </Reminder>
      <p>
        Choose any step to preview it. Drag to orbit the model, pinch or scroll to zoom, and drag with two
        fingers or Shift to pan. Use the focus button to inspect your current stop.
      </p>
      <p>
        In Walk, drag to look around and use the arrows to move along the practice aisle. Choose the
        accessibility icon for a seated view. Start the tour for automatic transitions. Use the eye button to
        rehearse without a route.
      </p>
      <h3>Lost at the airport?</h3>
      <p>
        Match a sign to a step. If you are unsure where you are, stop and ask staff. This guide does not
        locate you or receive live assignments.
      </p>
      <button className="subbtn" onClick={() => show('book')}>
        Open phrasebook
      </button>
      <h3>
        {online ? 'Online' : 'Offline'} ·{' '}
        {cached ? 'Guide stored for offline use' : 'Offline storage unconfirmed'}
      </h3>
      <p>
        Use your browser’s Add to Home Screen or Install option. Progress and bag measurements save locally
        when storage is available. Import your private trip separately. Recheck flight times online.
      </p>
      <div className="pair">
        <Board airport={airport} arrival={false} />
        <Board airport={airport} arrival />
      </div>
      <Link href={repo + '/blob/main/RESEARCH.md'}>Sources, assumptions and limitations</Link>
      <Link href={repo}>View project on GitHub</Link>
    </div>
  )
}
