import {items} from './questions.js'

export const types = [1,2,3,4,5,6,7,8,9]
export const full = items.map((_,i)=>i+1)
// Two strengths + two possible difficulties for every type. IDs refer to full order.
export const quick = [
  41,32,13,24,45,46,37,48,39,
  76,67,108,59,111,82,63,64,55,
  34,25,26,177,158,49,151,42,43,
  118,129,131,92,113,134,85,60,117
]
export const idsFor = mode => mode==='q' ? quick : full
export const blank = mode => ({mode,answers:Array(180).fill(0)})
export const nameOf = m => m==='q' ? 'Quick' : 'Full'
export const nDone = s => s.answers.filter(Boolean).length
export const firstBlank = s => idsFor(s.mode).findIndex(id=>!s.answers[id-1])
export const neighbour = (t,d) => (t+d+8)%9+1
// Standard normal quantiles at 10%, 30%, 50%, 70% and 90%.
// Scaled integers keep sums exact for ties across different item orders.
const units=1e12
const marks=[0,-1281551565545,-524400512708,0,524400512708,1281551565545]
// One slope and offset per column. The same transformation applies to every type.
const curves={
  total:[4.33197633,-0.52099268],
  strength:[4.03497433,-1.64449731],
  friction:[3.34079993,0.58973093]
}

// Standard normal CDF using the convergent power series for |z| < 7 here.
function normal(z) {
  let term=z, sum=z
  for(let k=3;k<=201;k+=2){
    term*=z*z/k
    sum+=term
    if(Math.abs(term)<=Number.EPSILON*Math.abs(sum)) break
  }
  return Math.min(1,Math.max(0,0.5+sum*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)))
}
function measure(ratings,[slope,offset]){
  if(!ratings.length)return {index:null,mean:null}
  const mean=ratings.reduce((a,x)=>a+x,0)/ratings.length
  const scaled=ratings.reduce((a,x)=>a+marks[x],0)/(ratings.length*units)
  return {index:100*normal(slope*scaled+offset),mean}
}
export function score({mode,answers}) {
  const rows = types.map(t=>{
    const group=idsFor(mode).filter(id=>items[id-1].t===t)
    const filled=group.filter(id=>answers[id-1])
    const ratings=side=>filled.filter(id=>items[id-1].side===side).map(id=>answers[id-1])
    const strengths=ratings('strength'), frictions=ratings('friction')
    const total=measure(filled.map(id=>answers[id-1]),curves.total)
    const strength=measure(strengths,curves.strength)
    const friction=measure(frictions,curves.friction)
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
function pack(arr,mode){
  const ids=idsFor(mode)
  valid(Array.isArray(arr)&&arr.length===180&&Array.from(arr).every((x,i)=>Number.isInteger(x)&&x>=0&&x<=5&&(!x||ids.includes(i+1))))
  let out=''
  for(let i=0;i<ids.length;i+=2) out+=alphabet[arr[ids[i]-1]*8+arr[ids[i+1]-1]]
  return out.replace(/A+$/,'')
}
function unpack(raw,mode){
  const ids=idsFor(mode), a=Array(180).fill(0)
  valid(raw.length<=ids.length/2)
  Array.from(raw, value).forEach((v,i)=>{
    valid(v>=0&&(v>>3)<=5&&(v&7)<=5)
    a[ids[2*i]-1]=v>>3
    a[ids[2*i+1]-1]=v&7
  })
  return a
}
export function encode({mode,answers}){
  valid(['f','q'].includes(mode))
  const body='2'+mode+pack(answers,mode)
  return body+'~'+check(body)
}
export function decode(raw){
  valid(typeof raw==='string'&&raw.length<=280&&/^[12][qf][\w.-]*~[\w-]{2}$/.test(raw))
  const [body,c]=raw.split('~')
  valid(check(body)===c)
  const mode=body[1], parts=body.slice(2).split('.')
  const answers=unpack(parts[0],mode)
  valid(pack(answers,mode)===parts[0])
  // Older links may have additional fields. Validate their shape, then
  // keep only the current ratings for display, editing and future links.
  if(body[0]==='1'){
    valid(parts.length<=3)
    if(parts.length>1)valid(mode==='f'&&parts[1].length===81)
    if(parts.length===3)unpack(parts[2],mode)
  }else if(parts.length>1){
    const ids=idsFor(mode), mask=parts[1]
    valid(parts.length===2&&mask.length===ids.length/6&&/[^A]/.test(mask))
    ids.forEach((id,i)=>{
      const bits=value(mask[Math.floor(i/6)])
      valid(!(bits & (32>>(i%6)))||answers[id-1])
    })
  }
  return {mode,answers}
}
