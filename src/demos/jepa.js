// JEPA 四篇（I-JEPA、V-JEPA、V-JEPA 2、SADL）的演示
const jBlock = (r, lo, hi, a0 = .75, a1 = 1.5, S = 14) => { const n = S * S * (lo + r() * (hi - lo)), ar = a0 + r() * (a1 - a0), h = Math.min(S, Math.round(Math.sqrt(n * ar))), w = Math.min(S, Math.round(Math.sqrt(n / ar))), y = Math.floor(r() * (S - h + 1)), x = Math.floor(r() * (S - w + 1)), a = []; for (let i = y; i < y + h; i++) for (let j = x; j < x + w; j++) a.push(i * S + j); return a; };
const jGrid = (g, x0, y0, c, col, op) => { for (let i = 0; i < 196; i++) g.append(s('rect', { x: x0 + (i % 14) * c, y: y0 + Math.floor(i / 14) * c, width: c - 1.5, height: c - 1.5, rx: 2, fill: col(i), 'fill-opacity': op ? op(i) : 1 })); };

DEMO['jmask'] = el => {
  let mode = 'multi', lo = .15, M = 4, seed = 3; const box = h('div'), say = h('p', { class: 'say' });
  const P = { multi: ['多块（I-JEPA）', 54.2], raster: ['四分之一看四分之三', 15.5], block: ['一个大块', 20.2], random: ['零散小块', 17.6] }, C = ['var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)'];
  const make = r => {
    let T = [], ctx = new Set(range(0, 195, 195));
    if (mode === 'multi') { T = Array.from({ length: M }, () => jBlock(r, lo, lo + .05)); ctx = new Set(jBlock(r, .85, 1, 1, 1)); }
    else if (mode === 'raster') { const k = Math.floor(r() * 4), q = [0, 1, 2, 3].map(a => range(0, 195, 195).filter(i => (Math.floor(i / 98) * 2 + (i % 14 > 6 ? 1 : 0)) === a)); T = q.filter((_, i) => i !== k); }
    else if (mode === 'block') T = [jBlock(r, .6, .6)];
    else { const a = range(0, 195, 195).map(i => [r(), i]).sort((p, q) => p[0] - q[0]); T = [a.slice(0, 118).map(p => p[1])]; }
    T.flat().forEach(i => ctx.delete(i)); return [T, ctx];
  };
  const draw = () => {
    const [T, ctx] = make(rng(seed)), g = svg(760, 250, '上下文与目标的掩码'), c = 15; g.append(s('text', { class: 't', x: 14, y: 20 }, '编码器看得见的部分（蓝色）'), s('text', { class: 't', x: 290, y: 20 }, `要预测的 ${T.length} 个目标（可以重叠）`));
    jGrid(g, 14, 32, c, i => ctx.has(i) ? 'var(--s1)' : 'var(--line)');
    T.forEach((t, k) => { const S = new Set(t), w = T.length > 3 ? 8 : 10, x = 290 + (k % 3) * (14 * w + 18), y = 32 + Math.floor(k / 3) * (14 * w + 6); if (k < 6) jGrid(g, x, y, T.length > 3 ? 7.4 : w, i => S.has(i) ? C[k] : 'var(--line)'); });
    box.replaceChildren(g); const r = rng(77), one = [], bat = []; for (let b = 0; b < 12; b++) { const L = Array.from({ length: 128 }, () => make(r)[1].size / 196); one.push(...L); bat.push(Math.min(...L)); }
    const av = a => a.reduce((p, q) => p + q, 0) / a.length;
    say.innerHTML = `这一张：编码器看到 ${ctx.size} / 196 块（${Math.round(ctx.size / 1.96)}%）。随机生成 1536 张取平均是 <b>${Math.round(av(one) * 100)}%</b>；按每 128 张一批、统一截到最少的那张，只剩 <b>${Math.round(av(bat) * 100)}%</b>。${mode === 'multi' ? (Math.abs(lo - .15) < .001 && M === 4 ? '<br>论文用这组设置得到 54.2%（只用 1% 标签的 ImageNet 线性分类）。' : '<br>目标太小或太少，论文中的成绩都会明显下降，见下文的表。') : `<br>论文中这种方式只得到 <b>${P[mode][1]}%</b>，多块掩码是 54.2%。`}`;
  };
  const f1 = slider('每个目标占全图', .05, .3, .025, lo, v => { lo = v; draw(); }, v => Math.round(v * 1000) / 10 + '%'), f2 = slider('目标个数', 1, 6, 1, M, v => { M = v; draw(); });
  el.append(row(...seg(Object.entries(P).map(([k, v]) => [k, v[0]]), mode, v => { mode = v; f1.style.display = f2.style.display = v === 'multi' ? '' : 'none'; draw(); })), row(f1, f2, button('换一张', () => { seed++; draw(); })), box, say); draw();
};

