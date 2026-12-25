// Run after npm run build and serve dist at PREVIEW_URL (production path, trailing slash).
// A fresh browser and synthetic test data keep this check independent of stored trips.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { getSteps, signs, phrases } from '../src/guide.js'

const url = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:4174/Airport_Navigation_3D_Model/')
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const failures = []
const guide = [
  ['ICN', false],
  ['BKK', true],
  ['BKK', false],
  ['ICN', true],
]
const btn = (root, name) => root.getByRole('button', { name, exact: true })
const click = (root, name) => btn(root, name).click()
const visible = (loc) => loc.waitFor({ state: 'visible' })
const close = (p) => click(p.getByRole('dialog'), 'Close')
const match = async (loc, re) => assert.match(await loc.innerText(), re)
const log = (label) => console.log('PASS', label)
const fakeTrip = {
  legs: [
    {
      flight: 'ZZ9007',
      airline: 'Example One',
      depart: '2035-03-03T22:30:00+09:00',
      arrive: '2035-03-04T03:15:00+07:00',
    },
    {
      flight: 'ZZ9008',
      airline: 'Example Two',
      depart: '2035-03-07T15:10:00+07:00',
      arrive: '2035-03-07T23:00:00+09:00',
    },
  ].map((leg, i) => ({
    ...leg,
    personal: [40, 30, 15],
    cabin: [55, 40, 20],
    combinedKg: 10,
    checkedKg: 15,
    checkedCm: i ? 148 : 160,
  })),
}
async function open(options = {}, noGL = false) {
  const p = await browser.newPage({
    viewport: { width: 1370, height: 850 },
    reducedMotion: 'reduce',
    ...options,
  })
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => failures.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) failures.push(r.status() + ' ' + r.url())
  })
  p.on('requestfailed', (r) => {
    if (r.failure()?.errorText !== 'net::ERR_ABORTED') failures.push(r.failure()?.errorText + ' ' + r.url())
  })
  p.on('request', (r) => {
    if (r.url().includes('ZZ900') || r.postData()?.includes('ZZ900'))
      failures.push('Synthetic trip leaked into a request')
  })
  if (noGL)
    await p.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes('webgl') ? null : original.call(this, type, ...args)
      }
    })
  await p.goto(url.href, { waitUntil: 'domcontentloaded' })
  await visible(btn(p, '2D map'))
  return p
}

async function model(p) {
  const canvas = p.locator('.scene canvas')
  await visible(canvas)
  await visible(p.locator('.mapPin.current'))
  assert.equal(await p.locator('.mapPin:visible').count(), 6, 'Six stations should be visible')
  assert.ok(
    await canvas.evaluate((c) => c.width > 200 && c.height > 150 && !c.getContext('webgl2').isContextLost()),
  )
  return canvas
}

async function cameras(p) {
  const canvas = await model(p)
  const pin = p.locator('.mapPin.current')
  const box = await canvas.boundingBox()
  const initialX = (await pin.boundingBox()).x
  const x = box.x + box.width * 0.42,
    y = box.y + box.height * 0.42
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 130, y + 65, { steps: 4 })
  await p.mouse.up()
  await p.waitForFunction(
    (x) => Math.abs(document.querySelector('.mapPin.current').getBoundingClientRect().x - x) > 5,
    initialX,
  )
  for (const name of ['Reset view', 'Zoom in', 'Zoom out', 'Focus on step', 'Reset view', 'Hide route'])
    await click(p, name)
  assert.equal(await p.locator('.mapPin:visible').count(), 0)
  await click(p, 'Show route')
  await click(p, 'Show Flight display')
  await match(p.locator('aside [aria-current]'), /Flight display/)
  await click(p, 'Previous step')
  await click(p, 'Full screen')
  await visible(btn(p, 'Exit full screen'))
  await p.keyboard.press('Escape')
  await click(p, 'Walk')
  assert.equal(await btn(p, 'Walk').getAttribute('aria-pressed'), 'true')
  await click(p, 'Seated view')
  assert.equal(await btn(p, 'Standing view').getAttribute('aria-pressed'), 'true')
  for (const name of ['Standing view', 'Move forward', 'Move back', 'Walk left', 'Walk right', 'Reset view'])
    await click(p, name)
  await canvas.focus()
  await p.keyboard.press('ArrowUp')
  await click(p, 'Start tour')
  await p.locator('.speed').click()
  await match(p.locator('.speed'), /1.5/)
  await click(p, 'Pause tour')
  await click(p, '3D map')
  await click(p, '2D map')
  await visible(p.locator('.diagram .tile.here'))
  assert.equal(await p.locator('.diagram .tile').count(), 6)
  await p.locator('.diagram .tile').nth(2).click()
  await match(p.locator('.tile.here'), /Check-in/)
  await p.locator('.diagram .tile').first().click()
  log('3D projection, rotation, zoom, focus, hidden route, full screen, walking, seated view, tour and 2D')
}

