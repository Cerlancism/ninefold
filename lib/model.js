import {legacyQuick,legacyIndex} from './legacy.js'
import {items} from './questions.js'

export const types = [1,2,3,4,5,6,7,8,9]
export const full = items.map((_,i)=>i+1)
// Two strengths + two possible difficulties for every type. IDs refer to full order.
export const quick = [
  41,12,153,24,45,46,37,18,149,
  76,67,108,59,111,82,63,74,55,
  154,25,16,147,168,49,151,162,43,
  118,129,131,62,113,124,65,86,117
]
// A bare mode means a new test. Pass the whole state for any saved session.
export function idsFor(state) {
  const mode=typeof state==='string'?state:state.mode
  return mode==='q' ? (state.legacy ? legacyQuick : quick) : full
}
export const blank = mode => ({mode,answers:Array(180).fill(0)})
export const nameOf = m => m==='q' ? 'Quick' : 'Full'
export const nDone = s => s.answers.filter(Boolean).length
export const firstBlank = s => idsFor(s).findIndex(id=>!s.answers[id-1])
export const neighbour = (t,d) => (t+d+8)%9+1
// Standard normal quantiles at 10%, 30%, 50%, 70% and 90%.
// Scaled integers keep sums exact for ties across different item orders.
const marks=[0,-1281551565545,-524400512708,0,524400512708,1281551565545]

// Use one anchored scale for all columns. Divide after summing so equivalent
// response patterns (including reordered answers) give exactly equal scores.
const sumMarks=ratings=>ratings.reduce((a,x)=>a+marks[x],0)
function index(sum,count,column,legacy) {
  return legacy ? legacyIndex(sum/(count*1e12),column) : 50+50*(sum/(count*marks[5]))
}
function measure(ratings,column,legacy){
  if(!ratings.length)return {index:null,mean:null}
  const mean=ratings.reduce((a,x)=>a+x,0)/ratings.length
  return {index:index(sumMarks(ratings),ratings.length,column,legacy),mean}
}
export function score(state) {
  const {answers,legacy}=state
  const ids=idsFor(state)
  const rows = types.map(t=>{
    const group=ids.filter(id=>items[id-1].t===t)
    const filled=group.filter(id=>answers[id-1])
    const ratings=side=>filled.filter(id=>items[id-1].side===side).map(id=>answers[id-1])
    const strengths=ratings('strength'), frictions=ratings('friction')
    const total=measure(filled.map(id=>answers[id-1]),'total',legacy)
    const strength=measure(strengths,'strength',legacy)
    const friction=measure(frictions,'friction',legacy)
    return {t,n:filled.length,max:group.length,s:strengths.length,f:frictions.length,
      total:total.index,strength:strength.index,friction:friction.index,
      mean:total.mean,strengthMean:strength.mean,frictionMean:friction.mean}
  })
  return describe(rows,rows.every(r=>r.s>0&&r.f>0))
}

function describe(rows,ready) {
  const ranked = rows.filter(r=>r.total!=null).sort((a,b)=>b.total-a.total)
  const leaders = ready ? ranked.filter(r=>r.total===ranked[0].total).map(r=>r.t) : []
  const core = leaders.length===1 ? leaders[0] : null
  let wing=null
  if (core) {
    const [left,right]=[-1,1].map(d=>rows[neighbour(core,d)-1])
    if(left.total!==right.total) wing=left.total>right.total?left.t:right.t
  }
  return {rows,ranked,ready,leaders,core,wing}
}

// Optional Full report display. Each column has one increasing curve shared
// by all types. The input is a v3 shared-scale result, never a legacy score.
// Keep all decisions (order, ties, wing and sensitivity) on the original scale.
export function profileScores(result) {
  function convert(value,column) {
    if(value==null)return null
    const mean=((value-50)/50)*(marks[5]/1e12)
    return column==='friction'
      ? 100/(1+Math.exp(-(5.4*mean+0.98)))
      : legacyIndex(mean,column)
  }
  const rows=result.rows.map(row=>({
    ...row,
    total:convert(row.total,'total'),
    strength:convert(row.strength,'strength'),
    friction:convert(row.friction,'friction')
  }))
  return {...result,rows,ranked:result.ranked.map(row=>rows[row.t-1])}
}

