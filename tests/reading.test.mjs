import test from 'node:test'
import assert from 'node:assert/strict'
import {readingPosition} from '../lib/reading.js'

test('progress follows the reading line across unequal sections in either direction',()=>{
  const read=position=>readingPosition([100,900,1000].map(start=>start-position),1600-position)
  assert.deepEqual(read(0),{index:0,fraction:0})
  assert.deepEqual(read(500),{index:0,fraction:.5})
  assert.deepEqual(read(900),{index:1,fraction:0})
  assert.deepEqual(read(950),{index:1,fraction:.5})
  assert.deepEqual(read(1150),{index:2,fraction:.25})
  assert.deepEqual(read(300),{index:0,fraction:.25})
})

test('a short last section becomes current at the bottom, including fractional scroll offsets',()=>{
  assert.deepEqual(readingPosition([-1200,-100,300],100),{index:1,fraction:.5})
  for(const remaining of [1,.25,0,-2]){
    assert.deepEqual(readingPosition([-1300,-200,200],remaining),{index:2,fraction:1})
  }
})

test('an explicit jump distinguishes two sections sharing the last scroll position',()=>{
  const starts=[-2000,-800,-40,250]
  assert.deepEqual(readingPosition(starts,0,2),{index:2,fraction:1})
  assert.deepEqual(readingPosition(starts,0),{index:3,fraction:1})
  assert.equal(readingPosition(starts,150,3).index,2)
})
