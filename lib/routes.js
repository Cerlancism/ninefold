import {decode, encode, idsFor, nDone} from './model.js'
import {cleanName} from './name.js'

// Server search params keep duplicate keys in arrays, unlike URLSearchParams.get().
export function fromQuery(query) {
  const params = new URLSearchParams()
  for (const key of ['r','name','q','review','preview','scale']) {
    const values = query[key]
    if (typeof values === 'string') params.append(key, values)
    else if (Array.isArray(values)) for (const v of values) params.append(key, v)
  }
  return params
}

export function readRoute(params, reportPage=false) {
  const tester = cleanName(params.get('name'))
  const empty = {state:null, tester, current:0, view:reportPage?'empty':'home'}
  if (!params.has('r')) return empty
  if (params.getAll('r').length!==1) return {...empty, view:'invalid'}
  let state
  try { state=decode(params.get('r')) }
  catch { return {...empty, view:'invalid'} }
  const q=Number(params.get('q'))
  const current=Number.isInteger(q)&&q>0&&q<=idsFor(state).length?q-1:0
  const view=params.has('review')?'review':params.has('q')||!nDone(state)?'test':'report'
  const route={view, state, tester, current}
  const scales=params.getAll('scale')
  if (state.mode==='f' && !state.legacy && scales.length===1 && scales[0]==='profile') {
    route.scale='profile'
  }
  // Preserve older links that suppress the name. Ambiguous options stay generic.
  const previews=params.getAll('preview')
  if (view==='report' && previews.length) {
    if (previews.length!==1 || !['name','type'].includes(previews[0])) route.preview='generic'
    else if (previews[0]==='type') route.preview='type'
  }
  return route
}

export function routeUrl({view, state, tester, current, preview, scale}) {
  if (!state) return view==='empty'?'/report':'/'
  let url=(view==='test'?'/':'/report')+'?r='+encode(state)
  const name=cleanName(tester)
  if (name) url+='&name='+encodeURIComponent(name)
  if (scale==='profile' && state.mode==='f' && !state.legacy) url+='&scale=profile'
  if (view==='test') url+='&q='+(current+1)
  if (view==='review') url+='&review=1'
  if (view==='report'&&(preview==='type'||preview==='generic')) url+='&preview='+preview
  return url
}

export const getNext=(state,current)=>idsFor(state).findIndex((id,i)=>i>current&&!state.answers[id-1])
export const isResult=view=>['report','review','empty'].includes(view)
