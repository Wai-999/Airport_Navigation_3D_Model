import React, { useEffect, useRef, useState } from 'react'
import { PhotoGuide, Preview, photoTitle } from './Photos'
import { createRoot } from 'react-dom/client'
import {
  PlaneTakeoff,
  PlaneLanding,
  Globe,
  BookOpen,
  Route,
  Luggage,
  Ticket,
  ChevronDown,
  Check,
  ArrowRight,
  ArrowLeft,
  Play,
  Pause,
  Plus,
  Minus,
  RotateCcw,
  Footprints,
  Box,
  Map,
  Eye,
  EyeOff,
  Info,
  DoorOpen,
  Monitor,
  BaggageClaim,
  ShieldCheck,
  IdCard,
  Signpost,
  Stamp,
  BusFront,
  ScanLine,
  Maximize,
  Minimize,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  Accessibility,
  Volume2,
  VolumeX,
  ListOrdered,
  Move3D,
  Focus,
  WifiOff,
  Sun,
  Moon,
} from 'lucide-react'
import { journeys, airports, practice, load, save } from './trip'
import { getSteps } from './guide'
import { TripPanel, Practice, Bags, Talk, Details, About, speak } from './panels'
import '@fontsource/noto-sans-myanmar/myanmar-400.css'
import './style.css'

const I = [DoorOpen, Monitor, Luggage, ShieldCheck, IdCard, PlaneTakeoff],
  A = [PlaneLanding, Signpost, Stamp, BaggageClaim, ScanLine, BusFront]
const names = ['English', 'မြန်မာ', '한국어', 'ไทย'],
  langs = ['en', 'my', 'ko', 'th']
