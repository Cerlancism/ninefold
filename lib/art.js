import {en} from './language.js'
import {types} from './model.js'

export const colours = ['','#a15b3f','#b66b5a','#aa7932','#77734a','#356357','#3c7180','#51628a','#80607a','#598071']
const paths={
 moon:'<path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M5 5l1.5 1.5m11 11L19 19M2 12h2m16 0h2M5 19l1.5-1.5m11-11L19 5"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2.4"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
 tick:'<path d="m5 12 4 4L19 6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>',
 link:'<path d="m9 15 6-6m-6 1L6 13a4 4 0 1 0 5 6l3-3m-4-8 3-3a4 4 0 1 1 6 6l-3 3"/>',
 print:'<path d="M6 8V3h12v5m0 10h2a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2m0-4h12v7H6zm11-3h1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 rows:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>'
}
export const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths[k]}</svg>`

// Miniature landscape marks for the two lengths.
export function badge(m){
  const rays=Array.from({length:11},(_,i)=>`<path d="M0 -11v-${i%2?3.5:6}" transform="translate(23 23) rotate(${i*18-90})"/>`).join('')
  return `<svg viewBox="0 0 48 36" class="badge" aria-hidden="true">${m==='q'
    ? `<g stroke="currentColor">${rays}<path d="M15 23a8 8 0 1 1 16 0" fill="currentColor" fill-opacity=".13"/><path d="M2 23h42M9 27h27M15 31h15"/></g>`
    : `<circle cx="33" cy="9" r="4"/><path d="M1 29 17 7l15 22H1Zm24-10 4-5 17 15H32M10 17l5 1 2-3 3 3 3-2m-3 10 3-4m1 4 1-2m9 1 2-2M7 32h32"/>`}
  </svg>`
}
const format=n=>n.toFixed(3)
const point=(angle,r)=>[260+r*Math.sin(angle*Math.PI/180),260-r*Math.cos(angle*Math.PI/180)].map(format)
const polygon=ids=>ids.map(id=>point(id*40,199).join(',')).join(' ')
const rays=(count,start,length,major)=>Array.from({length:count},(_,i)=>{
  const angle=i*360/count
  return `M${point(angle,start)}L${point(angle,start+length+(i%5===0?major:0))}`
}).join('')
const diamond='M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8Z'
export function wheel(chosen,wing,dict=en){
  const {profiles,ui,t}=dict
  return `<div class="wheel ${chosen?'result-wheel':''}" role="group" aria-label="${ui.explore}">
    <svg aria-hidden="true" viewBox="0 0 520 520" fill="none">
      <g class="engrave">
        <circle cx="260" cy="260" r="247" stroke-width=".8" opacity=".65"/>
        <circle cx="260" cy="260" r="238" stroke-dasharray="1.3 5.4" stroke-width="1.2"/>
        <path d="${rays(180,215,5,7)}" stroke-width=".9"/>
        <circle cx="260" cy="260" r="211" stroke-width=".85"/>
        <circle cx="260" cy="260" r="186" stroke-width=".7"/>
        ${types.map(i=>`<g transform="translate(${point(i*40+20,247)}) rotate(${i*40+20})"><path d="${diamond}" fill="currentColor"/><circle r="1.5" cy="-14" fill="currentColor"/></g>`).join('')}
      </g>
      <g stroke="currentColor" stroke-width="1.75">
        <circle cx="260" cy="260" r="199"/>
        <polygon points="${polygon([9,3,6])}"/>
        <polygon points="${polygon([1,4,2,8,5,7])}"/>
      </g>
      <g class="engrave">
        <path d="${rays(36,24,10,5)}" stroke-width="1"/>
        <circle cx="260" cy="260" r="44" stroke-dasharray="1 4.5"/>
        <path d="M260 235Q262 258 283 260Q262 262 260 285Q258 262 237 260Q258 258 260 235" fill="currentColor"/>
        <circle cx="260" cy="260" r="3" fill="var(--paper)"/>
      </g>
    </svg>
    ${[9,1,2,3,4,5,6,7,8].map(i=>{
      const [x,y]=point(40*i,199)
      return `<button class="node ${chosen===i?'lead':wing===i?'wing':''}" style="left:${x/5.2}%;top:${y/5.2}%;--tone:${colours[i]}" data-act="type" data-n="${i}" aria-label="${t('typeButton',{n:i,name:profiles[i].name})}">${i}<span>${profiles[i].name}</span></button>`
    }).join('')}
  </div>`
}