DEMO['vmask'] = el => {
  let mode = 'long', seed = 2, t = 0; const box = h('div'), say = h('p', { class: 'say' }), N = { short: ['短程：8 个 15% 的块', 8, .15], long: ['长程：2 个 70% 的块', 2, .7], tube: ['随机管道 90%'] };
  const mk = r => { if (mode === 'tube') { const a = range(0, 195, 195).map(i => [r(), i]).sort((p, q) => p[0] - q[0]); return new Set(a.slice(0, 176).map(p => p[1])); } const [, n, sc] = N[mode]; return new Set(Array.from({ length: n }, () => jBlock(r, sc, sc)).flat()); };
  const draw = () => {
    const m = mk(rng(seed)), g = svg(760, 210, '视频掩码'), c = 5.9, vis = 196 - m.size; for (let k = 0; k < 8; k++) { const x = 8 + k * 94; g.append(s('text', { x, y: 18 }, `第 ${2 * k + 1}、${2 * k + 2} 帧`)); jGrid(g, x, 28, c, i => m.has(i) ? 'var(--line)' : 'var(--s1)'); }
    g.append(s('text', { class: 't', x: 8, y: 140 }, '同一块位置在所有帧里一起遮住：'), s('text', { x: 8, y: 162 }, '相邻帧几乎一样，如果只遮一帧，从隔壁帧抄过来就行，学不到东西。'), s('text', { x: 8, y: 184 }, `每次输入 16 帧 × 224 × 224，切成 8 × 14 × 14 = 1568 个 token，编码器只处理蓝色的 ${vis * 8} 个。`)); g.classList.add('wide');
    box.replaceChildren(g); const r = rng(5), L = Array.from({ length: 1200 }, () => 1 - mk(r).size / 196), av = a => a.reduce((p, q) => p + q, 0) / a.length, B = range(0, 49, 49).map(i => Math.min(...L.slice(i * 24, i * 24 + 24)));
    say.innerHTML = `这一段遮住了 <b>${Math.round(m.size / 1.96)}%</b>。平均遮住 ${Math.round((1 - av(L)) * 100)}%${mode === 'tube' ? '。零散的小管道到处都留有线索，论文中这种方式成绩最差（K400 51.5 对 72.9）。' : `；如果 24 段一批、统一截到可见块最少的那段，实际丢掉约 <b>${Math.round((1 - av(B)) * 100)}%</b>。`}`;
  };
  el.append(row(...seg(Object.entries(N).map(([k, v]) => [k, v[0]]), mode, v => { mode = v; draw(); })), row(button('换一段', () => { seed++; draw(); })), box, say); draw();
};