const copy = [
  [
    'Journey',
    'Baggage',
    'Phrasebook',
    'My trip',
    'Journey steps',
    'Next step',
    'Step details',
    'Departures',
    'Arrivals',
    'Start tour',
    'Pause tour',
    'Walk',
    '2D map',
    '3D map',
    'Finish',
    'Practice',
    'Choose a journey',
    'Practice layout',
    'Level',
    'of',
    'Terminal 1',
    'Main terminal',
  ],
  [
    'ခရီးစဉ်',
    'ခရီးဆောင်အိတ်',
    'စကားစုများ',
    'ကျွန်ုပ်၏ခရီး',
    'ခရီးအဆင့်များ',
    'နောက်အဆင့်',
    'အသေးစိတ်',
    'ထွက်ခွာ',
    'ဆိုက်ရောက်',
    'စတင်',
    'ရပ်နား',
    'လမ်းလျှောက်',
    '2D မြေပုံ',
    '3D မြေပုံ',
    'ပြီးပြီ',
    'လေ့ကျင့်',
    'ခရီးစဉ်ရွေးပါ',
    'လေ့ကျင့်မြေပုံ',
    'အထပ်',
    '/',
    'Terminal 1',
    'အဓိကအဆောက်အအုံ',
  ],
  [
    '여정',
    '수하물',
    '회화',
    '내 여행',
    '이동 단계',
    '다음 단계',
    '자세히',
    '출발',
    '도착',
    '투어 시작',
    '일시 정지',
    '걷기',
    '2D 지도',
    '3D 지도',
    '완료',
    '연습',
    '여정 선택',
    '연습용 지도',
    '층',
    '/',
    '제1터미널',
    '메인 터미널',
  ],
  [
    'การเดินทาง',
    'สัมภาระ',
    'วลี',
    'ทริปของฉัน',
    'ขั้นตอน',
    'ขั้นต่อไป',
    'รายละเอียด',
    'ขาออก',
    'ขาเข้า',
    'เริ่มทัวร์',
    'หยุดทัวร์',
    'เดิน',
    'แผนที่ 2D',
    'แผนที่ 3D',
    'เสร็จ',
    'ฝึกฝน',
    'เลือกการเดินทาง',
    'แผนผังจำลอง',
    'ชั้น',
    '/',
    'อาคาร 1',
    'อาคารหลัก',
  ],
]
const base = import.meta.env.BASE_URL
function IconButton({ icon: Icon, label, ...props }) {
  return (
    <button className="iconbutton" aria-label={label} title={label} {...props}>
      <Icon size={19} />
    </button>
  )
}
function Modal({ title, close, children, photo }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className={photo ? 'photoDialog' : ''}
      aria-labelledby="dialogTitle"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialogBody">
        <header>
          <h2 id="dialogTitle">{title}</h2>
          <IconButton icon={X} label="Close" onClick={close} />
        </header>
        <div className="scrollPanel">{children}</div>
      </div>
    </dialog>
  )
}
function App() {
  const [id, setId] = useState(() => load('journey', 0)),
    [progress, setProgress] = useState(() => load('progress', [0, 0, 0, 0]))
  const [lang, setLang] = useState(() => load('language', 'en')),
    [trip, setTrip] = useState(() => load('trip', practice))
  const [modal, show] = useState(''),
    [mode, setMode] = useState('model'),
    [ready, setReady] = useState(false)
  const [routeShown, setRoute] = useState(true),
    [seated, setSeated] = useState(false),
    [playing, play] = useState(false),
    [audio, sound] = useState(false)
  const [full, expand] = useState(false),
    [online, connected] = useState(navigator.onLine),
    [cached, cache] = useState(false),
    [glError, error] = useState(false)
  const [details, setDetails] = useState({}),
    [speed, setSpeed] = useState(1)
  const [confirmations, record] = useState({})
  const [night, setNight] = useState(id === 1)
  const scene = useRef(),
    controller = useRef(null)
  const { airport, arrival, leg, level } = journeys[id],
    steps = getSteps(airport, arrival, lang),
    step = progress[id],
    item = steps[step],
    icons = arrival ? A : I,
    flight = trip.legs[leg]
  const t = copy[langs.indexOf(lang)],
    kind = (j) => t[j.arrival ? 8 : 7]
  const panelTitle = {
    trip: t[3],
    bags: t[1],
    book: t[2],
    selector: t[16],
    practice: t[15],
    language: 'Language',
    about: 'About this map',
    details: item.title,
    photos: photoTitle(lang),
    steps: t[4],
    finish: 'Journey complete',
  }
  const close = () => show('')
  function photos() {
    play(false)
    show('photos')
  }
  const refPhoto = { airport, arrival, step, lang, open: photos }
  function confirmPosition() {
    const time = new Intl.DateTimeFormat('en-GB', {
      timeZone: airport === 'ICN' ? 'Asia/Seoul' : 'Asia/Bangkok',
      hour: '2-digit',
      minute: '2-digit',
    }).format(Date.now())
    record((prev) => ({ ...prev, [id]: { step, time } }))
  }
  function go(n) {
    setProgress((prev) => prev.map((v, i) => (id === i ? n : v)))
  }
  function select(i) {
    play(false)
    setId(i)
    setNight(i === 1)
    close()
    expand(false)
  }
  function advance() {
    play(false)
    if (step === 5) show('finish')
    else go(step + 1)
  }
  function toggleTour() {
    if (!playing) {
      if (step === 5) go(0)
      if (mode === 'model') setMode('walk')
      play(true)
    } else play(false)
  }
  function navMode(m) {
    play(false)
    setMode(m)
  }
  useEffect(() => {
    save('journey', id)
    save('progress', progress)
    save('language', lang)
    document.documentElement.lang = lang
  }, [id, progress, lang])
  useEffect(() => {
    let done = false
    const sync = () => connected(navigator.onLine)
    addEventListener('online', sync)
    addEventListener('offline', sync)
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register(base + 'sw.js', { scope: base })
        .then(() => navigator.serviceWorker.ready)
        .then(() => {
          if (!done) cache(true)
        })
        .catch(() => cache(false))
    }
    const esc = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog')) expand(false)
    }
    addEventListener('keydown', esc)
    return () => {
      done = true
      removeEventListener('online', sync)
      removeEventListener('offline', sync)
      removeEventListener('keydown', esc)
    }
  }, [])
  useEffect(() => {
    if (!playing || modal) return
    const timer = setTimeout(() => {
      if (step === 5) {
        play(false)
        show('finish')
      } else go(step + 1)
    }, 10500 / speed)
    return () => clearTimeout(timer)
  }, [step, playing, modal, speed])
  useEffect(() => {
    if (audio && playing && !modal) speak(item.title + '. ' + item.action, lang)
    return () => window.speechSynthesis?.cancel()
  }, [step, audio, playing, lang, modal])
  useEffect(() => {
    if (mode === 'plan') return
    let cancelled = false
    const fail = () => {
      if (!cancelled) {
        error(true)
        setMode('plan')
      }
    }
    import('./view.js')
      .then(({ createView }) => {
        if (cancelled) return
        controller.current = createView(scene.current, airport, arrival, fail)
        setReady(true)
      })
      .catch((err) => {
        console.error(err)
        fail()
      })
    return () => {
      cancelled = true
      controller.current?.destroy()
      controller.current = null
      setReady(false)
    }
  }, [id, mode === 'plan'])
  useEffect(() => {
    controller.current?.setState({ step, mode, routeShown, seated, playing, night })
  }, [step, mode, ready, routeShown, seated, playing, night])
  function row(s, i) {
    const Icon = icons[i],
      active = i === step
    return (
      <li key={i} className={active ? 'active' : i < step ? 'passed' : ''}>
        <button
          aria-current={active ? 'step' : undefined}
          onClick={() => {
            play(false)
            if (active) show('details')
            else {
              go(i)
              close()
            }
          }}
        >
          <span className="node">{i < step ? <Check size={16} /> : i + 1}</span>
          <span className="step-name">{s.title}</span>
          <Icon size={18} />
        </button>
        {active && (
          <div className="action">
            <p>{s.action}</p>
            <Preview {...refPhoto} />
            {confirmations[id]?.step === step && (
              <small className="checkedAt">
                <Check size={12} />
                {confirmations[id].time} · {airport === 'ICN' ? 'KST' : 'ICT'}
              </small>
            )}
            <button onClick={() => show('details')}>
              {t[6]}
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </li>
    )
  }
  const makeList = () => <ol className="steps">{steps.map(row)}</ol>
  useEffect(() => {
    document.querySelector('aside .active')?.scrollIntoView({ block: 'nearest' })
  }, [step, lang, id])
  const actionBtn = (
    <div className="advance">
      {step > 0 && (
        <IconButton
          label="Previous step"
          icon={ArrowLeft}
          onClick={() => {
            play(false)
            go(step - 1)
          }}
        />
      )}
      <button className="primary" onClick={advance}>
        {step === 5 ? t[14] : t[5]} <ArrowRight size={18} />
      </button>
    </div>
  )
  const picker = (
    <button className="tripPicker" aria-label={t[16]} onClick={() => show('selector')}>
      <div className="flighticon">{arrival ? <PlaneLanding /> : <PlaneTakeoff />}</div>
      <div>
        <strong>
          {leg ? 'BKK' : 'ICN'} <ArrowRight size={16} />
          {leg ? 'ICN' : 'BKK'}
        </strong>
        <small>
          {airport} · {kind(journeys[id])}
          {trip.name !== practice.name ? ' · ' + flight.flight : ''}
        </small>
      </div>
      <ChevronDown size={18} />
    </button>
  )
  return (
    <div className={'app ' + (full ? 'full ' : '') + (lang === 'my' ? 'myanmar' : '')}>
      <header className="navbar">
        <button
          className="logo"
          onClick={() => {
            expand(false)
            navMode('model')
            controller.current?.reset()
          }}
          title="Reset map"
        >
          <img src={base + 'mark.svg'} alt="" />
          Airpath
        </button>
        <nav>
          {[
            [Route, t[0], ''],
            [Luggage, t[1], 'bags'],
            [BookOpen, t[2], 'book'],
            [Signpost, t[15], 'practice'],
          ].map(([Icon, name, m]) => (
            <button
              className={m === modal ? 'selected' : ''}
              key={m}
              onClick={() => (m ? show(m) : show('selector'))}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>
        <div className="navright">
          <button className="lang" onClick={() => show('language')}>
            <Globe size={17} />
            {lang.toUpperCase()}
            <ChevronDown size={14} />
          </button>
          <button className="mytrip" onClick={() => show('trip')}>
            <Ticket size={18} />
            {t[3]}
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside>
          {picker}
          <div className="side-heading">
            <h2>{t[4]}</h2>
            <span>
              {step + 1} {t[19]} 6
            </span>
          </div>
          <div className="stepsScroll">{makeList()}</div>
          <div className="sidebase">{actionBtn}</div>
        </aside>
        <main className={'map-area ' + mode + (night && mode !== 'plan' ? ' night' : '')}>
          <div className="airport-heading">
            <button className="mobileJourney" onClick={() => show('selector')}>
              {airport} · {kind(journeys[id])} <ChevronDown size={16} />
            </button>
            <h1>{airports[airport]}</h1>
            <div className="sub">
              <span>{airport === 'ICN' ? t[20] : t[21]}</span>
              <i />
              {kind(journeys[id])}
              {(arrival ? step >= 1 && step < 5 : step < 3) && (
                <>
                  <i />
                  {t[18]} {id === 3 && step < 3 ? 2 : level}
                </>
              )}
            </div>
          </div>
          <div className="viewMode">
            {[
              ['model', Box, 13],
              ['walk', Footprints, 11],
              ['plan', Map, 12],
            ].map(([m, Icon, k]) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => navMode(m)}
                disabled={m !== 'plan' && glError}
              >
                <Icon size={17} />
                {t[k]}
              </button>
            ))}
          </div>
          {mode !== 'plan' ? (
            <div className="scene" ref={scene}>
              {!ready && (
                <div className="loading">
                  <img src={base + 'mark.svg'} width="40" alt="" />
                  Preparing terminal…
                </div>
              )}
              {icons.map((Icon, i) => (
                <button
                  key={i}
                  data-pin=""
                  className={
                    'mapPin ' +
                    (step === i ? 'current' : '') +
                    (i === 0 ? ' first' : '') +
                    (i === 5 ? ' last' : '')
                  }
                  hidden={!routeShown || !ready || mode !== 'model'}
                  title={steps[i].title}
                  aria-label={'Show ' + steps[i].title}
                  onClick={() => {
                    if (i === step) show('details')
                    else {
                      go(i)
                      play(false)
                    }
                  }}
                >
                  <Icon size={17} />
                  <span>{steps[i].title}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flat">
              <div className="diagram">
                {steps.map((s, i) => {
                  const Icon = icons[i]
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        play(false)
                        go(i)
                      }}
                      className={'tile ' + (step === i ? 'here' : '')}
                    >
                      <span>{i + 1}</span>
                      <Icon />
                      <b>{s.title}</b>
                    </button>
                  )
                })}
              </div>
              {glError && <small>3D unavailable on this device. Using the step map.</small>}
            </div>
          )}
          <div className="rightTools">
            <div className="stack">
              <IconButton
                label={full ? 'Exit full screen' : 'Full screen'}
                icon={full ? Minimize : Maximize}
                onClick={() => expand(!full)}
              />
              {mode !== 'plan' && (
                <IconButton
                  label={routeShown ? 'Hide route' : 'Show route'}
                  icon={routeShown ? Eye : EyeOff}
                  onClick={() => setRoute(!routeShown)}
                />
              )}
              {mode !== 'plan' && (
                <IconButton
                  label={night ? 'Day lighting' : 'Night lighting'}
                  icon={night ? Sun : Moon}
                  onClick={() => setNight(!night)}
                />
              )}
              {mode === 'walk' && (
                <IconButton
                  label={seated ? 'Standing view' : 'Seated view'}
                  icon={Accessibility}
                  aria-pressed={seated}
                  onClick={() => setSeated(!seated)}
                />
              )}
            </div>
            {mode !== 'plan' && (
              <div className="stack">
                {mode === 'model' && (
                  <>
                    <IconButton
                      icon={Plus}
                      label="Zoom in"
                      onClick={() => controller.current?.magnify(1.24)}
                    />
                    <IconButton
                      icon={Minus}
                      label="Zoom out"
                      onClick={() => controller.current?.magnify(0.8)}
                    />
                    <IconButton
                      icon={Focus}
                      label="Focus on step"
                      onClick={() => controller.current?.center()}
                    />
                  </>
                )}
                <IconButton
                  icon={RotateCcw}
                  label="Reset view"
                  onClick={() => controller.current?.reset()}
                />
              </div>
            )}
          </div>
          {mode === 'walk' && (
            <div className="walkPad">
              <IconButton
                icon={ChevronLeft}
                label="Walk left"
                onClick={() => controller.current?.slide(-1.5)}
              />
              <div>
                <IconButton
                  icon={ChevronUp}
                  label="Move forward"
                  onClick={() => controller.current?.move(0.9)}
                />
                <IconButton
                  icon={ChevronDown}
                  label="Move back"
                  onClick={() => controller.current?.move(-0.9)}
                />
              </div>
              <IconButton
                icon={ChevronRight}
                label="Walk right"
                onClick={() => controller.current?.slide(1.5)}
              />
            </div>
          )}
          <div className="mapbar">
            <button className="about" onClick={() => show('about')}>
              <Info size={16} />
              {t[17]}
              {!online && <WifiOff size={16} />}
            </button>
            <div className="tour">
              <button onClick={toggleTour}>
                {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
                {t[playing ? 10 : 9]}
              </button>
              {playing && (
                <>
                  <button
                    className="speed"
                    title="Tour speed"
                    onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 0.75 : 1)}
                  >
                    {speed}×
                  </button>
                  <IconButton
                    icon={audio ? Volume2 : VolumeX}
                    label="Toggle narration"
                    onClick={() => sound(!audio)}
                  />
                </>
              )}
            </div>
            <button className="hint" onClick={() => show('about')}>
              {mode !== 'plan' && (
                <>
                  <Move3D size={16} />
                  {mode === 'walk' ? 'Drag to look' : 'Drag to rotate'}
                </>
              )}
            </button>
          </div>
          {full && (
            <div className="fullStep">
              <IconButton
                icon={ChevronLeft}
                label="Previous"
                disabled={!step}
                onClick={() => go(step - 1)}
              />
              <button onClick={() => show('details')}>
                {step + 1}. {item.title}
              </button>
              <IconButton icon={ChevronRight} label="Next" onClick={advance} />
            </div>
          )}
        </main>
        <section className="mobileSheet">
          <button className="mobileStep" onClick={() => show('steps')}>
            <span className="node">{step + 1}</span>
            <strong>{item.title}</strong>
            <small>{step + 1} / 6</small>
            <ListOrdered size={18} />
          </button>
          <div className="mobileAdvice">
            <Preview compact {...refPhoto} />
            <p>{item.action}</p>
          </div>
          <div className="sheetButtons">
            <button onClick={() => show('details')}>
              {t[6]} <ChevronRight size={15} />
            </button>
            {actionBtn}
          </div>
        </section>
      </div>
      {modal && (
        <Modal key={modal} photo={modal === 'photos'} title={panelTitle[modal]} close={close}>
          {modal === 'photos' && (
            <PhotoGuide
              key={id + '-' + step}
              {...{ airport, arrival, step, steps, lang, show }}
              confirmed={confirmations[id]}
              confirm={confirmPosition}
              choose={(n) => {
                record((prev) => ({ ...prev, [id]: null }))
                go(n)
              }}
              next={advance}
            />
          )}
          {modal === 'selector' && (
            <div className="options">
              {journeys.map((j, i) => {
                const Icon = j.arrival ? PlaneLanding : PlaneTakeoff
                return (
                  <button className={id === i ? 'chosen' : ''} key={i} onClick={() => select(i)}>
                    <Icon />
                    <div>
                      <b>
                        {j.airport} · {kind(j)}
                      </b>
                      <small>
                        {j.leg ? 'BKK → ICN' : 'ICN → BKK'} · {airports[j.airport]}
                      </small>
                    </div>
                    {id === i ? <Check /> : <ChevronRight />}
                  </button>
                )
              })}
            </div>
          )}
          {modal === 'steps' && makeList()}
          {modal === 'language' && (
            <div className="options">
              {names.map((name, i) => (
                <button
                  key={name}
                  className={lang === langs[i] ? 'chosen' : ''}
                  onClick={() => {
                    setLang(langs[i])
                    close()
                  }}
                >
                  {name}
                  {lang === langs[i] && <Check />}
                </button>
              ))}
            </div>
          )}
          {modal === 'details' && (
            <Details
              {...{ item, lang, step, id, arrival, airport, flight, details, setDetails, show, photos }}
              next={() => {
                close()
                advance()
              }}
            />
          )}
          {modal === 'trip' && <TripPanel {...{ trip, setTrip, leg, details, setDetails, show }} />}
          {modal === 'book' && <Talk {...{ lang, airport }} />}
          {modal === 'practice' && <Practice {...{ lang, id }} />}
          {modal === 'bags' && <Bags {...{ trip, leg, show }} />}
          {modal === 'about' && <About {...{ online, cached, airport, show }} />}
          {modal === 'finish' && (
            <div className="finish">
              <div className="flighticon">
                <Check />
              </div>
              <h3>
                {airport} · {kind(journeys[id])}
              </h3>
              <p>
                You've reached the end of this practice route. Confirm the real location and next steps with
                airport staff or official displays.
              </p>
              <button
                className="primary"
                onClick={() => {
                  select((id + 1) % 4)
                  navMode('model')
                }}
              >
                {id === 3 ? 'Return to first journey' : 'Next journey'} <ArrowRight size={17} />
              </button>
              <button
                className="subbtn"
                onClick={() => {
                  go(0)
                  close()
                }}
              >
                Practice again
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
