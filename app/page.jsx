import Ninefold from './Ninefold'
import {pageMetadata} from '../lib/metadata.js'

export const metadata = pageMetadata('Ninefold · Enneagram personality test',
  'Explore nine patterns of motivation. Choose a quick or full questionnaire and read your own Enneagram report.', '/')

export default function HomePage() {
  return <Ninefold />
}
