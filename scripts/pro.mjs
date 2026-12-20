// The professional sections: a film reel of real app screens and the line
// I run every product through, from design to growth. Both are pure CSS
// animation inside SVG (GitHub shows them as images), and both rest on a
// finished frame when motion is reduced.

import { readFileSync } from 'node:fs'
import { wrap, esc, brackets, strokeIcon } from './svg.mjs'

const f = (n) => Number(n.toFixed(2))
const jpg = (path) => `data:image/jpeg;base64,${readFileSync(path).toString('base64')}`

/* ------------------------------------------------------------ the reel */

/**
 * Real screens from the store builds, in phones that drift past like a
 * camera dolly. Each phone also breathes on its own phase, the edges fade
 * out, and a viewfinder marks the middle of the frame.
 */
export function reel(t, shots, root, apps) {
  const W = 1200, H = 470
  const pw = 172, ph = 358, sw = 160, sh = 333, gap = 36, pitch = pw + gap
  const strip = shots.length * pitch
  const top = 48
  const phones = shots.map((s, i) => {
    const x = i * pitch, a = apps[s.app]
    return `<g transform="translate(${x} ${top})"><g class="bob" style="animation-delay:-${f((i * 1.3) % 6)}s">
<rect x="-2" y="4" width="${pw}" height="${ph}" rx="28" fill="#000" fill-opacity="${t.name === 'dark' ? 0.45 : 0.12}"/>
<rect width="${pw}" height="${ph}" rx="28" fill="url(#bezel)"/><rect x="1.5" y="1.5" width="${pw - 3}" height="${ph - 3}" rx="26.5" fill="#07090d"/>
<use href="#img${i}" x="6" y="12.5"/>
<rect x="${pw / 2 - 22}" y="17" width="44" height="12" rx="6" fill="#07090d"/>
<circle cx="18" cy="${ph + 22}" r="4" fill="${a.color}"/>
<text x="28" y="${ph + 26.5}" font-size="13" font-weight="750" fill="${t.text}">${esc(a.name)}</text>
<text x="${28 + a.name.length * 8.2}" y="${ph + 26.5}" class="mono" font-size="11.5" fill="${t.muted}">· ${esc(s.label)}</text>
</g></g>`
  }).join('')

  // Images are defined once and referenced, so the doubled strip costs nothing.
  const defs = shots.map((s, i) => `<image id="img${i}" width="${sw}" height="${sh}" href="${jpg(`${root}/${s.file}`)}" clip-path="url(#iclip)" preserveAspectRatio="xMidYMin slice"/>`).join('')

  const cx = W / 2
  const style = `
.track{animation:track ${shots.length * 4.2}s linear infinite}
@keyframes track{to{transform:translateX(-${strip}px)}}
.bob{animation:bob 6s ease-in-out infinite alternate}
@keyframes bob{from{transform:translateY(6px)}to{transform:translateY(-6px)}}
.rec{animation:rec 1.4s steps(1) infinite}
@keyframes rec{50%{opacity:.15}}
.scan{animation:scan 4.5s cubic-bezier(.6,0,.4,1) infinite}
@keyframes scan{from{transform:translateY(0);opacity:0}15%,85%{opacity:.8}to{transform:translateY(${ph - 10}px);opacity:0}}
`
  const body = `
<defs>
<clipPath id="iclip"><rect width="${sw}" height="${sh}" rx="22"/></clipPath>
<linearGradient id="bezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.name === 'dark' ? '#8592a8' : '#ffffff'}"/><stop offset=".35" stop-color="${t.name === 'dark' ? '#232b38' : '#c9d2de'}"/><stop offset="1" stop-color="${t.name === 'dark' ? '#4a566b' : '#98a6b8'}"/></linearGradient>
<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff"/><stop offset=".88" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="edges"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
<radialGradient id="spot" cx="50%" cy="45%" r="45%"><stop offset="0" stop-color="${t.accent}" stop-opacity="${t.name === 'dark' ? 0.18 : 0.08}"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="${t.accent2}" stop-opacity="0"/><stop offset=".5" stop-color="${t.accent2}"/><stop offset="1" stop-color="${t.accent2}" stop-opacity="0"/></linearGradient>
<g id="strip">${phones}</g>
${defs}
</defs>
<rect width="${W}" height="${H}" fill="url(#spot)"/>
<g mask="url(#edges)"><g class="track"><use href="#strip"/><use href="#strip" x="${strip}"/></g></g>
${brackets(t, cx - pw / 2 - 16, top - 14, pw + 32, ph + 28, 16, t.accent2)}
<g transform="translate(${cx - pw / 2 - 12} ${top})"><rect class="scan" x="0" y="0" width="${pw + 24}" height="2" fill="url(#beam)"/></g>
<g transform="translate(${cx - 50} 8)"><circle cx="5" cy="5" r="4.5" fill="#ff4d6d" class="rec"/><text x="16" y="9.5" class="mono" font-size="11" letter-spacing="1.6" fill="${t.muted}">LIVE BUILDS</text></g>
`
  return wrap(W, H, body, style)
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
