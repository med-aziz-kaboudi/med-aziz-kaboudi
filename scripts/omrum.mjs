// The Ömrüm card: the two little moons of version 2.0 in a phone that stands
// in their clouds, at night for the dark theme and at sunrise for the light one.
//
// Shapes, colours and proportions follow the app's own painters, so the card
// looks like the app. Every animation is a CSS keyframe on a group that is
// drawn around its own origin, and the resting state is a finished picture:
// with reduced motion you see a good still, not an empty stage.
//
// The words on the phone are outlines (omrum-type.json, set in Poppins),
// because an SVG used as an image cannot load a font.

import { readFileSync } from 'node:fs'

const TYPE = JSON.parse(readFileSync(new URL('./omrum-type.json', import.meta.url)))
const f = (n) => Number(n.toFixed(2))
const { sin, cos, PI } = Math

const ROSE = { id: 'ro', light: '#ffc2d6', base: '#f0608f', deep: '#8e2257', rim: '#ffb38f' }
const VIOLET = { id: 'vi', light: '#dcd5ff', base: '#8e7cff', deep: '#40309e', rim: '#8fd0ff' }
const INK = '#2a1638'

// Hearts that leave the phone: where to, how big, and how late.
const LOOSE = [[-66, -26, 5, 0], [-44, 22, 3.6, 2], [-98, 14, 6.5, 3.9], [-52, -58, 4, 5.7]]

const SKY = {
  dark: {
    card: ['#1b1533', '#321b45', '#4a2048'], screen: ['#3a1b42', '#4a2048', '#171024'],
    title: ['#ffd3e0', '#ffe9c7', '#d9d2ff'], text: '#f6effc', muted: '#c3b5d6', live: '#ff9dbd', here: '#7be0a6',
    puff: ['#e6d6ff', '#b195e6', '#8566c6'], chip: '#ffffff', chipA: 0.1, edge: '#5b4a7d', warm: '#ff9cc0',
  },
  light: {
    card: ['#dcd6ff', '#ffdce4', '#fff2e4'], screen: ['#f3cfea', '#ffd5dd', '#fff4e6'],
    title: ['#db4a80', '#b455b4', '#6c58dc'], text: '#2b2140', muted: '#675a7c', live: '#b8326a', here: '#15804a',
    puff: ['#ffffff', '#fff3fa', '#e4cff3'], chip: '#6b4a86', chipA: 0.13, edge: '#c9b4dc', warm: '#ffd9a8',
  },
}

/* ------------------------------------------------------------- small parts */

