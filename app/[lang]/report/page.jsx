import Ninefold from '../../Ninefold'
import {reportMetadata} from '../../../lib/metadata.js'
import {fromQuery,readRoute} from '../../../lib/routes.js'
import {getLanguage} from '../../locale'

export const dynamic='force-dynamic'

export async function generateMetadata({params,searchParams}) {
  const {dict}=await getLanguage(params)
  const route=readRoute(fromQuery(await searchParams),true)
  return {...reportMetadata(route,dict),robots:{index:false,follow:false,noarchive:true}}
}

export default async function ReportPage({params,searchParams}) {
  const {lang,messages}=await getLanguage(params)
  const route=readRoute(fromQuery(await searchParams),true)
  return <Ninefold initial={route} locale={lang} messages={messages} reportPage />
}
