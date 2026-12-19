import {describe, before, test} from 'node:test'
import assert from 'node:assert/strict'
import config from '../next.config.mjs'
import cards from '../locales/cards.json' with {type:'json'}
import {codes, languages, direction, dictionary, en, loadLocale, localPath} from '../lib/language.js'
import {publicMetadata, reportMetadata} from '../lib/metadata.js'
import {blank, encode, firstBlank, idsFor, leadSensitivity, score, types} from '../lib/model.js'
import {patterns} from '../lib/patterns.js'
import {report} from '../lib/report.js'
import {readRoute, routeUrl} from '../lib/routes.js'

const locales = ['en','zh-CN','zh-TW','ja','ko','ms','ta','es','fr','de','pt','id','hi','ar']
const english = await loadLocale('en')
const name = '岚 + Zoë & نور #1'
const origin = 'https://example.org'
const root = lang => lang === 'en' ? '' : '/' + lang
const keys = obj => Object.keys(obj).sort()

test('all supported languages have a card, native label and direction', async () => {
  assert.deepEqual([...codes].sort(), [...locales].sort())
  assert.deepEqual(keys(cards), keys(languages))
  assert.equal(new Set(codes.map(lang => languages[lang][0])).size, locales.length)
  for (const lang of locales) {
    assert.ok(languages[lang][0].trim())
    assert.match(languages[lang][1], /^[a-z]{2}_[A-Z]{2}$/)
    assert.equal(direction(lang), lang === 'ar' ? 'rtl' : 'ltr')
  }
  for (const lang of ['', 'zh', 'EN', 'cards', '../en', 'constructor']) {
    await assert.rejects(loadLocale(lang), /Unsupported locale/)
  }
})

test('English URLs stay unprefixed and every report route stays private', async () => {
  const {beforeFiles} = await config.rewrites()
  const redirects = await config.redirects()
  for (const source of ['/', '/report', '/research']) {
    const route = beforeFiles.find(r => r.source === source)
    assert.equal(route?.destination, source === '/' ? '/en' : '/en' + source)
  }
  assert.equal(redirects.find(r => r.source === '/en/:path*')?.destination, '/:path*')
  const headers = await config.headers()
  assert.ok(headers.find(r => r.source === '/:path*')?.headers.some(({key,value}) =>
    key.toLowerCase() === 'referrer-policy' && value === 'no-referrer'))
  for (const source of ['/report', '/:lang/report']) {
    const entries = headers.find(r => r.source === source)?.headers
    const values = Object.fromEntries(entries.map(({key,value}) => [key.toLowerCase(), value]))
    assert.match(values['cache-control'], /private/)
    assert.match(values['cache-control'], /no-store/)
    assert.match(values['x-robots-tag'], /noindex/)
    assert.match(values['x-robots-tag'], /nofollow/)
  }
})

// Static text is interpolated into the report's HTML and the wheel's attributes.
// The renderer supplies markup. Only approved placeholders may vary in order.
function checkText(value, key) {
  assert.equal(typeof value, 'string', key)
  assert.ok(value.trim(), key)
  assert.doesNotMatch(value, /[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ufffd]/u, key)
}
function placeholders(text) {
  return text.match(/\{\w+\}/g)?.sort() ?? []
}
function checkTranslation(value, reference, key) {
  if (typeof reference === 'string') {
    checkText(value, key)
    assert.deepEqual(placeholders(value), placeholders(reference), key)
    assert.doesNotMatch(value.replace(/\{\w+\}/g, ''), /[{}]/, key)
    return
  }
  assert.deepEqual(keys(value), keys(reference), key)
  assert.equal(Array.isArray(value), Array.isArray(reference), key)
  for (const k of keys(reference)) checkTranslation(value[k], reference[k], key + '.' + k)
}

