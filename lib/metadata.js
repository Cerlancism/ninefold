import {firstBlank, score} from './model.js'
import {profiles} from './profiles.js'

export function siteOrigin(env=process.env) {
  const host = env.VERCEL_ENV==='production'
    ? env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL
    : env.VERCEL_URL
  return new URL(env.SITE_URL || (host ? 'https://'+host : 'http://localhost:3000'))
}

export function pageMetadata(title, description, path, banner='/social.png', alt='Ninefold Enneagram personality test') {
  const small = banner!=='/social.png'
  const image = {url:banner, width:small?560:1200, height:small?280:630, alt}
  return {
    title, description,
    openGraph: {
      type:'website', siteName:'Ninefold', title, description,
      ...(path ? {url:path} : {}), images:[image]
    },
    twitter: {
      card:small?'summary':'summary_large_image', title, description,
      images:[small && banner==='/report-banner.png' ? {url:'/report-thumb.png',alt} : image]
    }
  }
}

export function reportMetadata({state, tester, view, preview='name'}) {
  const generic = pageMetadata('Ninefold · Enneagram report',
    'Nine type scores, possible wings and reflections on everyday patterns.',
    '/report', '/report-banner.png', 'Ninefold Enneagram report')
  if (view!=='report'||!state||firstBlank(state)!==-1||!['type','name'].includes(preview)) return generic
  const {core, wing} = score(state)
  if (!core) return generic
  const p=profiles[core]
  const label=wing ? core+'w'+wing : 'Type '+core
  const name=preview==='name' && tester ? tester+' · ' : ''
  // Keep personal information and the answer token out of image URLs.
  // A personalised card has no shared canonical URL that could merge reports.
  return pageMetadata(name+label+' · The '+p.name+' | Ninefold',
    'Enneagram report · '+p.preview, null, '/types/'+core+'.png',
    'Ninefold · Type '+core+' · The '+p.name)
}
