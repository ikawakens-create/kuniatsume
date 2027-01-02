// 壁紙と 床の もよう。本物の絵（items/）が あれば それを、なければ ここの 仮の もようを くりかえす
// 1まい = 40x40。[もよう, 地の色, 色1, 色2, 色3]
import { crystal } from './crystal.js';
import { railPath, railAt, LAP } from './kisha.js';
import { moriFloor } from './mori.js';
import { savannaFloor } from './savanna.js';
import { ribbonFloor } from './show.js';
import { SCENE_W, SCENE_H, SCENES, OVER } from './scene.js';
const T = {
  wall_00: ['dotstripe', '#fdf0dc', '#fbe7cb', '#f3c9a2'],
  wall_01: ['plaster', '#fbf5ea', '#efe5d3'], wall_02: ['dots', '#fbd3dc', '#ffffff'], wall_03: ['stripe', '#ffffff', '#bfe8d6', '#8fd3b8'],
  wall_04: ['cloud', '#bfe2fb', '#ffffff'], wall_05: ['plank', '#ecd0a3', '#d9b27c'], wall_06: ['brick', '#e9d3c4', '#c9705c', '#b95f4d'],
  wall_07: ['shoji', '#fffaf0', '#c39a6b'], wall_08: ['flower', '#fff8ef', '#e0605a', '#4f86b8', '#f0b94a'], wall_09: ['tile', '#f7fbff', '#3f78bd', '#8fb5e0'],
  wall_10: ['star8', '#f3ead6', '#2f8f8a', '#d9823b', '#2f5f9e'], wall_11: ['stripe', '#f8f4ea', '#a9c9dc', '#d9b968'], wall_12: ['swirl', '#c8423c', '#f2c55c'],
  wall_13: ['zigzag', '#f0a03c', '#2f6f6a', '#c8423c', '#fff1cf'], wall_14: ['leaf', '#cfe9c4', '#4f9d62', '#2f7f56'], wall_15: ['fish', '#8fd0ea', '#ffd05e', '#ff8f73'],
  wall_16: ['star', '#2f3568', '#ffe28a', '#ffffff', '#e79a7a'], wall_17: ['map', '#f1dfba', '#c9a56e'], wall_18: ['candy', '#fff0f5', '#ff8fb0', '#7fcfe0', '#ffd05e'],
  wall_19: ['brick', '#b9b6b0', '#d3d0c9', '#c6c2ba'], wall_20: ['aurora', '#26335f', '#6fe0b0', '#a88bea'], wall_21: ['tartan', '#c94a4a', '#2f5a4a', '#f3d27a'],
  wall_22: ['maple', '#fff3e0', '#e0572e', '#f0a03c'], wall_23: ['patch', '#f7eee2', '#f0b8c0', '#b8d3e8', '#cfe0b5'], wall_24: ['check', '#fff6ee', '#e4574f', '#a5e0cf'],
  wall_25: ['fir', '#d7e6da', '#3f7a5c', '#2f5f4a'], wall_26: ['snow', '#34569a', '#ffffff', '#c7dcf6'], wall_27: ['flags', '#fff8ea', '#ef5a8f', '#2fa8a0', '#f5a623'],
  wall_28: ['mandala', '#fff0dc', '#e06a3c', '#c23b72', '#f2b33c'], wall_29: ['confetti', '#fff6d8', '#2faa62', '#3f86d9', '#f0573f'], wall_30: ['batik', '#7a4a2f', '#e2b25c', '#c98a45'],
  wall_31: ['rose', '#fff1ec', '#d8394a', '#4f8f57'], wall_32: ['cloud', '#a9cdf0', '#fff4dc'], wall_33: ['tulip', '#fbfdff', '#d6413f', '#2f63a8'],
  wall_34: ['tile', '#ffffff', '#2f5fae', '#a9c3e6'], wall_35: ['wave', '#8fd3ee', '#ffffff', '#5fb3de'], wall_36: ['nazca', '#e8c79c', '#fff4df', '#b98ad0'],
  wall_37: ['peak', '#2f3f73', '#7f9cd0', '#ffffff'], wall_38: ['flower', '#efcf7c', '#f7a9bd', '#fbd3dd', '#fff3c4'], wall_39: ['eye', '#ecc873', '#8a5a2b', '#3f8f9e'],
  wall_40: ['star8', '#eafaff', '#7fd3e6', '#e2bb5a', '#bfeaf5'],
  wall_41: ['fruit', '#fff8e6', '#f0605f', '#ffd34d', '#5fae5a'], wall_42: ['neon', '#2c2352', '#ff6fc4', '#5fe0f0', '#ffe27a'], wall_43: ['volcano', '#ffe6c4', '#b9785a', '#f2643c', '#6fb06a'],
  wall_44: ['scene', '#a9d8f2'], wall_45: ['scene', '#4a4a9c'], wall_46: ['scene', '#b4dcf1'], wall_47: ['scene', '#f4e6c8'], wall_48: ['scene', '#cfe9f6'], wall_49: ['scene', '#d9efc4'], wall_50: ['scene', '#ffe3a6'], wall_51: ['scene', '#ffb07a'], wall_52: ['scene', '#8fc4c4'],
  floor_00: ['wood', '#eec592', '#e8bb84', '#cf9a5c'],
  floor_01: ['wood', '#e3b47c', '#d9a76c', '#b98249'], floor_02: ['tatami', '#cfd79a', '#bcc583', '#4f6b3c'], floor_03: ['checker', '#fbfaf7', '#4a4650'],
  floor_04: ['carpet', '#b8403c', '#f0c98a', '#2f4f7f'], floor_05: ['marble', '#f6f5f3', '#d5d3d2'], floor_06: ['grass', '#a5d77f', '#7fbf5f'],
  floor_07: ['plaster', '#bfd9f0', '#a9c8e6'], floor_08: ['tiles', '#d98a5f', '#e8d5c0'], floor_09: ['sand', '#f3deb0', '#e0c287', '#ffffff'],
  floor_10: ['puff', '#d9ecfb', '#ffffff'], floor_11: ['wave', '#fbfaf7', '#5a5660', '#8a8690'], floor_12: ['tile', '#d98f66', '#fff3df', '#3f78bd'],
  floor_13: ['mosaic', '#efe4d2', '#c9a88a', '#9fb0b8', '#b9705c'], floor_14: ['carpet', '#c22f34', '#f2c55c', '#a3242b'], floor_15: ['star8', '#eef5ee', '#3f9d94', '#d9a53b', '#3b6fb0'],
  floor_16: ['tulip', '#eef8fa', '#d6413f', '#2f7fae'], floor_17: ['checker', '#fbf5e6', '#a9c9dc', '#d9b968'], floor_18: ['one', '#f9dcd8'],
  floor_19: ['sand', '#ecc566', '#d3a43f', '#fff0b8'], floor_20: ['hex', '#cfeaf7', '#8fb8f0', '#ffffff'],
  floor_21: ['arcade', '#2b2f5e', '#ff6fa8', '#4fd0e0', '#ffd34d'], floor_22: ['foot', '#ecd6a4', '#c9a468', '#dcc088'],
  floor_23: ['cobble', '#cdbfaa', '#e9dfcd', '#e0d4bf', '#f1e9da'],
  floor_24: ['crater', '#dfe1ea', '#c3c7d6', '#eff0f6', '#cfd2df'], floor_25: ['one', '#cfe8f5'], floor_26: ['one', '#9a673f'], floor_27: ['one', '#fff1cc'], floor_28: ['one', '#a9d57c'], floor_29: ['one', '#e8c26e'], floor_30: ['one', '#fbe3df'],
};
const at = (pts, s) => pts.map(([x, y]) => `<g transform="translate(${x},${y})">${s}</g>`).join('');
const TWO = [[10, 10], [30, 30]];
const petals = (n, r, w, l, c) => Array.from({ length: n }, (_, k) => `<ellipse cx="0" cy="${-r}" rx="${w}" ry="${l}" fill="${c}" transform="rotate(${k * 360 / n})"/>`).join('');
const star = (r, q, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n - Math.PI / 2, d = k % 2 ? q : r; return (Math.cos(a) * d).toFixed(1) + ' ' + (Math.sin(a) * d).toFixed(1); }).join('L') + 'z';
const M = {
  dotstripe: (a, b) => `<rect width="20" height="40" fill="${a}"/>` + at(TWO, `<circle r="2" fill="${b}"/>`),
  plaster: a => `<path d="M4 8q5-3 10 0M24 5q4 3 9 0M12 22q6 3 11 0M30 26q4-3 8 0M3 34q5 3 10 0M22 36q5-3 9 0" stroke="${a}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  dots: a => at([[7, 7], [27, 7], [17, 17], [37, 17], [7, 27], [27, 27], [17, 37], [37, 37]], `<circle r="2" fill="${a}"/>`),
  stripe: (a, b) => `<path d="M5 0V40M25 0V40" stroke="${a}" stroke-width="9"/><path d="M15 0V40M35 0V40" stroke="${b}" stroke-width="1.2"/>`,
  cloud: a => at([[11, 11], [31, 31]], `<path d="M-8 4a4 4 0 0 1 1-8a6 6 0 0 1 11-1a4.5 4.5 0 0 1 3 9z" fill="${a}"/>`),
  plank: a => `<path d="M0 0V40M10 0V40M20 0V40M30 0V40" stroke="${a}" stroke-width="1.3"/><path d="M0 14H10M20 30H30M10 34H20M30 8H40" stroke="${a}"/>`,
  brick: (a, b) => `<path d="M1 1H19V9H1zM21 21H39V29H21zM11 11H29V19H11z" fill="${a}"/><path d="M21 1H39V9H21zM1 21H19V29H1zM0 11H9V19H0zM31 11H40V19H31zM11 31H29V39H11z" fill="${b}"/><path d="M0 31H9V39H0zM31 31H40V39H31z" fill="${a}"/>`,
  shoji: a => `<path d="M0 0H40V40H0z" fill="none" stroke="${a}" stroke-width="3"/><path d="M20 0V40M0 13H40M0 27H40" stroke="${a}"/>`,
  flower: (a, b, c) => at([[10, 10]], petals(5, 4.5, 2.6, 3.4, a) + `<circle r="2.2" fill="${c}"/>`) + at([[30, 30]], petals(5, 4.5, 2.6, 3.4, b) + `<circle r="2.2" fill="${c}"/>`),
  tile: (a, b) => `<path d="M0 0H40V40H0z" fill="none" stroke="${b}" stroke-width="1.5"/><g fill="none" stroke="${a}" stroke-width="2"><path d="M20 5L35 20L20 35L5 20z"/><path d="M0 9A9 9 0 0 0 9 0M31 0A9 9 0 0 0 40 9M40 31A9 9 0 0 0 31 40M9 40A9 9 0 0 0 0 31"/></g>` + at([[20, 20]], petals(4, 4, 2, 4, b) + `<circle r="2" fill="${a}"/>`),
  star8: (a, b, c) => at([[20, 20]], `<path d="${star(13, 9, 8)}" fill="${a}"/><path d="${star(7, 4.5, 8)}" fill="${b}"/>`) + at([[0, 0], [40, 0], [0, 40], [40, 40]], `<path d="${star(9, 6, 8)}" fill="${c}"/>`),
  swirl: a => at(TWO, `<path d="M-8 3a4 4 0 1 1 5-4a4 4 0 0 1 7-2a4 4 0 1 1-2 7H-8" fill="none" stroke="${a}" stroke-width="1.8" stroke-linecap="round"/>`),
  zigzag: (a, b, c) => `<g fill="none" stroke-width="4"><path d="M0 8L10 2L20 8L30 2L40 8" stroke="${a}"/><path d="M0 18L10 12L20 18L30 12L40 18" stroke="${c}"/><path d="M0 28L10 22L20 28L30 22L40 28" stroke="${b}"/></g>` + at([[10, 35], [30, 35]], `<circle r="2.5" fill="${a}"/>`),
  leaf: (a, b) => at([[10, 11]], `<path d="M0 9Q-11 0 0-10Q11 0 0 9M0 9V-7" fill="${a}" stroke="${b}"/>`) + at([[30, 30]], `<path transform="rotate(50)" d="M0 9Q-11 0 0-10Q11 0 0 9M0 9V-7" fill="${b}" stroke="${a}"/>`),
  fish: (a, b) => at([[11, 11]], `<path d="M-7 0Q0-7 6 0Q0 7-7 0M5 0L10-4V4z" fill="${a}"/><circle cx="-3.5" cy="-1" r="1" fill="#345"/>`) + at([[29, 30]], `<path transform="scale(-1,1)" d="M-7 0Q0-7 6 0Q0 7-7 0M5 0L10-4V4z" fill="${b}"/>`) + '<g fill="none" stroke="#fff" opacity=".8"><circle cx="31" cy="9" r="2.5"/><circle cx="35" cy="15" r="1.5"/><circle cx="8" cy="30" r="2"/></g>',
  star: (a, b, c) => at([[9, 9]], `<path d="${star(5, 2)}" fill="${a}"/>`) + at([[29, 27]], `<circle r="5" fill="${c}"/><ellipse rx="9" ry="2.5" fill="none" stroke="${a}" stroke-width="1.3" transform="rotate(-20)"/>`) + at([[24, 6], [35, 13], [6, 24], [14, 35], [18, 19]], `<circle r="1" fill="${b}"/>`),
  map: a => `<path d="M3 9q5-6 11-3q3 4-2 7q-1 5-4 3q-1-4-5-7zM22 5q8-4 15 1q1 6-5 6q-4 5-7 0q-4-3-3-7zM12 24q5-1 6 4q-2 7-4 6q-3-5-2-10zM28 25q5-2 8 3q-3 4-7 2z" fill="${a}" opacity=".7"/><path d="M0 20H40M20 0V40" stroke="${a}" stroke-width=".6" stroke-dasharray="2 2"/>`,
  candy: (a, b, c) => at([[10, 10]], `<circle r="5" fill="${a}"/><path d="M-5 0L-9-3V3zM5 0L9-3V3z" fill="${a}"/><path d="M-3-3Q1 0-2 4" stroke="#fff" stroke-width="1.5" fill="none"/>`) + at([[30, 29]], `<path d="M0 3V11" stroke="#caa" stroke-width="1.5"/><circle r="5.5" fill="${b}"/><circle r="2.5" fill="none" stroke="#fff" stroke-width="1.3"/>`) + at([[30, 7], [8, 30]], `<circle r="2" fill="${c}"/>`),
  aurora: (a, b) => `<path d="M0 14Q10 4 20 14T40 14V24Q30 34 20 24T0 24z" fill="${a}" opacity=".45"/><path d="M0 24Q10 16 20 26T40 24V31Q30 38 20 32T0 31z" fill="${b}" opacity=".45"/>` + at([[6, 5], [26, 6], [35, 36], [13, 37]], '<circle r=".9" fill="#fff"/>'),
  tartan: (a, b) => `<path d="M10 0V40" stroke="${a}" stroke-width="10" opacity=".6"/><path d="M0 10H40" stroke="${a}" stroke-width="10" opacity=".6"/><path d="M28 0V40M0 28H40" stroke="${b}" stroke-width="1.5"/>`,
  maple: (a, b) => { const l = c => `<path d="M0 8V4L-6 5L-5 2L-9-2L-5-3L-5-6L-2-4L0-9L2-4L5-6L5-3L9-2L5 2L6 5L0 4" fill="${c}" stroke="${c}"/>`; return at([[10, 11]], l(a)) + `<g transform="translate(30,30) rotate(25)">${l(b)}</g>`; },
  patch: (a, b, c) => `<path d="M0 0H16V14H0zM26 22H40V40H26z" fill="${a}"/><path d="M16 0H40V10H16zM0 26H14V40H0z" fill="${b}"/><path d="M16 10H28V26H16zM14 30H26V40H14z" fill="${c}"/><path d="M16 0V26M0 14H16M16 10H40M28 10V22M14 26V40M0 26H28M26 22V40M26 22H40" stroke="#fff" stroke-width="1.2"/>`,
  check: (a, b) => `<path d="M0 30H5V35H0zM10 30H15V35H10zM20 30H25V35H20zM30 30H35V35H30zM5 35H10V40H5zM15 35H20V40H15zM25 35H30V40H25zM35 35H40V40H35z" fill="${a}"/><path d="M0 26H40" stroke="${b}" stroke-width="3"/>` + at([[10, 12]], `<path d="${star(6, 2.5)}" fill="${a}"/>`) + at([[30, 12]], `<path d="${star(6, 2.5)}" fill="${b}"/>`),
  fir: (a, b) => { const t = c => `<path d="M0-9L5-2H2L7 5H-7L-2-2H-5zM-1 5H1V9H-1z" fill="${c}"/>`; return at([[10, 10]], t(a)) + at([[30, 30]], t(b)); },
  snow: (a, b) => { const f = c => `<g stroke="${c}" stroke-width="1.3" stroke-linecap="round">${[0, 60, 120].map(r => `<path d="M0-7V7M-2-5L0-3L2-5M-2 5L0 3L2 5" fill="none" transform="rotate(${r})"/>`).join('')}</g>`; return at([[10, 10]], f(a)) + at([[30, 30]], f(b)) + at([[30, 9], [9, 30]], `<circle r="1.3" fill="${a}"/>`); },
  flags: (a, b, c) => { const f = k => `<path d="M-5 0H5V9L2.5 7L0 9L-2.5 7L-5 9z" fill="${k}"/><circle cy="4" r="1.5" fill="#fff"/>`; return `<path d="M0 5H40M0 25H40" stroke="#b99" stroke-width=".8"/>` + at([[7, 5], [27, 25]], f(a)) + at([[20, 5], [40, 25], [0, 25]], f(b)) + at([[33, 5], [13, 25]], f(c)); },
  mandala: (a, b, c) => at(TWO, `<circle r="8.5" fill="none" stroke="${c}" stroke-width="1.3"/>` + petals(8, 5, 1.6, 2.8, a) + petals(8, 2.5, 1, 1.5, b)) + at([[30, 10], [10, 30]], `<circle r="1.8" fill="${b}"/>`),
  confetti: (a, b, c) => `<path d="M5 6l4 3M22 3l3 4M34 14l4-2M12 20l3-4M28 25l4 3M6 32l4-2M20 35l3 3" stroke="${a}" stroke-width="3"/><path d="M14 5l3-2M30 6l3 3M4 17l3 3M22 16l4 1M36 31l2-4M14 29l3 3" stroke="${b}" stroke-width="3"/><path d="M8 25h4M27 34l3-3M18 10l3 3M36 21l3 2" stroke="${c}" stroke-width="3"/>`,
  batik: (a, b) => `<path d="M0 0L40 40M40 0L0 40" stroke="${b}" stroke-width="1.5"/>` + at([[20, 0], [0, 20], [40, 20], [20, 40]], petals(4, 5, 2.4, 5, a) + `<circle r="1.8" fill="${b}"/>`),
  rose: (a, b) => at([[11, 11]], `<path d="M-7 6Q-10 3-7 1Q-3 2-4 6zM7 6Q10 3 7 1Q3 2 4 6z" fill="${b}"/><circle r="5.5" fill="${a}"/><path d="M-2-1a2 2 0 1 1 3 2a4 4 0 0 1-5-1" stroke="#fff" fill="none" opacity=".8"/>`) + at([[30, 33]], `<path d="M0 0L-9-6A11 11 0 0 1 9-6z" fill="${a}"/><path d="M0 0L-4-10M0 0V-11M0 0L4-10" stroke="#fff" stroke-width=".9"/>`),
  tulip: (a, b) => { const t = `<path d="M0 9V0" stroke="${b}" stroke-width="1.5"/><path d="M0 8Q-6 6-7 0Q-2 2 0 8Q2 2 7 0Q6 6 0 8" fill="${b}"/><path d="M-4.5-9L-1.5-5L0-10L1.5-5L4.5-9Q6 0 0 1Q-6 0-4.5-9" fill="${a}"/>`; return `<path d="M0 0H40V40H0z" fill="none" stroke="${b}" stroke-width=".8" opacity=".5"/>` + at([[10, 11], [30, 31]], t) + at([[30, 10], [10, 30]], petals(6, 3, 1.4, 2.4, b)); },
  wave: (a, b) => `<path d="M0 6Q10-4 20 6T40 6V11Q30 21 20 11T0 11z" fill="${a}"/><path d="M0 26Q10 16 20 26T40 26V31Q30 41 20 31T0 31z" fill="${b}"/>`,
  nazca: (a, b) => `<g fill="none" stroke="${a}" stroke-width="1.5" stroke-linejoin="round"><path d="M3 12L10 9L6 3L13 8L18 5L16 11L22 13L15 14L12 18L10 14z"/></g><path d="M25 34v-6l3-3h7l3-3v6l-2 1v5M29 34v-4h4v4" fill="none" stroke="${b}" stroke-width="1.5" stroke-linejoin="round"/>`,
  peak: (a, b) => `<path d="M0 40V30L10 18L18 28L29 14L40 30V40z" fill="${a}"/><path d="M6.5 22L10 18L13 22L10 24zM25 19L29 14L33 20L29 22z" fill="${b}"/>` + at([[5, 6], [18, 9], [33, 5], [38, 12]], `<circle r="1.1" fill="${b}"/>`),
  eye: (a, b) => `<path d="M0 20H40" stroke="${a}" stroke-width=".8"/><path d="M3 11Q10 3 18 11Q10 16 3 11zM10 14l-2 5M14 13q1 4 4 3" fill="#fff4d4" stroke="${a}" stroke-width="1.3"/><circle cx="10.5" cy="10.5" r="2.3" fill="${b}"/><path d="M25 16v-6q0-5 4-5q3 0 3 3l3 1l-3 1v6z" fill="${b}" stroke="${a}"/><path d="M6 36L12 25L18 36zM25 28q3-3 6 0t6 0M25 33q3-3 6 0t6 0" fill="none" stroke="${a}" stroke-width="1.5"/>`,
  wood: (a, b) => `<rect y="20" width="40" height="20" fill="${a}"/><path d="M0 20H40M0 40H40M14 0V20M34 20V40" stroke="${b}" stroke-width="1.3"/><path d="M20 8q7-2 14 0M4 30q8 2 16 0" stroke="${b}" stroke-width=".7" fill="none" opacity=".7"/>`,
  tatami: (a, b) => `<path d="${Array.from({ length: 10 }, (_, k) => `M${k * 4 + 2} 0V40`).join('')}" stroke="${a}"/><path d="M0 1.500H40M0 38.500H40" stroke="${b}" stroke-width="3"/>`,
  checker: (a, b) => `<path d="M0 0H20V20H0zM20 20H40V40H20z" fill="${a}"/>${b ? `<path d="M0 0H40V40H0zM20 0V40M0 20H40" fill="none" stroke="${b}" stroke-width=".9"/>` : ''}`,
  carpet: (a, b) => `<path d="M0 0H40V40H0z" fill="none" stroke="${a}" stroke-width="2.5"/><path d="M20 5L35 20L20 35L5 20z" fill="${b}" stroke="${a}" stroke-width="1.5"/>` + at([[20, 20]], petals(4, 4, 2, 4, a)),
  marble: a => `<path d="M0 0H40V40H0z" fill="none" stroke="${a}"/><path d="M3 30Q12 22 16 12T30 3M22 38Q26 28 37 24" stroke="${a}" stroke-width="1.5" fill="none"/>`,
  grass: a => at([[6, 9], [19, 5], [32, 11], [11, 22], [26, 24], [37, 30], [5, 35], [20, 37]], `<path d="M-3 0L-2-5M0 0V-6M3 0L2-5" stroke="${a}" stroke-width="1.3"/>`),
  tiles: a => `<path d="M0 0H40V40H0zM20 0V40M0 20H40" fill="none" stroke="${a}" stroke-width="1.6"/>`,
  sand: (a, b) => `<path d="M0 9Q10 4 20 9T40 9M0 29Q10 24 20 29T40 29" stroke="${a}" fill="none" stroke-width="1.3"/>` + at([[9, 18], [31, 20], [21, 36]], `<circle r="1.4" fill="${b}"/>`),
  puff: a => at([[8, 9], [28, 5], [18, 21], [38, 23], [-2, 23], [8, 36], [29, 36]], `<circle r="8.5" fill="${a}" opacity=".75"/>`),
  mosaic: (a, b, c) => { let s = ''; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const k = (i * 3 + j * 5 + i * j) % 7; if (k < 3) s += `<rect x="${i * 5 + .5}" y="${j * 5 + .5}" width="4" height="4" fill="${[a, b, c][k]}"/>`; } return s; },
  fruit: (a, b, c) => at([[10, 11]], `<path d="M0 8Q-9 1-6-4Q-3-6 0-4Q3-6 6-4Q9 1 0 8z" fill="${a}"/><path d="M-5-5L0-3L5-5L2-8H-2z" fill="${c}"/><path d="M-3 0v1M0 3v1M3 0v1" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`) + at([[30, 30]], `<ellipse rx="8" ry="5.5" fill="${b}" transform="rotate(-25)"/><path d="M3-6Q8-10 9-5Q6-4 3-6z" fill="${c}"/>`) + at([[30, 10], [10, 30]], `<circle r="2" fill="${c}" opacity=".6"/>`),
  neon: (a, b, c) => `<g fill="none" stroke-width="1.6" stroke-linejoin="round"><path d="M0 14L10 4L20 14L30 4L40 14" stroke="${a}"/><path d="M0 34L10 24L20 34L30 24L40 34" stroke="${b}"/></g>` + at([[10, 14], [30, 34]], `<path d="${star(4, 1.7)}" fill="${c}"/>`) + at([[30, 15], [10, 35]], `<circle r="2.4" fill="none" stroke="${a}" stroke-width="1.2"/>`),
  volcano: (a, b, c) => at([[12, 14]], `<path d="M-10 7L-3-6H3L10 7z" fill="${a}"/><path d="M-3-6H3L5-1L2-3L0 1L-2-3L-5-1z" fill="${b}"/><circle cx="1" cy="-10" r="2.4" fill="#fff" opacity=".9"/>`) + at([[31, 32]], `<path d="M0 7Q2 0 0-4" stroke="${a}" stroke-width="2" fill="none"/><path d="M0-4Q-7-8-8-1Q-4-4 0-4Q4-4 8-1Q7-8 0-4z" fill="${c}"/>`),
  arcade: (a, b, c) => `<path d="M4 6L12 3L10 12z" fill="${a}"/><path d="M22 10q4-6 8 0t8 0" stroke="${b}" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="25" y="24" width="8" height="8" fill="none" stroke="${a}" stroke-width="2" transform="rotate(20 29 28)"/>` + at([[10, 27]], `<path d="${star(5, 2.2)}" fill="${c}"/>`) + at([[19, 19], [36, 38], [3, 38]], `<circle r="1.6" fill="${b}"/>`),
  foot: (a, b) => { const f = `<path d="M0 6Q-4 5-3 1L-7-4L-2-2L0-8L2-2L7-4L3 1Q4 5 0 6z" fill="${a}"/>`; return `<path d="M22 6q6 3 12 0M4 26q5 3 10 0" stroke="${b}" stroke-width="1.4" fill="none" stroke-linecap="round"/><g transform="translate(11,11) rotate(-15)">${f}</g><g transform="translate(29,30) rotate(15)">${f}</g>`; },
  // 月の クレーター
  crater: (a, b, c) => [[13, 12, 8.500], [32, 29, 5], [30, 7, 2.500], [9, 32, 3], [20, 24, 1.500]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${b}"/><circle cx="${x + r * .12}" cy="${y + r * .12}" r="${r * .78}" fill="${c}"/><path d="M${x - r * .8} ${y}A${r * .8} ${r * .8} 0 0 1 ${x} ${y - r * .8}" fill="none" stroke="${a}" stroke-width="${r * .28}" stroke-linecap="round"/>`).join(''),
  scene: () => '', // けしきの かべがみは scene.js
  // おうぎの 形に ならべた 石（パリの 石だたみ）
  cobble: (a, b, c) => { const fan = (x, y) => [17, 11.5, 6].map((r, k) => { const n = [7, 5, 3][k], o = r + 2.4, i = r - 2.4; return Array.from({ length: n }, (_, q) => { const u = Math.PI * (1 + (q + .06) / n), v = Math.PI * (1 + (q + .94) / n), e = (w, d) => `${(x + Math.cos(w) * d).toFixed(1)} ${(y + Math.sin(w) * d).toFixed(1)}`; return `<path d="M${e(u, i)}L${e(u, o)}A${o} ${o} 0 0 1 ${e(v, o)}L${e(v, i)}A${i} ${i} 0 0 0 ${e(u, i)}" fill="${[a, b, c][(q + k) % 3]}"/>`; }).join(''); }).join('') + `<circle cx="${x}" cy="${y - 1.2}" r="2" fill="${c}"/>`, bed = (x, y) => `<circle cx="${x}" cy="${y}" r="20" fill="#cdbfaa"/>` + fan(x, y); return [[0, 0], [40, 0], [20, 10], [0, 20], [40, 20], [20, 30], [0, 40], [40, 40], [20, 50], [0, 60], [40, 60]].map(p => bed(...p)).join(''); },
  hex: (a, b) => `<path d="M10 0L20 7V20L10 27L0 20V7zM30 0L40 7V20L30 27L20 20V7z" fill="none" stroke="${a}" stroke-width="1.8"/><path d="M20 20V7M10 27V40M30 27V40" stroke="${a}" stroke-width="1.8"/><circle cx="10" cy="13" r="3" fill="${b}"/><circle cx="30" cy="13" r="3" fill="${b}"/><circle cx="20" cy="33" r="3" fill="${b}"/>`,
};
// くりかえさない ゆか（へや ぜんたいで 1まい。240 = 6マス）。まん中に 大きな 雪の 結晶
M.one = () => '';
// 長い 板の ゆかと、かくしとびら。HATCH = とびらの 場所 [左, 上, 大きさ]
const HATCH = [79.5, 128, 49];
const boards = () => { const c = ['#a9744a', '#9c683f', '#b07c50', '#a26e45', '#966239', '#ad784c']; let s = ''; for (let r = 0; r < 12; r++) { const y = r * 20, k = [70, 150, 110, 190, 40, 130][r % 6]; s += `<rect y="${y}" width="${k}" height="20" fill="${c[r % 6]}"/><rect x="${k}" y="${y}" width="${240 - k}" height="20" fill="${c[(r + 2) % 6]}"/><path d="M0 ${y}H240M${k} ${y}v20" stroke="#6b4329" stroke-width="1.300"/><path d="M${k * .2} ${y + 7}h${k * .4}M${k + 18} ${y + 13}h${(240 - k) * .4}" stroke="#7f5230" stroke-width=".8" opacity=".6"/><path d="M0 ${y + 2}H240" stroke="#cf9f70" stroke-width=".9" opacity=".6"/>`; } return s; };
const lid = () => { const [x, y, w] = HATCH; return `<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="#b98556" stroke="#4f301c" stroke-width="2"/><path d="M${x} ${y + w / 3}h${w}M${x} ${y + w * 2 / 3}h${w}" stroke="#7f5230" stroke-width="1.200"/><path d="M${x + 6} ${y}v${w}M${x + w - 6} ${y}v${w}" stroke="#8a5a38" stroke-width="4"/><circle cx="${x + w / 2}" cy="${y + w - 9}" r="5" fill="none" stroke="#2f2a30" stroke-width="2.400"/>`; };
// よるは ふたが 上に ひらいて、金色の あなと はしごが 見える。ふかさは 画面の 下むき（ゆかの 上では ななめ 1:1）
const open = () => { const [x, y, w] = HATCH, d = 34, e = x + w, f = y + w, h = 46, up = `<path d="M${x} ${y}H${e}l${-h - 8} ${-h + 2}h${-w}z" fill="#8f603c" stroke="#4f301c" stroke-width="2"/><path d="M${x + w / 3} ${y}l${-h - 8} ${-h + 2}M${x + w * 2 / 3} ${y}l${-h - 8} ${-h + 2}" stroke="#5f3820" stroke-width="1.200"/><path d="M${x - 10} ${y - 9}h${w}M${x - 42} ${y - 34}h${w}" stroke="#6b4329" stroke-width="5"/>`; return `<clipPath id="rHc"><rect x="${x}" y="${y}" width="${w}" height="${w}"/></clipPath><rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${w + 6}" fill="#4f301c"/><g clip-path="url(#rHc)"><rect x="${x}" y="${y}" width="${w}" height="${w}" fill="#ffe487"/><path d="M${x} ${y}V${f}l${d} ${d}V${y + d}z" fill="#c98a2c"/><path d="M${x} ${y}H${e}l${d} ${d}H${x + d}z" fill="#a86a1c"/><path d="M${x + 14} ${y}l${d + 14} ${d + 14}M${x + 32} ${y}l${d + 14} ${d + 14}" stroke="#6b4329" stroke-width="4"/>${[5, 15, 25, 35].map(k => `<path d="M${x + 14 + k} ${y + k}h18" stroke="#6b4329" stroke-width="3"/>`).join('')}</g>${up}`; };
// ジョイントマット（1まい = 2マス）と、ぐるっと 1しゅうの 木の せんろ。線は kisha.js の きしゃと 同じ
const mats = () => { const c = ['#fff3d3', '#d9f0e2'], E = '#e9d9b0'; let s = ''; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += `<rect x="${a * 80}" y="${b * 80}" width="80" height="80" fill="${c[(a + b) % 2]}"/>`;
  // つなぎめの でこぼこ
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (const k of [16, 40, 64]) { if (a < 2) s += `<circle cx="${a * 80 + 84}" cy="${b * 80 + k}" r="6" fill="${c[(a + b) % 2]}"/>`; if (b < 2) s += `<circle cx="${a * 80 + k}" cy="${b * 80 + 84}" r="6" fill="${c[(a + b) % 2]}"/>`; }
  return s + `<path d="M0 .8H240V239.200H0z" fill="none" stroke="${E}" stroke-width="1.600"/>`; };
