import english from '../locales/en.json' with { type: 'json' }
import cards from '../locales/cards.json' with { type: 'json' }
import {items} from './questions.js'
import {profiles} from './profiles.js'

// Locale is a URL path segment, independent of the versioned answer token.
export const languages = {
  en:['English','en_US'], 'zh-CN':['简体中文','zh_CN'], 'zh-TW':['繁體中文','zh_TW'],
  ja:['日本語','ja_JP'], ko:['한국어','ko_KR'], ms:['Bahasa Melayu','ms_MY'],
  ta:['தமிழ்','ta_IN'], es:['Español','es_ES'], fr:['Français','fr_FR'],
  de:['Deutsch','de_DE'], pt:['Português','pt_BR'], id:['Bahasa Indonesia','id_ID'],
  hi:['हिन्दी','hi_IN'], ar:['العربية','ar_AR']
}
export const codes=Object.keys(languages)
export const direction=lang=>lang==='ar'?'rtl':'ltr'
export function localPath(lang,path='/') {
  if (lang==='en') return path
  return '/'+lang+(path==='/'?'':path.startsWith('/?')?path.slice(1):path)
}
export function format(message,values) {
  return message.replace(/\{(\w+)\}/g,(_,key)=>values[key])
}
export async function loadLocale(lang) {
  if (!codes.includes(lang)) throw new Error('Unsupported locale')
  if (lang==='en') return english
  const module=await import(`../locales/${lang}.json`,{with:{type:'json'}})
  return module.default
}

// The scoring key, sequence and IDs always come from the original item bank.
export function dictionary(lang='en',data=english) {
  const {ui}=data
  const number=new Intl.NumberFormat(lang,{minimumFractionDigits:2,maximumFractionDigits:2})
  return {
    lang, ui, card:cards[lang], profiles:data.profiles??profiles, patterns:data.patterns,
    t:(key,values)=>format(ui[key],values),
    test:mode=>mode==='q'?ui.quick:ui.full,
    path:path=>localPath(lang,path),
    fmt:x=>x==null?'—':number.format(x),
    items:data.items?items.map(({t,side},i)=>({t,side,label:data.items[i][0],text:data.items[i][1]})):items
  }
}
export const en=dictionary()
