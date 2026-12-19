import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reportMetadata,siteOrigin} from '../lib/metadata.js'
import {blank,types,idsFor} from '../lib/model.js'
import {items} from '../lib/questions.js'
import {profiles} from '../lib/profiles.js'

const routeFor=(mode,lead,wing)=>{
  const state=blank(mode)
  for (const id of idsFor(mode)) {
    const t=items[id-1].t
    state.answers[id-1]=t===lead?5:t===wing?4:2
  }
  return {view:'report',state,tester:'Sample Reader'}
}
const meta=(r,query='')=>reportMetadata(r,new URLSearchParams(query))
const banner=r=>r.openGraph.images[0].url

test('the default preview contains no personal information',()=>{
  const route=routeFor('f',4,5)
  const base=meta(route)
  assert.equal(banner(base),'/report-banner.png')
  assert.doesNotMatch(JSON.stringify(base),/Sample Reader|4w5|\?r=/)
  for(const q of ['preview=bad','preview=name&preview=type']) assert.deepEqual(meta(route,q),base)
  for(const view of ['review','invalid','empty','test']) assert.deepEqual(meta({...route,view},'preview=name'),base)
  const tie=routeFor('q',0,0)
  assert.deepEqual(meta(tie,'preview=name'),base)
  route.state.answers[1]=0
  assert.deepEqual(meta(route,'preview=name'),base)
})

test('opt-in previews use the computed type, wing and the requested name visibility',()=>{
  for (const type of types) for (const mode of ['q','f']) {
    const wing=type%9+1
    const route=routeFor(mode,type,wing)
    const card=meta(route,'preview=type')
    assert.ok(card.title.includes(type+'w'+wing))
    assert.ok(card.title.includes(profiles[type].name))
    assert.ok(!JSON.stringify(card).includes(route.tester))
    assert.equal(banner(card),'/types/'+type+'.png')
    assert.equal(card.twitter.title,card.openGraph.title)
    const named=meta(route,'preview=name')
    assert.ok(named.title.includes(route.tester))
    assert.equal(banner(named),banner(card))
    const dimensions=readFileSync(new URL('../public'+banner(named),import.meta.url))
    assert.equal(dimensions.readUInt32BE(16),560)
    assert.equal(dimensions.readUInt32BE(20),280)
  }
})

test('asset origins respect explicit configuration and deployment environments',()=>{
  const env={VERCEL_URL:'staging.example.org',VERCEL_PROJECT_PRODUCTION_URL:'app.example.org'}
  assert.equal(siteOrigin(env).host,env.VERCEL_URL)
  assert.equal(siteOrigin({...env,VERCEL_ENV:'production'}).host,env.VERCEL_PROJECT_PRODUCTION_URL)
  assert.equal(siteOrigin({...env,SITE_URL:'https://custom.example.org'}).host,'custom.example.org')
})
