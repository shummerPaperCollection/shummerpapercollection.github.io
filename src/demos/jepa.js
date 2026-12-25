// V-JEPA 的演示
const jBlock = (r, lo, hi, a0 = .75, a1 = 1.5, S = 14) => { const n = S * S * (lo + r() * (hi - lo)), ar = a0 + r() * (a1 - a0), h = Math.min(S, Math.round(Math.sqrt(n * ar))), w = Math.min(S, Math.round(Math.sqrt(n / ar))), y = Math.floor(r() * (S - h + 1)), x = Math.floor(r() * (S - w + 1)), a = []; for (let i = y; i < y + h; i++) for (let j = x; j < x + w; j++) a.push(i * S + j); return a; };
const jGrid = (g, x0, y0, c, col, op) => { for (let i = 0; i < 196; i++) g.append(s('rect', { x: x0 + (i % 14) * c, y: y0 + Math.floor(i / 14) * c, width: c - 1.5, height: c - 1.5, rx: 2, fill: col(i), 'fill-opacity': op ? op(i) : 1 })); };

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
