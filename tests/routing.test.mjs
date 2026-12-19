import test from 'node:test'
import assert from 'node:assert/strict'
import {blank, encode, firstBlank, full, quick, idsFor, score} from '../lib/model.js'
import {fromQuery, getNext, readRoute, routeUrl} from '../lib/routes.js'

const asUrl = path => new URL(path, 'https://example.org/')
function parse(path) {
  const {pathname, searchParams} = asUrl(path)
  return readRoute(searchParams, pathname === '/report')
}

test('home and empty report have no answers, while damaged or duplicate links are invalid', ()=>{
  for (const [page, view] of [['/', 'home'], ['/report', 'empty']]) {
    const empty = parse(page)
    assert.equal(empty.view, view)
    assert.equal(empty.state, null)
    assert.equal(routeUrl(empty), page)
    for (const token of ['', 'broken', '2fg~Ra&r=2fg~Ra', '2fg~Rb']) {
      const invalid = parse(page + '?r=' + token)
      assert.equal(invalid.view, 'invalid')
      assert.equal(invalid.state, null)
    }
  }
})

test('server search params match browser parsing and preserve duplicate keys for validation', ()=>{
  const query = {r:'2fg~Ra', name:' A\u202e & B ', q:'181'}
  const route = readRoute(fromQuery(query))
  assert.deepEqual(route, parse('/?' + new URLSearchParams(query)))
  assert.equal(route.tester, 'A & B')
  assert.equal(route.current, 0)
  assert.equal(route.view, 'test')
  const duplicate = fromQuery({...query, r:[query.r,query.r]})
  assert.equal(readRoute(duplicate,true).view, 'invalid')
})

test('previous links keep ratings, drop old flags and recalculate the check after an edit', ()=>{
  // A single full-test rating of 4 in position one, with the former v2 mask.
  const legacy = '2fg.g' + 'A'.repeat(29) + '~qk'
  const state = {...blank('f'),legacy:true}
  state.answers[0] = 4
  for (const suffix of ['', '&review=1']) {
    const route = parse('/?r=' + legacy + suffix)
    assert.equal(route.view, suffix ? 'review' : 'report')
    assert.deepEqual(route.state, state)
    const canonical = routeUrl(route)
    assert.equal(asUrl(canonical).pathname, '/report')
    assert.equal(asUrl(canonical).searchParams.get('r'), '2fg~Ra')
    assert.equal(parse(canonical).view, route.view)
    route.state.answers[0] = 2
    const edited = routeUrl(route)
    assert.notEqual(edited, canonical)
    assert.deepEqual(parse(edited).state, route.state)
    assert.deepEqual(parse(canonical).state, state)
  }
})

test('a named Quick session resumes at the saved position and carries all ratings into Full', ()=>{
  const state = blank('q')
  const tester = '李 + M & N? #1'
  for (const [i,id] of quick.entries()) {
    const link = routeUrl({view:'test', state, current:i, tester})
    assert.ok(link.startsWith('/?r='))
    const url = asUrl(link)
    assert.equal(url.hash, '')
    assert.equal(url.searchParams.get('q'), String(i + 1))
    const resumed = parse(link)
    assert.equal(resumed.view, 'test')
    assert.equal(resumed.current, i)
    assert.equal(resumed.tester, tester)
    assert.deepEqual(resumed.state, state)
    state.answers[id-1] = i % 5 + 1
  }
  const finished = parse(routeUrl({view:'report', state, tester}))
  assert.equal(finished.view, 'report')
  assert.equal(finished.tester, tester)
  assert.deepEqual(finished.state, state)
  const expanded = {...finished.state, mode:'f'}
  const session = parse(routeUrl({...finished, view:'test', state:expanded, current:firstBlank(expanded)}))
  assert.equal(session.view, 'test')
  assert.deepEqual(session.state, expanded)
  assert.equal(session.tester, tester)
  let current = session.current
  for (const id of full.filter(id=>!quick.includes(id))) {
    assert.equal(full[current], id)
    session.state.answers[id-1] = 3
    current = getNext(session.state,current)
  }
  assert.equal(current, -1)
  assert.equal(firstBlank(session.state), -1)
})