const radial = (id, cx, cy, r, stops) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stopList(stops)}</radialGradient>`
const linear = (id, x1, y1, x2, y2, stops, box) =>
  `<linearGradient id="${id}"${box ? '' : ' gradientUnits="userSpaceOnUse"'} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopList(stops)}</linearGradient>`
const stopList = (stops) =>
  stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')
const glow = (id, color, a) => radial(id, 0, 0, 100, [[0, color, a], [0.45, color, f(a * 0.35)], [1, color, 0]])

const at = (x, y, s, inner, cls = '', style = '') =>
  `<g transform="translate(${f(x)} ${f(y)})">${cls ? `<g class="${cls}"${style ? ` style="${style}"` : ''}>` : ''}<g transform="scale(${f(s)})">${inner}</g>${cls ? '</g>' : ''}</g>`

/** One outlined word. x is its left edge, its middle or its right edge. */
function word(key, x, y, size, fill, anchor = 'middle') {
  const t = TYPE[key], s = size / 1000
  const dx = anchor === 'middle' ? (t.w * s) / 2 : anchor === 'end' ? t.w * s : 0
  return `<path transform="translate(${f(x - dx)} ${f(y)}) scale(${s})" d="${t.d}" fill="${fill}"/>`
}

const heartD = (r) => {
  const p = []
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * 2 * PI, s = sin(a)
    p.push(`${f(s * s * s * r)} ${f((-(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16) * r)}`)
  }
  return `M${p.join('L')}Z`
}
const starD = (r) =>
  `M${Array.from({ length: 10 }, (_, i) => {
    const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.52 : r
    return `${f(cos(a) * q)} ${f(sin(a) * q)}`
  }).join('L')}Z`

// All of these are drawn 100 units big and scaled into place.
const heart = (k) => `<use href="#h" fill="url(#h-${k.id})"/><ellipse cx="-45" cy="-42" rx="17" ry="11" fill="#fff" fill-opacity=".7"/>`
const star = `<path d="${starD(100)}" fill="url(#st)" stroke="url(#st)" stroke-width="30" stroke-linejoin="round"/>`
const puff = (x, y, r) => `<use href="#pf" transform="translate(${f(x)} ${f(y)}) scale(${f(r / 100)})"/>`

function partDefs(p) {
  const buddy = (k) => `
${radial(`b-${k.id}`, -38, -46, 162, [[0, k.light], [0.46, k.base], [1, k.deep]])}
${radial(`r-${k.id}`, -30, -34, 146, [[0.72, k.rim, 0], [1, k.rim, 0.62]])}
${radial(`h-${k.id}`, -35, -45, 170, [[0, k.light], [0.42, k.base], [1, k.deep]])}
${radial(`hand-${k.id}`, -40, -50, 190, [[0, k.light], [0.55, k.base], [1, k.deep]])}
${glow(`g-${k.id}`, k.base, 0.42)}`
  return `${buddy(ROSE)}${buddy(VIOLET)}
${radial('st', -30, -30, 150, [[0, '#fff4d2'], [1, '#ffc04a']])}
${radial('pfg', -30, -60, 165, [[0, p.puff[0]], [0.42, p.puff[1]], [1, p.puff[2]]])}
${linear('ehb', 0, -100, 0, 100, [[0, '#ff5c7f'], [1, '#c4123f']])}
<path id="h" d="${heartD(100)}"/><circle id="pf" r="100" fill="url(#pfg)"/>`
}

/* ---------------------------------------------------------- the two moons */

/** Points on the sphere, so the face turns instead of sliding. */
function on(look, ax, ay) {
  const yaw = look[0] * 0.5, pitch = look[1] * 0.42
  return [sin(ax + yaw) * cos(ay + pitch) * 100, sin(ay + pitch) * 100, Math.max(0.2, cos(ax + yaw))]
}
const curve = (x, y, w, up) => `M${f(x - w)} ${f(y)}Q${f(x)} ${f(y + up)} ${f(x + w)} ${f(y)}`
const line = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`

const eyes = (look, draw) => [-1, 1].map((s) => draw(...on(look, s * 0.36, 0.06))).join('')
const eyesLaugh = (look) => eyes(look, (x, y, w) => line(curve(x, y + 4, 12 * w, -15), 7.5))
const eyesOpen = (look) => eyes(look, (x, y, w) =>
  `<g transform="translate(${f(x)} ${f(y)})"><g class="blink"><ellipse rx="${f(10 * w)}" ry="15.5" fill="${INK}"/><circle cx="-3" cy="-7" r="5" fill="#fff"/><circle cx="3.5" cy="6" r="2.4" fill="#fff" fill-opacity=".67"/></g></g>`)
const eyesLove = (look) => eyes(look, (x, y, w) =>
  `<g transform="translate(${f(x)} ${f(y)})"><g class="beat"><g transform="scale(${f(w * 0.21)} .21)"><use href="#h" fill="url(#ehb)"/><ellipse cx="-42" cy="-40" rx="22" ry="16" fill="#fff" fill-opacity=".9"/></g></g></g>`)
function mouthOpen(look, grin) {
  const [x, y, mw] = on(look, 0, 0.34)
  const w = (grin ? 25 : 16) * mw, deep = grin ? 52 : 28, top = grin ? 7 : 0
  const id = grin ? 'mg' : 'mo'
  const d = `M${f(x - w)} ${f(y - 2)}Q${f(x)} ${f(y + deep)} ${f(x + w)} ${f(y - 2)}Q${f(x)} ${f(y + top)} ${f(x - w)} ${f(y - 2)}Z`
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#7a1b45"/>${grin ? `<ellipse cx="${f(x)}" cy="${f(y + 25)}" rx="${f(w * 0.65)}" ry="10" fill="#ff8fb0" clip-path="url(#${id})"/>` : ''}`
}
function smile(look) {
  const [x, y, mw] = on(look, 0, 0.34)
  return line(curve(x, y, 12 * mw, 10), 5.5)
}
const hand = (k, x, y, r, cls = '') =>
  `<g transform="translate(${x} ${y})"><g class="${cls}"><circle cy="3" r="${r}" fill="${k.deep}" fill-opacity=".35"/><g transform="scale(${r / 100})"><circle r="100" fill="url(#hand-${k.id})"/></g></g></g>`

/** A lit sphere with a sprout and a face, 100 units in radius. */
function buddy(k, look, tilt, face) {
  const tx = 14 + look[0] * 16
  const cheeks = [-1, 1].map((s) => {
    const [x, y, w] = on(look, s * 0.66, 0.3)
    return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(15 * w)}" ry="8.5" fill="#ff7fa8" fill-opacity=".62"/>`
  }).join('')
  return `<g transform="scale(2.1)"><circle r="100" fill="url(#g-${k.id})"/></g><g transform="rotate(${tilt})">
<g class="sway"><path d="M0 -90Q-4 -116 ${tx} -136" fill="none" stroke="${k === ROSE ? '#ce4a7b' : '#735fdd'}" stroke-width="8" stroke-linecap="round"/><g transform="translate(${tx} -137) scale(${k === ROSE ? 0.23 : 0.23})">${k === ROSE ? heart(ROSE) : star}</g></g>
<circle r="100" fill="url(#b-${k.id})"/><circle r="100" fill="url(#r-${k.id})"/>
<ellipse rx="23" ry="12" transform="translate(-42 -52) rotate(-34)" fill="#fff" fill-opacity=".82"/>
${cheeks}${face}</g>`
}

