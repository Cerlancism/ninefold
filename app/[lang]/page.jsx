import Ninefold from '../Ninefold'
import {publicMetadata} from '../../lib/metadata.js'
import {getLanguage} from '../locale'

export async function generateMetadata({params}) {
  return publicMetadata((await getLanguage(params)).dict)
}

export default async function HomePage({params}) {
  const {lang,messages}=await getLanguage(params)
  return <Ninefold locale={lang} messages={messages} />
}
