import Ninefold from '../Ninefold'
import {reportMetadata} from '../../lib/metadata.js'
import {fromQuery, readRoute} from '../../lib/routes.js'

export const dynamic = 'force-dynamic'

export async function generateMetadata({searchParams}) {
  const params = fromQuery(await searchParams)
  return {
    ...reportMetadata(readRoute(params,true), params),
    robots:{index:false,follow:false,noarchive:true}
  }
}

export default async function ReportPage({searchParams}) {
  const params = fromQuery(await searchParams)
  return <Ninefold initial={readRoute(params,true)} reportPage />
}