const roseMoon = () => {
  const look = [0.42, 0.02]
  return buddy(ROSE, look, 5, eyesLaugh(look) + mouthOpen(look, true)) + hand(ROSE, -100, -40, 17, 'wave') + hand(ROSE, 100, -40, 17, 'wave2')
}
const violetMoon = () => {
  const look = [-0.36, 0.02]
  return buddy(VIOLET, look, -5, `<g class="calm" transform="scale(0)">${eyesOpen(look)}${smile(look)}</g><g class="love">${eyesLove(look)}${mouthOpen(look, false)}</g>`)
    + `<g transform="translate(0 84)"><g class="beat"><g transform="scale(.34)">${heart(ROSE)}</g></g></g>` + hand(VIOLET, -36, 84, 15) + hand(VIOLET, 36, 84, 15)
}

/* --------------------------------------------------------------- the fire */

/** The days in a row: the app's own flame, a week old, with its face. */
function flame() {
  const shape = (r, h, lean, left, right, sway) => {
    const p = [`M0 0C${f(-r * 0.62)} 0 ${f(-r * 1.04)} ${f(-r * 0.42)} ${f(-r * 1.02)} ${f(-r * 0.98)}`]
    const c = (...n) => p.push(`C${n.map(f).join(' ')}`)
    if (left) {
      const x = -r * 1.08 + sway, y = -r * 1.04 - h * 0.38 * left
      c(-r * 1.02, -r * 1.42, -r * 0.88 + sway * 0.4, y + h * 0.15, x, y)
      c(-r * 0.72 + sway * 0.6, y + h * 0.03, -r * 0.64, y + h * 0.18, -r * 0.5, y + h * 0.18)
      c(-r * 0.3, y + h * 0.17, -r * 0.5 + lean * 0.4, -h * 0.76, lean, -h)
    } else c(-r, -r * 1.65, -r * 0.34 + lean * 0.2, -h * 0.72, lean, -h)
    if (right) {
      const x = r * 1.1 + sway, y = -r - h * 0.25 * right
      c(lean - r * 0.02, -h * 0.82, r * 0.72, -h * 0.74, r * 0.52, y + h * 0.08)
      c(r * 0.5, y + h * 0.15, r * 0.78 + sway * 0.5, y + h * 0.1, x, y)
      c(r * 0.92 + sway * 0.4, y + h * 0.13, r * 1.04, -r * 1.25, r * 1.02, -r * 0.92)
    } else c(lean - r * 0.02, -h * 0.8, r * 1.04, -r * 1.75, r * 1.02, -r * 0.96)
    c(r, -r * 0.4, r * 0.62, 0, 0, 0)
    return p.join('') + 'Z'
  }
  const r = 29, h = 85
  return {
    defs: `${linear('f1', 6, -h, 0, 0, [[0, '#ff4f8b'], [0.55, '#ff5a5f'], [1, '#e0336f']])}${linear('f2', 0, -63, 0, 0, [[0, '#ff8a3d'], [1, '#ffc23e']])}${radial('f3', -3, -25, 28, [[0, '#fffdf0'], [0.5, '#fff0b0'], [1, '#ffc23e']])}${linear('f4', 35, -70, 23, -20, [[0, '#b8a3ff'], [0.5, '#9a7dff'], [1, '#7a63dd']])}`,
    body: `<path d="M3 -14L27 -18C41 -35 26 -50 35 -70C20 -64 13 -55 10 -38Z" fill="url(#f4)" stroke="url(#f4)" stroke-width="3" stroke-linejoin="round"/>
<path d="${shape(r, h, 6, 0.92, 0.95, 0)}" fill="url(#f1)" stroke="url(#f1)" stroke-width="3.4" stroke-linejoin="round"/>
<g class="lick"><path transform="translate(0 -2)" d="${shape(r * 0.8, h * 0.74, 5, 0.64, 0, 0)}" fill="url(#f2)"/></g>
<path transform="translate(0 -4)" d="${shape(r * 0.62, h * 0.5, 3, 0, 0, 0)}" fill="url(#f3)"/>
<g fill="#4a1633"><ellipse cx="-9" cy="-24" rx="3.2" ry="5"/><ellipse cx="9" cy="-24" rx="3.2" ry="5"/></g><circle cx="-10" cy="-26" r="1.8" fill="#fff"/><circle cx="8" cy="-26" r="1.8" fill="#fff"/><path d="M-4.6 -17.4Q0 -16 4.6 -17.4Q4 -9.5 0 -9.5Q-4 -9.5 -4.6 -17.4Z" fill="#9c1f4b"/>`,
  }
}

