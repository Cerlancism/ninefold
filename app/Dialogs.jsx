'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { colours } from '../lib/art.js'
import { idsFor, types } from '../lib/model.js'
import { useText } from './Text'
import { sources } from '../lib/profiles.js'
import { Icon, RatingButtons } from './Questionnaire'

function Privacy() {
  const {ui}=useText()
  return <>
    <p>{ui.privacy1}</p>
    <p>{ui.privacy2}</p>
    <p>{ui.privacy3}</p>
  </>
}

function Method() {
  const {ui,path}=useText()
  return <>
    <p>{ui.how1}</p>
    <h3>{ui.howLengths}</h3>
    <p>{ui.how2}</p>
    <h3>{ui.howNumbers}</h3>
    <p>{ui.how3}</p>
    <p>{ui.how4}</p>
    <p>{ui.how5}</p>
    <p>{ui.how6}</p>
    <h3>{ui.howEvidence}</h3>
    <p>{ui.how7}</p>
    <p><a href={path('/research')} target="_blank" rel="noreferrer">{ui.researchLink}</a></p>
    <details>
      <summary>{ui.traditional}</summary>
      {sources.map(source => <p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></p>)}
    </details>
    <details><summary>{ui.privacyLinks}</summary><Privacy /></details>
  </>
}

function Rename({ tester, onRename }) {
  const {ui}=useText()
  const [name, setName] = useState(tester || '')
  return <form onSubmit={event => { event.preventDefault(); onRename(name) }}>
    <p>{ui.renameHint}</p>
    <input className="rename" id="rename" aria-label={ui.name} placeholder={ui.initials}
      autoComplete="off" maxLength={48} value={name} onChange={event => setName(event.target.value)} />
    <button className="primary" type="submit">{ui.saveName}</button>
  </form>
}

function contents({ modal, tester, state, onRename },{ui,profiles,items,t}) {
  const { kind, id, url } = modal
  switch (kind) {
    case 'menu':
      return ['Ninefold', <div className="mobile-nav">
        <button data-act="home">{state ? ui.newTest : ui.takeTest}</button>
        <button data-act="types">{ui.nineTypes}</button>
        <button data-act="method">{ui.method}</button>
        <button data-act="theme">{ui.appearance}</button>
      </div>]
    case 'rename':
      return [ui.name, <Rename tester={tester} onRename={onRename} />]
    case 'types':
      return [ui.theTypes, <>
        <p>{ui.selectType}</p>
        <div className="types">
          {types.map(t => <button key={t} data-act="type" data-n={t}>
            <span className="type-no" style={{'--tone': colours[t]}}>{t}</span>
            <span><strong>{profiles[t].name}</strong><small>{profiles[t].tagline}</small></span>
          </button>)}
        </div>
      </>]
    case 'type': {
      const p = profiles[id]
      return [t('typeTitle',{n:id,name:p.name}), <>
        <p className="lead-text">{p.tagline}</p><p>{p.motive} {p.worry}</p>
        <h3>{ui.best}</h3><p>{p.strength}</p>
        <h3>{ui.pressure}</h3><p>{p.friction}</p>
        <h3>{ui.try}</h3><p>{p.practice}</p><blockquote>{p.question}</blockquote>
        <button className="secondary" data-act="types">{ui.allTypes}</button>
      </>]
    }
    case 'method':
      return [ui.method, <Method />]
    case 'privacy':
      return [ui.privacy, <Privacy />]
    case 'exit':
      return [ui.newQuestion, <>
        <p>{ui.newHint}</p>
        <div className="tools">
          <button className="primary" data-act="copy">{ui.copyCurrent}</button>
          <button className="secondary" data-act="reset">{ui.newTest}</button>
        </div>
      </>]
    case 'edit':
      return [t('qNumber',{n:idsFor(state).indexOf(id)+1}), <>
        <p className="lead-text">{items[id - 1].text}</p>
        <RatingButtons rating={state.answers[id - 1]} />
        <div className="tools"><button data-act="rate" data-n="0" className="link">{ui.clearRating}</button></div>
      </>]
    case 'copyFallback':
      return [ui.copyLink, <>
        <p>{ui.fallback}</p>
        <input id="url" aria-label={ui.pageLink} readOnly value={url} />
      </>]
  }
}

function ActiveDialog(props) {
  const dict=useText()
  const {ui}=dict
  const { modal, onClose } = props
  const ref = useRef(null)
  const [title, body] = contents(props,dict)

  useLayoutEffect(() => {
    const node = ref.current
    node.showModal()
    return () => node.close()
  }, [])

  useLayoutEffect(() => {
    const node = ref.current
    node.scrollTop = 0
    const input = node.querySelector('input')
    const target = input || node.querySelector('button[aria-pressed="true"]') || node.querySelector('button')
    target.focus({ preventScroll: true })
    if (modal.kind === 'copyFallback') input.select()
  }, [modal.kind, modal.id, modal.url])

  function backdrop(event) {
    if (event.target !== ref.current) return
    const rect = ref.current.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) onClose()
  }

  return <dialog id="dialog" ref={ref} className={modal.kind === 'types' ? 'wide' : undefined}
    aria-labelledby="dialogTitle" onClick={backdrop} onCancel={event => { event.preventDefault(); onClose() }}>
    <div className="modal-top">
      <h2 id="dialogTitle">{title}</h2>
      <button className="icon" aria-label={ui.close} onClick={() => onClose()}><Icon name="close" /></button>
    </div>
    <div className="modal-body">{body}</div>
  </dialog>
}

export default function Dialogs(props) {
  return props.modal ? <ActiveDialog {...props} /> : null
}
