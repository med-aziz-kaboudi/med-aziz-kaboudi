// The professional sections: a film reel of real app screens and the line
// I run every product through, from design to growth. Both are pure CSS
// animation inside SVG (GitHub shows them as images), and both rest on a
// finished frame when motion is reduced.

import { readFileSync } from 'node:fs'
import { wrap, esc, brackets, strokeIcon } from './svg.mjs'

const f = (n) => Number(n.toFixed(2))
const jpg = (path) => `data:image/jpeg;base64,${readFileSync(path).toString('base64')}`

/* ------------------------------------------------------- the orbit */

const mime = (p) => (p.endsWith('.png') ? 'image/png' : 'image/jpeg')
const uri = (path) => `data:${mime(path)};base64,${readFileSync(path).toString('base64')}`

// Depth bands by angle from the front (degrees). Each is narrower than the
// gap between two phones, so inside one band no two phones ever overlap and
// drawing the bands back to front gives the right stacking at every moment.
const BANDS = [[0, 25], [25, 60], [60, 95], [95, 130], [130, 181]]

/**
 * Two stages, one per app. Real screens ride an orbit around the app's logo:
 * the front phone is full size and lit, the far side shrinks into fog, so it
 * reads as a turning 3D carousel. SVG has no z-index, so every phone exists
 * once per depth band and only the copy in its current band is visible.
 */
