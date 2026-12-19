'use client'

import {readingPosition} from '../lib/reading.js'
import './contents.css'

// Research uses native fragment links. Report buttons keep the answer URL intact.
// Only the navigation changes as the reader scrolls, never the article or focus.
export function watchContents(nav) {
  const strip=nav.querySelector('.toc-strip')
  const list=strip.firstElementChild
  const links=Array.from(list.children)
  const sections=links.map(link=>document.getElementById(link.dataset.scroll || link.hash.slice(1)))
  let active, frame, requested, atEnd=false, resized=true

  function update() {
    frame=null
    const row=getComputedStyle(list).display==='flex'
    const line=Math.max(row ? nav.offsetHeight+24 : 48, Math.min(innerHeight*.23,180))
    const starts=sections.map(section=>section.getBoundingClientRect().top-line)
    const remaining=document.documentElement.scrollHeight-innerHeight-scrollY

    // On a tall screen two different links can land at the same bottom offset.
    // Honour an explicit jump there until the reader scrolls away.
    if (atEnd && remaining>1) requested=-1
    atEnd=remaining<=1
    const clamped=atEnd && requested>=0 && starts[requested]+line>=0
    const {index,fraction}=readingPosition(starts,remaining,clamped ? requested : -1)
    const link=links[index]
    if (active!==link) {
      active?.removeAttribute('aria-current')
      link.setAttribute('aria-current','location')
    }

    // Measure after the active label turns bold, including translated labels.
    const size=row ? link.offsetWidth : link.offsetHeight
    const start=row ? link.offsetLeft : link.offsetTop
    const rtl=row && getComputedStyle(list).direction==='rtl'
    const fromEdge=rtl ? list.offsetWidth-start-size : start
    const center=start+size/2
    list.style.setProperty('--fill', (fromEdge+fraction*size)+'px')
    if (active===link && !resized) return
    list.style.setProperty('--marker', center+'px')

    // scrollIntoView here could also move the page. Only scroll the navigation.
    const behavior=active && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant'
    if (row) strip.scrollTo({left:center-strip.clientWidth/2-(rtl ? list.offsetWidth-strip.clientWidth : 0),behavior})
    else if (nav.scrollHeight>nav.clientHeight) nav.scrollTo({top:list.offsetTop+center-nav.clientHeight/2,behavior})
    active=link
    resized=false
  }

  function schedule() {
    if (frame==null) frame=requestAnimationFrame(update)
  }
  function onResize() {
    resized=true
    schedule()
  }
  function onJump(event) {
    requested=event?.type==='click' ? links.indexOf(event.target) : links.findIndex(link=>link.hash===location.hash)
    schedule()
  }
  const resize=new ResizeObserver(onResize)
  for (const element of [document.body,nav,list,...sections]) resize.observe(element)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',onResize)
  window.addEventListener('hashchange',onJump)
  nav.addEventListener('click',onJump)
  onJump()
  return ()=>{
    resize.disconnect()
    window.removeEventListener('scroll',schedule)
    window.removeEventListener('resize',onResize)
    window.removeEventListener('hashchange',onJump)
    nav.removeEventListener('click',onJump)
    cancelAnimationFrame(frame)
  }
}

export default function Contents({label,children}) {
  return <nav className="toc" aria-label={label} ref={watchContents}>
    <span className="kicker">{label}</span>
    <div className="toc-strip"><div className="toc-list">{children}</div></div>
  </nav>
}
