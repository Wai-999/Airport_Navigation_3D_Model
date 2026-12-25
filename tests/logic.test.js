import { test } from 'node:test'
import assert from 'node:assert/strict'
import { compareBags, verifyTrip, practice, route, localTime, before, journeys } from '../src/trip.js'
import { getSteps, signs, phrases } from '../src/guide.js'
test('six forward stages and no access across a blocked checkpoint', () => {
  assert.deepEqual(route(0, 5), [0, 1, 2, 3, 4, 5])
  assert.deepEqual(route(0, 5, [4]), [])
  assert.deepEqual(route(5, 0), [])
  assert.deepEqual(route(2, 6), [])
})
test('measurements include combined weight, individual dimensions, linear total and incomplete bags', () => {
  const bags = [
    [15, 30, 40, 3.2],
    [40, 20, 55, 6.8],
    [75, 50, 33, 15],
  ]
  const check = () => compareBags(bags, practice.legs[0])
  assert(check().every((v) => v.valid && !v.overSize && !v.overWeight))
  bags[0][3] = 3.21
  assert(check()[1].overWeight)
  bags[1][0] = 41
  assert(check()[1].overSize)
  bags[2][1] = 51
  assert(check()[2].overSize)
  bags[0][2] = ''
  assert(!check()[0].valid)
})
test('import accepts only planned data and keeps local midnight correct', () => {
  const journey = {
    legs: practice.legs.map((l) => ({
      ...l,
      depart: '2030-01-01T20:00:00+09:00',
      arrive: '2030-01-02T00:20:00+07:00',
      unused: 'discard',
    })),
  }
  const safe = verifyTrip(journey)
  assert(!('unused' in safe.legs[0]))
  assert.match(localTime(safe.legs[0].arrive, 'BKK'), /0?2 Jan 2030, 00:20 ICT/)
  assert.match(localTime(before(safe.legs[0].depart, 120), 'ICN'), /0?1 Jan 2030, 18:00 KST/)
  assert.throws(() => verifyTrip(practice))
  assert.throws(() => verifyTrip({}))
})
test('all four locales and journeys have guidance and sources', () => {
  for (const lang of ['en', 'my', 'ko', 'th']) {
    for (const j of journeys) {
      const steps = getSteps(j.airport, j.arrival, lang)
      assert.equal(steps.length, 6)
      for (const step of steps) {
        for (const f of ['title', 'action', 'prepare', 'cue', 'done', 'detail'])
          assert(step[f].trim().length)
        assert.match(step.source, /^https:\/\//)
      }
    }
    assert.equal(signs.length, 19)
    assert(phrases.length >= 10)
    for (const term of signs.concat(phrases)) assert(term[lang].trim().length)
  }
})
