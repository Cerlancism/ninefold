import test from 'node:test'
import assert from 'node:assert/strict'
import { items } from '../lib/questions.js'
import { profiles } from '../lib/profiles.js'
import {
  types, full, quick, idsFor, blank, nDone, firstBlank, nameOf, neighbour,
  score, encode, decode
} from '../lib/model.js'

// Synthetic examples only. IDs are always the one-based positions in the full bank.
function answer(mode, rate, legacy = false) {
  const state = blank(mode)
  if (legacy) state.legacy = true
  for (const id of idsFor(state)) state.answers[id - 1] = rate(items[id - 1], id)
  return state
}
// Independent reference values from the standard normal CDF, for a type with
// every item rated 1, 2, 3, 4 or 5 respectively. Columns are total, strength, friction.
const expected = [
  [0.000000063, 0, 0.011139038],
  [0.261364220, 0.008480741, 12.257990605],
  [30.118593533, 5.003675975, 72.231447227],
  [96.000102177, 68.133861256, 99.040059707],
  [99.999975560, 99.978947856, 99.999944521]
]
const near = (actual, target) => {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - target) < 0.0001,
    'expected ' + target + ', received ' + actual)
}

// Recompute the check value to exercise structural errors independently of damage.
function checked(body) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  let sum = 17
  for (const char of body) sum = (sum * 31 + char.charCodeAt(0)) % 4093
  return body + '~' + alphabet[sum >> 6] + alphabet[sum & 63]
}
function roundTrip(state) {
  const token = encode(state)
  assert.equal(token.slice(0, 2), (state.legacy ? '2' : '3') + state.mode)
  assert.match(token, /^[\w.~\-]+$/)
  const url = new URL('https://example.org/?r=' + token)
  const restored = decode(url.searchParams.get('r'))
  assert.deepEqual(restored, state)
  assert.equal(encode(restored), token)
  return restored
}

test('the full bank has 180 distinct statements with stable type and facet positions', () => {
  assert.deepEqual(types, [1,2,3,4,5,6,7,8,9])
  assert.deepEqual(full, Array.from({length: 180}, (_, i) => i + 1))
  assert.equal(new Set(items.map(item => item.text)).size, 180)
  for (const id of full) {
    const item = items[id - 1]
    assert.ok(item.label.trim() && item.text.trim())
    assert.equal(item.t, id % 10 || (id / 10 - 1) % 9 + 1, 'type of item ' + id)
    assert.equal(item.side, id >= 51 && id <= 140 ? 'friction' : 'strength')
  }
})

test('each portrait has a complete reflection guide, both wings and both traditional connections', () => {
  const lines = [[4,7], [4,8], [6,9], [1,2], [7,8], [3,9], [1,5], [2,5], [3,6]]
  const fields = ['name','tagline','motive','worry','lens','strength','friction','defense',
    'time','leadership','work','career','practice','question','decision']
  assert.deepEqual(Object.keys(profiles).map(Number), types)
  assert.equal(new Set(types.map(t => profiles[t].name)).size, 9)
  for (const t of types) {
    const p = profiles[t]
    for (const key of fields) assert.ok(p[key]?.trim(), 'missing ' + key + ' in type ' + t)
    const wings = [t === 1 ? 9 : t - 1, t === 9 ? 1 : t + 1]
    assert.deepEqual(Object.keys(p.wing).map(Number), wings.sort())
    assert.deepEqual(Object.keys(p.lines).map(Number), lines[t - 1])
    for (const branch of ['lines','wing']) {
      for (const [other, text] of Object.entries(p[branch])) {
        assert.ok(text.trim() && profiles[other][branch][t].trim())
      }
    }
  }
})