/* ------------------------------------------------------------- sky lights */

function moonBall() {
  const craters = [[0.2, -0.35, 0.17], [1.1, 0.25, 0.22], [5, -0.2, 0.23], [5.7, 0.45, 0.14], [0.7, 0.62, 0.11], [4.7, 0.6, 0.12], [1.6, -0.6, 0.12]]
  return `<g transform="scale(2.4)"><circle r="100" fill="url(#mg1)"/></g><circle r="100" fill="url(#m1)"/><g clip-path="url(#mc)">${craters.map(([lon, lat, s]) => {
    const z = cos(lon) * cos(lat)
    if (z < 0.06) return ''
    const x = sin(lon) * cos(lat) * 100, y = sin(lat) * 100
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f((Math.atan2(y, x) * 180) / PI)}) scale(${f(z)} 1)"><circle r="${s * 100}" fill="#b9785f" fill-opacity="${f(0.36 * z)}"/><circle cx="${f(s * 10)}" cy="${f(s * 12)}" r="${s * 80}" fill="#ffeacb" fill-opacity="${f(0.3 * z)}"/></g>`
  }).join('')}<circle r="100" fill="url(#m2)"/></g>`
}
const sunBall = () =>
  `<g transform="scale(2.3)"><circle r="100" fill="url(#mg1)"/></g><g class="rays" stroke="#ffa94f" stroke-width="11" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => {
    const a = (i * PI) / 6
    return `<line x1="${f(cos(a) * 122)}" y1="${f(sin(a) * 122)}" x2="${f(cos(a) * (i % 2 ? 142 : 150))}" y2="${f(sin(a) * (i % 2 ? 142 : 150))}"/>`
  }).join('')}</g><circle r="100" fill="url(#m1)"/><ellipse rx="20" ry="9" transform="translate(-40 -52) rotate(-34)" fill="#fff" fill-opacity=".75"/>`

const farCloud = (x, y, r, dur, delay) => at(x, y, r / 100,
  '<path d="M-95 38a21 21 0 0 1 0 -40 34 34 0 0 1 50 -22 46 46 0 0 1 84 -2 32 32 0 0 1 42 28 19 19 0 0 1 8 36Z" fill="url(#fc)"/>', 'drift', `animation-duration:${dur}s;animation-delay:-${delay}s`)

/* --------------------------------------------------------------- the card */

export function omrumCard(t, p, { wrap, esc, rng, logo }) {
  const W = 600, H = 340, dark = t.name === 'dark', c = SKY[t.name]
  const per = 2 * (W - 2 + H - 2)
  const rand = rng(21)

  // The phone. Its screen is 170 wide and everything on it is placed from its
  // top left corner.
  const P = { x: 396, y: 17, w: 180, h: 316 }, S = { w: 168, h: 304, r: 25 }
  const cx = S.w / 2, rose = [cx - 30.5, 148], violet = [cx + 30.5, 148], R = 26
  const fire = flame()

  const cloudBack = (x, y, w) => [[-0.74, 0.1, 0.3], [0.74, 0.11, 0.29], [-0.36, -0.02, 0.37], [0.38, 0, 0.36]].map(([a, b, r]) => puff(x + a * w, y + b * w, r * w)).join('')
  const cloudFront = (x, y, w) => [[-0.5, 0.2, 0.27], [0.52, 0.21, 0.26], [0, 0.2, 0.34]].map(([a, b, r]) => puff(x + a * w, y + b * w, r * w)).join('')
  const cw = R * 1.3, cy = rose[1] + R * 1.04

  // Stars stay away from [keep], a box with words in it.
  const sparkle = (n, w, h, max, keep = [0, 0, 0, 0]) => Array.from({ length: n }, () => {
    const a = f(0.35 + rand() * 0.6), x = rand() * w, y = rand() * h
    if (x > keep[0] && y > keep[1] && x < keep[2] && y < keep[3]) return ''
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.4 + rand() * max)}" fill="${dark ? '#ffe9c7' : '#fff'}" opacity="${a}" class="tw" style="animation-delay:-${f(rand() * 6)}s;animation-duration:${f(2.6 + rand() * 3)}s"/>`
  }).join('')

  const stickers = [
    '<path d="M50 85C23 65 11 47 11 33 11 20 21 11 33 11c8 0 14 5 17 12 3-7 9-12 17-12 12 0 22 9 22 22 0 14-12 32-39 52Z" fill="url(#pill)"/><ellipse cx="35" cy="31" rx="9" ry="5.5" fill="#fff" opacity=".55"/>',
    '<path d="M40 92C16 74 6 58 6 45 6 33 15 25 26 25c7 0 13 5 15 11 2-6 8-11 15-11 11 0 20 8 20 20 0 13-12 29-36 47Z" fill="#8e7cff"/><path d="M66 70C46 55 38 42 38 31c0-10 8-17 17-17 6 0 11 4 13 10 2-6 7-10 13-10 9 0 17 7 17 17 0 11-12 24-32 39Z" fill="#f0608f"/>',
    '<path d="M40 58C44 52 44 48 40 42 32 31 14 33 14 50 14 67 32 69 40 58 44 64 56 64 60 58 68 69 86 67 86 50 86 33 68 31 60 42 56 48 56 52 60 58" fill="none" stroke="#f0608f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    `<path d="M66 14C44 14 26 32 26 54c0 22 18 38 40 38C53 84 45 70 45 54c0-16 8-30 21-40Z" fill="${dark ? '#ffe9c7' : '#ffc861'}"/><circle cx="74" cy="30" r="5" fill="#8e7cff"/><circle cx="82" cy="50" r="4" fill="#f0608f"/>`,
    '<g fill="#f0608f"><ellipse cx="50" cy="26" rx="13" ry="18"/><ellipse cx="50" cy="74" rx="13" ry="18"/><ellipse cx="26" cy="50" rx="18" ry="13"/><ellipse cx="74" cy="50" rx="18" ry="13"/></g><circle cx="50" cy="50" r="13" fill="#ffe9c7"/>',
    '<path d="M48 50 22 32c-6-4-10 2-10 12s4 16 10 12ZM52 50l26-18c6-4 10 2 10 12s-4 16-10 12Z" fill="#8e7cff"/><path d="M44 56 36 80M56 56l8 24" stroke="#8e7cff" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="50" r="9" fill="#f0608f"/>',
  ].map((s, i) => `<g transform="translate(${f(12 + i * 25.2)} 259)"><g class="pop" style="animation-delay:${f(i * 0.16)}s"><g transform="scale(.18)">${s}</g></g></g>`).join('')

  // Hearts that rise beside them and leave the glass. The base transform is
  // where each one rests when nothing moves.
  const loose = LOOSE.map(([dx, dy, r, d], i) =>
    `<g transform="translate(${P.x + 26} ${P.y + 132})"><g class="up up${i}" transform="translate(${dx} ${dy})" style="animation-delay:-${d}s">${at(0, 0, r / 100, heart(i % 2 ? VIOLET : ROSE))}</g></g>`).join('')
  const upCss = LOOSE.map(([x, y], i) =>
    `.up${i}{animation-name:up${i}}@keyframes up${i}{0%{transform:translate(0,0) scale(.2);opacity:0}12%{opacity:1}55%{transform:translate(${f(x * 0.62)}px,${f(y * 0.6)}px) scale(1) rotate(${i % 2 ? 12 : -12}deg);opacity:1}100%{transform:translate(${x}px,${y - 14}px) scale(.8) rotate(${i % 2 ? -14 : 14}deg);opacity:0}}`).join('')

  const burst = Array.from({ length: 7 }, (_, i) => {
    const a = -PI * (0.08 + 0.14 * i), d = 26 + (i % 3) * 7
    return { x: f(cos(a) * d), y: f(sin(a) * d), svg: `<g class="bu bu${i}" opacity="0"><g transform="scale(${f(0.026 + (i % 3) * 0.009)})">${heart(i % 2 ? VIOLET : ROSE)}</g></g>` }
  })
  const burstCss = burst.map((b, i) => `.bu${i}{animation-name:bu${i}}@keyframes bu${i}{0%,23%{transform:none;opacity:0}24%{transform:none;opacity:1}33%{transform:translate(${b.x}px,${b.y}px);opacity:1}42%,100%{transform:translate(${b.x}px,${f(b.y + 14)}px);opacity:0}}`).join('')

  const gap = violet[0] - rose[0]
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
@keyframes tw{from{opacity:.12}to{opacity:.95}}
.drift{animation:drift 30s ease-in-out infinite alternate}
@keyframes drift{from{transform:translateX(-14px)}to{transform:translateX(26px)}}
.rays{animation:rays 60s linear infinite}
@keyframes rays{to{transform:rotate(360deg)}}
.bob,.bob2{animation:bob 2.6s ease-in-out infinite alternate}
.bob2{animation-delay:-1.2s}
@keyframes bob{from{transform:translateY(1.6px)}to{transform:translateY(-1.8px)}}
.sway{animation:sway 2.9s ease-in-out infinite alternate}
@keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
.wave,.wave2{animation:wave .75s ease-in-out infinite alternate}
.wave2{animation-delay:-.75s}
@keyframes wave{from{transform:translateY(8px)}to{transform:translateY(-9px)}}
.beat{animation:beat 1.2s ease-in-out infinite}
@keyframes beat{0%,55%,100%{transform:none}22%{transform:scale(1.14)}}
.blink{animation:blink 3.4s linear infinite}
@keyframes blink{0%,92%,100%{transform:none}96%{transform:scaleY(.08)}}
.fire{animation:fire 1.1s ease-in-out infinite alternate}
@keyframes fire{from{transform:scale(1.03,.95) skewX(2deg)}to{transform:scale(.97,1.06) skewX(-3deg)}}
.lick{animation:fire .7s ease-in-out infinite alternate-reverse}
.calm,.love,.hop,.press,.ring,.fx,.fy,.bu,.pop,.shine{animation-duration:9s;animation-iteration-count:infinite}
.calm{animation-name:calm}.love{animation-name:love}
@keyframes calm{0%,23.8%{transform:none}24%,78.6%{transform:scale(0)}78.8%,100%{transform:none}}
@keyframes love{0%,23.8%{transform:scale(0)}24%,78.6%{transform:none}78.8%,100%{transform:scale(0)}}
.hop{animation-name:hop}
@keyframes hop{0%,23%{transform:none}24.5%{transform:scale(1.06,.93)}28%{transform:translateY(-9px) scale(.97,1.04)}31.5%{transform:scale(1.06,.94)}34.5%{transform:translateY(-4px)}37%,100%{transform:none}}
.press{animation-name:press}
@keyframes press{0%,6%{transform:none}8%{transform:scale(.95)}11%,100%{transform:none}}
.ring{animation-name:ring}
@keyframes ring{0%,7.5%{transform:none;opacity:0}8%{opacity:.8}17%{transform:scale(1.07,1.4);opacity:0}100%{opacity:0}}
.fx{animation-name:fx;animation-timing-function:linear}
.fy{animation-name:fy}
@keyframes fx{0%,10%{transform:none;opacity:0}11.5%{opacity:1}23.5%{transform:translateX(${gap}px);opacity:1}24%,100%{transform:translateX(${gap}px);opacity:0}}
@keyframes fy{0%,10%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.5,1)}17%{transform:translateY(-23px);animation-timing-function:cubic-bezier(.5,0,.8,.3)}24%,100%{transform:translateY(-4px)}}
.pop{animation-name:pop}
@keyframes pop{0%,40%{transform:none}42%{transform:translateY(-3px)}44.5%,100%{transform:none}}
.shine{animation-name:shine;animation-timing-function:ease-in-out}
@keyframes shine{0%,48%{transform:translateX(-70px)}66%,100%{transform:translateX(210px)}}
.up{animation-duration:7.4s;animation-timing-function:ease-out;animation-iteration-count:infinite}
${upCss}${burstCss}
${dark ? `.shoot{animation:shoot 10s linear infinite}
@keyframes shoot{0%,52%{transform:translate(0,0);opacity:0}54%{opacity:1}61%,100%{transform:translate(190px,62px);opacity:0}}` : ''}
`

  const ball = dark
    ? `${radial('m1', -45, -50, 210, [[0, '#fff8e8'], [0.38, '#ffe3b8'], [0.72, '#e0a77e'], [1, '#6b3f5e']])}${radial('m2', -55, -55, 260, [[0.58, '#0e0b1b', 0], [1, '#0e0b1b', 0.72]])}${glow('mg1', '#ffe9c7', 0.34)}<clipPath id="mc"><circle r="100"/></clipPath>`
    : `${radial('m1', -42, -48, 224, [[0, '#fffbe3'], [0.4, '#ffdc85'], [0.78, '#ffa95f'], [1, '#f2708a']])}${glow('mg1', '#ffb46b', 0.5)}${linear('fc', 0, -60, 0, 40, [[0, '#fff', 0.95], [1, '#f3e4ff', 0.5]])}`

  const pillY = 219, pillH = 27
  const screen = `
