import React, { useRef, useState, useEffect } from 'react'
import {
  Camera,
  Images,
  ArrowRight,
  Check,
  MapPinned,
  Maximize2,
  ExternalLink,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import gallery from './photos.json'
import './photos.css'

const text = {
  en: [
    'Photos',
    'Photo guide',
    'Area reference',
    'Context photo',
    'Look for',
    'I’m here',
    'Doesn’t match',
    'What can you see?',
    'Check today’s signs and assignments. This is a historical photo.',
    'Confirmed by you',
    'Ask for help',
    'This shows a related scene, not the exact location. Use the current airport sign.',
    'Next step',
    'Photo credits',
  ],
  my: [
    'ဓာတ်ပုံ',
    'ဓာတ်ပုံလမ်းညွှန်',
    'နေရာနမူနာ',
    'အနီးအနားမြင်ကွင်း',
    'ရှာရန်',
    'ဒီမှာရောက်ပြီ',
    'မတူပါ',
    'ဘာမြင်နေရလဲ။',
    'လက်ရှိဆိုင်းဘုတ်နှင့် တိုက်စစ်ပါ။ ပုံအဟောင်းဖြစ်နိုင်သည်။',
    'သင်အတည်ပြုပြီး',
    'အကူအညီတောင်းရန်',
    'စစ်ဆေးရေးနေရာ အတိအကျ မဟုတ်ပါ။ လေဆိပ်ဆိုင်းဘုတ်ကို ကြည့်ပါ။',
    'နောက်အဆင့်',
    'ဓာတ်ပုံရင်းမြစ်',
  ],
  ko: [
    '사진',
    '사진 안내',
    '참고 사진',
    '주변 모습',
    '찾을 표지',
    '도착했어요',
    '일치하지 않아요',
    '어떤 표지가 보이나요?',
    '지금 보이는 표지판으로 확인하세요. 사진은 오래되었을 수 있습니다.',
    '직접 확인함',
    '도움 요청',
    '실제 심사대가 아닙니다. 현장 표지판을 따르세요.',
    '다음 단계',
    '사진 출처',
  ],
  th: [
    'ภาพ',
    'คู่มือภาพถ่าย',
    'ภาพอ้างอิง',
    'บริเวณใกล้เคียง',
    'มองหา',
    'ถึงแล้ว',
    'ไม่ตรงกัน',
    'เห็นป้ายอะไรบ้าง',
    'ตรวจสอบป้ายจริง ภาพอาจเก่าแล้ว',
    'คุณยืนยันแล้ว',
    'ขอความช่วยเหลือ',
    'ภาพนี้ไม่ใช่จุดตรวจจริง ให้ดูป้ายที่สนามบิน',
    'ขั้นต่อไป',
    'เครดิตภาพ',
  ],
}
const path = (photo) => import.meta.env.BASE_URL + 'photos/' + photo.file
const getPhoto = ({ airport, arrival, step }) => gallery[airport][(arrival ? 6 : 0) + step]
export const photoTitle = (lang) => text[lang][1]
export function Preview({ lang, open, compact = false, ...station }) {
  const photo = getPhoto(station)
  return (
    <button
      aria-label={photoTitle(lang)}
      title={photoTitle(lang)}
      onClick={open}
      className={'photoTeaser ' + (compact ? 'mini' : '')}
    >
      <img src={path(photo)} alt={photo.caption} />
      <span>
        <Images size={15} />
        {!compact && text[lang][0]}
      </span>
    </button>
  )
}
function LiveComparison() {
  const [active, set] = useState(false),
    [error, msg] = useState(''),
    video = useRef()
  useEffect(() => {
    if (!active) return
    let stopped = false,
      stream
    function end() {
      stopped = true
      stream?.getTracks().forEach((track) => track.stop())
    }
    function hide() {
      if (document.hidden) {
        end()
        set(false)
      }
    }
    document.addEventListener('visibilitychange', hide)
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then((s) => {
        stream = s
        if (stopped) {
          end()
          return
        }
        video.current.srcObject = s
      })
      .catch(() => {
        if (!stopped) {
          msg('Camera unavailable. Compare the photo with nearby signs instead.')
          set(false)
        }
      })
    return () => {
      end()
      document.removeEventListener('visibilitychange', hide)
    }
  }, [active])
  if (!navigator.mediaDevices?.getUserMedia) return null
  return (
    <div className="liveCompare">
      {active && <video ref={video} autoPlay playsInline muted />}
      <button
        className="subbtn"
        onClick={() => {
          msg('')
          set(!active)
        }}
      >
        <Camera size={16} />
        {active ? 'Stop camera' : 'Compare with camera'}
      </button>
      <small>
        {error ||
          'Only where allowed, while stopped in a public area. Frame signs only. Video stays on your screen. No capture, upload or automatic recognition.'}
      </small>
    </div>
  )
}
export function PhotoGuide({ airport, arrival, step, steps, lang, show, choose, confirmed, confirm, next }) {
  const p = getPhoto({ airport, arrival, step }),
    t = text[lang],
    item = steps[step]
  const [large, zoom] = useState(false),
    [lost, recover] = useState(false)
  const trusted = confirmed?.step === step
  const ref = useRef()
  useEffect(() => {
    const scroller = ref.current.closest('.scrollPanel')
    if (scroller) scroller.scrollTop = 0
  }, [lost])
  const icn = airport === 'ICN'
  const airportInfo = icn
    ? 'https://www.airport.kr/ap_en/6636/subview.do?enc=Zm5jdDF8QEB8JTJGYmJzJTJGYXBfZW4lMkY5MzclMkYxMzgyMTclMkZhcnRjbFZpZXcuZG8lM0Y%3D'
    : 'https://suvarnabhumi.airportthai.co.th/service/transportation/detail/1295'
  const board = icn
    ? 'https://www.airport.kr/ap_en/' + (arrival ? '1399' : '1396') + '/subview.do'
    : 'https://suvarnabhumi.airportthai.co.th/flight?type=' + (arrival ? 'a' : 'd')
  return (
    <section className="photoGuide" ref={ref}>
      <div className="photoTop">
        <b>
          {airport} · {step + 1}/6 · {item.title}
        </b>
        <small>
          {p.match === 'area' ? t[2] : t[3]} · {p.year || '—'}
        </small>
      </div>
      {lost ? (
        <>
          <p className="lead">{t[7]}</p>
          <div className="options">
            {steps.map((s, i) => (
              <button
                key={i}
                onClick={() => {
                  choose(i)
                  recover(false)
                }}
              >
                <img src={path(getPhoto({ airport, arrival, step: i }))} alt="" />
                <div>
                  <b>{s.cue}</b>
                  <small>{s.title}</small>
                </div>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
          <button className="subbtn" onClick={() => show('book')}>
            {t[10]} <ArrowRight size={15} />
          </button>
        </>
      ) : (
        <>
          <button
            className={'photoFrame ' + (large ? 'bigPhoto' : '')}
            aria-label={large ? 'Fit photo' : 'Enlarge photo'}
            onClick={() => zoom(!large)}
          >
            <img src={path(p)} alt={p.caption} />
            <span>
              <Maximize2 size={15} />
            </span>
          </button>
          <div className="pictureInfo">
            <p>{p.caption}</p>
            <details>
              <summary>
                {t[13]} · {p.author} <ChevronDown size={13} />
              </summary>
              <small>
                <a href={p.url} target="_blank" rel="noreferrer">
                  {p.title}
                </a>{' '}
                · {p.author} ·{' '}
                <a href={p.licenseUrl} target="_blank" rel="noreferrer">
                  {p.license}
                </a>{' '}
                · Wikimedia Commons
              </small>
            </details>
          </div>
          <div className="findSign">
            <b>
              <MapPinned size={17} />
              {t[4]} · {item.cue}
            </b>
            <p>{item.action}</p>
            <small>{p.match === 'area' ? t[8] : t[11]}</small>
          </div>
          {trusted && (
            <p role="status" className="confirmed">
              <Check size={15} />
              {t[9]} · {confirmed.time} {airport === 'ICN' ? 'KST' : 'ICT'}
            </p>
          )}
          <div className="photoActions">
            <button
              className="subbtn"
              onClick={() => {
                recover(true)
                zoom(false)
              }}
            >
              {t[6]}
            </button>
            {trusted ? (
              <button className="primary" onClick={next}>
                {step === 5 ? item.done : t[12]}
                <ArrowRight size={16} />
              </button>
            ) : (
              <button className="primary" onClick={confirm}>
                {t[5]}
                <Check size={17} />
              </button>
            )}
          </div>
          {trusted && step < 5 && (
            <small>
              {t[12]} · {steps[step + 1].title} — {steps[step + 1].action}
            </small>
          )}
          {((!arrival && step === 0) || (arrival && step === 5)) && <LiveComparison />}
        </>
      )}
      <div className="liveResources">
        <strong>Indoor directions · {airport}</strong>
        <p>
          {icn
            ? 'Open Incheon Airport+ and select ICN Map. Choose your destination for route guidance.'
            : 'Use Airport Map in SAWASDEE by AOT. Set your current location and select a destination.'}{' '}
          Airpath updates when you confirm a step. It does not track your position.
        </p>
        <div>
          <a target="_blank" rel="noreferrer" href={airportInfo}>
            Airport directions <ExternalLink size={13} />
          </a>
          <a target="_blank" rel="noreferrer" href={board}>
            Flight board <ExternalLink size={13} />
          </a>
        </div>
      </div>
    </section>
  )
}
