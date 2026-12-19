import {siteOrigin} from '../lib/metadata.js'

export const metadata = {
  metadataBase:siteOrigin(),
  referrer:'no-referrer',
  icons:{
    icon:[{url:'/favicon.png',sizes:'32x32',type:'image/png'}, {url:'/mark.svg',type:'image/svg+xml'}],
    apple:'/apple-touch-icon.png'
  }
}

export default function RootLayout({children}) {
  return <html lang="en"><body>{children}</body></html>
}