export function orbit(t, stages, root) {
  const W = 1200, H = 540, dark = t.name === 'dark'
  const sw = 160, sh = 334, pw = 174, ph = 362
  const T = 42 // seconds per turn
  const R = 196, LIFT = 40
  const steps = 72
  const pose = (deg) => {
    const a = (deg * Math.PI) / 180, c = Math.cos(a)
    return { x: f(R * Math.sin(a)), y: f(LIFT * c), s: f(0.42 + 0.58 * ((c + 1) / 2)), fog: f(((1 - c) / 2) * (dark ? 0.62 : 0.5)) }
  }
  const kf = []
  const orb = [], fog = []
  for (let i = 0; i <= steps; i++) {
    const p = pose((360 * i) / steps), pc = f((i / steps) * 100)
    orb.push(`${pc}%{transform:translate(${p.x}px,${p.y}px) scale(${p.s})}`)
    fog.push(`${pc}%{opacity:${p.fog}}`)
  }
  kf.push(`@keyframes orb{${orb.join('')}}`, `@keyframes fog{${fog.join('')}}`)
  // A band is visible while the angle, or 360 minus it, sits inside it.
  BANDS.forEach(([lo, hi], b) => {
    const e = 0.01, P = (d) => f((d / 360) * 100)
    const seg = []
    if (lo === 0) seg.push(`0%,${P(hi) - e}%{opacity:1}${P(hi)}%,${P(360 - hi)}%{opacity:0}${f(P(360 - hi) + e)}%,100%{opacity:1}`)
    else seg.push(`0%,${f(P(lo) - e)}%{opacity:0}${P(lo)}%,${f(P(Math.min(hi, 180)) - e)}%{opacity:1}${P(Math.min(hi, 180))}%,${f(P(360 - Math.min(hi, 180)) - e)}%{opacity:${hi > 180 ? 1 : 0}}${P(360 - Math.min(hi, 180))}%,${f(P(360 - lo))}%{opacity:1}${f(P(360 - lo) + e)}%,100%{opacity:0}`)
    kf.push(`@keyframes b${b}{${seg.join('')}}`)
  })

  const defs = []
  const body = []
  stages.forEach((st, si) => {
    const cx = si * 600 + 300, cy = 236
    const n = st.shots.length
    st.shots.forEach((s, k) => {
      defs.push(`<g id="p${si}_${k}"><rect x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" rx="28" fill="url(#bezel)"/><rect x="${-pw / 2 + 1.4}" y="${-ph / 2 + 1.4}" width="${pw - 2.8}" height="${ph - 2.8}" rx="26.6" fill="#05070b"/><image x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" href="${uri(`${root}/${s}`)}" clip-path="url(#sc)" preserveAspectRatio="xMidYMin slice"/><rect x="-20" y="${-sh / 2 + 6}" width="40" height="12" rx="6" fill="#05070b"/><rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" rx="22" fill="url(#gl)"/></g>`)
    })
    const copies = (b) => st.shots.map((_, k) => {
      const d = f((k / n) * T)
      const del = `animation-delay:-${d}s`
      return `<g transform="translate(${cx} ${cy})"><g class="orb" style="${del}"><g class="b${b}" style="${del}"><use href="#p${si}_${k}"/><rect class="fog" style="${del}" x="${-pw / 2}" y="${-ph / 2}" width="${pw}" height="${ph}" rx="28" fill="${dark ? '#05070b' : '#eef2f8'}"/></g></g></g>`
    }).join('')
    const [c1, c2] = st.colors
    const floorY = cy + ph / 2 + 50
    body.push(`
<g>
  <g transform="translate(${cx} ${cy - 10}) scale(2.6)"><circle r="100" fill="url(#halo${si})"/></g>
  <g transform="translate(${cx} ${floorY})">
    <ellipse rx="250" ry="34" fill="url(#floor${si})"/>
    <g class="spin"><ellipse rx="230" ry="30" fill="none" stroke="${c1}" stroke-opacity=".45" stroke-dasharray="3 9"/></g>
    <g class="spin2"><ellipse rx="170" ry="22" fill="none" stroke="${c2}" stroke-opacity=".5" stroke-dasharray="40 14 4 14"/></g>
    <ellipse rx="110" ry="14" fill="none" stroke="${c1}" stroke-opacity=".35"/>
  </g>
  ${copies(4)}${copies(3)}
  <g transform="translate(${cx} ${cy + LIFT * -0.2})">
    <line x1="0" y1="0" x2="0" y2="${floorY - cy}" stroke="url(#beam${si})" stroke-width="2"/>
    <circle r="46" fill="${c1}" fill-opacity=".08" class="pulse"/>
    <circle r="34" fill="${dark ? '#0b0f16' : '#ffffff'}" stroke="url(#ring${si})" stroke-width="2"/>
    <image href="${uri(`${root}/${st.logo}`)}" x="-24" y="-24" width="48" height="48" clip-path="url(#lc)"/>
    <g class="spin3"><circle r="44" fill="none" stroke="url(#ring${si})" stroke-width="1.4" stroke-dasharray="2 6"/></g>
  </g>
  ${copies(2)}${copies(1)}${copies(0)}
  <g transform="translate(${si * 600 + 34} 30)">
    <circle cx="5" cy="-4" r="4.5" fill="${c1}"/><circle cx="5" cy="-4" r="4.5" fill="${c1}" class="live"/>
    <text x="18" y="0" class="mono" font-size="12" letter-spacing="2.2" fill="${t.text}">${esc(st.name.toUpperCase())}</text>
    <text x="${18 + st.name.length * 9.6 + 10}" y="0" class="mono" font-size="12" letter-spacing="1.6" fill="${t.muted}">${esc(st.tag)}</text>
  </g>
  <text x="${si * 600 + 566}" y="30" text-anchor="end" class="mono" font-size="11" letter-spacing="1.4" fill="${t.dim}">${String(n).padStart(2, '0')} SCREENS</text>
</g>
<defs>
<radialGradient id="halo${si}"><stop offset="0" stop-color="${c1}" stop-opacity="${dark ? 0.2 : 0.12}"/><stop offset=".5" stop-color="${c2}" stop-opacity="${dark ? 0.08 : 0.05}"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
<radialGradient id="floor${si}"><stop offset="0" stop-color="${c1}" stop-opacity="${dark ? 0.28 : 0.16}"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
<linearGradient id="ring${si}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<linearGradient id="beam${si}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${floorY - cy}"><stop offset="0" stop-color="${c1}" stop-opacity=".7"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></linearGradient>
</defs>`)
  })

  const style = `
.orb{animation:orb ${T}s linear infinite}
.fog{animation:fog ${T}s linear infinite}
${BANDS.map((_, b) => `.b${b}{animation:b${b} ${T}s linear infinite}`).join('\n')}
${kf.join('\n')}
.spin{animation:spin 30s linear infinite}.spin2{animation:spin 18s linear infinite reverse}.spin3{animation:spin 12s linear infinite}
@keyframes spin{to{stroke-dashoffset:-240}}
.pulse{animation:pulse 2.6s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes pulse{from{transform:scale(.7);opacity:.9}to{transform:scale(1.5);opacity:0}}
.live{animation:live 1.8s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes live{from{transform:scale(1);opacity:.7}to{transform:scale(2.6);opacity:0}}
`
  const svg = `
<defs>
<clipPath id="sc"><rect x="${-sw / 2}" y="${-sh / 2}" width="${sw}" height="${sh}" rx="22"/></clipPath>
<clipPath id="lc"><rect x="-24" y="-24" width="48" height="48" rx="12"/></clipPath>
<linearGradient id="bezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark ? '#9aa6bb' : '#ffffff'}"/><stop offset=".35" stop-color="${dark ? '#252d3a' : '#cfd7e2'}"/><stop offset="1" stop-color="${dark ? '#56627a' : '#9aa8bb'}"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient>
${defs.join('\n')}
</defs>
<line x1="600" y1="20" x2="600" y2="${H - 20}" stroke="${t.border}" stroke-dasharray="2 6"/>
${body.join('\n')}
`
  return wrap(W, H, svg, style)
}

/* -------------------------------------------------------- the line */

const STEP_ICONS = {
  design: 'M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M7 10.8V16',
  build: 'M8 7 3 12l5 5M16 7l5 5-5 5M13.5 4l-3 16',
  ship: 'M12 15l-3-3c1.6-4.6 4.6-8 10-9.5.5 5.4-3 8.4-7 10.5zM9 12H5l2.5-3.5H11M12 15v4l3.5-2.5V13M6.5 17.5c-1 .8-1.5 3-1.5 3s2.2-.5 3-1.5',
  run: 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01M12 8h4M12 16h4',
  grow: 'M3 17l6-6 4 4 8-8M15 7h6v6',
}

