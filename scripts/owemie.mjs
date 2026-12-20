// The Owemie card: the app's Home screen, drawn in code, living through a
// ten second story. Someone new is added and the balance rolls up, then a
// debt is paid back and the row settles. Around the phone, the brand grid
// and its circles, with "owe" and "owed" coins rising out of the glass.
//
// Colours, radii and layout follow the real app (warm white, primary
// #1F6FEB, green for "owes you", red for "you owe"). People are shown by
// role, never by a made-up name. Every animated group rests on a finished
// picture, so with reduced motion the card is a clean still of the Home.

const f = (n) => Number(n.toFixed(2))
const { sin, cos, PI } = Math

const BLUE = '#1F6FEB'
const GREEN = '#22C55E'
const RED = '#EF4444'
const AMBER = '#F5B82E'
const INK = '#111827'
const LOOP = 10 // seconds

const SCENE = {
  dark: {
    card: ['#08111f', '#0b1a2e', '#0c2430'], grid: '#7fb2ff', gridA: 0.07, ring: '#7fb2ff', ringA: 0.12,
    title: ['#4ade80', '#2f9fe0'], text: '#eef4ff', muted: '#93a4bd', live: '#4ade80', edge: '#1f3550',
    glowB: 0.34, glowG: 0.22, body: ['#8fa3bf', '#1c2738', '#3a4b66'], shadow: 0.6,
  },
  light: {
    card: ['#fffcfc', '#f6f9ff', '#eefaf3'], grid: '#1f6feb', gridA: 0.06, ring: '#1f6feb', ringA: 0.1,
    title: ['#16a34a', '#1f6feb'], text: '#1f2937', muted: '#5b6678', live: '#15803d', edge: '#dbe4f0',
    glowB: 0.16, glowG: 0.14, body: ['#ffffff', '#cdd6e3', '#9aa8bd'], shadow: 0.18,
  },
}

/* ------------------------------------------------------------- small parts */

const stops = (s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')
const radial = (id, cx, cy, r, s) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`
const linear = (id, x1, y1, x2, y2, s, box) =>
  `<linearGradient id="${id}"${box ? '' : ' gradientUnits="userSpaceOnUse"'} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`
const glow = (id, color, a) => radial(id, 0, 0, 100, [[0, color, a], [0.45, color, f(a * 0.35)], [1, color, 0]])

/** A group placed at x,y whose inner group animates around its own origin. */
const at = (x, y, inner, cls = '', style = '') =>
  `<g transform="translate(${f(x)} ${f(y)})"><g${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}>${inner}</g></g>`

const txt = (x, y, size, fill, s, { w = 700, anchor = 'start', ls = 0, op } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${size}" font-weight="${w}" fill="${fill}"${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${ls ? ` letter-spacing="${ls}"` : ''}${op === undefined ? '' : ` fill-opacity="${op}"`}>${s}</text>`

/** A glossy coin with the logo's plus or minus on it, 100 units in radius. */
const coin = (kind) => {
  const id = kind === 'plus' ? 'cp' : 'cm'
  const sign = kind === 'plus'
    ? '<path d="M-34 0H34M0 -34V34" stroke="#fff" stroke-width="20" stroke-linecap="round"/>'
    : '<path d="M-34 0H34" stroke="#fff" stroke-width="20" stroke-linecap="round"/>'
  return `<circle r="100" fill="url(#${id}e)"/><circle r="82" fill="url(#${id})"/><circle r="82" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5"/>${sign}<ellipse cx="-36" cy="-44" rx="24" ry="12" transform="rotate(-30 -36 -44)" fill="#fff" fill-opacity=".55"/>`
}

/** Line icons used on the screen, drawn on a 24 grid. */
const ICONS = {
  wallet: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3M4 7.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 1 4 7.5ZM16 13.5h.01',
  bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15ZM10 20a2 2 0 0 0 4 0',
  link: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.6M18 14a6 6 0 0 1 3.5 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
}
const icon = (name, x, y, size, color, sw = 2) =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${f(size / 24)})"><path d="${ICONS[name]}" fill="none" stroke="${color}" stroke-width="${f((sw * 24) / size)}" stroke-linecap="round" stroke-linejoin="round"/></g>`