for (const [mode, name, size] of [['q','Quick',36], ['f','Full',180]]) {
  const ids = idsFor(mode)
  test(name + ' has balanced coverage, stable IDs and correct progress', () => {
    assert.equal(nameOf(mode), name)
    assert.equal(ids.length, size)
    assert.equal(new Set(ids).size, size)
    assert.ok(ids.every(id => full.includes(id)))
    const state = blank(mode)
    assert.deepEqual(state, {mode, answers: Array(180).fill(0)})
    assert.equal(nDone(state), 0)
    assert.equal(firstBlank(state), 0)
    assert.deepEqual(score(state).ranked, [])
    assert.equal(score(state).ready, false)
    roundTrip(state)
    for (const [index, id] of ids.entries()) {
      assert.equal(firstBlank(state), index)
      state.answers[id - 1] = 3
    }
    assert.equal(firstBlank(state), -1)
    assert.equal(nDone(state), size)
    for (const row of score(state).rows) {
      assert.equal(row.max, size / 9)
      assert.equal(row.n, row.max)
      assert.equal(row.s, size / 18)
      assert.equal(row.f, size / 18)
    }
  })

  test(name + ' keeps the original scales for older links', () => {
    const metrics = ['total', 'strength', 'friction']
    let previous
    for (const rating of [1,2,3,4,5]) {
      const state = answer(mode, () => rating, true)
      const report = score(roundTrip(state))
      assert.ok(report.ready)
      assert.deepEqual(report.leaders, types)
      assert.equal(report.core, null)
      assert.equal(report.wing, null)
      for (const row of report.rows) {
        for (const key of ['mean','strengthMean','frictionMean']) assert.equal(row[key], rating)
        for (const [col, metric] of metrics.entries()) {
          assert.ok(row[metric] >= 0 && row[metric] <= 100)
          near(row[metric], expected[rating - 1][col])
          if (previous) assert.ok(row[metric] > previous[metric])
        }
      }
      previous = report.rows[0]
    }
  })

  test(name + ' gives the same marks to all three measures on the current scale', () => {
    for (const [i,mark] of [0,29.540405,50,70.459595,100].entries()) {
      const result = score(roundTrip(answer(mode, () => i+1)))
      for (const row of result.rows) {
        for (const metric of ['total','strength','friction']) near(row[metric], mark)
      }
    }
  })

  test(name + ' averages only the answered items, keeps raw means and never fills missing facets', () => {
    const state = answer(mode, item => item.side === 'strength' ? 1 : 5)
    const missing = ids.filter(id => items[id - 1].t === 2 && items[id - 1].side === 'strength')
    state.answers[missing[0] - 1] = 0
    const partial = score(roundTrip(state))
    const row = partial.rows[1]
    assert.ok(partial.ready)
    assert.equal(row.strengthMean, 1)
    assert.equal(row.frictionMean, 5)
    assert.equal(row.n, row.max - 1)
    near(row.mean, (row.s + 5 * row.f) / row.n)
    near(row.strength, 0)
    near(row.friction, 100)
    near(row.total, 100 * row.f / row.n)
    for (const id of missing) state.answers[id - 1] = 0
    const oneSided = score(state)
    assert.equal(oneSided.rows[1].strength, null)
    assert.equal(oneSided.rows[1].strengthMean, null)
    near(oneSided.rows[1].total, 100)
    assert.equal(oneSided.ready, false)
    assert.deepEqual(oneSided.leaders, [])
    assert.equal(oneSided.core, null)
    assert.equal(oneSided.wing, null)
    const sparse = score(answer(mode, item => item.t === 1 ? 1 : 0))
    assert.deepEqual(sparse.ranked.map(r => r.t), [1])
    for (const key of ['total','strength','friction','mean','strengthMean','frictionMean']) {
      assert.equal(sparse.rows[1][key], null)
    }
  })

  test(name + ' converts each rating before averaging and preserves ties across permutations', () => {
    const state = blank(mode)
    for (const t of types) {
      const group = ids.filter(id => items[id - 1].t === t)
      const values = t === 1 ? [2,2,3,5] : t === 2 ? [5,3,2,2] : [3,3,3,3]
      group.forEach((id, index) => { state.answers[id - 1] = values[index % 4] })
    }
    const result = score(roundTrip(state))
    for (const row of result.rows) assert.equal(row.mean, 3)
    near(result.rows[0].total, 52.270202643)
    near(result.rows[1].total, 52.270202643)
    near(result.rows[2].total, 50)
    assert.deepEqual(result.leaders, [1,2])
    assert.equal(result.core, null)
    assert.equal(result.wing, null)
  })

  test(name + ' keeps ratings and drops older metadata on the next save', () => {
    const state = answer(mode, (_, id) => id % 5 + 1, true)
    const plain = encode(state)
    assert.ok(!plain.includes('.'))
    for (const mask of ['hg' + 'A'.repeat(size / 6 - 3) + 'B', '_'.repeat(size / 6)]) {
      const older = checked(plain.split('~')[0] + '.' + mask)
      const restored = decode(older)
      assert.deepEqual(restored, state)
      assert.equal(encode(restored), plain)
      assert.deepEqual(score(restored), score(state))
    }
  })

  test(name + ' rejects malformed masks and noncanonical bodies even with valid check values', () => {
    const length = size / 6
    assert.throws(() => decode(checked('3' + mode + 'I.g' + 'A'.repeat(length - 1))))
    const zeros = 'A'.repeat(length)
    // I packs ratings 1, 0. The second position is blank and cannot carry a flag.
    for (const bad of ['A','IA','G','w','I.', 'I.' + zeros, 'I.Q' + zeros.slice(1),
      'I.g' + zeros.slice(2), 'I.g' + zeros, 'I.g' + zeros.slice(1) + '.I',
      'I'.repeat(size / 2 + 1)]) {
      for (const version of ['2','3']) assert.throws(() => decode(checked(version + mode + bad)), bad)
    }
  })

  test(name + ' ranks by endorsement and only considers adjacent types for wings', () => {
    for (const t of types) {
      for (const side of [-1, 1]) {
        const expected = side === -1 ? (t === 1 ? 9 : t - 1) : (t === 9 ? 1 : t + 1)
        assert.equal(neighbour(t, side), expected)
        const second = (t + 3) % 9 + 1
        const values = { [t]: 5, [second]: 4, [expected]: 3 }
        const report = score(answer(mode, item => values[item.t] ?? 1))
        assert.deepEqual(report.ranked.slice(0, 3).map(r => r.t), [t, second, expected])
        assert.deepEqual(report.leaders, [t])
        assert.equal(report.core, t)
        assert.equal(report.wing, expected)
      }
    }
    const tie = score(answer(mode, item => [2,7].includes(item.t) ? 5 : 1))
    assert.deepEqual(tie.leaders, [2,7])
    assert.equal(tie.core, null)
    assert.equal(tie.wing, null)
    const equalWings = score(answer(mode, item => item.t === 3 ? 4 : 2))
    assert.equal(equalWings.core, 3)
    assert.equal(equalWings.wing, null)
  })

  test(name + ' keeps old version 1 links compatible and detects damage', () => {
    const state = answer(mode, (_, id) => Math.floor((id * id + id * 13 + 1) / 11) % 6, true)
    const token = mode === 'q' ? '1qdCYCjITDkKTQIZdURS~qq'
      : '1fKgUDDDEQiIsaSSTlBUCgYYYiERFjSSScoKgUDDDEQiIsaSSTlBUCgYYYiERFjSSScoKgUDDDEQiIsaSSTlBUCgYYYi~Wu'
    assert.deepEqual(decode(token), state)
    const next = encode(state)
    assert.equal(next, checked('2' + token.slice(1).split('~')[0]))
    for (const link of [token, next]) {
      for (let i = 0; i < link.length; i++) {
        assert.throws(() => decode(link.slice(0, i)))
        const changed = link.slice(0, i) + (link[i] === 'B' ? 'C' : 'B') + link.slice(i + 1)
        assert.throws(() => decode(changed))
      }
    }
  })
}

