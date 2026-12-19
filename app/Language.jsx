'use client'
import {languages,codes,direction,localPath} from '../lib/language.js'

export default function Language({lang,label,onChange,disabled=false}) {
  function choose(event) {
    const code=event.target.value
    if (onChange) onChange(code)
    else location.assign(localPath(code,'/research')+location.hash)
  }
  return <label className="language" title={label}>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65">
      <circle cx="12" cy="12" r="9.25"/><ellipse cx="12" cy="12" rx="4" ry="9.25"/><path d="M3 12h18"/>
    </svg>
    <span>{languages[lang][0]}</span>
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m2 4 4 4 4-4"/></svg>
    <select aria-label={label} value={lang} onChange={choose} disabled={disabled}>
      {codes.map(code=><option key={code} value={code} lang={code} dir={direction(code)}>{languages[code][0]}</option>)}
    </select>
  </label>
}