// Check a single edit at a time. Only lowering the leader or raising one
// competitor can remove a sole lead. Use each type's actual count and
// attainable steps, including at the ends of the scale and on partial forms.
export function leadSensitivity(state,result=score(state)){
  if(!result.core)return null
  const [first,...others]=result.ranked
  const groups=types.map(()=>[])
  for(const id of idsFor(state)){
    const rating=state.answers[id-1]
    if(rating)groups[items[id-1].t-1].push(rating)
  }
  const changed=(row,step)=>{
    const ratings=groups[row.t-1]
    const deltas=ratings.map(x=>marks[Math.min(5,Math.max(1,x+step))]-marks[x])
    const delta=step<0?Math.min(...deltas):Math.max(...deltas)
    return index(sumMarks(ratings)+delta,row.n,'total',state.legacy)
  }
  for(const steps of [1,2]){
    const lower=changed(first,-steps)
    const rivals=others.filter(row=>
      (row.total===others[0].total && row.total>=lower) || changed(row,steps)>=first.total)
    if(rivals.length)return {steps,rivals:rivals.map(row=>row.t)}
  }
  return null
}

// Two ratings per character in stable test order. Zero means unanswered.
// A small check value catches truncated and mistyped links.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const value=c=>alphabet.indexOf(c)
const valid=(test)=>{if(!test) throw Error('Invalid or incomplete Ninefold link')}
function check(data){
  let n=17
  for (const c of data) n=(n*31+c.charCodeAt(0))%4093
  return alphabet[n>>6]+alphabet[n&63]
}
function pack(arr,ids){
  valid(Array.isArray(arr)&&arr.length===180&&Array.from(arr).every((x,i)=>Number.isInteger(x)&&x>=0&&x<=5&&(!x||ids.includes(i+1))))
  let out=''
  for(let i=0;i<ids.length;i+=2) out+=alphabet[arr[ids[i]-1]*8+arr[ids[i+1]-1]]
  return out.replace(/A+$/,'')
}
function unpack(raw,ids){
  const a=Array(180).fill(0)
  valid(raw.length<=ids.length/2)
  Array.from(raw, value).forEach((v,i)=>{
    valid(v>=0&&(v>>3)<=5&&(v&7)<=5)
    a[ids[2*i]-1]=v>>3
    a[ids[2*i+1]-1]=v&7
  })
  return a
}
export function encode(state){
  const {mode,answers,legacy}=state
  valid(['f','q'].includes(mode))
  const body=(legacy?'2':'3')+mode+pack(answers,idsFor(state))
  return body+'~'+check(body)
}
export function decode(raw){
  valid(typeof raw==='string'&&raw.length<=280&&/^[123][qf][\w.-]*~[\w-]{2}$/.test(raw))
  const [body,c]=raw.split('~')
  valid(check(body)===c)
  const mode=body[1], parts=body.slice(2).split('.')
  const state=body[0]==='3'?{mode}:{mode,legacy:true}
  const ids=idsFor(state)
  const answers=unpack(parts[0],ids)
  valid(pack(answers,ids)===parts[0])
  // Older links may have additional fields. Validate their shape, then
  // keep only the current ratings for display, editing and future links.
  if(body[0]==='3')valid(parts.length===1)
  else if(body[0]==='1'){
    valid(parts.length<=3)
    if(parts.length>1)valid(mode==='f'&&parts[1].length===81)
    if(parts.length===3)unpack(parts[2],ids)
  }else if(parts.length>1){
    const mask=parts[1]
    valid(parts.length===2&&mask.length===ids.length/6&&/[^A]/.test(mask))
    ids.forEach((id,i)=>{
      const bits=value(mask[Math.floor(i/6)])
      valid(!(bits & (32>>(i%6)))||answers[id-1])
    })
  }
  return {...state,answers}
}