async function journeys(p) {
  const d = p.getByRole('dialog')
  for (const [id, [code, arrival]] of guide.entries()) {
    await click(p, 'Choose a journey')
    await d.locator('.options button').nth(id).click()
    await match(
      p.locator('aside .tripPicker'),
      new RegExp(code + ' · ' + (arrival ? 'Arrivals' : 'Departures')),
    )
    await model(p)
    const steps = getSteps(code, arrival, 'en')
    assert.deepEqual(
      await p.locator('aside .step-name').allTextContents(),
      steps.map((s) => s.title),
    )
    await click(p, 'Next step')
    await click(p, 'Previous step')
    for (const [i, s] of steps.entries()) {
      assert.equal(await p.locator('aside [aria-current] .step-name').innerText(), s.title)
      assert.equal(await p.locator('.mapPin.current').getAttribute('title'), s.title)
      await click(p, 'Step details')
      assert.equal(await d.locator('.lead').innerText(), s.action)
      assert.equal(await d.getByRole('link', { name: 'Official reference' }).getAttribute('href'), s.source)
      if ((arrival && i === 3) || (!arrival && [1, 5].includes(i))) {
        const input = d.locator('.manual input')
        const value = arrival ? 'Demo belt' : i === 1 ? 'Demo desk' : code === 'BKK' ? 'S117' : '110'
        await input.fill(value)
        await click(d, 'Save')
        await visible(d.getByText(value, { exact: true }))
        if (!arrival && i === 5) {
          await match(d.locator('.manual'), code === 'BKK' ? /SAT-1/ : /one-way/)
          await click(d, 'Change')
          await input.fill('Demo gate')
          await click(d, 'Save')
          await visible(d.getByText('Demo gate', { exact: true }))
        }
      }
      if (id === 1 && i === 5) {
        const time = d.locator('.manual b')
        const before = await time.innerText()
        await d.getByRole('slider').press('End')
        assert.notEqual(await time.innerText(), before)
      }
      await close(p)
      await click(p, i === 5 ? 'Finish' : 'Next step')
    }
    await visible(d.getByRole('heading', { name: 'Journey complete' }))
    await click(d, 'Practice again')
    log(code + ' ' + (arrival ? 'arrivals' : 'departures') + ' · 6 steps and sources')
  }
}

async function languages(p) {
  await click(p, '2D map')
  const d = p.getByRole('dialog')
  for (const [lang, label] of [
    ['my', 'မြန်မာ'],
    ['th', 'ไทย'],
    ['ko', '한국어'],
    ['en', 'English'],
  ]) {
    await p.locator('.lang').click()
    await click(d, label)
    await p.waitForFunction((l) => document.documentElement.lang === l, lang)
    assert.equal(
      await p.locator('aside [aria-current] .step-name').textContent(),
      getSteps('ICN', true, lang)[0].title,
    )
  }
  await click(p, 'Phrasebook')
  for (const [category, items, lang] of [
    ['Phrases', phrases, 'my'],
    ['Airport signs', signs, 'th'],
  ]) {
    await click(d, category)
    await d.getByRole('combobox').selectOption(lang)
    const choices = d.locator('.options button')
    assert.equal(await choices.count(), items.length)
    await choices.first().click()
    assert.equal(await d.locator('.showcard h2').textContent(), items[0][lang])
    await click(d, 'Back to list')
  }
  await close(p)
  await click(p, 'Practice')
  const advance = btn(d, 'Next question')
  for (const choice of await d.locator('.options button').all()) {
    await choice.click()
    await visible(d.getByRole('status'))
    if (await advance.isEnabled()) break
  }
  await advance.click()
  await match(d, /2 of /)
  await close(p)
  log('Four languages, phrases, signs and guided practice')
}

