export const journeys = [
  { airport: 'ICN', arrival: false, leg: 0, level: 3 },
  { airport: 'BKK', arrival: true, leg: 0, level: 2 },
  { airport: 'BKK', arrival: false, leg: 1, level: 4 },
  { airport: 'ICN', arrival: true, leg: 1, level: 1 },
]
export const cities = { ICN: 'Incheon', BKK: 'Bangkok' }
export const airports = { ICN: 'Incheon International Airport', BKK: 'Suvarnabhumi Airport' }
export const coords = [-26, -16, -5, 6, 16, 26]
export const depths = [3.45, 3.45, 4.8, 4.8, 3.45, 3.45]
export const practice = {
  name: 'Practice',
  legs: [0, 1].map((i) => ({
    flight: 'DEMO ' + (i + 1),
    airline: 'Example flight',
    depart: '',
    arrive: '',
    personal: [40, 30, 15],
    cabin: [55, 40, 20],
    combinedKg: 10,
    checkedKg: 15,
    checkedCm: 158,
  })),
}
const tick = (value) => Math.round(value * 100)
export function verifyTrip(data) {
  if (!Array.isArray(data?.legs) || data.legs.length !== 2)
    throw Error('Choose an Airpath trip file with two flights.')
  const str = (v, n = 60) => {
    if (typeof v !== 'string' || !v.trim() || v.length > n) throw Error('Invalid trip text.')
    return v
  }
  const positive = (n) => {
    if (typeof n !== 'number' || !isFinite(n) || n <= 0 || n > 999) throw Error('Invalid allowance.')
    return n
  }
  const box = (a) => {
    if (!Array.isArray(a) || a.length !== 3) throw Error('Invalid dimensions.')
    return a.map(positive)
  }
  return {
    name: 'My trip',
    legs: data.legs.map((l) => {
      const depart = str(l.depart),
        arrive = str(l.arrive)
      if (
        ![depart, arrive].every(
          (v) => /T\d\d:\d\d.*(Z|[+-]\d\d:\d\d)$/.test(v) && Number.isFinite(Date.parse(v)),
        ) ||
        Date.parse(arrive) <= Date.parse(depart)
      )
        throw Error('Check dates and time zones.')
      return {
        flight: str(l.flight, 18),
        airline: str(l.airline),
        depart,
        arrive,
        personal: box(l.personal),
        cabin: box(l.cabin),
        combinedKg: positive(l.combinedKg),
        checkedKg: positive(l.checkedKg),
        checkedCm: positive(l.checkedCm),
        note: l.note ? str(l.note, 400) : '',
      }
    }),
  }
}
export const localTime = (instant, airport) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: airport === 'ICN' ? 'Asia/Seoul' : 'Asia/Bangkok',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(instant)) + (airport === 'ICN' ? ' KST' : ' ICT')
export const before = (t, m) => Date.parse(t) - m * 60000
export function compareBags(bags, limits) {
  const sort = (d) => [...d].sort((a, b) => b - a)
  const combined = tick(bags[0][3]) + tick(bags[1][3])
  return bags.map((bag, i) => {
    const dimensions = bag.slice(0, 3)
    const total = dimensions.reduce((a, b) => a + tick(b), 0) / 100
    const max = i === 2 ? limits.checkedCm : i === 1 ? limits.cabin : limits.personal
    const overSize = i === 2 ? total > max : sort(dimensions).some((v, j) => tick(v) > tick(sort(max)[j]))
    const overWeight = i === 2 ? tick(bag[3]) > tick(limits.checkedKg) : combined > tick(limits.combinedKg)
    return {
      total,
      overSize,
      overWeight,
      combined: combined / 100,
      valid: bag.every((v) => v > 0 && isFinite(v)),
    }
  })
}
// One-way steps in a teaching diagram. Never infer geographic connectivity or a real-world shortcut.
export function route(from, to, blocked = []) {
  if (![from, to].every((n) => Number.isInteger(n) && n >= 0 && n < 6)) return []
  const queue = [[from]]
  while (queue.length) {
    const path = queue.shift(),
      at = path.at(-1)
    if (blocked.includes(at)) continue
    if (at === to) return path
    if (at < 5) queue.push([...path, at + 1])
  }
  return []
}
export function load(key, defaultValue) {
  try {
    return JSON.parse(localStorage.getItem('airpath.v1.' + key)) ?? defaultValue
  } catch {
    return defaultValue
  }
}
export function save(key, value) {
  try {
    if (value == null) localStorage.removeItem('airpath.v1.' + key)
    else localStorage.setItem('airpath.v1.' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
