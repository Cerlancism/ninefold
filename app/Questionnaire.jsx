'use client'

import { useMemo, useState } from 'react'
import { badge, icon, wheel } from '../lib/art.js'
import { idsFor, nDone, types } from '../lib/model.js'
import { useText } from './Text'

// Only the local artwork helpers supply markup. Names and answers render as text.
export function Icon({ name }) {
  return <span style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: icon(name)}} />
}

export function Home({ mode, tester, onName }) {
  const dict=useText()
  const {ui,card,t,test,lang}=dict
  const illustration=useMemo(()=>wheel(null,null,dict),[dict])
  return (
    <div className="frame landing">
      <div className="intro">
        <div className="eyebrow">{card.kicker}</div>
        <h1>{card.first}<br />{lang==='en'?<><em>Enneagram</em> type</>:<em>{card.second}</em>}</h1>
        <p className="lede">{ui.lede}</p>
        <div className="choices" role="group" aria-label={ui.choose}>
          {['q', 'f'].map(length => (
            <button key={length} data-act="mode" data-n={length} className="choice" aria-pressed={mode === length}>
              <span style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: badge(length)}} />
              <span className="check"><Icon name="tick" /></span>
              <span className="choice-title">{test(length)}</span>
              <span className="metadata">{t('questions',{n:idsFor(length).length})} <b>·</b> {t('minutes',{n:length==='q'?5:25})}</span>
            </button>
          ))}
        </div>
        <label className="tester">
          <svg viewBox="0 0 24 24" className="ico" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1" />
          </svg>
          <input id="tester" autoComplete="off" maxLength={48} aria-label={ui.optional}
            placeholder={ui.optional} value={tester} onChange={event => onName(event.target.value)} />
        </label>
        <button className="primary start" data-act="start">{mode==='q'?ui.startQ:ui.startF}</button>
        <button className="safe" data-act="privacy">
          <Icon name="lock" /> {ui.safe}
        </button>
      </div>
      <div className="illustration" dangerouslySetInnerHTML={{__html: illustration}} />
    </div>
  )
}

const ratingLabels=ui=>[ui.r0,ui.r1,ui.r2,ui.r3,ui.r4,ui.r5]

export function RatingButtons({ rating, disabled = false }) {
  const {ui}=useText()
  const labels=ratingLabels(ui)
  return (
    <div className="scale" role="group" aria-label={ui.rate}>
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
  const {ui,t,items,test}=useText()
  const ids = idsFor(state)
  const index = ids[current] - 1
  const rating = state.answers[index]
  const done = nDone(state)
  return (
    <div className="test-wrap">
      <div className="test-bar">
        <span>{test(state.mode)}</span>
        <button className="link" data-act="copy"><Icon name="link" />{ui.copyProgress}</button>
      </div>
      <progress value={done} max={ids.length} aria-label={ui.completed} />
      <section className="question">
        <div className="eyebrow">{t('question',{n:current+1,total:ids.length})}</div>
        <h1 aria-live="polite">{items[index].text}</h1>
        <p>{ui.typical}</p>
        <RatingButtons rating={rating} disabled={pending} />
      </section>
      <div className="test-foot">
        <button className="secondary" data-act="prev" disabled={pending}>{current ? ui.prev : ui.exit}</button>
        <button className="link" data-act="review" disabled={pending}>{ui.review} ({done}/{ids.length})</button>
        <button className="secondary" data-act="next" disabled={pending}>{rating ? ui.next : ui.skip}</button>
      </div>
      <p className="note key-hint">{ui.keyHint}</p>
    </div>
  )
}

export function Review({ state, tester, initialFilter = 'all' }) {
  const {ui,t,items,test,profiles,lang}=useText()
  const labels=ratingLabels(ui)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(initialFilter)
  const ids = idsFor(state)
  const done = nDone(state)
  const left = ids.length - done
  const term = search.trim().toLocaleLowerCase(lang)
  // Keep both the visible position and the stable item ID, which differ in Quick.
  const matches = ids.map((id, i) => ({
    id, position: i + 1, item: items[id - 1], rating: state.answers[id - 1]
  })).filter(({ id, position, item, rating }) => {
    if (filter === 'filled' && !rating) return false
    if (filter === 'missing' && rating) return false
    if (!['all', 'filled', 'missing'].includes(filter) && filter !== String(item.t)) return false
    return !term || term === String(position) || term === '#' + id ||
      [item.text, item.label, profiles[item.t].name].some(text => text.toLocaleLowerCase(lang).includes(term))
  })
  return (
    <div className="review paper-width">
      <div className="eyebrow">{test(state.mode)} · {t('answered',{done,total:ids.length})}</div>
      <h1>{tester ? tester + ' · '+ui.answers : ui.yourAnswers}</h1>
      <div className="tools no-print">
        <button className="primary" data-act="report" disabled={!done}>{ui.viewReport}</button>
        {left > 0 && <button className="secondary" data-act="continue">{t('continueN',{n:left})}</button>}
        <button className="secondary" data-act="copy"><Icon name="link" />{ui.copyLink}</button>
        <button className="secondary" data-act="print"><Icon name="print" />{ui.printAnswers}</button>
      </div>
      <div className="filters no-print">
        <input type="search" id="search" placeholder={ui.searchPlaceholder} aria-label={ui.search}
          value={search} onChange={event => setSearch(event.target.value)} />
        <select id="filter" aria-label={ui.filter} value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">{ui.all}</option>
          <option value="filled">{ui.filled}</option>
          <option value="missing">{ui.r0}</option>
          {types.map(t => <option key={t} value={t}>{t} · {profiles[t].name}</option>)}
        </select>
      </div>
      <p className="note" id="matches" role="status">
        {matches.length ? t('showing',{n:matches.length,total:ids.length}) : ui.noMatches}
      </p>
      <div id="answers">
        {matches.map(({ id, position, item, rating }) => (
          <article className="answer" id={'item-' + id} key={id}>
            <div>
              <span className="minor">{position}. {item.label} · {t('type',{n:item.t})} · {ui[item.side]}</span>
              <p>{item.text}</p>
            </div>
            <button data-act="edit" data-n={id} className={rating ? 'rating filled' : 'rating'}
              aria-label={t('editQuestion',{n:position,rating:labels[rating]})}>
              {rating ? rating + ' / 5' : ui.r0}<small>{rating ? labels[rating] : ui.addRating}</small>
            </button>
          </article>
        ))}
      </div>
    </div>
  )
}