test('v1 links discard all old metadata and preserve the latest values', () => {
  // K packs 1, 2. Y packs 3, 0.
  const expectedState = {...blank('f'),legacy:true}
  expectedState.answers[0] = 1
  expectedState.answers[1] = 2
  for (const middle of ['A'.repeat(81), 'B'.repeat(81)]) {
    const simple = decode(checked('1fK.' + middle))
    assert.deepEqual(simple, expectedState)
    assert.equal(encode(simple), checked('2fK'))
    const filled = decode(checked('1fK.' + middle + '.Y'))
    assert.deepEqual(filled, expectedState)
    assert.deepEqual(score(roundTrip(filled)), score(simple))
    assert.equal(encode(filled), checked('2fK'))
  }
})

test('invalid values, malformed links and out-of-mode answers are rejected', () => {
  for (const raw of [undefined,null,0,'','1q','2f~AA','1x~AA','1f_+~ZZ','1f'+'A'.repeat(280)+'~AA']) {
    assert.throws(() => decode(raw))
  }
  for (const value of [-1, 1.5, 6, '4', NaN, Infinity, null]) {
    const state = blank('f')
    state.answers[0] = value
    assert.throws(() => encode(state))
  }
  for (const state of [blank('x'), {...blank('f'),answers:[]}, {...blank('q'),answers:Array(180)}]) {
    assert.throws(() => encode(state))
  }
  const wrong = blank('q')
  wrong.answers[full.find(id => !quick.includes(id)) - 1] = 3
  assert.throws(() => encode(wrong))
})

test('Quick URLs keep both published question orders, including skipped items', () => {
  const orders = [
    [41,32,13,24,45,46,37,48,39,76,67,108,59,111,82,63,64,55,
     34,25,26,177,158,49,151,42,43,118,129,131,92,113,134,85,60,117],
    [41,12,153,24,45,46,37,18,149,76,67,108,59,111,82,63,74,55,
     154,25,16,147,168,49,151,162,43,118,129,131,62,113,124,65,86,117]
  ]
  for (const [i, order] of orders.entries()) {
    const version = String(i + 2)
    const state = decode(checked(version + 'q'))
    assert.deepEqual(idsFor(state), order)
    for (const [pos,id] of order.entries()) {
      const single = decode(checked(version + 'q' + 'A'.repeat(Math.floor(pos/2)) + (pos%2?'F':'o')))
      assert.equal(nDone(single), 1)
      assert.equal(single.answers[id-1], 5)
      roundTrip(single)
    }
  }
})