DEMO['jcollapse'] = el => {
  let mode = 'naive', pred = true, seed = 1, run = 0; const box = h('div'), st = h('div'), say = h('p', { class: 'say' });
  const D = 6, mul = (A, v) => A.map(r => r.reduce((q, x, i) => q + x * v[i], 0)); let S;
  const init = () => { const u = rng(seed * 101 + 7), g = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.2832 * u()), M = Array.from({ length: D }, () => [g() * .6, g() * .6]), W = [0, 1].map(() => Array.from({ length: D }, () => g() * .4)); S = { g, M, W, T: W.map(r => [...r]), P: pred ? [[g() * .5, g() * .5], [g() * .5, g() * .5]] : [[1, 0], [0, 1]], n: 0, L: [], sd: [] }; const q = rng(4), gg = () => Math.sqrt(-2 * Math.log(1 - q())) * Math.cos(6.2832 * q()); S.test = Array.from({ length: 160 }, () => { const c = [gg(), gg()]; return [c, mul(M, c).map(v => v + .4 * gg())]; }); };
  const step = () => {
    const { g, M, W, T, P } = S, n = 64, gW = W.map(r => r.map(() => 0)), gP = [[0, 0], [0, 0]]; let L = 0, q = 0;
    for (let k = 0; k < n; k++) { const mc = mul(M, [g(), g()]), x = mc.map(v => v + .4 * g()), y = mc.map(v => v + .4 * g()), z = mul(W, x), p = mul(P, z), t = mul(mode === 'ema' ? T : W, y), e = [p[0] - t[0], p[1] - t[1]]; L += e[0] ** 2 + e[1] ** 2; q += z[0] ** 2 + z[1] ** 2; const b = [P[0][0] * e[0] + P[1][0] * e[1], P[0][1] * e[0] + P[1][1] * e[1]]; for (let i = 0; i < 2; i++) { for (let j = 0; j < D; j++) gW[i][j] += (2 * b[i] * x[j] - (mode === 'naive' ? 2 * e[i] * y[j] : 0)) / n; for (let j = 0; j < 2; j++) gP[i][j] += 2 * e[i] * z[j] / n; } }
    if (S.n % 10 === 0) { S.L.push([S.n, L / n]); S.sd.push([S.n, Math.sqrt(q / n / 2)]); }
    for (let i = 0; i < 2; i++) { for (let j = 0; j < D; j++) { W[i][j] -= .05 * (gW[i][j] + .02 * W[i][j]); T[i][j] = .98 * T[i][j] + .02 * W[i][j]; } if (pred) for (let j = 0; j < 2; j++) P[i][j] -= .2 * (gP[i][j] + .02 * P[i][j]); } S.n++;
  };
  const draw = () => {
    const g = svg(760, 250, '表示的分布与训练曲线'), cx = 125, cy = 130, k = 32; g.append(s('rect', { x: 8, y: 13, width: 234, height: 234, fill: 'none', stroke: 'var(--line)', rx: 6 }), s('text', { class: 't', x: 18, y: 32 }, '160 个样本的表示'));
    S.test.forEach(([c, x]) => { const z = mul(S.W, x), X = Math.max(-113, Math.min(113, z[0] * k)), Y = Math.max(-113, Math.min(113, z[1] * k)); g.append(s('circle', { cx: cx + X, cy: cy + Y, r: 3.6, fill: `var(--s${1 + (c[0] > 0) + 2 * (c[1] > 0)})`, 'fill-opacity': .8 })); });
    const X = v => 320 + v / 600 * 420, Y = v => 225 - Math.min(1.6, v) / 1.6 * 185; [0, .5, 1, 1.5].forEach(v => g.append(s('path', { d: `M320 ${Y(v)}H740`, stroke: 'var(--line)', fill: 'none' }), s('text', { x: 312, y: Y(v) + 4, 'text-anchor': 'end' }, v))); [0, 200, 400, 600].forEach(v => g.append(s('text', { x: X(v), y: 243, 'text-anchor': 'middle' }, v)));
    [[S.L, 'var(--s2)'], [S.sd, 'var(--s1)']].forEach(([p, c]) => p.length > 1 && g.append(s('path', { d: 'M' + p.map(([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L'), stroke: c, 'stroke-width': 2, fill: 'none' }))); g.classList.add('wide'); box.replaceChildren(g);
    const l = S.L.at(-1)?.[1] ?? 0, d = S.sd.at(-1)?.[1] ?? 0; st.replaceChildren(h('div', { class: 'stats' }, [['训练步数', S.n], ['预测误差', !S.n ? '—' : l < .001 ? '≈ 0' : l.toFixed(3)], ['表示的标准差', !S.n ? '—' : d < .001 ? '≈ 0' : d.toFixed(3)]].map(([a, b]) => h('div', {}, h('b', {}, b), h('span', {}, a)))));
    say.innerHTML = S.n < 600 ? '点“训练”，看这些点会散开还是缩成一团。颜色代表两个隐藏原因的四种组合。' : d < .1 ? `<b>坍缩了。</b>预测误差${l < .001 ? '几乎为 0，看起来完美' : '很小'}，可是所有样本都挤到了同一个点，什么也分不出来。${mode !== 'naive' && !pred ? '停止梯度还在，但少了预测器，也挡不住。' : ''}` : '<b>没有坍缩。</b>误差没有降到 0，但四种颜色仍然分得开，信息保留了下来。';
  };
  const reset = () => { run++; init(); draw(); }, go = () => { const id = ++run; init(); const f = () => { if (id !== run) return; for (let i = 0; i < 20 && S.n <= 600; i++) step(); draw(); if (S.n < 600 && el.isConnected) requestAnimationFrame(f); }; f(); };
  el.append(row(...seg([['naive', '两边都反向传播'], ['sg', '目标端停止梯度'], ['ema', '停止梯度 + EMA']], mode, v => { mode = v; go(); })), row(...seg([['1', '有预测器'], ['0', '没有预测器']], '1', v => { pred = v === '1'; go(); }), button('训练', go), button('换随机种子', () => { seed++; go(); })), key([['var(--s2)', '预测误差'], ['var(--s1)', '表示的标准差']]), box, st, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '真实计算：线性编码器（6 维到 2 维）加 2×2 的预测器，每步 64 对样本。大模型的情形更复杂，这里只展示机制。')); reset();
};

DEMO['sadl'] = el => {
  const G = 9, RHO = 1e-3, EPS = 1e-6; let sh = 8, s1 = .35, s2 = .15, run = 0; const box = h('div'), st = h('div'), say = h('p', { class: 'say' }), r = rng(21), g0 = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), E = Array.from({ length: 80 }, () => [g0(), g0()]);
  for (const k of [0, 1]) { const m = E.reduce((a, e) => a + e[k], 0) / 80, d = Math.sqrt(E.reduce((a, e) => a + (e[k] - m) ** 2, 0) / 80); E.forEach(e => e[k] = (e[k] - m) / d); }
  const H = (a, b, c) => E.map(e => [.8 * a + .8 * b * e[0] - .6 * c * e[1], .6 * a + .6 * b * e[0] + .8 * c * e[1]]);
  const stat = U => { const n = U.length, m = [0, 1].map(k => U.reduce((a, u) => a + u[k], 0) / n), C = (i, j) => U.reduce((a, u) => a + (u[i] - m[i]) * (u[j] - m[j]), 0) / n, e = Math.max(U.reduce((a, u) => a + u[0] ** 2 + u[1] ** 2, 0) / n / 2, EPS), A = C(0, 0), B = C(1, 1), O = C(0, 1); return { m, A, B, O, e, f: (A + B) / 2 / e, F: Math.log((1 + G * A / e) * (1 + G * B / e) - (G * O / e) ** 2) / (2 * Math.log(1 + G)) }; };
  const BN = U => { const t = stat(U); return U.map(u => [(u[0] - t.m[0]) / Math.sqrt(t.A + 1e-9), (u[1] - t.m[1]) / Math.sqrt(t.B + 1e-9)]); };
  const cap = (a, b, c) => { const h1 = H(a, b, c), z = BN(h1), h2 = stat(h1), zz = stat(z); return { h1, z, k: h2.F, f: h2.f, qe: zz.F, q: Math.sqrt(.9 * zz.F) }; };
  const loss = v => { const [a, b, c] = v.map(Math.exp), t = stat(H(a, b, c)); return Math.max(0, Math.log((q0 + EPS) / (t.F + EPS))) ** 2; }; let q0 = 0;
  const draw = () => {
    const t = cap(sh, s1, s2), g = svg(760, 268, '编码器表示与批归一化之后的端点'), pan = (x, U, k, ti, c) => { g.append(s('rect', { x, y: 10, width: 362, height: 230, rx: 6, fill: 'none', stroke: 'var(--line)' }), s('text', { class: 't', x: x + 12, y: 30 }, ti)); const ox = x + (k < 25 ? 60 : 181), oy = k < 25 ? 205 : 130; g.append(s('path', { d: `M${ox - 6} ${oy}H${ox + 6}M${ox} ${oy - 6}V${oy + 6}`, stroke: 'var(--fg)', 'stroke-width': 2 }), s('text', { x: ox + 9, y: oy + 16 }, '原点')); U.forEach(u => { const X = ox + u[0] * k, Y = oy - u[1] * k; if (X > x + 4 && X < x + 358 && Y > 14 && Y < 236) g.append(s('circle', { cx: X, cy: Y, r: 3.2, fill: c, 'fill-opacity': .75 })); }); };
    pan(8, t.h1, 24, 'H：编码器的输出', 'var(--s1)'); pan(390, t.z, 38, 'Z：经过批归一化之后', 'var(--s3)'); g.classList.add('wide'); box.replaceChildren(g);
    st.replaceChildren(h('div', { class: 'stats' }, [['H 的能量中，样本差异所占', t.f < .001 ? (t.f * 100).toFixed(2) + '%' : (t.f * 100).toFixed(1) + '%'], ['供给 k（量 H）', t.k.toFixed(2)], ['需求 q（量 Z）', t.q.toFixed(2)], ['SADL 惩罚', (Math.max(0, Math.log(t.q / t.k)) ** 2).toFixed(2)]].map(([a, b]) => h('div', {}, h('b', {}, b), h('span', {}, a)))));
    say.innerHTML = t.k >= t.q - 1e-3 ? '供给已经满足需求，惩罚为 0，SADL <b>自动停手</b>，不再干预编码器。' : t.f < .2 ? '右图看起来很健康，左图的点却几乎重叠：它们都带着同一个巨大的公共分量。<b>批归一化把公共分量减掉了，所以只盯着 Z 的损失发现不了问题。</b>' : '公共分量不大，但差异主要集中在一个方向上。供给仍低于需求，SADL 继续修正。';
  };
  const mk = () => [slider('公共分量的大小', 0, 9, .1, sh, v => { run++; sh = v; draw(); }, v => v.toFixed(1)), slider('主方向的差异', .1, 2, .05, s1, v => { run++; s1 = v; draw(); }, v => v.toFixed(2)), slider('次方向的差异', .02, 2, .02, s2, v => { run++; s2 = v; draw(); }, v => v.toFixed(2))], ctl = h('div', { class: 'row' }, ...mk());
  const fix = () => { const id = ++run; let v = [Math.max(sh, .02), s1, s2].map(Math.log), n = 0; const f = () => { if (id !== run) return; for (let i = 0; i < 3; i++) { q0 = cap(...v.map(Math.exp)).q; const L = loss(v); if (L < 1e-7) { n = 999; break; } const gr = v.map((_, k) => { const p = [...v], m = [...v]; p[k] += 1e-4; m[k] -= 1e-4; return (loss(p) - loss(m)) / 2e-4; }), z = Math.hypot(...gr) || 1; v = v.map((x, k) => x - Math.min(.06, .4 * z) * gr[k] / z); } [sh, s1, s2] = v.map(Math.exp); draw(); if (++n < 160) requestAnimationFrame(f); else ctl.replaceChildren(...mk()); }; f(); };
  el.append(ctl, row(button('加上 SADL，自动修正', fix), button('恢复开头的样子', () => { run++; [sh, s1, s2] = [8, .35, .15]; ctl.replaceChildren(...mk()); draw(); })), box, st, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '80 个二维样本，按论文公式实时计算（γ = 9）。为便于演示，假定端点正则的满足程度固定为 0.9，并只使用“激发”这一项供给。')); draw();
};

DEMO['cem'] = el => {
  // 平面到达任务：真实位移 = 动作；世界模型以为位移 = 动作转过 θ 角（相机歪了）。每个动作最多 7.5 厘米
  const LIM = .075, S0 = [.02, .02], G = [.3, -.22], TOP = 10; let N = 200, th = 0, open = false, seed = 5, run = 0, p, im, path, mu, sd, it, pts;
  const box = h('div'), say = h('p', { class: 'say' }), clip = v => { const L = Math.hypot(...v); return L > LIM ? v.map(x => x * LIM / L) : v; }, dist = q => Math.hypot(q[0] - G[0], q[1] - G[1]); let r;
  const gs = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), rot = a => { const t = th * Math.PI / 180; return [a[0] * Math.cos(t) - a[1] * Math.sin(t), a[0] * Math.sin(t) + a[1] * Math.cos(t)]; };
  const imag = a => { const d = rot(a), q = open ? im : p; return [q[0] + d[0], q[1] + d[1]]; }, E = a => { const q = imag(a); return Math.hypot(q[0] - G[0], q[1] - G[1]); };
  const fresh = () => { mu = [0, 0]; sd = [LIM * .6, LIM * .6]; it = 0; pts = []; }, reset = () => { run++; r = rng(seed); p = [...S0]; im = [...S0]; path = [[...S0]]; fresh(); };
  const cem = () => { const a = Array.from({ length: N }, () => { const v = clip([0, 1].map(k => mu[k] + sd[k] * gs())); return [E(v), v]; }).sort((x, y) => x[0] - y[0]), b = a.slice(0, TOP); mu = clip([0, 1].map(k => b.reduce((s, x) => s + x[1][k], 0) / TOP)); sd = [0, 1].map(k => Math.sqrt(b.reduce((s, x) => s + (x[1][k] - mu[k]) ** 2, 0) / TOP) + 1e-5); pts = a.map((x, i) => [x[1], i < TOP]); it++; };
  const act = () => { while (it < 10) cem(); im = imag(mu); p = [p[0] + mu[0], p[1] + mu[1]]; path.push([...p]); fresh(); };
  const draw = () => {
    const g = svg(760, 300, '规划过程与离目标的距离'), xs = [...path, G].map(q => q[0]), ys = [...path, G].map(q => q[1]), x0 = Math.min(-.03, ...xs), y1 = Math.max(.07, ...ys), K = Math.min(640, 350 / (Math.max(.42, ...xs) - x0), 236 / (y1 - Math.min(-.28, ...ys))), X = q => [26 + (q[0] - x0) * K, 44 + (y1 - q[1]) * K], dot = (q, R, c, o = {}) => { const [x, y] = X(q); return s('circle', { cx: x, cy: y, r: R, fill: c, ...o }); };
    g.append(s('rect', { x: 6, y: 6, width: 400, height: 288, rx: 6, fill: 'none', stroke: 'var(--line)' }), s('text', { class: 't', x: 16, y: 26 }, '桌面俯视图'));
    const cl = s('g', {}); g.append(cl); pts.forEach(([a, top]) => { const q = [p[0] + a[0], p[1] + a[1]]; cl.append(dot(q, top ? 3.4 : 1.8, top ? 'var(--s2)' : 'var(--s1)', { 'fill-opacity': top ? 1 : .35 })); });
    g.append(s('path', { d: 'M' + path.map(q => X(q).map(v => v.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: 'var(--s1)', 'stroke-width': 2 })); path.forEach(q => g.append(dot(q, 3, 'var(--s1)')));
    const [gx, gy] = X(G), [px, py] = X(p); g.append(s('circle', { cx: gx, cy: gy, r: 9, fill: 'none', stroke: 'var(--s3)', 'stroke-width': 3 }), s('text', { class: 't', x: gx + 14, y: gy + 5 }, '目标'), s('circle', { cx: px, cy: py, r: 7, fill: 'var(--s1)', stroke: 'var(--bg)', 'stroke-width': 2 }));
    if (it) { const [mx, my] = X([p[0] + mu[0], p[1] + mu[1]]); g.append(s('path', { d: `M${px} ${py}L${mx} ${my}`, stroke: 'var(--s2)', 'stroke-width': 3 })); }
    const D = path.map(dist), n = Math.max(10, D.length - 1), top = Math.max(.45, ...D), x = i => 462 + i / n * 280, y = v => 262 - v / top * 220;
    g.append(s('text', { class: 't', x: 440, y: 26 }, '每一步之后离目标多远（厘米）'), s('path', { d: `M462 42V262H742`, fill: 'none', stroke: 'var(--line)' }));
    [0, .2, .4].forEach(v => g.append(s('text', { class: 't', x: 454, y: y(v) + 4, 'text-anchor': 'end' }, String(Math.round(v * 100))))); [0, Math.round(n / 2), n].forEach(i => g.append(s('text', { class: 't', x: x(i), y: 282, 'text-anchor': 'middle' }, i + ' 步')));
    g.append(s('path', { d: 'M' + D.map((v, i) => x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('L'), fill: 'none', stroke: 'var(--s1)', 'stroke-width': 2 })); D.forEach((v, i) => g.append(s('circle', { cx: x(i), cy: y(v), r: 3.5, fill: 'var(--s1)' })));
    box.replaceChildren(g); const d = dist(p) * 100, k = path.length - 1, grow = k > 1 && D[k] > D[0];
    say.innerHTML = it ? `第 ${k + 1} 个动作，第 ${it} 轮撒点：蓝点是 ${N} 个候选动作的落点，橙点是模型认为最好的 ${TOP} 个。散布约 ${(sd[0] * 100).toFixed(2)} × ${(sd[1] * 100).toFixed(2)} 厘米${it > 2 ? '，已经收得很紧' : '，再撒几轮会更集中'}。${th ? '橙线偏离了目标方向，因为模型对坐标轴的理解歪了。' : ''}`
      : !k ? '先点“撒一轮”，看候选动作怎样一轮轮收紧；再点“执行这一步”。' : `走了 ${k} 步，离目标还有 <b>${d.toFixed(1)} 厘米</b>。` + (d < 4 ? '到达了（论文中三个到达任务的误差都在 4 厘米以内）。' : grow ? '越走越远：坐标轴歪得太厉害，“重新看一眼”也救不回来。' : open ? '闭着眼走时，机器人只相信自己的想象，歪掉的部分没有人纠正。' : k > 11 ? '一直在目标附近绕圈：每一步都偏，纠正的动作也一起偏。' : '还没到，继续。');
  };
  const auto = () => { const id = ++run; let n = 0; fresh(); const f = () => { if (id !== run) return; act(); draw(); if (++n < 14 && dist(open ? im : p) > .01) setTimeout(f, 260); }; f(); };
  const cfg = f => v => { f(v); reset(); draw(); }; reset();
  el.append(h('div', { class: 'row' }, slider('每轮候选动作数', 20, 800, 20, N, cfg(v => N = v)), slider('相机歪了多少度', 0, 120, 5, th, cfg(v => th = v), v => v + '°')), row(...seg([[false, '每步重新看'], [true, '闭着眼走完']], open, cfg(v => open = v))),
    row(button('撒一轮', () => { run++; if (it < 10) cem(); draw(); }), button('执行这一步', () => { run++; act(); draw(); }), button('自动走到目标', auto), button('重来', () => { seed++; reset(); draw(); })), box, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '简化到平面上的示意：世界模型直接预测坐标，不经过图像特征；能量是预测位置与目标的直线距离；每个动作最多移动 7.5 厘米；每个动作撒 10 轮，每轮保留最好的 10 个，轮数和保留个数与论文相同（论文每轮撒 800 个）。不是论文的机器人实验。')); draw();
};
