'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { colours } from '../lib/art.js'
import { idsFor, types } from '../lib/model.js'
import { profiles, sources } from '../lib/profiles.js'
import { items } from '../lib/questions.js'
import { Icon, RatingButtons } from './Questionnaire'

function Privacy() {
  return <>
    <p>Ninefold keeps your answers in the URL. It has no response database. Opening the link sends it to the host, which calculates the report on demand.</p>
    <p>Anyone with the link can read every rating and any name you entered. The link may appear in your browser history, synced bookmarks and hosting logs.</p>
    <p>Copying the report address or using Share report gives you the same link. Messaging apps may display and save your type and any name you entered. Share the link only with people you trust.</p>
  </>
}

function Method({ legacy, scale }) {
  return <>
    <p>Think about ordinary days over the past year. Rate each statement from 1 (not like me) to 5 (very much like me). You can skip questions and review or change your answers.</p>
    <h3>Two lengths, nine types</h3>
    <p>Quick asks four questions per type. Full asks twenty. Each type has equal numbers of strengths and potential difficulties. You can carry a Quick result into Full.</p>
    <h3>Reading the numbers</h3>
    <p>Your average out of five appears below each score. The score gives a little more weight to strong agreement and disagreement.</p>
    {legacy
      ? <p>This saved test uses the earlier scoring method. Each column has its own scale, so compare types down a column. Use the averages out of five to compare across columns.</p>
      : scale==='profile'
        ? <p>The profile scale uses a separate curve for each column. The same curves apply to all nine types. Scores near either end can look very close together. The averages out of five and your type order stay the same when you switch scales.</p>
        : <p>All three columns use the same scale. Ratings from 1 to 5 count as roughly 0, 30, 50, 70 and 100 points. The score is the average of those points. A rating of 3 always contributes 50.</p>}
    {!legacy && <p>Full reports also let you switch between the shared scale and the profile scale. Your link saves your choice. Both views use the same answers, leading type and wing.</p>}
    <p>Strengths and friction both count towards the total. A friction item describes a habit that can become costly. Blank answers are excluded.</p>
    <p>A leading type appears once every type has a rating on each side. A close lead means that moving one answer by one or two steps could change the leader or create a tie. The higher scoring neighbour suggests a possible wing. Ties stay visible.</p>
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
    <p>This optional name appears on your report, in shared links and their previews, and in print.</p>
    <input className="rename" id="rename" aria-label="Name on report" placeholder="Name or initials"
      autoComplete="off" maxLength={48} value={name} onChange={event => setName(event.target.value)} />
    <button className="primary" type="submit">Save name</button>
  </form>
}

function contents({ modal, tester, state, onRename, scale }) {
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
      return ['How it works', <Method legacy={state?.legacy} scale={scale} />]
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
      return ['Question ' + (idsFor(state).indexOf(id) + 1), <>
        <p className="lead-text">{items[id - 1].text}</p>
        <RatingButtons rating={state.answers[id - 1]} />
        <div className="tools"><button data-act="rate" data-n="0" className="link">Clear rating</button></div>
      </>]
    case 'copyFallback':
      return ['Copy your link', <>
        <p>This link contains your answers. Keep it private.</p>
        <input id="url" aria-label="Link to this page" readOnly value={url} />
      </>]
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
