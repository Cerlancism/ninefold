'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { colours } from '../lib/art.js'
import { firstBlank, idsFor, score, types } from '../lib/model.js'
import { profiles, sources } from '../lib/profiles.js'
import { items } from '../lib/questions.js'
import { Icon, RatingButtons } from './Questionnaire'

function Privacy() {
  return <>
    <p>Ninefold keeps your answers in the URL. It has no response database. Opening the link sends it to the host, which calculates the report on demand.</p>
    <p>Anyone with the link can read every rating and any name you entered. The link may appear in your browser history, synced bookmarks and hosting logs.</p>
    <p>Messaging apps can request and cache a link preview. Choosing a standard preview hides your name and type in the preview only. Share the link only with people you trust.</p>
  </>
}

function Method() {
  return <>
    <p>Think about ordinary days over the past year. Rate each statement from 1 (not like me) to 5 (very much like me). You can skip questions and review or change your answers.</p>
    <h3>Two lengths, nine types</h3>
    <p>Quick asks four questions per type. Full asks twenty. Each type has equal numbers of strengths and potential difficulties. You can carry a Quick result into Full.</p>
    <h3>Reading the numbers</h3>
    <p>The report shows your average ratings out of five alongside scores from 0 to 100. Ninefold gives strong agreement and disagreement a little extra weight before averaging the ratings. Each column uses its own curve, shared by all nine types.</p>
    <p>Compare types within a column. Use the averages out of five to compare across columns. Both strengths and friction contribute to the total. Blank answers are excluded. Agreement with a friction item alone cannot establish harm.</p>
    <p>Quick and Full use the same scoring rules. A leading type appears when every type has at least one rating on each side. Ties stay visible. The higher scoring neighbour of the leading type suggests a possible wing. Equal neighbours share the emphasis.</p>
    <h3>What the evidence supports</h3>
    <p>Ninefold has no population norms or clinical validation. Scores cannot tell you your percentile or how likely you are to be a particular type. A review of 104 samples found mixed evidence for the Enneagram and little support for wings or movement along the lines. Use the report to explore your habits.</p>
    <p><a href="/research" target="_blank" rel="noreferrer">Research, study findings and limitations</a></p>
    <details>
      <summary>Traditional descriptions</summary>
      {sources.map(source => <p key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></p>)}
    </details>
    <details><summary>Privacy and report links</summary><Privacy /></details>
  </>
}

function Rename({ tester, onRename }) {
  const [name, setName] = useState(tester || '')
  return <form onSubmit={event => { event.preventDefault(); onRename(name) }}>
    <p>This optional name appears in the link, on the report and in print.</p>
    <input className="rename" id="rename" aria-label="Name on report" placeholder="Name or initials"
      autoComplete="off" maxLength={48} value={name} onChange={event => setName(event.target.value)} />
    <button className="primary" type="submit">Save name</button>
  </form>
}

function Share({ state, tester, onCopy }) {
  const result = state && firstBlank(state) === -1 ? score(state) : null
  return <>
    <p>Choose what appears in the link preview. The standard preview shows only the Ninefold report banner.</p>
    {result?.core && <p className="lead-text">The {profiles[result.core].name} · {result.wing ? result.core + 'w' + result.wing : 'Type ' + result.core}</p>}
    <p>Anyone with the link can read all your answers and any name you entered. Preview services may cache the link and its preview.</p>
    <div className="tools">
      <button className="primary" onClick={() => onCopy('generic')}><Icon name="link" />Copy standard link</button>
      {result?.core && <button className="secondary" onClick={() => onCopy('type')}>Include my type</button>}
      {result?.core && tester && <button className="secondary" onClick={() => onCopy('name')}>Include my name and type</button>}
    </div>
  </>
}

function contents({ modal, tester, state, onRename, onCopy }) {
  const { kind, id, url } = modal
  switch (kind) {
    case 'menu':
      return ['Ninefold', <div className="mobile-nav">
        <button data-act="home">{state ? 'New test' : 'Take the test'}</button>
        <button data-act="types">Nine types</button>
        <button data-act="method">How it works</button>
        <button data-act="theme">Switch appearance</button>
      </div>]
    case 'rename':
      return ['Name on report', <Rename tester={tester} onRename={onRename} />]
    case 'types':
      return ['The nine types', <>
        <p>Select a type to explore its motivations, strengths and habits under pressure.</p>
        <div className="types">
          {types.map(t => <button key={t} data-act="type" data-n={t}>
            <span className="type-no" style={{'--tone': colours[t]}}>{t}</span>
            <span><strong>{profiles[t].name}</strong><small>{profiles[t].tagline}</small></span>
          </button>)}
        </div>
      </>]
    case 'type': {
      const p = profiles[id]
      return ['Type ' + id + ' · The ' + p.name, <>
        <p className="lead-text">{p.tagline}</p><p>{p.motive} {p.worry}</p>
        <h3>At your best</h3><p>{p.strength}</p>
        <h3>Under pressure</h3><p>{p.friction}</p>
        <h3>Try this</h3><p>{p.practice}</p><blockquote>{p.question}</blockquote>
        <button className="secondary" data-act="types">All nine types</button>
      </>]
    }
    case 'method':
      return ['How it works', <Method />]
    case 'privacy':
      return ['Your link and your privacy', <Privacy />]
    case 'exit':
      return ['Keep your link', <>
        <p>Save your current link if you want to return to these answers. A new test starts with a blank sheet.</p>
        <div className="tools">
          <button className="primary" data-act="copy">Copy current link</button>
          <button className="secondary" data-act="reset">New test</button>
        </div>
      </>]
    case 'edit':
      return ['Question ' + (idsFor(state.mode).indexOf(id) + 1), <>
        <p className="lead-text">{items[id - 1].text}</p>
        <RatingButtons rating={state.answers[id - 1]} />
        <div className="tools"><button data-act="rate" data-n="0" className="link">Clear rating</button></div>
      </>]
    case 'copyFallback':
      return ['Copy your link', <>
        <p>This link contains your answers. Keep it private.</p>
        <input id="url" aria-label="Link to this page" readOnly value={url} />
      </>]
    case 'share':
      return ['Copy report link', <Share state={state} tester={tester} onCopy={onCopy} />]
  }
}

function ActiveDialog(props) {
  const { modal, onClose } = props
  const ref = useRef(null)
  const [title, body] = contents(props)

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
      <button className="icon" aria-label="Close" onClick={() => onClose()}><Icon name="close" /></button>
    </div>
    <div className="modal-body">{body}</div>
  </dialog>
}

export default function Dialogs(props) {
  return props.modal ? <ActiveDialog {...props} /> : null
}
