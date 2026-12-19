import {safeName} from './name.js'
import {en} from './language.js'
import {score,leadSensitivity,types,idsFor,nDone} from './model.js'
import {colours,wheel,icon} from './art.js'
import {patterns} from './patterns.js'

export function report(s,tester='',visibility='name',dict=en){
  const {ui,profiles,items,t:tr,test,fmt,path,lang}=dict
  const wingLabel=r=>r.core+'w'+r.wing
  const join=list=>list.join(lang==='ar'?'، ':['zh-CN','zh-TW','ja'].includes(lang)?'、':', ')
  const gap=r=>r.ready ? r.ranked[0].total-r.ranked[1].total : null
  const dot=t=>`<span class="type-no" style="--tone:${colours[t]}">${t}</span>`
  const typeLink=t=>`<button data-act="type" data-n="${t}" class="type-link">${dot(t)} ${profiles[t].name}</button>`
  const pair=(title,text)=>`<article><h3>${title}</h3><p>${text}</p></article>`
  const block=(id,label,title,content)=>`<section class="chapter" id="${id}"><div class="eyebrow">${label}</div><h2>${title}</h2>${content}</section>`
  const testName=s=>test(s.mode)+' · '+tr('answered',{done:nDone(s),total:idsFor(s).length})
  const raw=x=>x==null?'':`<small>${fmt(x)}/5</small>`
  function table(r){
    return `<div class="table-wrap"><table aria-label="${ui.tableLabel}">
      <thead><tr><th>${ui.typeColumn}</th><th>${ui.total}</th><th>${ui.strengths}</th><th>${ui.frictions}</th><th>${ui.rated}</th></tr></thead>
      <tbody>${r.rows.map(row=>`<tr class="${r.leaders.includes(row.t)?'high':''}">
        <th scope="row">${typeLink(row.t)}</th>
        <td><div class="meter"><i style="--width:${row.total??0}%;--tone:${colours[row.t]}"></i><strong>${fmt(row.total)}</strong></div>${raw(row.mean)}</td>
        <td>${fmt(row.strength)}${raw(row.strengthMean)}</td>
        <td>${fmt(row.friction)}${raw(row.frictionMean)}</td>
        <td>${row.n}/${row.max}</td></tr>`).join('')}</tbody>
      </table></div>`
  }
  function explain(r){
    if(!r.ready) return ui.gaps
    if(!r.core) return r.leaders.length===9?ui.tieAll:tr('tieSome',{types:join(r.leaders)})
    const next=r.ranked[1], delta=gap(r)
    const others=r.ranked.filter(x=>x.total===next.total).map(x=>x.t)
    const distance=delta<0.01?tr('lessThan',{n:fmt(.01)}):fmt(delta)
    const lead=tr(others.length>1?'leads':'lead',{n:r.core,others:join(others),gap:distance})
    return lang==='en'&&distance==='1.00'?lead.replace('points.','point.'):lead
  }
  function comparison(r,close,mode){
    if(!r.core)return ''
    if(!close)return `<div class="alternatives"><h3>${ui.otherTypes}</h3><div class="duo">${r.ranked.slice(1,3).map(x=>pair(typeLink(x.t),profiles[x.t].question)).join('')}</div></div>`
    const extend=`<button class="link" data-act="extend">${ui.extend}</button>`
    const candidates=[r.core,...close.rivals]
    return `<div class="inset comparison"><h3>${ui.closeLead}</h3>
      <p>${close.steps===1?ui.oneStep:ui.twoSteps}</p>
      <p>${ui.decision}</p>
      <div class="duo">${candidates.map(t=>pair(typeLink(t),profiles[t].decision)).join('')}</div>
      ${mode==='q'?`<p class="note no-print">${tr('expandHint',{extend})}</p>`:''}
    </div>`
  }
  function insights(s,now){
    const p=patterns(s.answers,dict.patterns)
    const available=now.rows.filter(r=>r.n)
    const best=key=>available.filter(x=>x[key]!=null).sort((a,b)=>b[key]-a[key])
    const summary=(key,label)=>{
      const sorted=best(key)
      if(!sorted.length)return ''
      const tops=sorted.filter(x=>x[key]===sorted[0][key])
      if(tops.length>3)return ''
      const labels=join(tops.map(x=>tr('type',{n:x.t})))
      return `<p>${tr(label,{types:labels,score:fmt(tops[0][key])})}</p>`
    }
    const byType=now.core?now.ranked.slice(0,2).map(r=>{
      let detail=tr('byType',{strength:fmt(r.strength),s:r.s,friction:fmt(r.friction),f:r.f})
      if(lang==='en')detail=detail.replace(/\b1 (strength|friction) items/g,'1 $1 item')
      return `<p><strong>${tr('type',{n:r.t})}</strong> · ${detail}</p>`
    }).join(''):''
    return `<div class="readout">${summary('strength','topStrength')}${summary('friction','topFriction')}${byType}</div>
      ${p.map(({title,text,ids})=>`<article class="pattern">
      <h3>${title}</h3><p>${text}</p><div class="evidence">${ids.map(n=>`<button data-act="find" data-n="${n}">${items[n-1].label} <b>${s.answers[n-1]}/5</b></button>`).join('')}</div>
      </article>`).join('')}
      ${!p.length?`<p>${ui.noPatterns}</p>`:''}`
  }
  function portrait(r){
    if(!r.core) return block('portrait',ui.reflection,ui.possibilities,`<p>${r.ready?ui.tiedPrompt:ui.explorePrompt}</p><div class="duo">${(r.ready?r.leaders:types).map(t=>pair(typeLink(t),profiles[t].question)).join('')}</div>`)
    const t=r.core,p=profiles[t]
    const linked=(data,isWing)=>Object.entries(data).map(([key,text])=>pair(typeLink(+key)+(isWing&&+key===r.wing?`<span class="minor">${ui.higherWing}</span>`:''),text)).join('')
    return block('portrait',tr('typeTitle',{n:t,name:p.name}),ui.drives,`<p class="lead-text">${p.motive} ${p.worry}</p>
        <div class="duo">${pair(ui.attention,p.lens)}${pair(ui.time,p.time)}
        ${pair(ui.best,p.strength)}${pair(ui.obstacle,p.friction)}</div>
        <div class="inset">${pair(ui.defense,p.defense)}</div>`)
      +block('connections',ui.connections,ui.related,`<p>${r.wing?tr('wing',{n:t,wing:r.wing,label:`<strong>${wingLabel(r)}</strong>`}):ui.equal} ${ui.both}</p>
        <div class="duo">${linked(p.wing,true)}</div>
        <h3 class="sub">${ui.growth}</h3><p>${tr('lines',{n:t})}</p>
        <div class="duo">${linked(p.lines,false)}</div>`)
      +block('work',ui.relationships,ui.others,`<div class="duo">${pair(ui.team,p.leadership)}${pair(ui.communication,p.work)}</div>
        <div class="inset">${pair(ui.career,p.career)}</div>`)
      +block('practice',ui.development,ui.experiment,`<p class="lead-text">${p.practice}</p><blockquote>${p.question}</blockquote>`)
  }

  const r=score(s)
  const p=profiles[r.core], remaining=idsFor(s).length-nDone(s)
  const preview=remaining||!r.core||visibility==='generic'?'generic':tester&&visibility==='name'?'name':'type'
  const header=p?tr('typeName',{name:`<em>${p.name}</em>`}):r.ready?ui.sharedLead:ui.partial
  const subtitle=p?(r.wing?tr('wingLabel',{n:r.core,wing:r.wing})+' · '+wingLabel(r):tr('equalLabel',{n:r.core})):r.ready?ui.equally:ui.more
  const hero=`<div class="report-hero"><div class="paper-width report-head"><div>
    <div class="eyebrow">${remaining?ui.partialResults:ui.yourReport}</div>
    <div class="report-name">${tester?`<span>${tr('prepared',{name:`<strong dir="auto">${safeName(tester)}</strong>`})}</span>`:''}<button class="link no-print" data-act="rename">${tester?ui.editName:ui.addName}</button></div>
    <h1>${header}</h1><h3>${subtitle}</h3>
    <p>${p?p.tagline:explain(r)}</p>
    <div class="tools no-print"><button class="primary" data-act="review">${icon('rows')}${ui.reviewAnswers} (${nDone(s)})</button>
    <button class="secondary" data-act="copy" data-preview="${preview}" title="${ui.copyReport}">${icon('link')}${ui.share}</button>
    <button class="secondary" data-act="print">${icon('print')}${ui.print}</button></div>
    <p class="minor">${testName(s)}${remaining?` · <button data-act="continue" class="link no-print">${ui.continue}</button>`:''}</p></div>
    ${wheel(r.core,r.wing,dict)}
  </div></div>`
  const scores=block('scores',ui.yourScores,ui.theTypes,
    `<p>${ui.compare}</p>
    ${table(r)}
    <p class="note">${r.core?explain(r):ui.pickType} <button data-act="method" class="link no-print">${ui.howScore}</button></p>
    ${comparison(r,leadSensitivity(s,r),s.mode)}`)
  const coverage=remaining?`<p class="note">${tr('remaining',{n:remaining})}</p>`:''
  const answerSection=block('observations',ui.responses,ui.suggest,
    coverage+insights(s,r))
  return hero+`<div class="paper-width reading">
    <nav class="toc no-print" aria-label="${ui.yourReport}"><div class="toc-strip"><div class="toc-list">
      ${[['scores',ui.scores],['observations',ui.yourAnswers],['portrait',ui.portrait],...(p?[['connections',ui.wings],['work',ui.work],['practice',ui.practice]]:[])].map(([id,name])=>`<button data-scroll="${id}">${name}</button>`).join('')}
    </div></div></nav>
    <div class="story">${scores}${answerSection}${portrait(r)}
    <section class="end">
    <p>${ui.limits} <a href="${path('/research')}" target="_blank" rel="noreferrer">${ui.readResearch}</a></p>
    <div class="tools no-print"><button class="primary" data-act="review">${ui.reviewAnswers}</button>
    ${remaining?`<button class="secondary" data-act="continue">${tr('continueWith',{n:remaining})}</button>`:''}
    ${s.mode==='q'?`<button class="secondary" data-act="extend">${ui.expand}</button>`:''}
    <button class="secondary" data-act="print">${icon('print')}${ui.print}</button></div>
    <p class="note no-print">${ui.private} <button class="link" data-act="privacy">${ui.linkPrivacy}</button></p></section>
    </div></div>`
}
