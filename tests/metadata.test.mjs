import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reportMetadata,siteOrigin} from '../lib/metadata.js'
import {blank,types,idsFor} from '../lib/model.js'
import {items} from '../lib/questions.js'
import {readRoute,routeUrl} from '../lib/routes.js'
import {profiles} from '../lib/profiles.js'

const routeFor=(mode,lead,wing)=>{
  const state=blank(mode)
  for (const id of idsFor(mode)) {
    const t=items[id-1].t
    state.answers[id-1]=t===lead?5:t===wing?4:2
  }
  return {view:'report',state,tester:'Sample Reader'}
}
const meta=(route,suffix='')=>{
  const url=new URL(routeUrl(route)+suffix,'https://example.org')
  return reportMetadata(readRoute(url.searchParams,true))
}
const banner=r=>r.openGraph.images[0].url

test('review, unfinished, tied and invalid links use the generic banner',()=>{
  const route=routeFor('f',4,5)
  const base=meta(route,'&preview=generic')
  assert.equal(banner(base),'/report-banner.png')
  assert.doesNotMatch(JSON.stringify(base),/Sample Reader|4w5|\?r=/)
  for(const q of ['preview=bad','preview=name&preview=type']) assert.deepEqual(meta(route,'&'+q),base)
  for(const view of ['review','invalid','empty','test']) assert.deepEqual(reportMetadata({...route,view}),base)
  const tie=routeFor('q',0,0)
  assert.deepEqual(meta(tie),base)
  route.state.answers[1]=0
  assert.deepEqual(meta(route),base)
})

test('plain report URLs preview the type, wing and optional name for both test lengths',()=>{
  for (const type of types) for (const mode of ['q','f']) {
    const wing=type%9+1
    const route=routeFor(mode,type,wing)
    const card=meta({...route,tester:''})
    assert.ok(card.title.includes(type+'w'+wing))
    assert.ok(card.title.includes(profiles[type].name))
    assert.ok(!JSON.stringify(card).includes(route.tester))
    assert.equal(banner(card),'/types/'+type+'.png')
    assert.equal(card.twitter.title,card.openGraph.title)
    const named=meta(route)
    assert.deepEqual(named,meta(route,'&preview=name'))
    assert.deepEqual(card,meta(route,'&preview=type'))
    assert.equal(named.openGraph.title,route.tester+' · '+card.title)
    assert.equal(named.twitter.title,named.openGraph.title)
    assert.doesNotMatch(JSON.stringify(named),/\?r=|&name=/)
    assert.ok(named.title.includes(route.tester))
    assert.equal(banner(named),banner(card))
    const dimensions=readFileSync(new URL('../public'+banner(named),import.meta.url))
    assert.equal(dimensions.readUInt32BE(16),560)
    assert.equal(dimensions.readUInt32BE(20),280)
  }
})

test('social descriptions describe the type without addressing the reader',()=>{
  for(const type of types){
    const route=routeFor('f',type,type%9+1)
    const card=meta(route)
    assert.ok(profiles[type].preview)
    assert.equal(card.openGraph.description,'Enneagram report · '+profiles[type].preview)
    assert.doesNotMatch(card.openGraph.description,/\b(?:you|your|yours|yourself)\b/i)
    assert.equal(card.twitter.description,card.openGraph.description)
    assert.equal(meta({...route,tester:''}).description,card.description)
  }
})

test('asset origins respect explicit configuration and deployment environments',()=>{
  const env={VERCEL_URL:'staging.example.org',VERCEL_PROJECT_PRODUCTION_URL:'app.example.org'}
  assert.equal(siteOrigin(env).host,env.VERCEL_URL)
  assert.equal(siteOrigin({...env,VERCEL_ENV:'production'}).host,env.VERCEL_PROJECT_PRODUCTION_URL)
  assert.equal(siteOrigin({...env,SITE_URL:'https://custom.example.org'}).host,'custom.example.org')
})