export const rails = () => {
  const n = Math.round(LAP / .24), c = ['#c08a5a', '#b57c4d', '#c99566'], line = (o, w, col, a = 1) => `<path d="${railPath(o)}" fill="none" stroke="${col}" stroke-width="${w}"${a < 1 ? ` opacity="${a}"` : ''}/>`, ties = Array.from({ length: n }, (_, k) => { const [i, j, t] = railAt(k * LAP / n); return `<g transform="translate(${(i * 40).toFixed(1)},${(j * 40).toFixed(1)}) rotate(${(t * 180 / Math.PI).toFixed(1)})"><rect x="-2.600" y="-11.500" width="4.800" height="23" rx="1.400" fill="${c[k % 3]}" stroke="#6b4330" stroke-width=".5"/><path d="M-1.700-10V10" stroke="#f0cfa2" stroke-width=".6" opacity=".7"/><path d="M.5-9V-1M1.100 1V9" stroke="#7d5038" stroke-width=".4" opacity=".6"/></g>`; }).join('');
  // やわらかい 影 → まくらぎ → 木の レール 2本（影・ふち・木の 色・つや）
  return line(0, 30, '#8a6a48', .07) + line(0, 27, '#8a6a48', .1) + line(0, 24, '#8a6a48', .1) + ties + [-.21, .21].map(o => line(o + .02, 3.600, '#4a2c20', .22) + line(o, 2.800, '#5b3829') + line(o, 1.900, '#d39a5e') + line(o - .012, .6, '#ffe6b8', .85)).join('');
};
const ONE = { floor_30: ribbonFloor, floor_18: () => `<rect width="240" height="240" fill="#f9dcd8"/><path d="M6 6H234V234H6z" fill="none" stroke="#8f2a56" stroke-width="12"/><path d="M100 100L250 250" stroke="#e79aa4" stroke-width="32"/><path d="M100 100L250 250" stroke="#46b7d8" stroke-width="23"/>`, floor_29: savannaFloor, floor_28: moriFloor, floor_27: () => mats() + rails(), floor_26: () => boards() + lid(), floor_25: () => `<radialGradient id="rIf"><stop offset="0" stop-color="#eefbff"/><stop offset=".6" stop-color="#cbe8f7"/><stop offset="1" stop-color="#a9c8ee"/></radialGradient><rect width="240" height="240" fill="url(#rIf)"/><path d="M120 0L240 120L120 240L0 120zM0 0L240 240M240 0L0 240" fill="none" stroke="#fff" stroke-width="1.600" opacity=".7"/><rect x="5" y="5" width="230" height="230" fill="none" stroke="#7fa9dc" stroke-width="2"/><rect x="9" y="9" width="222" height="222" fill="none" stroke="#fff" stroke-width="1.500"/><circle cx="120" cy="120" r="103" fill="none" stroke="#fff" stroke-width="2.500"/><circle cx="120" cy="120" r="103" fill="none" stroke="#7fa9dc" stroke-width=".9"/><g transform="translate(120,120)">${crystal(96, '#6f9fd8', 5.500)}${crystal(96, '#f7fdff', 3, '#ffffff66')}</g>` };
export const isOne = id => !!ONE[id]; // 絵は 768x768（ゆか ぜんたいに 広げるので、大きい まま）
export const FLOOR_GLOW = { floor_26: open, floor_25: () => `<g opacity=".65" transform="translate(120,120)">${crystal(96, '#7ff5e6', 6.500)}${crystal(96, '#f0fffc', 2.200, '#c79bff50')}</g>` }; // よるに うっすら 光る もよう
export const HOME = { wall: 'wall_00', floor: 'floor_00' }; // はじめから ついている もの（景品では ない）
export const hasPattern = id => !!(T[id] && M[T[id][0]]);
// 1まいの 大きさが ちがう 絵。月の じめんは クレーターが ななめから 見た だ円なので、たてに 1.4倍 のばして まるく する
const TILE = { floor_24: 150 }, TILE_H = { floor_24: 210 };
export const hasOver = id => !!OVER[id];
export const isScene = id => !!T[id] && T[id][0] === 'scene'; // けしきの かべがみ（絵は 横長 1440x495）
const CARD_X = { wall_50: [2, -6], wall_48: [2, 2], wall_51: [-30, -62], wall_52: [-72, -132] }; // カードで 見せる 場所（ふつうは まん中。こどもべやは 左の らくがき、サファリは キリマンジャロ）
// <pattern>。pid は 画面の 中で ほかと 重ならない 名前
export function pattern(pid, id, art) {
  if (isScene(id)) { // へやでは 1まいで 2つの かべ。カードの 中では 小さく（gp = ガチャの カード）
    const img = (v, f, c = '') => `<image${c} data-art="${id}" href="items/${f}.webp?v=${v}" width="${SCENE_W}" height="${SCENE_H}" preserveAspectRatio="xMidYMax slice"/>`;
    return `<pattern id="${pid}" width="${SCENE_W}" height="${SCENE_H}" patternUnits="userSpaceOnUse"${pid === 'rWp' ? '' : ` patternTransform="${pid.startsWith('gp') ? `translate(${CARD_X[id] ? CARD_X[id][1] : -157} 4) scale(.56)` : `translate(${CARD_X[id] ? CARD_X[id][0] : -86} 1) scale(.31)`}"`}>${art ? img(art[4], id) + (art[5] ? img(art[5], id + '_yoru', ' class="rNight"') : '') + (OVER[id] ? OVER[id](pid === 'rWp') : '') : SCENES[id](pid === 'rWp')}</pattern>`;
  }
  if (ONE[id]) return `<pattern id="${pid}" width="240" height="240" patternUnits="userSpaceOnUse"${pid === 'rFl' ? '' : ` patternTransform="${pid.startsWith('gp') ? 'translate(4 4) scale(.383)' : 'translate(3 -9) scale(.29)'}"`}>${art ? `<image data-art="${id}" href="items/${id}.webp?v=${art[4]}" width="240" height="240" preserveAspectRatio="none"/>${id === 'floor_27' ? rails() : ''}` : ONE[id](pid)}</pattern>`;
  if (art) { const s = TILE[id] || (id.startsWith('floor') ? 80 : 64), h = TILE_H[id] || s; return `<pattern id="${pid}" width="${s}" height="${h}" patternUnits="userSpaceOnUse"><image data-art="${id}" href="items/${id}.webp?v=${art[4]}" width="${s}" height="${h}" preserveAspectRatio="none"/></pattern>`; }
  const [k, bg, ...c] = T[id] || T[id.startsWith('floor') ? 'floor_00' : 'wall_00'];
  return `<pattern id="${pid}" width="40" height="40" patternUnits="userSpaceOnUse"${k === 'crater' ? ' patternTransform="scale(2)"' : ''}><rect width="40" height="40" fill="${bg}"/>${M[k](...c)}</pattern>`;
}
