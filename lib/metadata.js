import {firstBlank, score} from './model.js'
import {en,languages,codes,localPath} from './language.js'

export function siteOrigin(env=process.env) {
  const host = env.VERCEL_ENV==='production'
    ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
    : env.VERCEL_URL
  return new URL(env.SITE_URL || (host ? 'https://'+host : 'http://localhost:3000'))
}

export function pageMetadata(title, description, path, banner='/social.png', alt='Ninefold Enneagram personality test',lang='en') {
  const small = banner!=='/social.png'
  const base = lang==='en'?'':'/og/'+lang
  const image = {url:base+banner, width:small?560:1200, height:small?280:630, alt}
  const canonical=path&&localPath(lang,path)
  const variant=code=>languages[code][1]
  const alternate=codes.filter(c=>c!==lang)
  const indexable=path && path!=='/report'
  return {
    title, description,
    ...(indexable?{alternates:{canonical,languages:{
      ...Object.fromEntries(codes.map(c=>[c,localPath(c,path)])),'x-default':path
    }}}:{}),
    openGraph: {
      type:'website', siteName:'Ninefold', title, description,locale:variant(lang),
      ...(indexable?{alternateLocale:alternate.map(variant)}:{}),
      ...(canonical ? {url:canonical} : {}), images:[image]
    },
    twitter: {
      card:small?'summary':'summary_large_image', title, description,
      images:[small && banner==='/report-banner.png' ? {url:base+'/report-thumb.png',alt} : image]
    }
  }
}

export function publicMetadata({lang,ui},research=false) {
  const title=research?ui.researchTitle:ui.homeTitle
  return pageMetadata('Ninefold · '+title,research?ui.researchDescription:ui.homeDescription,
    research?'/research':'/','/social.png','Ninefold · '+ui.homeTitle,lang)
}

export function reportMetadata({state, tester, view, preview='name'},dict=en) {
  const {ui,profiles,t,lang}=dict
  const generic = pageMetadata('Ninefold · '+ui.reportTitle, ui.reportDescription,
    '/report', '/report-banner.png', 'Ninefold '+ui.reportTitle,lang)
  if (view!=='report'||!state||firstBlank(state)!==-1||!['type','name'].includes(preview)) return generic
  const {core, wing} = score(state)
  if (!core) return generic
  const p=profiles[core]
  const label=wing ? core+'w'+wing : t('type',{n:core})
  const name=preview==='name' && tester ? tester+' · ' : ''
  // Only generic, localized artwork is public. No answers or names in image paths.
  return pageMetadata(name+label+' · '+t('typeName',{name:p.name})+' | Ninefold',
    ui.reportTitle+' · '+p.preview, null, '/types/'+core+'.png',
    'Ninefold · '+t('typeTitle',{n:core,name:p.name}),lang)
}
