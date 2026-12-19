// Offline stress test, not a population sample. The nine synthetic templates
// were rated from shuffled prompts without the key and held out of item selection.
// Each row is one imagined type (1–9), in the original 180-item order.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {score,idsFor,types} from '../lib/model.js'

const data=JSON.parse(readFileSync(new URL('./synthetic-profiles.json',import.meta.url)))
assert.equal(data.length,9)
const profiles=data.map(row=>{
  assert.match(row,/^[1-5]{180}$/)
  return Array.from(row,Number)
})
let seed=910520
function random(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return seed/4294967296
}
const noise=()=>Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random())
const rating=x=>Math.max(1,Math.min(5,Math.round(x)))

function form(mode,legacy=false){
  const state={mode,legacy,answers:Array(180).fill(0)}
  const ids=idsFor(state)
  return answers=>{
    for(const id of ids)state.answers[id-1]=answers[id-1]
    return score(state)
  }
}
const forms=[form('q',true),form('q'),form('f',true),form('f')]
const repeats=125
const hits=types.map(()=>forms.map(()=>0))
const ties=forms.map(()=>0)
const wrong=forms.map(()=>0)
const ranking=r=>r.ranked.map(row=>row.t).join('')
for (const target of types) {
  for (const other of types) {
    if(target===other)continue
    for(let i=0;i<repeats;i++){
      // Reuse every draw across both lengths and both versions.
      const answers=profiles[target-1].map((v,n)=>
        rating(.65*v+.35*profiles[other-1][n]+.75*noise()))
      const results=forms.map(run=>run(answers))
      const [,,before,after]=results
      assert.equal(ranking(after),ranking(before))
      assert.deepEqual(after.leaders,before.leaders)
      assert.equal(after.wing,before.wing)
      results.forEach((r,j)=>{
        if(r.core===target)hits[target-1][j]++
        else if(!r.core)ties[j]++
        else wrong[j]++
      })
    }
  }
}
const perType=(types.length-1)*repeats
const n=types.length*perType
const overall=forms.map((_,j)=>hits.reduce((s,row)=>s+row[j],0))
overall.forEach((count,j)=>assert.equal(count+ties[j]+wrong[j],n))
const row=(target,counts,total)=>{
  const keys=['Earlier Quick','Current Quick','Earlier Full','Current Full']
  const summary={target}
  keys.forEach((key,i)=>{summary[key]=(100*counts[i]/total).toFixed(1)+'%'})
  return summary
}
console.log('Intended type as sole leader in '+n+' synthetic mixtures. Ties count as misses.')
console.table([...types.map(t=>row(t,hits[t-1],perType)),row('All',overall,n)])
console.log('Ties in column order',ties)
