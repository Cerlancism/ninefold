// Static social cards. No names, answers, or other request data are used at build time.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {hash} from 'node:crypto'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'

process.env.DISABLE_SYSTEM_FONTS_LOAD = '1'
const {createCanvas, GlobalFonts, loadImage, Path2D} = await import('@napi-rs/canvas')
const resolve = createRequire(import.meta.url).resolve
const path = file => fileURLToPath(new URL('../'+file, import.meta.url))
const json = file => JSON.parse(readFileSync(path(file),'utf8'))
const cards = json('locales/cards.json')
const landscape = await loadImage(path('public/landscape.webp'))
const home = await loadImage(path('public/social.png'))
const logo = await loadImage(path('public/report-banner.png'))

// Use one complete script subset per language, including the shaping tables.
// Browser font fallbacks are unavailable in a clean build environment.
const scripts = {
  'zh-CN':['noto-serif-sc','chinese-simplified'],
  'zh-TW':['noto-serif-tc','chinese-traditional'],
  ja:['noto-serif-jp','japanese'], ko:['noto-serif-kr','korean'],
  ta:['noto-serif-tamil','tamil'], hi:['noto-serif-devanagari','devanagari'],
  ar:['noto-naskh-arabic','arabic']
}
function register(file, name) {
  if (!GlobalFonts.registerFromPath(file,name)) throw Error('Cannot load '+file)
}
for (const [name,file] of Object.entries({Title:'lora',Slant:'italic',Body:'dm',Bold:'dm-bold'}))
  register(path('public/fonts/'+file+'.woff2'),name)

function line(ctx, locale, text, x, y, w, h, size, color, family='Title', spacing=0, center=false) {
  if (!text?.trim()) throw Error('Missing card text for '+locale)
  const rtl = locale==='ar'
  ctx.direction = rtl ? 'rtl' : 'ltr'
  ctx.textAlign = 'left'
  ctx.fillStyle = color
  // Size by actual ink bounds. Long names and marks above/below the baseline
  // stay inside their line box without stretching the characters.
  while (size>=11) {
    ctx.font = size+'px '+(scripts[locale] ? 'Script'+locale.replace('-','')+',' : '')+family
    ctx.letterSpacing = (scripts[locale] ? 0 : spacing*size)+'px'
    const m = ctx.measureText(text)
    const width = m.actualBoundingBoxLeft+m.actualBoundingBoxRight
    const height = m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    if (width>0 && width<=w && height<=h) {
      const left = center ? x-width/2 : rtl ? x+w-width : x
      ctx.fillText(text,left+m.actualBoundingBoxLeft,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)
      return width
    }
    size--
  }
  throw Error('Card text does not fit in '+locale+': '+text)
}

function social(locale,copy) {
  const canvas=createCanvas(1200,630), ctx=canvas.getContext('2d')
  // Keep the English template's brand and wheel pixel-for-pixel. Repaint
  // its text panel from the original landscape and two paper washes.
  ctx.drawImage(home,0,0)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0,160,640,330)
  ctx.clip()
  ctx.drawImage(landscape,0,0,1200,630)
  const vertical=ctx.createLinearGradient(0,0,0,630)
  const horizontal=ctx.createLinearGradient(0,0,1200,0)
  vertical.addColorStop(0,'#fffef8b8')
  vertical.addColorStop(.48,'#fffef882')
  vertical.addColorStop(.89,'#fffef808')
  horizontal.addColorStop(0,'#fffef875')
  horizontal.addColorStop(.58,'#fffef81c')
  horizontal.addColorStop(1,'#fffef805')
  for (const wash of [vertical,horizontal]) {
    ctx.fillStyle=wash
    ctx.fillRect(0,0,1200,630)
  }
  ctx.restore()
  const rtl=locale==='ar', latin=!scripts[locale]
  ctx.fillStyle='#935e28'
  ctx.fillRect(rtl?565:77,208,37,1.5)
  line(ctx,locale,copy.kicker.toLocaleUpperCase(locale),rtl?76:131,209,471,29,latin?16:22,'#935e28','Bold',.15)
  line(ctx,locale,copy.first,76,279,526,77,75,'#193e38','Title',-.05)
  line(ctx,locale,copy.second,76,364,526,77,75,'#205649','Slant',-.05)
  line(ctx,locale,copy.subtitle,76,446,526,39,24,'#485955','Body')
  return canvas
}