// Each pair activates just one prompt. A negative number denotes a low rating.
const promptPairs = [
  [45,76],[39,19],[23,-63],[23,66],[32,59],[23,29],[45,86],[48,129],[42,82],
  [41,111],[13,67],[37,117],[158,-108],[26,92],[24,43],[46,60],[34,85],[25,40],
  [12,82],[153,113],[154,74],[25,65],[18,118],[149,129],[148,78]
]
function rated(dict, mode, byType) {
  const state = blank(mode)
  for (const id of idsFor(state)) state.answers[id-1] = byType[dict.items[id-1].t] ?? 2
  return state
}
function readLink(dict, route, suffix='') {
  const link = dict.path(routeUrl(route)) + suffix
  const {pathname, searchParams} = new URL(link, origin)
  assert.equal(pathname, route.view === 'test' ? root(dict.lang) || '/' : root(dict.lang) + '/report')
  assert.equal(searchParams.get('r'), encode(route.state))
  const parsed = readRoute(searchParams, route.view !== 'test')
  assert.deepEqual(parsed.state, route.state)
  assert.equal(parsed.tester, route.tester)
  assert.equal(parsed.view, route.view)
  return parsed
}

for (const lang of locales) describe(lang, () => {
  let data, dict
  const prefix = root(lang)
  const imageBase = lang === 'en' ? '' : '/og/' + lang
  before(async () => {
    data = await loadLocale(lang)
    dict = dictionary(lang, data)
  })

  test('complete text catalog, templates and stable question IDs', () => {
    checkTranslation(data.ui, english.ui, 'ui')
    checkTranslation(dict.card, cards.en, 'card')
    assert.equal(dict.card.type, dict.ui.type)
    checkTranslation(dict.profiles, en.profiles, 'profiles')
    for (const key of ['yourReport','tableLabel','explore','typeButton','copyReport']) assert.doesNotMatch(dict.ui[key], /"/)
    for (const t of types) assert.doesNotMatch(dict.profiles[t].name, /"/)
    assert.equal(new Set(types.map(t => dict.profiles[t].name)).size, 9)
    assert.equal(new Set([1,2,3,4,5].map(i => dict.ui['r'+i])).size, 5)
    assert.equal(dict.test('q'), data.ui.quick)
    assert.equal(dict.test('f'), data.ui.full)
    assert.equal(dict.fmt(null), '—')
    assert.equal(dict.fmt(3), (3).toLocaleString(lang, {minimumFractionDigits:2}))
    if (lang !== 'en') {
      assert.equal(data.items.length, 180)
      assert.equal(data.patterns.length, promptPairs.length)
      assert.ok(data.profiles)
      assert.notEqual(data.ui.homeTitle, en.ui.homeTitle)
      for (const t of types) {
        assert.notEqual(dict.profiles[t].preview, en.profiles[t].preview)
        assert.notEqual(dict.profiles[t].question, en.profiles[t].question)
      }
    }
    assert.equal(new Set(dict.items.map(item => item.text)).size, 180)
    for (const [i, {t,side,label,text}] of dict.items.entries()) {
      const source = en.items[i]
      assert.deepEqual([t,side], [source.t,source.side], 'item ' + (i+1))
      checkTranslation([label,text], [source.label,source.text], 'item ' + (i+1))
      if (lang !== 'en') {
        assert.deepEqual([label,text], data.items[i])
        assert.notEqual(text, source.text)
      }
    }
  })

  test('research keeps all emphasis and citation slots in their original paragraphs', () => {
    assert.equal(data.research.length, 92)
    if (lang !== 'en') assert.notEqual(data.research[8], english.research[8])
    const anchors = line => [...line.matchAll(/\[([^\[\]]+)\]/g)].map(m => m[1])
    for (const [i, line] of data.research.entries()) {
      checkTranslation(line, english.research[i], 'research ' + (i+1))
      const labels = anchors(line)
      assert.equal(labels.length, anchors(english.research[i]).length, 'research ' + (i+1))
      assert.ok(labels.every(label => label.trim()))
      assert.doesNotMatch(line.replace(/\[[^\[\]]+\]/g,''), /[\[\]]/)
    }
    // Two framework links, five studies, two response-bias papers and the validation guide.
    const slots = [43,53,56,59,62,65,79,83].map(i => anchors(data.research[i]).length)
    assert.deepEqual(slots, [2,1,1,1,1,1,3,1]) // paragraph 79 starts with one emphasis slot
  })

  test('all 25 reflection prompts cite the same evidence, including low responses', () => {
    for (const [index,pair] of promptPairs.entries()) {
      const {answers} = blank('f')
      for (const id of pair) answers[Math.abs(id)-1] = id < 0 ? 1 : 5
      const result = patterns(answers, dict.patterns)
      assert.equal(result.length, 1)
      const [{title,text,ids}] = result
      assert.deepEqual(ids, pair.map(Math.abs))
      const [source] = patterns(answers)
      checkTranslation([title,text], [source.title,source.text], 'prompt ' + (index+1))
      if (lang !== 'en') {
        assert.deepEqual([title,text], data.patterns[index])
        assert.notEqual(text, source.text)
      }
    }
  })

  test('changing paths preserves both Quick orders, progress, review and expansion', () => {
    assert.equal(dict.path(), prefix || '/')
    assert.equal(dict.path('/research'), prefix + '/research')
    assert.equal(dict.path('/report'), prefix + '/report')
    for (const [token, second, core, wing] of [
      ['2qaLsbNlqRKpprsShhrc~q6', 32, 6, 7],
      ['3qbjsadlqRahdTrShZcU~aM', 12, 7, 6]
    ]) {
      const {state} = readRoute(new URLSearchParams({r:token}), true)
      const restored = readLink(dict, {state, tester:name, view:'report', preview:'type'})
      assert.equal(restored.preview, 'type')
      assert.equal(encode(restored.state), token)
      assert.equal(score(restored.state).core, core)
      assert.equal(score(restored.state).wing, wing)
      assert.equal(dict.path(routeUrl(restored)), prefix + '/report?r=' + token
        + '&name=' + encodeURIComponent(name) + '&preview=type')
      state.answers[second-1] = 0
      const review = readLink(dict, {state, tester:name, view:'review'})
      const next = readLink(dict, {...review, view:'test', current:firstBlank(state)})
      assert.equal(next.current, 1)
      assert.equal(idsFor(next.state)[next.current], second)
      assert.equal(dict.path(routeUrl(next)), (prefix || '/') + '?r=' + encode(state)
        + '&name=' + encodeURIComponent(name) + '&q=2')
      const expanded = readLink(dict, {...next, state:{...next.state,mode:'f'}, current:0})
      assert.deepEqual(expanded.state.answers, state.answers)
    }
  })

  test('public pages advertise the correct canonical URL, translations and social image', () => {
    for (const research of [false,true]) {
      const path = research ? '/research' : '/'
      const meta = publicMetadata(dict, research)
      const {alternates,openGraph:og,twitter} = meta
      assert.equal(meta.title, 'Ninefold · ' + (research ? dict.ui.researchTitle : dict.ui.homeTitle))
      assert.equal(meta.description, research ? dict.ui.researchDescription : dict.ui.homeDescription)
      assert.equal(alternates.canonical, dict.path(path))
      assert.equal(alternates.languages['x-default'], path)
      for (const code of locales) assert.equal(alternates.languages[code], localPath(code,path))
      assert.equal(og.url, alternates.canonical)
      assert.equal(og.locale, languages[lang][1])
      assert.deepEqual(og.alternateLocale.sort(), locales.filter(c=>c!==lang).map(c=>languages[c][1]).sort())
      assert.equal(og.images[0].url, imageBase + '/social.png')
      assert.equal(twitter.card, 'summary_large_image')
      assert.deepEqual(twitter.images, og.images)
    }
  })

  test('scores, adjacent wings, ties, close leads and partial reports survive translation', () => {
    for (const mode of ['q','f']) {
      const s = rated(dict, mode, {1:5,9:4})
      const result = score(s)
      assert.equal(result.core, 1)
      assert.equal(result.wing, 9)
      assert.equal(result.rows[8].total.toFixed(2), '96.00')
      assert.equal(result.rows[8].strength.toFixed(2), '68.13')
      assert.equal(result.rows[8].friction.toFixed(2), '97.84')
      const html = report(s, '林 <b>"A" & B</b>', 'name', dict)
      assert.ok(html.includes('林 &lt;b&gt;&quot;A&quot; &amp; B&lt;/b&gt;'))
      assert.doesNotMatch(html, /<b>"A"|\b(?:undefined|NaN|null)\b|\{\w+\}/)
      assert.ok(html.includes(dict.profiles[1].practice))
      assert.ok(html.includes(dict.profiles[1].wing[9]))
      assert.ok(html.includes('href="' + dict.path('/research') + '"'))
      assert.match(html, /data-preview="name"/)
      assert.match(html, /1w9/)
      for (const row of result.rows) {
        assert.ok(html.includes('<strong>' + dict.fmt(row.total) + '</strong>'))
        assert.ok(html.includes('<small>' + dict.fmt(row.mean) + '/5</small>'))
      }
      const even = rated(dict, mode, {9:5})
      assert.equal(score(even).wing, null)
      assert.ok(report(even,'','type',dict).includes(dict.t('equalLabel',{n:9})))
      const tied = rated(dict, mode, {1:3,2:3})
      assert.deepEqual(score(tied).leaders, [1,2])
      const shared = report(tied,'','name',dict)
      assert.ok(shared.includes(dict.ui.sharedLead))
      assert.doesNotMatch(shared, /[1-9]w[1-9]/)
      tied.answers[idsFor(tied).find(id => dict.items[id-1].t === 2)-1] = 4
      assert.deepEqual(leadSensitivity(tied), {steps:1,rivals:[1]})
      const close = report(tied,'','name',dict)
      assert.ok(close.includes(dict.ui.oneStep))
      assert.ok(close.includes(dict.profiles[1].decision))
      assert.ok(close.includes(dict.profiles[2].decision))
      const partial = report(blank(mode),name,'name',dict)
      for (const content of [html,shared,partial]) {
        const links = [...content.matchAll(/data-scroll="([^"]+)"/g)].map(m=>m[1])
        const chapters = [...content.matchAll(/class="chapter" id="([^"]+)"/g)].map(m=>m[1])
        assert.equal(links.length, content===html ? 6 : 3)
        assert.deepEqual(links, chapters)
        assert.ok(content.includes('aria-label="' + dict.ui.yourReport + '"'))
      }
      assert.ok(partial.includes(dict.ui.partial))
      assert.match(partial, /data-preview="generic"/)
    }
  })

  test('report previews honor named, type-only and private links without exposing answers', () => {
    const generic = reportMetadata({view:'empty'}, dict)
    assert.equal(generic.title, 'Ninefold · ' + dict.ui.reportTitle)
    assert.equal(generic.description, dict.ui.reportDescription)
    assert.equal(generic.openGraph.locale, languages[lang][1])
    assert.equal(generic.openGraph.url, prefix + '/report')
    assert.equal(generic.openGraph.images[0].url, imageBase + '/report-banner.png')
    assert.equal(generic.twitter.images[0].url, imageBase + '/report-thumb.png')
    assert.equal(generic.alternates, undefined)
    assert.ok(!JSON.stringify(generic).includes(name))
    const state = rated(dict, 'f', {5:5,6:4})
    const route = {view:'report', state, tester:name}
    const meta = suffix => reportMetadata(readLink(dict, route, suffix), dict)
    const named = meta('')
    const type = meta('&preview=type')
    assert.deepEqual(meta('&preview=name'), named)
    assert.deepEqual(reportMetadata({...route,tester:''}, dict), type)
    assert.equal(named.title, name + ' · ' + type.title)
    assert.equal(type.title, '5w6 · ' + dict.t('typeName',{name:dict.profiles[5].name}) + ' | Ninefold')
    assert.equal(type.description, dict.ui.reportTitle + ' · ' + dict.profiles[5].preview)
    assert.equal(type.openGraph.locale, languages[lang][1])
    assert.ok(!JSON.stringify(type).includes(name))
    for (const value of [named,type]) {
      assert.equal(value.alternates, undefined)
      assert.equal(value.openGraph.url, undefined)
      for (const card of [value.openGraph,value.twitter]) {
        assert.equal(card.title, value.title)
        assert.equal(card.description, type.description)
        assert.equal(card.images[0].url, imageBase + '/types/5.png')
        assert.ok(!card.images[0].alt.includes(name))
      }
      assert.ok(!JSON.stringify(value).includes(encode(state)))
    }
    for (const suffix of ['&preview=generic','&preview=unknown','&preview=name&preview=type']) {
      assert.deepEqual(meta(suffix), generic)
    }
    for (const view of ['test','review','invalid']) assert.deepEqual(reportMetadata({...route,view},dict), generic)
    assert.deepEqual(reportMetadata({...route,state:rated(dict,'q',{1:5,9:5})},dict), generic)
    const equalWing = reportMetadata({...route,state:rated(dict,'q',{1:5}),tester:''},dict)
    assert.ok(equalWing.title.startsWith(dict.t('type',{n:1}) + ' · '))
    assert.doesNotMatch(equalWing.title, /[1-9]w[1-9]/)
    state.answers[0] = 0
    assert.deepEqual(meta(''), generic)
  })
})
