// 交互演示的公用零件
const DEMO = {}, NS = 'http://www.w3.org/2000/svg';
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k.startsWith('on') ? e[k] = v : k === 'html' ? e.innerHTML = v : e.setAttribute(k, v); e.append(...kids.flat()); return e; };
const s = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...kids.flat()); return e; };
const svg = (w, ht, label) => s('svg', { class: w > 500 ? 'wide' : '', viewBox: `0 0 ${w} ${ht}`, role: 'img', 'aria-label': label });
const row = (...k) => h('div', { class: 'row' }, ...k);
const slider = (name, min, max, step, val, fn, fmt = v => v) => { const b = h('b', {}, String(fmt(val))), i = h('input', { type: 'range', min, max, step, value: val }); i.oninput = () => { b.textContent = fmt(+i.value); fn(+i.value); }; const l = h('label', {}, name, i, b); l.set = v => { i.value = v; b.textContent = fmt(v); }; return l; };
const select = (name, opts, val, fn) => { const e = h('select', {}, opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; const x = h('option', { value: v }, t); if (v === val) x.selected = true; return x; })); e.onchange = () => fn(e.value); return h('label', {}, name, e); };
const button = (t, fn) => h('button', { type: 'button', onclick: fn }, t);
const seg = (opts, val, fn) => { const bs = opts.map(([v, t]) => { const b = button(t, () => { bs.forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); fn(v); }); b.setAttribute('aria-pressed', String(v === val)); return b; }); return bs; };
const key = items => h('div', { class: 'key' }, items.map(([c, t]) => h('span', {}, h('i', { style: `background:${c}` }), t)));
const fmtN = (x, d = 2) => { const a = Math.abs(x); return a >= 1e12 ? (x / 1e12).toFixed(d) + ' 万亿' : a >= 1e8 ? (x / 1e8).toFixed(d) + ' 亿' : a >= 1e4 ? (x / 1e4).toFixed(d) + ' 万' : String(+x.toFixed(d)); };
const fmtB = x => { const u = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB']; let i = 0; while (x >= 1024 && i < 5) { x /= 1024; i++; } return (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2)) + ' ' + u[i]; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const softmax = (a, T = 1) => { const m = Math.max(...a), e = a.map(x => Math.exp((x - m) / T)), z = e.reduce((p, c) => p + c, 0); return e.map(x => x / z); };
// 折线图：series=[{name,color,pts:[[x,y]],dash}]，悬停显示数值
function chart({ w = innerWidth < 600 ? 400 : 760, ht = 260, x: [x0, x1], y: [y0, y1], xt, yt, series, xl = '', yl = '', logx = false, logy = false, fx = v => +v.toFixed(2), fy = v => +v.toFixed(3), marks = [], label = '折线图' }) {
  const L = 56, R = 16, T = 22, B = 38, g = svg(w, ht, label), lx = v => logx ? Math.log10(v) : v, ly = v => logy ? Math.log10(v) : v;
  const X = v => L + (lx(v) - lx(x0)) / (lx(x1) - lx(x0)) * (w - L - R), Y = v => ht - B - (ly(v) - ly(y0)) / (ly(y1) - ly(y0)) * (ht - T - B);
  for (const v of yt) g.append(s('path', { class: 'ax', d: `M${L} ${Y(v)}H${w - R}` }), s('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, String(fy(v))));
  for (const v of xt) g.append(s('text', { x: X(v), y: ht - B + 18, 'text-anchor': X(v) > w - R - 20 ? 'end' : 'middle' }, String(fx(v))));
  g.append(s('text', { x: L, y: 13 }, yl), s('text', { x: w - R, y: ht - 4, 'text-anchor': 'end' }, xl));
  for (const m of marks) { if (m.x != null) g.append(s('path', { d: `M${X(m.x)} ${T}V${ht - B}`, stroke: 'var(--mut)', 'stroke-dasharray': '4 4', fill: 'none' }), s('text', { x: X(m.x) + 5, y: T + 10 }, m.t || '')); if (m.y != null) g.append(s('path', { d: `M${L} ${Y(m.y)}H${w - R}`, stroke: 'var(--mut)', 'stroke-dasharray': '4 4', fill: 'none' }), s('text', { x: w - R, y: Y(m.y) - 5, 'text-anchor': 'end' }, m.t || '')); }
  const cy = v => Math.max(T - 6, Math.min(ht - B + 2, Y(v)));
  for (const q of series) g.append(s('path', { d: q.pts.filter(p => isFinite(p[1])).map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + cy(p[1]).toFixed(1)).join(''), fill: 'none', stroke: q.color, 'stroke-width': 2.2, 'stroke-linejoin': 'round', ...(q.dash ? { 'stroke-dasharray': q.dash } : {}) }));
  const hl = s('path', { stroke: 'var(--mut)', 'stroke-width': 1 }), tip = s('g', { style: 'display:none' }); g.append(hl, tip);
  const hit = s('rect', { x: L, y: T, width: w - L - R, height: ht - T - B, fill: 'transparent' }); g.append(hit);
  hit.addEventListener('pointermove', e => {
    const r = g.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * w; hl.setAttribute('d', `M${px} ${T}V${ht - B}`);
    const rows = series.map(q => { let b = q.pts[0]; for (const p of q.pts) if (Math.abs(X(p[0]) - px) < Math.abs(X(b[0]) - px)) b = p; return [q, b]; });
    const tw = 24 + Math.max(...rows.map(([q, b]) => (q.name + ' ' + fy(b[1])).length * 9.5), 90), tx = px + tw + 20 > w ? px - tw - 10 : px + 10;
    tip.replaceChildren(s('rect', { x: tx, y: T + 2, width: tw, height: 24 + rows.length * 18, rx: 5, fill: 'var(--bg)', stroke: 'var(--line)' }), s('text', { x: tx + 10, y: T + 18 }, String(fx(rows[0][1][0]))), ...rows.flatMap(([q, b], i) => [s('rect', { x: tx + 10, y: T + 27 + i * 18, width: 9, height: 9, rx: 2, fill: q.color }), s('text', { class: 't', x: tx + 24, y: T + 36 + i * 18 }, `${q.name} ${fy(b[1])}`)]));
    tip.style.display = '';
  });
  hit.addEventListener('pointerleave', () => { tip.style.display = 'none'; hl.removeAttribute('d'); });
  g.X = X; g.Y = Y;
  return g;
}
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function runDemos() { document.querySelectorAll('.demo[data-demo]').forEach(el => { const f = DEMO[el.dataset.demo]; el.replaceChildren(h('p', { class: 'demo-h' }, el.dataset.title || '')); try { f(el); } catch (e) { el.append(h('p', {}, '演示加载失败：' + e.message)); console.error(e); } }); }
