import test from 'node:test'
import assert from 'node:assert/strict'
import { blank, idsFor, leadSensitivity, profileScores, score, types } from '../lib/model.js'
import { items } from '../lib/questions.js'

// Synthetic scoring checks only. Interleave the two facets within each type
// so the same response patterns can be rotated independently of item order.
function responses(mode, rate) {
  const state = blank(mode)
  const counts = { strength: Array(10).fill(0), friction: Array(10).fill(0) }
  for (const id of idsFor(state)) {
    const { t, side } = items[id - 1]
    const slot = 2 * counts[side][t]++ + Number(side === 'friction')
    state.answers[id - 1] = rate(t, slot)
  }
  return state
}

const simulate = (mode, rate) => score(responses(mode, rate))
const metrics = row => [row.total, row.strength, row.friction]
const wings = core => [core === 1 ? 9 : core - 1, core === 9 ? 1 : core + 1]

// Re-score actual edits independently of the sensitivity calculation.
function minimumShift(state, core) {
  if (!core) return null
  for (const steps of [1, 2]) {
    for (const id of idsFor(state)) {
      const old = state.answers[id - 1]
      if (!old) continue
      for (const rating of [old - steps, old + steps]) {
        if (rating < 1 || rating > 5) continue
        const answers = state.answers.slice()
        answers[id - 1] = rating
        if (score({ ...state, answers }).core !== core) return steps
      }
    }
  }
  return null
}

for (const [mode, name] of [['q', 'Quick'], ['f', 'Full']]) {
  test(name + ' reports the smallest single-answer edit that ties or overturns a lead', () => {
    function check(rate, expected) {
      const state = responses(mode, rate)
      const result = score(state)
      assert.ok(result.ready)
      assert.equal(minimumShift(state, result.core), expected?.steps ?? null)
      assert.deepEqual(leadSensitivity(state, result), expected)
    }
    check(() => 3, null)
    check(t => t === 1 ? 5 : 1, null)
    for (const steps of [1, 2]) {
      // Undoing the sole elevated rating brings type 1 level with type 2.
      check((t, i) => t === 1 && i === 0 ? 3 + steps : t <= 2 ? 3 : 1, { steps, rivals: [2] })
    }
    // Type 2 ranks second, but only type 3 can overtake with a single step.
    // With just two answers, changing its 4 to a 5 is enough.
    check((t, i) => {
      if (t === 1) return 4
      if (t === 2) return i % 4 === 0 ? 5 : 3
      if (t === 3) return [3, 4][i] ?? 0
      return 1
    }, { steps: 1, rivals: [3] })
  })

  for (const [rating, expected] of [[1, 0], [3, 50], [5, 100]]) {
    test(`${name} maps uniform ratings of ${rating} to ${expected} for every type and facet`, () => {
      const result = simulate(mode, () => rating)
      assert.deepEqual(result.leaders, types)
      assert.equal(result.core, null)
      assert.equal(result.wing, null)
      for (const row of result.rows) assert.deepEqual(metrics(row), [expected, expected, expected])
    })
  }

  test(name + ' recovers all 18 core and wing pairs with the same scores under rotation and reflection', () => {
    // Perturb one rating per four by one step. Cycle through all four positions.
    for (let phase = 0; phase < 4; phase++) {
      let reference
      for (const core of types) {
        for (const [side, wing] of wings(core).entries()) {
          const direction = side === 0 ? -1 : 1
          const offset = t => ((t - core) * direction + 9) % 9
          const result = simulate(mode, (t, slot) => {
            const base = t === core ? 5 : t === wing ? 4 : 2
            if ((slot + phase + offset(t)) % 4 !== 0) return base
            return base === 2 ? 3 : base - 1
          })
          const label = core + 'w' + wing + ', phase ' + phase
          assert.deepEqual(result.leaders, [core], label)
          assert.equal(result.core, core, label)
          assert.equal(result.wing, wing, label)
          const scores = []
          for (const row of result.rows) scores[offset(row.t)] = metrics(row)
          reference ??= scores
          assert.deepEqual(scores, reference, label)
        }
      }
    }
  })

  test(name + ' leaves tied leaders and equally supported wings unresolved in every position', () => {
    for (const core of types) {
      const [left, right] = wings(core)
      // Same ratings per facet in opposite orders.
      const pair = (t, slot) => {
        const alternate = Number(slot % 4 >= 2)
        return t === left ? 3 + alternate : t === right ? 4 - alternate : 2
      }
      const tied = simulate(mode, pair)
      assert.deepEqual(tied.leaders, [left, right].sort())
      assert.equal(tied.core, null)
      assert.equal(tied.wing, null)
      const single = simulate(mode, (t, slot) => t === core ? 5 : pair(t, slot))
      assert.equal(single.core, core)
      assert.equal(single.wing, null)
    }
  })
}

test('profile curves preserve the order of every possible completed Full score', () => {
  // A sum depends only on the excess counts of 5 over 1 and 4 over 2.
  // Fill the other positions with 3. This covers every distinct input sum.
  for (const column of ['total','strength','friction']) {
    const n = column === 'total' ? 20 : 10
    const input = blank('f')
    const indices = items.flatMap((item,i) =>
      item.t===1 && (column==='total'||item.side===column) ? [i] : [])
    assert.equal(indices.length,n)
    const pairs = []
    for(let x=-n;x<=n;x++)for(let y=Math.abs(x)-n;y<=n-Math.abs(x);y++){
      indices.forEach((index,i)=>{
        input.answers[index] = i<Math.abs(x) ? (x>0?5:1) :
          i<Math.abs(x)+Math.abs(y) ? (y>0?4:2) : 3
      })
      const base=score(input)
      const before=base.rows[0][column]
      const scaled=profileScores(base)
      assert.equal(base.rows[0][column],before)
      assert.equal(scaled.rows[1][column],null)
      assert.equal(scaled.ranked[0],scaled.rows[0])
      const after=scaled.rows[0][column]
      assert.ok(after>=0 && after<=100)
      pairs.push([before,after])
    }
    pairs.sort((a,b)=>a[0]-b[0])
    assert.equal(pairs.length,n===20?841:221)
    assert.ok(pairs.every(([x,y],i)=>!i||(x>pairs[i-1][0]&&y>pairs[i-1][1])))
  }
})