<rect width="${S.w}" height="${S.h}" fill="url(#scr)"/>
<g transform="translate(30 120) scale(1.2)"><circle r="100" fill="url(#gr)"/></g><g transform="translate(140 170) scale(1.2)"><circle r="100" fill="url(#gv)"/></g>
${sparkle(dark ? 46 : 26, S.w, 212, 0.75, [40, 54, 128, 100])}
${dark ? '' : `${farCloud(24, 92, 20, 22, 4)}${farCloud(158, 104, 26, 28, 15)}`}
${word('time', 21, 16.5, 8, c.text)}
<g fill="${c.text}" transform="translate(-5 0)"><rect x="140" y="13" width="2" height="3.5" rx=".8"/><rect x="143" y="11.6" width="2" height="4.9" rx=".8"/><rect x="146" y="10" width="2" height="6.5" rx=".8"/><rect x="151" y="10.4" width="11" height="6" rx="1.8" opacity=".9"/></g>
${word('brand', 11, 41, 14.5, 'url(#ttl2)', 'start')}
<rect x="92" y="26.5" width="42" height="21" rx="10.5" fill="${c.chip}" fill-opacity="${c.chipA}"/><rect x="138" y="26.5" width="21" height="21" rx="10.5" fill="${c.chip}" fill-opacity="${c.chipA}"/>
${at(106, 45.4, 0.205, fire.body, 'fire')}
${word('streak', 123, 41, 10.5, c.text)}
<g transform="translate(148.5 37)"><rect x="-5.6" y="-5.4" width="5" height="5" rx="1.6" fill="#8e7cff"/><g transform="translate(3.2 -2.6) scale(.029)"><use href="#h" fill="#f0608f"/></g><circle cx="-3.1" cy="3" r="2.5" fill="#ffc04a"/><rect x=".8" y=".6" width="5" height="5" rx="1.6" fill="#f0608f"/></g>
${word('days', cx, 84, 33, 'url(#ttl)')}
${word('together', cx, 97, 8.6, c.muted)}
<g transform="translate(${cx} ${rose[1]}) scale(.86)"><circle r="100" fill="url(#gw)"/></g>
<g class="bob">${cloudBack(rose[0], cy, cw)}</g><g class="bob2">${cloudBack(violet[0], cy, cw)}</g>
<g class="bob">${puff(cx, rose[1] + R * 1.3, R * 0.36)}</g>
<g class="bob2">${at(violet[0], violet[1], R / 100, violetMoon(), 'hop')}${cloudFront(violet[0], cy, cw)}</g>
<g class="bob">${at(rose[0], rose[1], R / 100, roseMoon())}${cloudFront(rose[0], cy, cw)}</g>
<g transform="translate(${violet[0]} ${violet[1] - 22})">${burst.map((b) => b.svg).join('')}</g>
<g transform="translate(${rose[0]} ${rose[1] - 24})"><g class="fx" opacity="0"><g class="fy"><g transform="scale(.09)">${heart(ROSE)}</g></g></g></g>
${word('me', rose[0] - 4, 202, 10.4, c.text)}${word('mood', rose[0] - 4, 212, 7.6, c.muted)}
${word('them', violet[0] + 4, 202, 10.4, c.text)}${word('here', violet[0] + 4, 212, 7.6, c.here)}
<g transform="translate(${cx} ${pillY + pillH / 2})"><g class="ring" opacity="0"><rect x="-76" y="${-pillH / 2}" width="152" height="${pillH}" rx="${pillH / 2}" fill="none" stroke="${dark ? '#ff9cc0' : '#f0608f'}" stroke-width="1.6"/></g><g class="press">
<rect x="-74" y="${-pillH / 2 + 3}" width="148" height="${pillH}" rx="${pillH / 2}" fill="#f0608f" fill-opacity=".28"/>
<rect x="-76" y="${-pillH / 2}" width="152" height="${pillH}" rx="${pillH / 2}" fill="url(#pill)"/><rect x="-76" y="${-pillH / 2}" width="152" height="${pillH}" rx="${pillH / 2}" fill="url(#glass)"/>
<g clip-path="url(#pc)"><g class="shine"><path d="M-84 -20h26l-14 40h-26Z" fill="#fff" fill-opacity=".26"/></g></g>
<g transform="translate(-53 .4) scale(.05)"><use href="#h" fill="#fff"/></g>${word('nudge', 6, 3.6, 10.6, '#fff')}</g></g>
${stickers}
<rect x="8" y="285" width="152" height="60" rx="13" fill="${dark ? '#8e7cff' : '#fff'}" fill-opacity="${dark ? 0.2 : 0.85}" stroke="#fff" stroke-opacity=".16"/>`

  const body = `