test('a skipped question is still available for review after the last item', ()=>{
  const state = blank('q')
  for (const id of quick) state.answers[id-1] = 3
  state.answers[quick[6]-1] = 0
  assert.equal(getNext(state, 3), 6)
  assert.equal(getNext(state, 6), -1)
  const review = parse(routeUrl({view:'review', state, tester:''}))
  assert.equal(review.view, 'review')
  const current = firstBlank(review.state)
  const resume = parse(routeUrl({...review, view:'test', current}))
  assert.equal(resume.current, 6)
  resume.state.answers[quick[current]-1] = 5
  const report = parse(routeUrl({...resume, view:'report'}))
  assert.equal(report.view, 'report')
  assert.equal(firstBlank(report.state), -1)
})

test('new links need no preview parameter and restrictive legacy options survive a round trip', ()=>{
  const state = blank('f')
  state.answers.fill(3)
  state.answers[0] = 4
  const tester = 'Ada & B'
  for (const view of ['test','review','report']) {
    const route = {view, state, current:2, tester}
    const link = routeUrl(route)
    const url = asUrl(link)
    assert.equal(url.pathname, view === 'test' ? '/' : '/report')
    assert.equal(url.searchParams.get('r'), encode(state))
    assert.equal(url.searchParams.get('name'), tester)
    assert.equal(url.searchParams.get('review'), view === 'review' ? '1' : null)
    assert.equal(url.searchParams.get('q'), view === 'test' ? '3' : null)
    assert.equal(url.searchParams.has('preview'),false)
    assert.equal(routeUrl(parse(link)),link)
    assert.equal(routeUrl(parse(link+'&preview=name')),link)
    for (const value of ['type','generic','unknown','type&preview=name']) {
      const restored = parse(link+'&preview='+value)
      const suffix = value==='type' ? '&preview=type' : '&preview=generic'
      assert.equal(routeUrl(restored),view==='report' ? link+suffix : link)
      assert.deepEqual(restored.state,state)
    }
  }
})

test('the optional Full profile scale survives progress, review and report links without changing answers', ()=>{
  const state = blank('f')
  state.answers[0] = 4
  for (const suffix of ['&q=7','&review=1','','&name=A%20%26%20B&preview=generic']) {
    const original = (suffix.startsWith('&q=') ? '/' : '/report') + '?r=' + encode(state) + suffix
    const route = parse(original)
    assert.equal(route.scale, undefined)
    assert.equal(routeUrl(route), original)
    const scaled = {...route, scale:'profile'}
    const link = routeUrl(scaled)
    assert.match(link, /&scale=profile(?:&|$)/)
    assert.equal(link.replace('&scale=profile',''), original)
    assert.deepEqual(parse(link), scaled)
    const {pathname, searchParams} = asUrl(link)
    assert.deepEqual(readRoute(fromQuery(Object.fromEntries(searchParams)), pathname==='/report'), scaled)
  }
})

test('unknown, duplicate, Quick and legacy scale options are discarded', ()=>{
  for (const state of [blank('f'), blank('q'), {...blank('f'),legacy:true}, {...blank('q'),legacy:true}]) {
    state.answers[idsFor(state)[0]-1] = 4
    const r = encode(state)
    const original = '/report?r=' + r
    const route = parse(original)
    const unsupported = state.legacy || state.mode==='q' ? 'profile' : 'unknown'
    assert.equal(routeUrl({...route,scale:unsupported}), original)
    for (const scale of [[unsupported], ['profile','profile'], ['profile','unknown']]) {
      const link = original + '&scale=' + scale.join('&scale=')
      assert.deepEqual(parse(link), route)
      assert.deepEqual(readRoute(fromQuery({r, scale}), true), route)
      assert.equal(routeUrl(parse(link)), original)
    }
  }
})

test('the two Quick orders survive editing, resuming and expanding to Full', () => {
  // Both forms pack answers in displayed order. Position two changed from item 32 to 12.
  for (const [legacy, second] of [[true,32],[false,12]]) {
    const state = blank('q')
    if (legacy) state.legacy = true
    state.answers[40] = 5
    state.answers[second-1] = 4
    const route = parse(routeUrl({state, view:'test', current:1}))
    assert.equal(idsFor(route.state)[route.current],second)
    assert.equal(firstBlank(route.state),2)
    route.state.answers[second-1] = 1
    const edit = parse(routeUrl({...route,view:'review'}))
    assert.equal(edit.state.answers[second-1],1)
    assert.equal(edit.state.answers[(legacy?12:32)-1],0)
    const expanded = parse(routeUrl({...edit,state:{...edit.state,mode:'f'}}))
    assert.deepEqual(expanded.state.answers, edit.state.answers)
    assert.equal(score(expanded.state).rows[1].total, score(edit.state).rows[1].total)
  }
})
