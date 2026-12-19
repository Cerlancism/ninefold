'use client'

import { useState } from 'react'
import { badge, icon, wheel } from '../lib/art.js'
import { idsFor, nameOf, nDone, types } from '../lib/model.js'
import { items } from '../lib/questions.js'
import { profiles } from '../lib/profiles.js'

const labels = ['Unanswered', 'Not like me', 'A little like me', 'Somewhat like me', 'Mostly like me', 'Very much like me']
const illustration = wheel()

// Only the local artwork helpers supply markup. Names and answers render as text.
export function Icon({ name }) {
  return <span style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: icon(name)}} />
}

export function Home({ mode, tester, onName }) {
  return (
    <div className="frame landing">
      <div className="intro">
        <div className="eyebrow">Enneagram personality test</div>
        <h1>Discover your<br /><em>Enneagram</em> type</h1>
        <p className="lede">Explore what motivates you, how you respond to stress, and where you can grow.</p>
        <div className="choices" role="group" aria-label="Choose your test length">
          {['q', 'f'].map(length => (
            <button key={length} data-act="mode" data-n={length} className="choice" aria-pressed={mode === length}>
              <span style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: badge(length)}} />
              <span className="check"><Icon name="tick" /></span>
              <span className="choice-title">{nameOf(length)} test</span>
              <span className="metadata">{idsFor(length).length} questions <b>·</b> {length === 'q' ? 5 : 25} min</span>
            </button>
          ))}
        </div>
        <label className="tester">
          <svg viewBox="0 0 24 24" className="ico" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1" />
          </svg>
          <input id="tester" autoComplete="off" maxLength={48} aria-label="Name on report (optional)"
            placeholder="Name on report (optional)" value={tester} onChange={event => onName(event.target.value)} />
        </label>
        <button className="primary start" data-act="start">Start {nameOf(mode).toLowerCase()} test</button>
        <button className="safe" data-act="privacy">
          <Icon name="lock" /> No account needed. Your answers live in your link.
        </button>
      </div>
      <div className="illustration" dangerouslySetInnerHTML={{__html: illustration}} />
    </div>
  )
}

export function RatingButtons({ rating, disabled = false }) {
  return (
    <div className="scale" role="group" aria-label="How much is this like you?">
      {labels.slice(1).map((label, i) => (
        <button key={label} data-act="rate" data-n={i + 1} disabled={disabled}
          aria-pressed={rating === i + 1} aria-label={`${i + 1}, ${label}`}>
          <span>{i + 1}</span><small>{label}</small>
        </button>
      ))}
    </div>
  )
}

export function Question({ state, current, pending = false }) {
  const ids = idsFor(state.mode)
  const index = ids[current] - 1
  const rating = state.answers[index]
  const done = nDone(state)
  return (
    <div className="test-wrap">
      <div className="test-bar">
        <span>{nameOf(state.mode)} test</span>
        <button className="link" data-act="copy"><Icon name="link" />Copy progress link</button>
      </div>
      <progress value={done} max={ids.length} aria-label="Responses completed" />
      <section className="question">
        <div className="eyebrow">Question {current + 1} of {ids.length}</div>
        <h1 aria-live="polite">{items[index].text}</h1>
        <p>How much does this sound like you on a typical day?</p>
        <RatingButtons rating={rating} disabled={pending} />
      </section>
      <div className="test-foot">
        <button className="secondary" data-act="prev" disabled={pending}>{current ? 'Previous' : 'Exit test'}</button>
        <button className="link" data-act="review" disabled={pending}>Review ({done}/{ids.length})</button>
        <button className="secondary" data-act="next" disabled={pending}>{rating ? 'Next' : 'Skip'}</button>
      </div>
      <p className="note key-hint">Choose a rating or press 1–5 to advance. You can change any answer later.</p>
    </div>
  )
}

export function Review({ state, tester, initialFilter = 'all' }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(initialFilter)
  const ids = idsFor(state.mode)
  const done = nDone(state)
  const left = ids.length - done
  const term = search.trim().toLowerCase()
  // Keep both the visible position and the stable item ID, which differ in Quick.
  const matches = ids.map((id, i) => ({
    id, position: i + 1, item: items[id - 1], rating: state.answers[id - 1]
  })).filter(({ id, position, item, rating }) => {
    if (filter === 'filled' && !rating) return false
    if (filter === 'missing' && rating) return false
    if (!['all', 'filled', 'missing'].includes(filter) && filter !== String(item.t)) return false
    return !term || term === String(position) || term === '#' + id ||
      [item.text, item.label, profiles[item.t].name].some(text => text.toLowerCase().includes(term))
  })
  return (
    <div className="review paper-width">
      <div className="eyebrow">{nameOf(state.mode)} test · {done} of {ids.length} answered</div>
      <h1>{tester ? tester + ' · Answers' : 'Your answers'}</h1>
      <div className="tools no-print">
        <button className="primary" data-act="report" disabled={!done}>View report</button>
        {left > 0 && <button className="secondary" data-act="continue">Continue test ({left} left)</button>}
        <button className="secondary" data-act="copy"><Icon name="link" />Copy link</button>
        <button className="secondary" data-act="print"><Icon name="print" />Print answers</button>
      </div>
      <div className="filters no-print">
        <input type="search" id="search" placeholder="Search by number or keyword" aria-label="Search answers"
          value={search} onChange={event => setSearch(event.target.value)} />
        <select id="filter" aria-label="Filter questions" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">All questions</option>
          <option value="filled">Answered</option>
          <option value="missing">Unanswered</option>
          {types.map(t => <option key={t} value={t}>{t} · {profiles[t].name}</option>)}
        </select>
      </div>
      <p className="note" id="matches" role="status">
        {matches.length ? `Showing ${matches.length} of ${ids.length} questions` : 'No matches. Try another word or filter.'}
      </p>
      <div id="answers">
        {matches.map(({ id, position, item, rating }) => (
          <article className="answer" id={'item-' + id} key={id}>
            <div>
              <span className="minor">{position}. {item.label} · Type {item.t} · {item.side}</span>
              <p>{item.text}</p>
            </div>
            <button data-act="edit" data-n={id} className={rating ? 'rating filled' : 'rating'}
              aria-label={`Edit question ${position}, ${labels[rating]}`}>
              {rating ? rating + ' / 5' : 'Unanswered'}<small>{rating ? labels[rating] : 'Add rating'}</small>
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
