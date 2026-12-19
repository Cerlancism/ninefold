import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {pageMetadata} from '../../lib/metadata.js'

export const metadata = pageMetadata('Ninefold · Research on the Enneagram',
  'Research on Enneagram scores, their uses and limitations.', '/research')

export default async function Research() {
  const article=await readFile(path.join(process.cwd(),'app/research/article.html'),'utf8')
  return <>
    <link rel="stylesheet" href="/research.css" precedence="default" />
    <div id="top" dangerouslySetInnerHTML={{__html:article}} />
  </>
}
