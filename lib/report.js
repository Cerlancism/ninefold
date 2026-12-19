import {safeName} from './name.js'
import {profiles} from './profiles.js'
import {items} from './questions.js'
import {score,profileScores,leadSensitivity,types,idsFor,nDone,nameOf} from './model.js'
import {colours,wheel,icon} from './art.js'
import {patterns} from './patterns.js'

const fmt=x=>x==null?'—':x.toFixed(2)
const wingLabel=r=>r.core?(r.wing?`${r.core}w${r.wing}`:`Type ${r.core}`):'No single lead'
const gap=r=>r.ready ? r.ranked[0].total-r.ranked[1].total : null
const dot=t=>`<span class="type-no" style="--tone:${colours[t]}">${t}</span>`
const typeLink=t=>`<button data-act="type" data-n="${t}" class="type-link">${dot(t)} ${profiles[t].name}</button>`
const pair=(title,text)=>`<article><h3>${title}</h3><p>${text}</p></article>`
const block=(id,label,title,content)=>`<section class="chapter" id="${id}"><div class="eyebrow">${label}</div><h2>${title}</h2>${content}</section>`
const testName=s=>`${nameOf(s.mode)} test · ${nDone(s)} of ${idsFor(s).length} answered`
const raw=x=>x==null?'':`<small>${fmt(x)}/5</small>`
function table(r){
  return `<div class="table-wrap"><table aria-label="Scores with average ratings out of five">
    <thead><tr><th>Type</th><th>Total</th><th>Strengths</th><th>Friction</th><th>Rated</th></tr></thead>
    <tbody>${r.rows.map(row=>`<tr class="${r.leaders.includes(row.t)?'high':''}">
      <th scope="row">${typeLink(row.t)}</th>
      <td><div class="meter"><i style="--width:${row.total??0}%;--tone:${colours[row.t]}"></i><strong>${fmt(row.total)}</strong></div>${raw(row.mean)}</td>
      <td>${fmt(row.strength)}${raw(row.strengthMean)}</td>
      <td>${fmt(row.friction)}${raw(row.frictionMean)}</td>
      <td>${row.n}/${row.max}</td></tr>`).join('')}</tbody>
    </table></div>`
}
function explain(r){
  if(!r.ready) return 'There are gaps in the profile. To compare all nine types, rate at least one strength and one potential difficulty for each. A dash marks an area you have yet to rate.'
  if(!r.core) return `${r.leaders.length===9?'All nine types':('Types '+r.leaders.join(', '))} share the highest score. Explore the descriptions without choosing a winner.`
  const next=r.ranked[1], delta=gap(r)
  const others=r.ranked.filter(x=>x.total===next.total).map(x=>x.t)
  const distance=delta<0.01?'less than 0.01':fmt(delta)
  return `Type ${r.core} leads ${others.length>1?'Types':'Type'} ${others.join(', ')} by ${distance} ${distance==='1.00'?'point':'points'}.`
}
function comparison(r,close,mode){
  if(!r.core)return ''
  if(!close)return `<div class="alternatives"><h3>Other types to consider</h3><div class="duo">${r.ranked.slice(1,3).map(x=>pair(typeLink(x.t),profiles[x.t].question)).join('')}</div></div>`
  const steps=close.steps===1?'one step':'two steps'
  const candidates=[r.core,...close.rivals]
  return `<div class="inset comparison"><h3>A close lead</h3>
    <p>Changing a single rating by ${steps} could change which type leads or create a tie.</p>
    <p>Think of a recent decision you found difficult. Which question mattered most to you?</p>
    <div class="duo">${candidates.map(t=>pair(typeLink(t),profiles[t].decision)).join('')}</div>
    ${mode==='q'?'<p class="note no-print">For a broader comparison, <button class="link" data-act="extend">continue to the Full test</button> with your answers.</p>':''}
  </div>`
}
function insights(s,now){
  const p=patterns(s.answers)
  const available=now.rows.filter(r=>r.n)
  const best=key=>available.filter(x=>x[key]!=null).sort((a,b)=>b[key]-a[key])
  const summary=(key,label)=>{
    const sorted=best(key)
    if(!sorted.length)return ''
    const tops=sorted.filter(x=>x[key]===sorted[0][key])
    if(tops.length>3)return ''
    return `<p>${label} ${tops.length===1?'Type':'Types'} ${tops.map(x=>x.t).join(', ')} (${fmt(tops[0][key])}).</p>`
  }
  const byType=now.core?now.ranked.slice(0,2).map(r=>`<p><strong>Type ${r.t}</strong> · ${fmt(r.strength)} across ${r.s} strength ${r.s===1?'item':'items'} and ${fmt(r.friction)} across ${r.f} friction ${r.f===1?'item':'items'}.</p>`).join(''):''
  return `<div class="readout">${summary('strength','The highest strength score came from')}${summary('friction','The highest friction score came from')}${byType}</div>
    ${p.map(({title,text,ids})=>`<article class="pattern">
    <h3>${title}</h3><p>${text}</p><div class="evidence">${ids.map(n=>`<button data-act="find" data-n="${n}">${items[n-1].label} <b>${s.answers[n-1]}/5</b></button>`).join('')}</div>
    </article>`).join('')}
    ${!p.length?`<p>Look at the statements you rated highest and lowest. Think of a recent example of each, then look for a time you acted the other way. Who was there, and what was different?</p>`:''}`
}
function portrait(r){
  if(!r.core) return block('portrait','Reflection','Explore the possibilities',`<p>${r.ready?'Use the tied types as starting points. Which of these questions brings a particular moment to mind?':'You can explore the nine portraits while you fill in your answers.'}</p><div class="duo">${(r.ready?r.leaders:types).map(t=>pair(typeLink(t),profiles[t].question)).join('')}</div>`)
  const t=r.core,p=profiles[t]
  const linked=(data,isWing)=>Object.entries(data).map(([key,text])=>pair(typeLink(+key)+(isWing&&+key===r.wing?'<span class="minor">Higher wing</span>':''),text)).join('')
  return block('portrait',`Type ${t} · The ${p.name}`,'What drives you',`<p class="lead-text">${p.motive} ${p.worry}</p>
      <div class="duo">${pair('Where your attention goes',p.lens)}${pair('How you process time',p.time)}
      ${pair('At your best',p.strength)}${pair('What can get in the way',p.friction)}</div>
      <div class="inset">${pair('How you might protect yourself',p.defense)}</div>`)
    +block('connections','Wings & connecting lines','Related patterns',`<p>${r.wing?`Of the two neighbours of Type ${t}, Type ${r.wing} scores higher. This is where the shorthand <strong>${wingLabel(r)}</strong> comes from.`:'Your two neighbours are level, so no wing is assigned.'} Both can offer ways to approach a difficult moment.</p>
      <div class="duo">${linked(p.wing,true)}</div>
      <h3 class="sub">Growth and stress</h3><p>The inner lines of the diagram connect Type ${t} to two other types. These traditional interpretations suggest things to notice in yourself. The questionnaire cannot measure how you change over time.</p>
      <div class="duo">${linked(p.lines,false)}</div>`)
    +block('work','Work & relationships','Working with others',`<div class="duo">${pair('Leading a team',p.leadership)}${pair('Everyday communication',p.work)}</div>
      <div class="inset">${pair('Career themes to explore',p.career)}</div>`)
    +block('practice','Personal development','A small experiment',`<p class="lead-text">${p.practice}</p><blockquote>${p.question}</blockquote>`)
}
export function report(s,tester='',visibility='name',scale){
  const canSwitch=s.mode==='f'&&!s.legacy
  const profile=canSwitch && scale==='profile'
  const base=score(s)
  const r=profile?profileScores(base):base
  const p=profiles[r.core], remaining=idsFor(s).length-nDone(s)
  const preview=remaining||!r.core||visibility==='generic'?'generic':tester&&visibility==='name'?'name':'type'
  const copyTitle=preview==='name'?'Copy a link that previews your name and type'
    :preview==='type'?'Copy a link that previews your type':'Copy a link to your report'
  const header=p?`The <em>${p.name}</em>`:r.ready?'A shared lead':'Your partial profile'
  const subtitle=p?`Type ${r.core}${r.wing?' with a '+r.wing+' wing · '+wingLabel(r):' · Equal wings'}`:r.ready?'Several types scored equally':'More ratings needed'
  const hero=`<div class="report-hero"><div class="paper-width report-head"><div>
    <div class="eyebrow">${remaining?'Partial results':'Your Enneagram report'}</div>
    <div class="report-name">${tester?`<span>Prepared for <strong>${safeName(tester)}</strong></span>`:''}<button class="link no-print" data-act="rename">${tester?'Edit name':'Add your name'}</button></div>
    <h1>${header}</h1><h3>${subtitle}</h3>
    <p>${p?p.tagline:explain(r)}</p>
    <div class="tools no-print"><button class="primary" data-act="review">${icon('rows')}Review answers (${nDone(s)})</button>
    <button class="secondary" data-act="copy" data-preview="${preview}" title="${copyTitle}">${icon('link')}Share report</button>
    <button class="secondary" data-act="print">${icon('print')}Print / Save PDF</button></div>
    <p class="minor">${testName(s)}${remaining?` · <button data-act="continue" class="link no-print">Continue test</button>`:''}</p></div>
    ${wheel(r.core,r.wing)}
  </div></div>`
  const selector=canSwitch?`<div class="score-view no-print" role="group" aria-label="Score display">
    <button data-act="scale" data-n="shared" aria-pressed="${!profile}">Shared scale</button>
    <button data-act="scale" data-n="profile" aria-pressed="${profile}">Profile scale</button>
  </div>`:''
  const description=s.legacy
    ? 'This saved report uses the earlier scales. Compare types down each column. Use the averages out of five to compare across columns.'
    : profile
      ? 'The profile scale uses a different curve for each column. Compare types down a column. Use the averages out of five to compare across columns.'
      : 'All three scores use the same 0–100 scale. A rating of 3 counts as 50. The smaller numbers show your average ratings out of five.'
  const rescore=s.legacy && s.mode==='f'
    ? '<p class="note no-print"><button class="link" data-act="rescore">See these answers on the current scale</button> · Your original link will still work.</p>' : ''
  const scores=block('scores','Your scores','The nine types',
    `${selector}<p>${description} Friction covers habits that can become costly.</p>${rescore}
    ${table(r)}
    <p class="note">${r.core?explain(r):'Select a type name to explore its portrait.'} <button data-act="method" class="link no-print">How scoring works</button></p>
    ${comparison(base,leadSensitivity(s,base),s.mode)}`)
  const coverage=remaining?`<p class="note">${remaining} unanswered ${remaining===1?'item is':'items are'} excluded. Partial results can change as you continue.</p>`:''
  const answerSection=block('observations','Your responses','What your answers suggest',
    coverage+insights(s,r))
  return hero+`<div class="paper-width reading">
    <aside class="no-print"><div>${[['scores','Scores'],['observations','Your answers'],['portrait','Portrait'],...(p?[['connections','Wings & lines'],['work','At work'],['practice','Practice']]:[])].map(([id,name])=>`<button data-scroll="${id}">${name}</button>`).join('')}</div></aside>
    <div class="story">${scores}${answerSection}${portrait(r)}
    <section class="end">
    <p>This is a reflection guide. Ninefold has no population norms or clinical validation. Wings and connecting lines are traditional interpretations. <a href="/research" target="_blank" rel="noreferrer">Read the research</a></p>
    <div class="tools no-print"><button class="primary" data-act="review">Review answers</button>
    ${remaining?`<button class="secondary" data-act="continue">Continue with ${remaining} remaining</button>`:''}
    ${s.mode==='q'?'<button class="secondary" data-act="extend">Expand to full test</button>':''}
    <button class="secondary" data-act="print">${icon('print')}Print / Save PDF</button></div>
    <p class="note no-print">Your link contains your answers. Keep it private. <button class="link" data-act="privacy">Link privacy</button></p></section>
    </div></div>`
}