/* --------------------------------------------------------------- the card */

export function owemieCard(t, p, { wrap, esc, rng, logo }) {
  const W = 600, H = 340, dark = t.name === 'dark', c = SCENE[t.name]
  const per = 2 * (W - 2 + H - 2)
  const rand = rng(7)

  // Phone and screen, same frame as the Ömrüm card so the two sit as a pair.
  const P = { x: 396, y: 17, w: 180, h: 316 }, S = { w: 168, h: 304, r: 25 }

  // The three moments of the balance (owes you minus you owe).
  const NET = ['+$175.50', '+$290.50', '+$375.50']
  const OWED = ['$290.50', '$405.50', '$405.50']
  const OWE = ['$115.00', '$115.00', '$30.00']

  /** A value that rolls between states: [text per state], states change at 26% and 52%. */
  const roll = (vals, x, y, size, fill, opts = {}) => {
    const same = (a, b) => vals[a] === vals[b]
    const parts = []
    if (same(0, 1) && same(1, 2)) return txt(x, y, size, fill, vals[0], opts)
    const cls = same(0, 1) ? ['sA2', null, 'sC2'] : same(1, 2) ? ['sA1', 'sB1', null] : ['sA', 'sB', 'sC']
    vals.forEach((v, i) => {
      if (!cls[i]) return
      const base = i === 0 ? '' : ' opacity="0"'
      parts.push(`<g class="${cls[i]}"${base}>${txt(x, y, size, fill, v, opts)}</g>`)
    })
    return parts.join('')
  }

  /* ------------------------------------------------ screen: the Home */

  const cardY = 58, cardH = 88
  const balance = `
<g transform="translate(8 ${cardY})">
  <rect width="152" height="${cardH}" rx="16" fill="url(#bal)"/>
  <rect width="152" height="${cardH}" rx="16" fill="url(#balTint)"/>
  <g clip-path="url(#balClip)">
    <g fill="none" stroke="#fff" stroke-opacity=".14"><circle cx="128" cy="26" r="16"/><circle cx="128" cy="26" r="28"/><circle cx="128" cy="26" r="40"/></g>
    <path d="M10 60C40 52 60 66 90 60S130 52 146 58" fill="none" stroke="#7dd3fc" stroke-opacity=".7" stroke-width="1.3" stroke-dasharray="3 3" class="flow"/>
    <path d="M10 66C40 72 70 58 100 64S136 70 146 66" fill="none" stroke="#d6c37a" stroke-opacity=".55" stroke-width="1.3" stroke-dasharray="3 3" class="flow2"/>
    <g class="shine2"><path d="M-40 -10h22l-30 110h-22Z" fill="#fff" fill-opacity=".12"/></g>
  </g>
  ${txt(10, 17, 7, '#fff', 'Net balance', { w: 600, op: 0.85 })}
  <rect x="88" y="8" width="24" height="12" rx="6" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".25" stroke-width=".6"/>${txt(100, 16.6, 5.6, '#fff', 'USD', { w: 800, anchor: 'middle' })}
  <rect x="115" y="8" width="29" height="12" rx="6" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-opacity=".25" stroke-width=".6"/>${txt(129.5, 16.6, 5.6, '#fff', '1M', { w: 800, anchor: 'middle' })}
  <g clip-path="url(#netClip)">${roll(NET, 10, 43, 21, '#fff', { w: 900, ls: -0.6 })}</g>
  <circle cx="13" cy="${cardH - 16}" r="2.6" fill="#5eead4"/>${txt(19, cardH - 20, 5.6, '#fff', 'Owes you', { w: 600, op: 0.85 })}
  <g clip-path="url(#owedClip)">${roll(OWED, 19, cardH - 10, 9, '#fff', { w: 800 })}</g>
  <line x1="74" y1="${cardH - 24}" x2="74" y2="${cardH - 8}" stroke="#fff" stroke-opacity=".25"/>
  <circle cx="84" cy="${cardH - 16}" r="2.6" fill="${AMBER}"/>${txt(90, cardH - 20, 5.6, '#fff', 'You owe', { w: 600, op: 0.85 })}
  <g clip-path="url(#oweClip)">${roll(OWE, 90, cardH - 10, 9, '#fff', { w: 800 })}</g>
</g>`

  // A person row: avatar with initials, role, amount and a share bar.
  const row = (y, ini, col, role, amount, amtColor, bar, barColor, track) => `
<circle cx="22" cy="${y}" r="9" fill="${col}"/>${txt(22, y + 2.6, 6.6, '#fff', ini, { w: 800, anchor: 'middle' })}
${txt(36, y - 1.5, 7.4, INK, role, { w: 750 })}
<rect x="36" y="${y + 3}" width="112" height="3.2" rx="1.6" fill="${track}"/>`
    + `<g transform="translate(36 ${y + 3})"><rect class="${bar.cls || ''}" width="${f(112 * bar.w)}" height="3.2" rx="1.6" fill="${barColor}"/></g>`
    + (amount ? txt(148, y - 1.5, 7.4, amtColor, amount, { w: 850, anchor: 'end' }) : '')

  const listY = 154
  const list = `
<g transform="translate(8 ${listY})">
  <rect width="152" height="114" rx="14" fill="#fff" stroke="#eef0f3"/>
  <rect x="8" y="8" width="18" height="18" rx="6" fill="#eaf1fe"/>${icon('people', 11, 11, 12, BLUE, 1.5)}
  ${txt(32, 20.5, 8.6, INK, 'People', { w: 850 })}
  <rect x="114" y="10" width="30" height="13" rx="6.5" fill="#eaf1fe"/>${txt(129, 18.8, 5.6, BLUE, 'All', { w: 800, anchor: 'middle' })}
  <g transform="translate(-8 0)">
    ${row(44, 'RM', '#9b4f9e', 'Roommate', '', '', { w: 1, cls: 'barOut' }, RED, '#fde2e2')}
    <g class="settleOut">${txt(148, 42.5, 7.4, RED, '-$85.00', { w: 850, anchor: 'end' })}</g>
    <g class="settleIn" opacity="0"><rect x="114" y="35" width="32" height="10" rx="5" fill="#dcfce7"/>${icon('check', 116.5, 36, 8, '#15803d', 1.6)}${txt(137.5, 42.2, 5.4, '#15803d', 'Settled', { w: 800, anchor: 'middle' })}</g>
    ${row(70, 'BR', '#0f8a8a', 'Brother', '+$170.50', '#16a34a', { w: 0.74 }, GREEN, '#dcfce7')}
    <g class="slotOut">
      <rect x="14" y="85" width="136" height="22" rx="8" fill="none" stroke="#c7d2e0" stroke-dasharray="3 2.5"/>
      ${txt(82, 98.8, 6.2, '#8b98ab', '+  Add someone', { w: 650, anchor: 'middle' })}
    </g>
    <g transform="translate(0 96)"><g class="rowIn" opacity="0">
      <g transform="translate(0 -96)">
        ${row(96, 'CW', '#e0613e', 'Coworker', '+$115.00', '#16a34a', { w: 0.5, cls: 'barIn' }, GREEN, '#dcfce7')}
        <rect x="79" y="88.5" width="17" height="8" rx="4" fill="${BLUE}"/>${txt(87.5, 94.2, 4.8, '#fff', 'NEW', { w: 800, anchor: 'middle' })}
      </g>
    </g></g>
  </g>
</g>`

  const fabX = 140, fabY = 283
  const screen = `
<rect width="${S.w}" height="${S.h}" fill="#FFFCFC"/>
${txt(21, 16.5, 7.6, INK, '9:41', { w: 700 })}
<g fill="${INK}" transform="translate(-5 0)"><rect x="140" y="13" width="2" height="3.5" rx=".8"/><rect x="143" y="11.6" width="2" height="4.9" rx=".8"/><rect x="146" y="10" width="2" height="6.5" rx=".8"/><rect x="151" y="10.4" width="11" height="6" rx="1.8" opacity=".85"/></g>
<rect x="10" y="28" width="22" height="22" rx="7" fill="#eaf1fe"/>${icon('wallet', 14, 32, 14, BLUE, 1.6)}
<text x="38" y="44.2" font-size="13.2" font-weight="900" letter-spacing=".4"><tspan fill="${BLUE}">OWE</tspan><tspan fill="${GREEN}">MIE</tspan></text>
<rect x="117" y="29" width="20" height="20" rx="7" fill="#fff" stroke="#e6e9ee"/>${icon('link', 121, 33, 12, BLUE, 1.6)}
<rect x="141" y="29" width="20" height="20" rx="7" fill="#fff" stroke="#e6e9ee"/>
<g transform="translate(151 39)"><g class="ring2">${icon('bell', -6, -6, 12, '#374151', 1.6)}</g></g><circle cx="155.5" cy="33.5" r="2.2" fill="${RED}"/>
${balance}
${list}
<g transform="translate(${fabX} ${fabY})">
  <g class="tapRing" opacity="0"><circle r="13" fill="none" stroke="${BLUE}" stroke-width="1.6"/></g>
  <g class="press"><circle r="13" cy="2" fill="${BLUE}" fill-opacity=".25"/><circle r="13" fill="url(#fab)"/><path d="M-5 0H5M0 -5V5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g>
</g>
<g transform="translate(${S.w / 2 - 14} 286)"><g class="sheet" opacity="0">
  <rect x="-62" y="-14" width="112" height="28" rx="12" fill="#0f172a" fill-opacity=".92"/>
  <circle cx="-48" cy="0" r="7" fill="#e0613e"/>${txt(-48, 2.2, 5.4, '#fff', 'CW', { w: 800, anchor: 'middle' })}
  ${txt(-37, -2, 5.8, '#cbd5e1', 'Coworker owes you', { w: 600 })}${txt(-37, 7, 7.4, '#4ade80', '+$115.00', { w: 850 })}
  <circle cx="38" cy="0" r="6" fill="${GREEN}"/>${icon('check', 34.6, -3.4, 6.8, '#fff', 1.5)}
</g></g>
<g transform="translate(${S.w / 2} 0)"><g class="banner" opacity="0">
  <rect x="-76" y="22" width="152" height="34" rx="12" fill="#fff" stroke="#e6e9ee"/>
  <rect x="-70" y="28" width="22" height="22" rx="6" fill="#eaf1fe"/><image href="${logo}" x="-68" y="30" width="18" height="18"/>
  ${txt(-42, 36.6, 6.2, INK, 'Paid back', { w: 800 })}${txt(70, 36.6, 5, '#8b98ab', 'now', { w: 600, anchor: 'end' })}
  ${txt(-42, 46, 6, '#4b5563', 'You settled with Roommate · $85.00', { w: 550 })}
</g></g>
<g transform="translate(0 0)"><g class="flyer" opacity="0"><g transform="translate(130 ${listY + 96}) scale(.05)">${coin('plus')}</g></g></g>
<rect x="${S.w / 2 - 28}" y="${S.h - 7}" width="56" height="3" rx="1.5" fill="${INK}" fill-opacity=".85"/>`

  /* -------------------------------------------------- around the phone */

  // The brand grid with its circles, faded toward the text side.
  const grid = []
  for (let x = 300; x <= W; x += 24) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`)
  for (let y = 4; y <= H; y += 24) grid.push(`<line x1="300" y1="${y}" x2="${W}" y2="${y}"/>`)

  // Coins that rise out of the glass like money changing hands.
  const RISE = [[-62, -34, 7, 0, 'plus'], [-40, 24, 5, 1.8, 'minus'], [-92, 4, 8.5, 3.6, 'plus'], [-56, -70, 5.5, 5.4, 'minus']]
  const rising = RISE.map(([dx, dy, r, d, k], i) =>
    `<g transform="translate(${P.x + 24} ${P.y + 150})"><g class="up up${i}" transform="translate(${dx} ${dy})" style="animation-delay:-${d}s"><g transform="scale(${f(r / 100)})">${coin(k)}</g></g></g>`).join('')
  const upCss = RISE.map(([x, y], i) =>
    `.up${i}{animation-name:up${i}}@keyframes up${i}{0%{transform:translate(0,0) scale(.2);opacity:0}12%{opacity:1}55%{transform:translate(${f(x * 0.62)}px,${f(y * 0.6)}px) scale(1) rotate(${i % 2 ? 14 : -14}deg);opacity:1}100%{transform:translate(${x}px,${y - 16}px) scale(.85) rotate(${i % 2 ? -10 : 10}deg);opacity:0}}`).join('')

  const sparks = Array.from({ length: dark ? 40 : 18 }, () => {
    const x = 300 + rand() * 300, y = rand() * H
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.5 + rand() * 1.1)}" fill="${dark ? '#bcd7ff' : '#1f6feb'}" opacity="${f(dark ? 0.5 : 0.25)}" class="tw" style="animation-delay:-${f(rand() * 6)}s;animation-duration:${f(2.6 + rand() * 3)}s"/>`
  }).join('')

  // A dotted money path from the big coin to the phone, a small coin rides it.
  const path = 'M338 92C350 140 352 190 392 214'

  const style = `
.run{animation:run 7s linear infinite}
@keyframes run{to{stroke-dashoffset:-${per}}}
.live{animation:live 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes live{from{transform:scale(1);opacity:.7}to{transform:scale(2.6);opacity:0}}
.in{animation:in .9s cubic-bezier(.16,1,.3,1) both}
@keyframes in{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
.float{animation:float 4.5s ease-in-out infinite alternate}
@keyframes float{from{transform:translateY(3px)}to{transform:translateY(-4px)}}
.tw{animation:tw 4s ease-in-out infinite alternate}
@keyframes tw{from{opacity:.08}to{opacity:.7}}
.spin{animation:spin 6s ease-in-out infinite alternate}
@keyframes spin{from{transform:rotate(-8deg) translateY(2px)}to{transform:rotate(8deg) translateY(-4px)}}
.orbit{animation:orbit 40s linear infinite}
@keyframes orbit{to{transform:rotate(360deg)}}
.ride{offset-path:path('${path}');animation:ride 3.2s cubic-bezier(.5,0,.5,1) infinite}
@keyframes ride{from{offset-distance:0%;opacity:0}15%{opacity:1}85%{opacity:1}to{offset-distance:100%;opacity:0}}
.dash{animation:dash 1.6s linear infinite}
@keyframes dash{to{stroke-dashoffset:-14}}
.flow{animation:dash 2.2s linear infinite}.flow2{animation:dash 3s linear infinite reverse}
.up{animation-duration:7.4s;animation-timing-function:ease-out;animation-iteration-count:infinite}
${upCss}
.sA,.sB,.sC,.sA1,.sB1,.sA2,.sC2,.press,.tapRing,.sheet,.slotOut,.rowIn,.barIn,.banner,.settleOut,.settleIn,.barOut,.flyer,.ring2,.shine2{animation-duration:${LOOP}s;animation-iteration-count:infinite;animation-timing-function:cubic-bezier(.2,.8,.3,1)}
.sA{animation-name:sA}.sB{animation-name:sB}.sC{animation-name:sC}
.sA1{animation-name:sA}.sB1{animation-name:sB1}.sA2{animation-name:sA2}.sC2{animation-name:sC}
@keyframes sA{0%,25.9%{opacity:1;transform:none}28%,91%{opacity:0;transform:translateY(-12px)}93%,100%{opacity:1;transform:none}}
@keyframes sB{0%,25.9%{opacity:0;transform:translateY(12px)}28%,51.9%{opacity:1;transform:none}54%,100%{opacity:0;transform:translateY(-12px)}}
@keyframes sB1{0%,25.9%{opacity:0;transform:translateY(12px)}28%,91%{opacity:1;transform:none}93%,100%{opacity:0;transform:translateY(-12px)}}
@keyframes sC{0%,51.9%{opacity:0;transform:translateY(12px)}54%,91%{opacity:1;transform:none}93%,100%{opacity:0}}
@keyframes sA2{0%,51.9%{opacity:1;transform:none}54%,91%{opacity:0;transform:translateY(-12px)}93%,100%{opacity:1;transform:none}}
.press{animation-name:press}
@keyframes press{0%,14%{transform:none}15.5%{transform:scale(.88)}18%,100%{transform:none}}
.tapRing{animation-name:tapRing}
@keyframes tapRing{0%,14.5%{opacity:0;transform:none}15%{opacity:.9}22%{opacity:0;transform:scale(1.9)}100%{opacity:0}}
.sheet{animation-name:sheet}
@keyframes sheet{0%,16%{opacity:0;transform:translateY(16px)}19%,30%{opacity:1;transform:none}33%,100%{opacity:0;transform:translateY(8px)}}
.slotOut{animation-name:slotOut}
@keyframes slotOut{0%,23%{opacity:1}25%,92%{opacity:0}95%,100%{opacity:1}}
.rowIn{animation-name:rowIn}
@keyframes rowIn{0%,23%{opacity:0;transform:translateX(30px)}27%,91%{opacity:1;transform:none}94%,100%{opacity:0}}
.barIn{animation-name:barIn;transform-box:fill-box;transform-origin:left center}
@keyframes barIn{0%,25%{transform:scaleX(0)}34%,100%{transform:none}}
.flyer{animation-name:flyer}
@keyframes flyer{0%,26%{opacity:0;transform:none}27%{opacity:1}34%{opacity:1;transform:translate(-30px,-196px) scale(1.2)}35.5%,100%{opacity:0;transform:translate(-30px,-196px)}}
.banner{animation-name:banner}
@keyframes banner{0%,44%{opacity:0;transform:translateY(-40px)}48%,63%{opacity:1;transform:none}67%,100%{opacity:0;transform:translateY(-40px)}}
.ring2{animation-name:ring2}
@keyframes ring2{0%,44%{transform:none}45.5%{transform:rotate(16deg)}47%{transform:rotate(-14deg)}48.5%{transform:rotate(8deg)}50%,100%{transform:none}}
.settleOut{animation-name:settleOut}
@keyframes settleOut{0%,51%{opacity:1}53%,91%{opacity:0}93%,100%{opacity:1}}
.settleIn{animation-name:settleIn;transform-box:fill-box;transform-origin:center}
@keyframes settleIn{0%,51.5%{opacity:0;transform:scale(.6)}54%{opacity:1;transform:scale(1.08)}56%,91%{opacity:1;transform:none}93%,100%{opacity:0}}
.barOut{animation-name:barOut;transform-box:fill-box;transform-origin:left center}
@keyframes barOut{0%,51%{transform:none}57%,91%{transform:scaleX(0)}95%,100%{transform:none}}
.shine2{animation-name:shine2;animation-timing-function:ease-in-out}
@keyframes shine2{0%,26%{transform:translateX(0)}36%,100%{transform:translateX(230px)}}
`

  const body = `
<defs>
${linear('sky', 0, 0, W, H, [[0, c.card[0]], [0.55, c.card[1]], [1, c.card[2]]])}
${linear('ttl', 0, 0, 1, 0, [[0, c.title[0]], [1, c.title[1]]], true)}
${linear('br', 0, 0, 1, 0, [[0, '#4ade80'], [1, '#2f9fe0']], true)}
${linear('bal', 0, 0, 1, 1, [[0, '#4a8ff5'], [0.45, '#2563eb'], [1, '#1d4fc4']], true)}
${linear('balTint', 0, 0, 1, 1, [[0.55, '#5fd0a5', 0], [1, '#8be0b5', 0.85]], true)}
${linear('fab', 0, 0, 0, 1, [[0, '#3b82f6'], [1, BLUE]], true)}
${linear('body', 0, 0, 1, 1, [[0, c.body[0]], [0.3, c.body[1]], [1, c.body[2]]], true)}
${linear('trail', 0, 0, 1, 1, [[0, '#4ade80', 0], [1, '#4ade80', 0.9]], true)}
${radial('cp', -30, -36, 150, [[0, '#86efac'], [0.55, '#22c55e'], [1, '#15803d']])}${radial('cpe', 0, 0, 100, [[0.8, '#14532d'], [1, '#0f3d22']])}
${radial('cm', -30, -36, 150, [[0, '#93c5fd'], [0.55, '#3b82f6'], [1, '#1e40af']])}${radial('cme', 0, 0, 100, [[0.8, '#1e3a8a'], [1, '#172554']])}
${glow('gb', '#2f81f7', c.glowB)}${glow('gg', '#22c55e', c.glowG)}
<radialGradient id="fade" cx="78%" cy="50%" r="62%"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="gm"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
<clipPath id="card"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22"/></clipPath>
<clipPath id="lg"><rect x="34" y="32" width="64" height="64" rx="16"/></clipPath>
<clipPath id="sc"><rect width="${S.w}" height="${S.h}" rx="${S.r}"/></clipPath>
<clipPath id="balClip"><rect width="152" height="${cardH}" rx="16"/></clipPath>
<clipPath id="netClip"><rect x="0" y="22" width="152" height="28"/></clipPath>
<clipPath id="owedClip"><rect x="14" y="${cardH - 19}" width="58" height="13"/></clipPath>
<clipPath id="oweClip"><rect x="86" y="${cardH - 19}" width="60" height="13"/></clipPath>
</defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<g mask="url(#gm)" stroke="${c.grid}" stroke-opacity="${c.gridA}">${grid.join('')}</g>
<g transform="translate(486 170)"><g class="orbit"><g fill="none" stroke="${c.ring}" stroke-opacity="${c.ringA}"><circle r="120"/><circle r="168" stroke-dasharray="2 7"/><circle r="214"/></g><circle cx="168" cy="0" r="3" fill="#4ade80" fill-opacity=".8"/><circle cx="-120" cy="0" r="2.4" fill="#2f81f7" fill-opacity=".8"/></g></g>
<g transform="translate(486 120) scale(3)"><circle r="100" fill="url(#gb)"/></g><g transform="translate(560 300) scale(2.2)"><circle r="100" fill="url(#gg)"/></g>
${sparks}
<path d="${path}" fill="none" stroke="${dark ? '#4ade80' : '#16a34a'}" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="2 5" class="dash"/>
<g class="ride"><g transform="scale(.055)">${coin('plus')}</g></g>
${at(338, 74, `<g transform="scale(.17)">${coin('plus')}</g>`, 'spin')}
${at(366, 290, `<g transform="scale(.1)">${coin('minus')}</g>`, 'spin', 'animation-delay:-3s;animation-duration:7s')}
<g class="float">
<rect x="${P.x - 3}" y="${P.y + 4}" width="${P.w}" height="${P.h}" rx="32" fill="#050a14" fill-opacity="${c.shadow}"/>
<rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="31" fill="url(#body)"/><rect x="${P.x + 1.6}" y="${P.y + 1.6}" width="${P.w - 3.2}" height="${P.h - 3.2}" rx="29.4" fill="#0a0d14"/>
<g transform="translate(${P.x + 6} ${P.y + 6})"><g clip-path="url(#sc)">${screen}</g><rect x="${S.w / 2 - 23}" y="6" width="46" height="13" rx="6.5" fill="#0a0d14"/></g>
</g>
${rising}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="none" stroke="${c.edge}"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="none" stroke="url(#br)" stroke-width="2" stroke-dasharray="160 ${per - 160}" class="run"/>
<g class="in">
<image href="${logo}" x="34" y="32" width="64" height="64" clip-path="url(#lg)"/>
<text x="34" y="150" font-size="40" font-weight="800" letter-spacing="-1.2" fill="url(#ttl)">${esc(p.name)}</text>
${p.lines.map((l, i) => `<text x="34" y="${186 + i * 26}" font-size="19" fill="${c.text}">${esc(l)}</text>`).join('\n')}
<g transform="translate(34 252)"><rect width="214" height="30" rx="15" fill="${c.live}" fill-opacity=".12" stroke="${c.live}" stroke-opacity=".5"/><circle cx="18" cy="15" r="4.5" fill="${c.live}"/><circle cx="18" cy="15" r="4.5" fill="${c.live}" class="live"/><text x="32" y="20" class="mono" font-size="11.5" letter-spacing="1.4" fill="${c.live}">LIVE · iOS &amp; ANDROID</text></g>
<text x="262" y="272" font-size="14" font-weight="600" fill="${c.muted}">${esc(p.site)} ↗</text>
<text x="34" y="314" class="mono" font-size="11.2" fill="${c.muted}">${esc(p.stack)}</text>
</g>
`
  return wrap(W, H, body, style)
}
