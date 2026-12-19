'use client'

import {useEffect, useMemo, useRef, useState} from 'react'
import {blank, nDone, firstBlank, idsFor} from '../lib/model.js'
import {getNext, isResult, readRoute, routeUrl} from '../lib/routes.js'
import {cleanName} from '../lib/name.js'
import {report} from '../lib/report.js'
import {Home, Question, Review, Icon} from './Questionnaire'
import Dialogs from './Dialogs'

const home={view:'home', current:0, state:null, tester:''}
const dialogActions=['types','type','method','privacy','rename','edit','menu']

function Report({state,tester,preview,scale}) {
  // The same deterministic report is rendered during SSR and after local edits.
  // report() escapes display names and accepts only validated numeric ratings.
  const markup=useMemo(()=>({__html:report(state,tester,preview,scale)}),[state,tester,preview,scale])
  return <div dangerouslySetInnerHTML={markup}/>
}

export default function Ninefold({initial=home,reportPage=false}) {
  const [route,setRoute]=useState(initial)
  const [mode,setMode]=useState('q')
  const [modal,setModal]=useState(null)
  const [toast,setToast]=useState('')
  const [dark,setDark]=useState(false)
  const [pending,setPending]=useState(false)
  const [filter,setFilter]=useState('all')
  const [target,setTarget]=useState(null)
  const trail=useRef([])
  const delay=useRef(null)
  const clearToast=useRef(null)
  const main=useRef(null)
  const {view,state,tester,current}=route

  function cancelAdvance() {
    clearTimeout(delay.current)
    delay.current=null
    setPending(false)
  }

  // Changes within a questionnaire use the History API, so rating an item
  // neither invokes a server function nor adds a history entry.
  function navigate(next,{push=false,subset='all',focus=null,theme=dark}={}) {
    const path=routeUrl(next)
    if (isResult(next.view)!==reportPage) {
      const hints=[theme&&'dark',subset==='missing'&&'missing'].filter(Boolean)
      const destination=path+(hints.length?'#'+hints.join(','):'')
      if (push) location.assign(destination)
      else location.replace(destination)
      return
    }
    history[push?'pushState':'replaceState'](null,'',path)
    setModal(null)
    setFilter(subset)
    setTarget(focus)
    setRoute(next)
  }

  useEffect(()=>{
    function restore(event) {
      if (event?.type==='pageshow'&&!event.persisted) return
      cancelAdvance()
      setModal(null)
      trail.current=[]
      const params=new URLSearchParams(location.search)
      const next=readRoute(params,reportPage)
      const hints=location.hash.slice(1).split(',')
      const theme=hints.includes('dark')
      if (theme) setDark(true)
      if (!next.state) { setRoute(next); return }
      const subset=hints.includes('missing')?'missing':'all'
      if (isResult(next.view)!==reportPage) {navigate(next,{theme,subset});return}
      const path=routeUrl(next)
      if (path!==location.pathname+location.search+location.hash) history.replaceState(null,'',path)
      setRoute(next)
      setFilter(subset)
    }
    restore()
    window.addEventListener('popstate',restore)
    window.addEventListener('pageshow',restore)
    return ()=>{
      window.removeEventListener('popstate',restore)
      window.removeEventListener('pageshow',restore)
      clearTimeout(delay.current)
      clearTimeout(clearToast.current)
    }
  },[reportPage])

  useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark])
  useEffect(()=>{
    if (view==='test') document.title='Ninefold · Question '+(current+1)
    else if (view==='review') document.title='Ninefold · Your answers'
    else if (view==='report') document.title='Ninefold · Your Enneagram report'
    else if (view==='home') document.title='Ninefold · Enneagram personality test'
    const row=target&&document.getElementById('item-'+target)
    if (row) {
      row.scrollIntoView({block:'center'})
      row.querySelector('button')?.focus({preventScroll:true})
    } else {
      window.scrollTo({top:0,behavior:'instant'})
      main.current?.focus({preventScroll:true})
    }
  },[view,current,target])

  function advance(next) {
    const index=getNext(next.state,next.current)
    if (index<0) {
      const done=firstBlank(next.state)<0
      navigate({...next,view:done?'report':'review'},{subset:done?'all':'missing'})
    } else {
      trail.current.push(next.current)
      navigate({...next,current:index})
    }
  }

  function rate(value) {
    if (delay.current||!state) return
    const editing=modal?.kind==='edit'
    if (!editing&&(view!=='test'||modal)) return
    const id=editing?modal.id:idsFor(state)[current]
    const answers=state.answers.slice()
    answers[id-1]=value
    const next={...route,state:{...state,answers}}
    navigate(next,{subset:filter,focus:editing?target:null})
    if (!editing) {
      setPending(true)
      delay.current=setTimeout(()=>{
        cancelAdvance()
        advance(next)
      },200)
    }
  }

  function resume(nextState) {
    trail.current=[]
    const next=firstBlank(nextState)
    navigate({...route,state:nextState,view:next<0?'report':'test',current:Math.max(0,next)},{push:true})
  }

  async function copy(preview='generic') {
    const url=new URL(routeUrl(route),location.origin).href
    try {
      await navigator.clipboard.writeText(url)
      setModal(null)
      setToast(preview==='name' ? 'Link copied. The preview includes your name and type.'
        : preview==='type' ? 'Link copied. The preview includes your type.'
        : 'Link copied. It contains your answers.')
      clearTimeout(clearToast.current)
      clearToast.current=setTimeout(()=>setToast(''),3200)
    } catch {setModal({kind:'copyFallback',url})}
  }

  function start() {
    trail.current=[]
    navigate({state:blank(mode),current:0,tester:cleanName(tester),view:'test'},{push:true})
  }

  function click(event) {
    const el=event.target.closest('[data-act],[data-scroll]')
    if (!el||event.metaKey||event.ctrlKey||event.shiftKey) return
    event.preventDefault()
    if (delay.current) return
    const {act,n,scroll}=el.dataset
    if (scroll) {
      const behavior=matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'
      return document.getElementById(scroll)?.scrollIntoView({behavior})
    }
    if (dialogActions.includes(act)) return setModal({kind:act,id:Number(n)})
    switch (act) {
      case 'theme': setModal(null);setDark(!dark);break
      case 'home':
        if (state&&nDone(state)) {setModal({kind:'exit'});break}
        navigate(home,{push:view!=='home'});break
      case 'reset': navigate(home,{push:true});break
      case 'mode': setMode(n);break
      case 'start': start();break
      case 'rate': rate(Number(n));break
      case 'prev':
        if (current) navigate({...route,current:trail.current.pop()??current-1})
        else if (nDone(state)) setModal({kind:'exit'})
        else navigate(home)
        break
      case 'next': advance(route);break
      case 'find':
      case 'review': navigate({...route,view:'review'},{push:view==='report',focus:n||null});break
      case 'report': navigate({...route,view:'report'});break
      case 'continue': resume(state);break
      case 'scale': {
        const scale=n==='profile'?'profile':undefined
        if (state.mode==='f'&&!state.legacy&&scale!==route.scale) {
          navigate({...route,scale},{push:true})
          // The report HTML is replaced, including the button that had focus.
          requestAnimationFrame(()=>main.current?.querySelector('.score-view [aria-pressed="true"]')?.focus({preventScroll:true}))
        }
        break
      }
      case 'rescore':
        // Only Full uses the same items in both versions. Keep the old link in history.
        if (state.legacy && state.mode==='f') {
          navigate({...route,state:{mode:'f',answers:state.answers}},{push:true})
        }
        break
      case 'extend': resume({...state,mode:'f'});break
      case 'copy': copy(el.dataset.preview);break
      case 'print': window.print();break
    }
  }

  useEffect(()=>{
    function keydown(event) {
      if (event.metaKey||event.altKey||event.ctrlKey||event.repeat||pending) return
      if (event.key==='Enter'&&event.target.id==='tester') {event.preventDefault();start();return}
      if (['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)) return
      if (/^[1-5]$/.test(event.key)&&(view==='test'||modal?.kind==='edit')) {
        event.preventDefault()
        rate(Number(event.key))
      }
    }
    document.addEventListener('keydown',keydown)
    return ()=>document.removeEventListener('keydown',keydown)
  })

  return <div className={reportPage?'report-page':''} data-view={view} onClick={click}>
    <link rel="stylesheet" href="/style.css" precedence="default" />
    <div className="scene" aria-hidden="true" />
    <header><div className="frame">
      <a href="/" className="brand" data-act="home"><img src="/mark.svg" width="42" height="42" alt=""/>Ninefold{reportPage&&<span className="report-label">Report</span>}</a>
      <nav aria-label="Main">
        <button data-act="home" className="tab" id="testnav">{view==='home'?'Take the test':'New test'}</button>
        <button data-act="types" className="tab">Nine types</button>
        <button data-act="method" className="tab">How it works</button>
        <button data-act="theme" id="theme" className="icon" aria-label={dark?'Switch to light mode':'Switch to dark mode'}><Icon name={dark?'sun':'moon'}/></button>
      </nav>
      <button data-act="menu" id="menu" className="icon" aria-label="Open menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
    </div></header>
    <main id="app" ref={main} tabIndex={-1}>
      {view==='home'&&<Home mode={mode} tester={tester} onName={value=>setRoute({...route,tester:value})}/>}
      {view==='test'&&<Question state={state} current={current} pending={pending}/>}
      {view==='review'&&<Review state={state} tester={tester} initialFilter={filter}/>}
      {view==='report'&&<Report state={state} tester={tester} preview={route.preview} scale={route.scale}/>}
      {view==='empty'&&<section className="test-wrap empty-report">
        <h1>Open your Enneagram report</h1>
        <p>Your answers are saved in your personal link. Open the full link to see your scores, or take the test to create a new report.</p>
        <a className="primary" href="/">Take the test</a>
      </section>}
      {view==='invalid'&&<div className="test-wrap"><h1>This link looks incomplete.</h1><p>Try copying the full URL again.</p><button className="primary" data-act="reset">Start a new test</button></div>}
      <noscript>Enable JavaScript to answer questions and use the interactive controls.</noscript>
    </main>
    <Dialogs modal={modal} state={state} tester={tester} scale={route.scale} onClose={()=>setModal(null)}
      onRename={value=>navigate({...route,tester:cleanName(value)})}/>
    <div id="toast" role="status">{toast}</div>
  </div>
}