<defs>
${partDefs(c)}${fire.defs}${ball}
${linear('sky', 0, 0, 0, H, [[0, c.card[0]], [0.55, c.card[1]], [1, c.card[2]]])}
${linear('scr', 0, 0, 0, S.h, [[0, c.screen[0]], [0.48, c.screen[1]], [1, c.screen[2]]])}
${linear('ttl', 0, 0, 1, 0, c.title.map((x, i) => [i / 2, x]), true)}${linear('ttl2', 0, 0, 1, 0, c.title.map((x, i) => [i / 2, x]), true)}
${linear('pill', 0, 0, 1, 0, [[0, '#f0608f'], [1, '#8e7cff']], true)}${linear('glass', 0, 0, 0, 1, [[0, '#fff', 0.34], [0.5, '#fff', 0], [1, '#2a1638', 0.14]], true)}
${linear('br', 0, 0, 1, 0, [[0, '#f0608f'], [1, '#8e7cff']], true)}
${linear('body', 0, 0, 1, 1, [[0, dark ? '#8b7ab0' : '#ffffff'], [0.3, dark ? '#2c2142' : '#cbbbe0'], [1, dark ? '#4a3a6b' : '#9d8abb']], true)}
${glow('gr', '#f0608f', dark ? 0.34 : 0.22)}${glow('gv', '#8e7cff', dark ? 0.34 : 0.2)}${glow('gw', c.warm, dark ? 0.46 : 0.6)}
<clipPath id="card"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22"/></clipPath>
<clipPath id="lg"><rect x="34" y="32" width="64" height="64" rx="15"/></clipPath>
<clipPath id="sc"><rect width="${S.w}" height="${S.h}" rx="${S.r}"/></clipPath>
<clipPath id="pc"><rect x="-76" y="${-pillH / 2}" width="152" height="${pillH}" rx="${pillH / 2}"/></clipPath>
${dark ? linear('trail', 0, 0, 34, 11, [[0, '#ffe9c7', 0], [1, '#ffe9c7', 0.95]]) : ''}
</defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<g transform="translate(470 150) scale(3)"><circle r="100" fill="url(#gr)"/></g><g transform="translate(150 20) scale(2.6)"><circle r="100" fill="url(#gv)"/></g>
${sparkle(dark ? 90 : 34, W, 330, 1, [28, 26, 232, 330])}
${dark ? '<g transform="translate(130 18)"><g class="shoot" opacity="0"><path d="M0 0L34 11" stroke="url(#trail)" stroke-width="1.8" stroke-linecap="round"/></g></g>' : `${farCloud(236, 74, 34, 34, 6)}${farCloud(352, 184, 30, 40, 22)}`}
${at(336, 72, 0.25, dark ? moonBall() : sunBall())}
${[[368, 356, 32], [404, 342, 34], [452, 338, 40], [520, 338, 38], [578, 334, 42], [612, 318, 34]].map((q) => puff(...q)).join('')}
<g class="float">
<rect x="${P.x - 3}" y="${P.y + 3}" width="${P.w}" height="${P.h}" rx="32" fill="#1a0f2c" fill-opacity="${dark ? 0.6 : 0.2}"/>
<rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="31" fill="url(#body)"/><rect x="${P.x + 1.6}" y="${P.y + 1.6}" width="${P.w - 3.2}" height="${P.h - 3.2}" rx="29.4" fill="#0d0918"/>
<g transform="translate(${P.x + 6} ${P.y + 6})"><g clip-path="url(#sc)">${screen}</g><rect x="${cx - 23}" y="6" width="46" height="13" rx="6.5" fill="#0d0918"/></g>
</g>
${loose}
${[[398, 360, 28], [426, 356, 34], [478, 358, 38], [536, 356, 36], [590, 348, 38]].map((q) => puff(...q)).join('')}
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="none" stroke="${c.edge}"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22" fill="none" stroke="url(#br)" stroke-width="2" stroke-dasharray="160 ${per - 160}" class="run"/>
<g class="in">
<image href="${logo}" x="34" y="32" width="64" height="64" clip-path="url(#lg)"/><rect x="34.5" y="32.5" width="63" height="63" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".28"/>
<text x="34" y="150" font-size="40" font-weight="800" letter-spacing="-1.2" fill="url(#ttl)">${esc(p.name)}</text>
${p.lines.map((l, i) => `<text x="34" y="${186 + i * 26}" font-size="19" fill="${c.text}">${esc(l)}</text>`).join('\n')}
<g transform="translate(34 252)"><rect width="214" height="30" rx="15" fill="${c.live}" fill-opacity=".14" stroke="${c.live}" stroke-opacity=".55"/><circle cx="18" cy="15" r="4.5" fill="${c.live}"/><circle cx="18" cy="15" r="4.5" fill="${c.live}" class="live"/><text x="32" y="20" class="mono" font-size="11.5" letter-spacing="1.4" fill="${c.live}">LIVE · iOS &amp; ANDROID</text></g>
<text x="262" y="272" font-size="14" font-weight="600" fill="${c.muted}">${esc(p.site)} ↗</text>
<text x="34" y="314" class="mono" font-size="11.2" fill="${c.muted}">${esc(p.stack)}</text>
</g>
`
  return wrap(W, H, body, style)
}