function banner(locale, title, label, thumb=false, type=false) {
  const w=thumb?320:560, h=thumb?320:280, mid=w/2
  const canvas=createCanvas(w,h), ctx=canvas.getContext('2d')
  const imageW=thumb ? 320*1200/630 : w
  ctx.drawImage(landscape,w-imageW,0,imageW,h)
  ctx.save()
  ctx.scale(w,h)
  const wash=ctx.createLinearGradient(0,0,.16,1)
  wash.addColorStop(0,'#0e3935fc')
  wash.addColorStop(.64,'#133e38f2')
  wash.addColorStop(1,'#17483e4d')
  ctx.fillStyle=wash
  ctx.fillRect(0,0,1,1)
  ctx.restore()
  ctx.drawImage(logo,196,15,168,51,mid-84,thumb?23:15,168,51)
  const gold='#f5d6a2'
  line(ctx,locale,title,mid,thumb?130:106,w-38,thumb?59:51,thumb?46:54,'#fffcf0','Title',-.037,true)
  const y=thumb?187:162
  const width=line(ctx,locale,label,mid,y,thumb?210:398,thumb?52:49,type?46:56,gold,'Slant',-.035,true)
  ctx.fillStyle=gold
  const star=new Path2D('M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8Z')
  for (const sign of [-1,1]) {
    ctx.save()
    ctx.translate(mid+sign*(width/2+42),y)
    ctx.fillRect(0,-.65,-sign*27,1.3)
    ctx.fill(star)
    ctx.restore()
  }
  return canvas
}

for (const [locale,copy] of Object.entries(cards)) {
  if (locale==='en') continue // Preserve the original English assets and URLs.
  const {profiles,ui}=json('locales/'+locale+'.json')
  if (scripts[locale]) {
    const [family,subset]=scripts[locale]
    register(resolve(`@fontsource/${family}/files/${family}-${subset}-400-normal.woff2`),'Script'+locale.replace('-',''))
  }
  const dir=path('public/og/'+locale+'/')
  mkdirSync(dir+'types',{recursive:true})
  const save=(file,canvas)=>writeFileSync(dir+file+'.png',canvas.toBuffer('image/png'))
  save('social',social(locale,copy))
  save('report-banner',banner(locale,copy.reportTop,copy.reportBottom))
  save('report-thumb',banner(locale,copy.reportTop,copy.reportBottom,true))
  for(let i=1;i<=9;i++) {
    const title=ui.typeName.replace('{name}',profiles[i].name)
    save('types/'+i,banner(locale,title,copy.type.replace('{n}',i),false,true))
  }
}

// Decode the actual files Next will publish, including the unchanged English set.
const sizes = [
  ['social',1200,630], ['report-banner',560,280], ['report-thumb',320,320],
  ...Array.from({length:9},(_,i)=>['types/'+(i+1),560,280])
]
const seen = new Map()
for (const locale of Object.keys(cards)) {
  const dir = locale==='en' ? 'public/' : 'public/og/'+locale+'/'
  for (const [name,width,height] of sizes) {
    const file = dir+name+'.png'
    const bytes = readFileSync(path(file))
    const image = await loadImage(bytes)
    if (image.width!==width || image.height!==height) throw Error('Wrong dimensions for '+file)
    const id = hash('sha256', bytes)
    if (seen.has(id)) throw Error('Duplicate social cards: '+file+' and '+seen.get(id))
    seen.set(id,file)
  }
}
console.log('Verified '+seen.size+' social images in '+Object.keys(cards).length+' languages.')
