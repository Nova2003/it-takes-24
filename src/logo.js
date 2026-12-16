// Hand lettering, drawn as raised ivory card over violet and gold.
const word=`<path d="M24 69 19 133 M27 33l1 -2 M79 24L65 111 Q62 139 94 121 M50 67l55 -5
 M185 22L168 100Q164 124 193 115M152 58l55 -6
 M281 55Q237 26 224 86Q215 131 254 110L278 78M282 47L274 111
 M341 0L319 108M379 46L329 79L376 106
 M409 75Q470 70 457 47Q442 23 412 50C381 99 422 117 458 88
 M545 27C503 8 461 44 507 60S525 107 479 88"/>`;
const digits=`<path d="M130 227C130 163 232 129 253 190C278 260 155 288 118 344L258 334 M390 136L311 266L466 250 M435 156L400 327"/>`;
const rim=(str,col,w,attr='')=>'<g stroke="'+col+'" stroke-width="'+w+'" '+attr+'>'+str+'</g>'
export const logo=`<svg class="logotype" viewBox="-33 -40 637 448" xmlns="http://www.w3.org/2000/svg" aria-label="it takes 24" role="img">
<defs><linearGradient id="paper" x1="0" y1="0" x2="0.33" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#ffe1a1"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2=".33" y2="1"><stop stop-color="#ffffa2"/><stop offset=".51" stop-color="#ffcc31"/><stop offset="1" stop-color="#ff921f"/></linearGradient></defs>
<g stroke-linejoin="round" stroke-linecap="round" fill="none">
<path d="M114 353 C-90 321 92 127 55 243C23 329 -35 238 15 156M425 348Q572 365 548 225" stroke="#ffd973" stroke-width="4" stroke-dasharray="6 10"/>
${rim(word,'#31193f',52,'transform="translate(5 11)"')}${rim(word,'#85345f',44,'transform="translate(3 6)"')}${rim(word,'#56225c',38)}${rim(word,'url(#paper)',28)}
${rim(digits,'#28153a',99,'transform="translate(3 14)"')}${rim(digits,'#712659',88,'transform="translate(2 8)"')}${rim(digits,'#5a255d',83)}${rim(digits,'url(#gold)',65)}
${rim(digits,'#fffbba',4.5,'stroke-dasharray="9 10" transform="translate(-11 -12)"')}
<g transform="translate(457 178) rotate(-18)">
 <path d="M-9 7L130 -6L47 47L34 25Z" fill="#874252" stroke="#482041" stroke-width="11"/>
 <path d="M-9 6L131 -6L47 45L34 23Z" fill="#ffffe3"/><path d="M34 23L131 -6L47 45L20 57Z" fill="#f0ac5f"/><path d="M43 33L131 -6L20 57Z" fill="#b35448"/>
</g>
<path fill="#ffe85e" d="M550 68l6 25 23 8 -24 5 -10 25 -3-26 -25-7 25-8zM70 158l7 18 19 5-18 8 -7 20 -6-18 -18-5 16-8Z"/>
<path fill="#fff8cd" d="M304 330l6 16 15 6 -16 5 -7 14 -4-15 -14-6 14-5z"/>
</g></svg>`
export const icon=(kind,s=24)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 quiet:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5"/>',
 pause:'<path d="M8 6v12M16 6v12" stroke-width="4.5"/>',
 play:'<path d="M6 4l13 8-13 8Z" fill="currentColor"/>',
 screen:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 back:'<path d="M10 5 3 12l7 7M4 12h13q4 0 4 6"/>',
 single:'<circle cx="12" cy="7" r="4"/><path d="M5 20q1-7 7-7t7 7Z"/>',
 duo:'<circle cx="8" cy="8" r="3.3"/><path d="M2 19q1-6 6-6t6 6zM15 5q6 0 4 5l-2 1m-1 2q6 1 6 6h-4"/>',
 done:'<path d="M4 12l5 5 11-11" stroke-width="4"/>',
 redo:'<path d="M3 10Q5 4 12 4a8 8 0 11-7 12M3 4v6h6"/>',
 plane:'<path d="M2 8L22 3 13 21 9 13Z" fill="currentColor"/><path d="M22 3 9 13" stroke="#ffe297"/>',
 star:'<path d="M12 2l3 6 7 2-5 5v7l-5-4-6 4 1-7-5-5 7-2Z" fill="currentColor"/>',
 arrow:'<path d="M3 12h17m-6-7 7 7-7 7" stroke-width="3"/>'
})[kind]+'</svg>'
