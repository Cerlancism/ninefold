/** @type {import('next').NextConfig} */
export default {
  poweredByHeader:false,
  // Put previews in the initial HTML even for chat clients with unknown crawlers.
  htmlLimitedBots:/.*/,
  // Keep the original English URLs, including every previously shared result.
  async rewrites() {
    return {beforeFiles:['/','/report','/research'].map(source=>({
      source,destination:source==='/'?'/en':'/en'+source
    }))}
  },
  async redirects() {
    return [{source:"/en/:path*",destination:"/:path*",permanent:false}, ...["report","research","index"].map(page=>({
      source:'/'+page+'.html', destination:page==='index'?'/':'/'+page, permanent:false
    }))]
  },
  async headers() {
    return [
      {source:'/:path*',headers:[
        {key:'Referrer-Policy',value:'no-referrer'},
        {key:'X-Content-Type-Options',value:'nosniff'},
        {key:'X-Frame-Options',value:'DENY'},
        {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}
      ]},
      ...['/report','/:lang/report'].map(source=>({source,headers:[
        {key:'Cache-Control',value:'private, no-store, max-age=0'},
        {key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'}
      ]}))
    ]
  }
}
