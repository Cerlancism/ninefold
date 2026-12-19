// Report names render as text. Only opt-in link previews include the display name.
export const cleanName = text => String(text||'').replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/gu,'').slice(0,48).replace(/[\uD800-\uDFFF]/gu,'').trim()
export const safeName = text => cleanName(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