/**
 * Five stations on one rail. A pulse runs along it and each station lights
 * up as the pulse reaches it: one person carries a product the whole way.
 */
export function pipeline(t, steps) {
  const W = 1200, H = 320, gap = 22
  const cw = (W - gap * (steps.length - 1)) / steps.length
  const railY = 26, top = 58, ch = 250
  const LOOP = 10, n = steps.length
  const css = []
  const cards = steps.map((s, i) => {
    const x = i * (cw + gap), mid = x + cw / 2
    // This station is lit while the pulse sits on it.
    const on = f((i / n) * 88 + 4), off = f(on + 88 / n + 4)
    css.push(`.lit${i}{animation:lit${i} ${LOOP}s ease-in-out infinite}@keyframes lit${i}{0%,${f(on - 3)}%{opacity:0}${on}%,${f(off - 4)}%{opacity:1}${off}%,100%{opacity:0}}`)
    return `
<g transform="translate(${f(x)} ${top})">
  <rect x=".5" y=".5" width="${f(cw - 1)}" height="${ch}" rx="12" fill="${t.panel}" stroke="${t.border}"/>
  <g class="lit${i}" opacity="0"><rect x=".5" y=".5" width="${f(cw - 1)}" height="${ch}" rx="12" fill="url(#litbg)" stroke="${s.color}" stroke-width="1.4"/></g>
  ${brackets(t, 0, 0, cw, ch + 1, 12, s.color)}
  <text x="20" y="34" class="mono" font-size="12" letter-spacing="1.6" fill="${s.color}">${String(i + 1).padStart(2, '0')}</text>
  ${strokeIcon(STEP_ICONS[s.icon], s.color, 24, cw - 44, 16, 1.8)}
  <text x="20" y="78" font-size="25" font-weight="850" letter-spacing="-.6" fill="${t.text}">${esc(s.title)}</text>
  <text x="20" y="100" font-size="13" fill="${t.muted}">${esc(s.note)}</text>
  <line x1="20" y1="118" x2="${f(cw - 20)}" y2="118" stroke="${t.border}"/>
  ${s.items.map((it, j) => `<path d="M20 ${150 + j * 30}h7" stroke="${s.color}" stroke-width="2" stroke-linecap="round"/><text x="35" y="${154 + j * 30}" class="mono" font-size="11.2" fill="${t.text}" fill-opacity=".88">${esc(it)}</text>`).join('')}
</g>
<line x1="${f(mid)}" y1="${railY + 6}" x2="${f(mid)}" y2="${top}" stroke="${t.border}" stroke-dasharray="2 3"/>
<circle cx="${f(mid)}" cy="${railY}" r="6" fill="${t.bg}" stroke="${s.color}" stroke-width="1.6"/>
<g class="lit${i}" opacity="0"><circle cx="${f(mid)}" cy="${railY}" r="3" fill="${s.color}"/><circle cx="${f(mid)}" cy="${railY}" r="11" fill="none" stroke="${s.color}" stroke-opacity=".4"/></g>`
  })
  const first = cw / 2, last = W - cw / 2
  const style = `
.pulse{animation:pulse ${LOOP}s cubic-bezier(.65,0,.35,1) infinite}
@keyframes pulse{0%{transform:translateX(0);opacity:0}4%{opacity:1}92%{transform:translateX(${f(last - first)}px);opacity:1}100%{transform:translateX(${f(last - first)}px);opacity:0}}
.flow{animation:flow 1.2s linear infinite}
@keyframes flow{to{stroke-dashoffset:-16}}
${css.join('\n')}
`
  const body = `
<defs>
<linearGradient id="rail" gradientUnits="userSpaceOnUse" x1="${f(first)}" y1="0" x2="${f(last)}" y2="0">${steps.map((s, i) => `<stop offset="${f(i / (n - 1))}" stop-color="${s.color}"/>`).join('')}</linearGradient>
<radialGradient id="litbg" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="${t.accent}" stop-opacity="${t.name === 'dark' ? 0.16 : 0.07}"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
<radialGradient id="pg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${t.accent2}" stop-opacity=".9"/><stop offset="1" stop-color="${t.accent2}" stop-opacity="0"/></radialGradient>
</defs>
<line x1="${f(first)}" y1="${railY}" x2="${f(last)}" y2="${railY}" stroke="url(#rail)" stroke-opacity=".35" stroke-width="2"/>
<line x1="${f(first)}" y1="${railY}" x2="${f(last)}" y2="${railY}" stroke="url(#rail)" stroke-width="2" stroke-dasharray="4 12" class="flow"/>
${cards.join('')}
<g transform="translate(${f(first)} ${railY})"><g class="pulse"><circle r="14" fill="url(#pg)"/><circle r="3.5" fill="#fff"/></g></g>
`
  return wrap(W, H, body, style)
}
