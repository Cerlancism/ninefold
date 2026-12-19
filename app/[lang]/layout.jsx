import {siteOrigin} from '../../lib/metadata.js'
import {codes,direction} from '../../lib/language.js'
import {notFound} from 'next/navigation'

export const metadata = {
  metadataBase:siteOrigin(),
  referrer:'no-referrer',
  icons:{
    icon:[{url:'/favicon.png',sizes:'32x32',type:'image/png'}, {url:'/mark.svg',type:'image/svg+xml'}],
    apple:'/apple-touch-icon.png'
  }
}
export const dynamicParams=false
export function generateStaticParams() {
  return codes.map(lang=>({lang}))
}

export default async function RootLayout({children,params}) {
  const {lang}=await params
  if (!codes.includes(lang)) notFound()
  return <html lang={lang} dir={direction(lang)}><body>
    <link rel="stylesheet" href="/languages.css" precedence="default" />
    {children}
  </body></html>
}