async function trip(p) {
  const d = p.getByRole('dialog')
  const upload = (data) =>
    d
      .locator('input[type=file]')
      .setInputFiles({
        name: 'demo.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(data)),
      })
  await click(p, 'My trip')
  await click(d, 'ICN → BKK')
  await upload({ legs: [] })
  await visible(d.getByText(/Could not read/))
  await upload(fakeTrip)
  await visible(d.getByText('ZZ9007', { exact: true }))
  await match(d, /22:30 KST/)
  await match(d, /03:15 ICT/)
  assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage).includes('ZZ9007'))))
  await d.getByLabel('Remember trip on this device').check()
  await close(p)
  await click(p, 'Baggage')
  await click(d, 'ICN → BKK')
  const inputs = d.getByRole('spinbutton')
  async function measure(category, values) {
    await click(d, category)
    for (const [i, value] of values.entries()) await inputs.nth(i).fill(String(value))
  }
  await measure('Personal item', [40, 30, 15, 2])
  await measure('Carry-on', [55, 40, 20, 8])
  await measure('Checked', [80, 50, 30, 15])
  await visible(d.locator('.allow'))
  await inputs.nth(3).fill('15.1')
  await match(d.locator('.warning'), /Over weight/)
  await inputs.nth(3).fill('15')
  await inputs.nth(0).fill('81')
  await match(d.locator('.warning'), /Over size/)
  await inputs.nth(0).fill('80')
  await click(d, 'Carry-on')
  await inputs.nth(3).fill('8.1')
  await match(d.locator('.warning'), /Combined cabin weight exceeded/)
  await inputs.nth(3).fill('8')
  await inputs.nth(0).fill('56')
  await match(d.locator('.warning'), /Over size/)
  await inputs.nth(0).fill('55')
  await click(d, 'BKK → ICN')
  await match(d, /ZZ9008/)
  await click(d, 'Checked')
  await match(d, /148 cm/)
  await close(p)
  await click(p, 'Next step')
  await p.waitForFunction(() => navigator.serviceWorker?.controller != null)
  await p.context().setOffline(true)
  const response = await p.reload()
  assert.ok(response?.fromServiceWorker(), 'Offline reload must use the installed worker')
  assert.deepEqual(failures, [], 'Unable to reload all assets offline')
  await model(p)
  await match(p.locator('aside [aria-current]'), /Arrivals corridor/)
  await match(p.locator('aside .tripPicker'), /ZZ9008/)
  await click(p, 'Practice layout')
  await match(d, /Offline · Guide stored/)
  await close(p)
  await click(p, 'My trip')
  await click(d, 'Erase')
  await match(d, /Trip removed/)
  assert.ok(!(await p.evaluate(() => JSON.stringify(localStorage).includes('ZZ900'))))
  await p.context().setOffline(false)
  await close(p)
  log('Synthetic trip import, privacy, exact and over-limit luggage, saved progress and offline app reload')
}

async function mobile() {
  const p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await model(p)
  await btn(p, 'Next step').tap()
  await match(p.locator('.mobileStep'), /Flight display/)
  await p.locator('.mobileStep').tap()
  await p.getByRole('dialog').locator('.steps li').nth(3).locator('button').first().tap()
  await match(p.locator('.mobileStep'), /Security/)
  await btn(p, 'Walk').tap()
  await btn(p, 'Seated view').tap()
  await btn(p, '2D map').tap()
  await p.locator('.mobileJourney').tap()
  await p.getByRole('dialog').locator('.options button').nth(1).tap()
  await match(p.locator('.mobileStep'), /Arrival gate/)
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'Mobile horizontal overflow',
  )
  await p.context().close()
  const f = await open({}, true)
  await visible(f.getByText(/3D unavailable/))
  assert.ok(await btn(f, '3D map').isDisabled())
  await click(f, 'Next step')
  await match(f.locator('.tile.here'), /Flight display/)
  await f.context().close()
  log('Mobile touch emulation, 2D fallback with WebGL disabled')
}
try {
  const p = await open()
  await cameras(p)
  await click(p, '3D map')
  await journeys(p)
  await languages(p)
  await trip(p)
  await p.context().close()
  await mobile()
  assert.deepEqual(failures, [], 'Page errors or missing assets')
  log('No missing assets or unhandled page errors')
} finally {
  await browser.close()
}
