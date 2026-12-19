import {notFound} from 'next/navigation'
import {codes,loadLocale,dictionary} from '../lib/language.js'

export async function getLanguage(params) {
  const {lang}=await params
  if (!codes.includes(lang)) notFound()
  const {research,...messages}=await loadLocale(lang)
  return {lang,research,messages:lang==='en'?undefined:messages,dict:dictionary(lang,messages)}
}
