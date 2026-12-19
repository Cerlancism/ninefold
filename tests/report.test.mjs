import test from 'node:test'
import assert from 'node:assert/strict'
import {report} from '../lib/report.js'
import {cleanName,safeName} from '../lib/name.js'
import {blank,idsFor,types} from '../lib/model.js'
import {items} from '../lib/questions.js'
import {patterns} from '../lib/patterns.js'
import {profiles} from '../lib/profiles.js'

test('optional names accept Unicode and remain plain text',()=>{
  const name='  李 & M. <b> "X"   '
  assert.equal(cleanName(name),'李 & M. <b> "X"')
  assert.equal(cleanName(), '')
  assert.equal(cleanName('a'.repeat(47)+'📝'),'a'.repeat(47))
  assert.equal(safeName(name),'李 &amp; M. &lt;b&gt; &quot;X&quot;')
  const output=report(blank('f'),name)
  assert.ok(output.includes(safeName(name)))
  assert.ok(!output.includes('<b> "X"'))
  assert.ok(!report(blank('f')).includes('Prepared for'))
})
test('a single share button selects the preview from the current report',()=>{
  const s=blank('q')
  const preview=(name,visibility)=>{
    const html=report(s,name,visibility)
    assert.equal(html.match(/Share report/g)?.length,1)
    return html.match(/data-act="copy" data-preview="(\w+)"/)?.[1]
  }
  for(const id of idsFor(s.mode))s.answers[id-1]=items[id-1].t===4?5:2
  assert.equal(preview('Sample Reader'),'name')
  assert.equal(preview(''),'type')
  assert.equal(preview('Sample Reader','type'),'type')
  assert.equal(preview('Sample Reader','generic'),'generic')
  s.answers[idsFor(s.mode)[0]-1]=0
  assert.equal(preview('Sample Reader'),'generic')
  for(const id of idsFor(s.mode))s.answers[id-1]=3
  assert.equal(preview('Sample Reader'),'generic')
})
test('both report lengths render all nine possible portraits and only relevant item evidence',()=>{
  for(const mode of ['q','f'])for(const top of types){
    const s=blank(mode)
    for(const id of idsFor(mode))s.answers[id-1]=items[id-1].t===top?5:2
    const output=report(s)
    assert.ok(output.includes(profiles[top].practice))
    assert.match(output,/Print \/ Save PDF/)
    assert.equal(output.match(/<tr /g).length,9)
    assert.doesNotMatch(output,/undefined|NaN|null/)
    for(const rule of patterns(s.answers))assert.ok(rule.ids.every(id=>s.answers[id-1]))
  }
})
test('one score table shows raw means and treats all ratings alike',()=>{
  const answers=items.map(x=>x.t===2?5:3)
  const output=report({mode:'f',answers})
  assert.ok(output.includes(profiles[2].practice))
  assert.equal(output.match(/<tr /g).length,9)
  assert.equal(output.match(/<table\b/g).length,1)
  assert.match(output,/5\.00\/5/)
  assert.match(output,/3\.00\/5/)
  assert.doesNotMatch(output,/\b(?:estimates?|estimated|confirmed)\b|data-act="source"|data-act="restore"/i)
})
test('partial and tied results show neither a winning portrait nor an assigned wing',()=>{
  const s=blank('f')
  const sparse=report(s)
  assert.match(sparse,/Your partial profile/)
  assert.doesNotMatch(sparse,/undefined|NaN|null|[1-9]w[1-9]/)
  assert.equal(patterns(s.answers).length,0)
  s.answers.fill(3)
  const tie=report(s)
  assert.match(tie,/A shared lead/)
  assert.doesNotMatch(tie,/undefined|NaN|null|[1-9]w[1-9]/)
  assert.ok(types.every(t=>!tie.includes(profiles[t].practice)))
})

test('close leads show the competing motives and use the saved scoring method',()=>{
  for (const mode of ['q','f']) {
    for (const legacy of [true,false]) {
      const s=blank(mode)
      if(legacy)s.legacy=true
      for(const id of idsFor(s))s.answers[id-1]=items[id-1].t<=2?3:1
      assert.doesNotMatch(report(s),/A close lead/)
      s.answers[idsFor(s).find(id=>items[id-1].t===2)-1]=4
      const html=report(s)
      assert.match(html,/A close lead/)
      assert.match(html,/a single rating by one step/)
      assert.equal(html.includes('earlier scales'),legacy)
      assert.equal(html.includes('data-act="rescore"'),legacy&&mode==='f')
      for(const t of types)assert.equal(html.includes(profiles[t].decision),t<=2)
    }
  }
})

test('the Full profile scale changes the score table, gaps and summaries together',()=>{
  const s=blank('f')
  s.answers=items.map(item=>item.t===7?4:3)
  const plain=report(s)
  const scaled=report(s,'','name','profile')
  assert.match(plain,/data-n="shared" aria-pressed="true"/)
  assert.match(scaled,/data-n="profile" aria-pressed="true"/)
  assert.match(plain,/70\.46<\/strong>/)
  assert.match(scaled,/96\.00<\/strong>/)
  assert.match(scaled,/30\.12<\/strong>/)
  assert.match(scaled,/5\.00<small>3\.00\/5/)
  assert.match(scaled,/72\.71<small>3\.00\/5/)
  assert.match(scaled,/by 65\.88 points/)
  assert.match(scaled,/68\.13 across 10 strength items/)
  for(const html of [plain,scaled]){
    assert.equal(html.match(/<table\b/g).length,1)
    assert.ok(html.includes(profiles[7].practice))
    assert.equal(html.match(/Share report/g).length,1)
  }
})

test('the optional scale preserves gaps and close leads and ignores unsupported forms',()=>{
  const s=blank('f')
  const render=state=>report(state,'','name','profile')
  s.answers[0]=4
  assert.match(render(s),/Your partial profile/)
  assert.match(render(s),/<td>—<\/td>/)
  assert.doesNotMatch(render(s),/undefined|NaN|null/)
  s.answers.fill(3)
  assert.match(render(s),/A shared lead/)
  s.answers[0]=4
  assert.match(render(s),/A close lead/)
  for(const unsupported of [blank('q'),{...s,legacy:true}]){
    assert.equal(render(unsupported),report(unsupported))
    assert.doesNotMatch(render(unsupported),/data-act="scale"/)
  }
})
