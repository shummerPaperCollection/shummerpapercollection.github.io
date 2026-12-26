// DreamerV3 的三个演示：脑中演练的迷宫、回报归一化、symexp twohot
const DV3 = {
  W: 10, H: 6, D: [[0, -1], [0, 1], [-1, 0], [1, 0]], N: 6000, RUN: 40, memo: {},
  maze: ['.........#', '..#....#.#', 'S.#....#.G', '..#....#..', '.....#....', '..........'],
  init() { if (this.wall) return; this.wall = new Set(); this.maze.forEach((r, y) => [...r].forEach((c, x) => { const i = y * this.W + x; if (c === '#') this.wall.add(i); if (c === 'S') this.S = i; if (c === 'G') this.G = i; })); this.free = [...Array(this.W * this.H).keys()].filter(i => !this.wall.has(i)); },
  step(p, a) { const x = p % this.W + this.D[a][0], y = Math.floor(p / this.W) + this.D[a][1], n = y * this.W + x; return x < 0 || y < 0 || x >= this.W || y >= this.H || this.wall.has(n) ? p : n; },
  // Dyna-Q：真实走一步，记进“世界模型”（一张表），再从表里抽 n 条在脑中练习；err 是想象出错的概率
  sim(n, err, seed) {
    const r = rng(seed), Q = new Float64Array(this.W * this.H * 4), M = new Int16Array(this.W * this.H * 4).fill(-1), ks = [], snaps = [{ q: Q.slice(), ep: 0 }]; let p = this.S, ep = 0;
    const mx = i => Math.max(Q[i * 4], Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3]);
    const pick = i => { const m = mx(i), c = [0, 1, 2, 3].filter(a => Q[i * 4 + a] === m); return c[Math.floor(r() * c.length)]; };
    const upd = (k, t) => { Q[k] += .5 * ((t === this.G ? 1 : .95 * mx(t)) - Q[k]); };
    for (let k = 1; k <= this.N; k++) {
      const a = r() < .1 ? Math.floor(r() * 4) : pick(p), t = this.step(p, a), i = p * 4 + a; upd(i, t); if (M[i] < 0) ks.push(i); M[i] = t;
      for (let j = 0; j < n; j++) { const q = ks[Math.floor(r() * ks.length)]; upd(q, err && r() < err ? this.free[Math.floor(r() * this.free.length)] : M[q]); }
      p = t; if (t === this.G) { p = this.S; ep++; } if (k % 200 === 0) snaps.push({ q: Q.slice(), ep });
    }
    return snaps;
  },
  path(q) { let p = this.S; const P = [p]; while (p !== this.G && P.length < 60) { const v = [0, 1, 2, 3].map(a => q[p * 4 + a]), m = Math.max(...v); if (m <= 0) return null; p = this.step(p, v.indexOf(m)); P.push(p); } return p === this.G ? P : null; },
  all(n, err) { const k = n + '|' + err; return this.memo[k] ||= (() => { const R = Array.from({ length: this.RUN }, (_, i) => this.sim(n, err, i * 7 + 1)); const W = R.map(x => x.map(y => this.path(y.q) ? 1 : 0)), ok = R[0].map((_, j) => W.reduce((a, w) => a + w[j], 0) / this.RUN), fit = W.map(w => w.reduce((a, q, j) => a + ((ok[j] >= .5) === !!q), 0)); return { one: R[fit.indexOf(Math.max(...fit))], ok, ep: R[0].map((_, j) => R.map(x => x[j].ep).sort((a, b) => a - b)[this.RUN >> 1]) }; })(); },
  sl: x => Math.sign(x) * Math.log(Math.abs(x) + 1), se: x => Math.sign(x) * (Math.exp(Math.abs(x)) - 1),
  f(v) { const a = Math.abs(v), g = v < 0 ? '−' : ''; if (a >= 1e8) return g + +(a / 1e8).toPrecision(3) + ' 亿'; if (a >= 1e4) return g + +(a / 1e4).toPrecision(3) + ' 万'; return g + (a >= 100 ? Math.round(a).toLocaleString('en-US') : +a.toPrecision(3)); }
};
DEMO['dyna'] = el => {
  DV3.init(); const v = { k: 5, e: 0 }, NS3 = [[0, '不演练', 'var(--s1)'], [5, '每步演练 5 次', 'var(--s2)'], [30, '每步演练 30 次', 'var(--s3)']], box = h('div'), say = h('p', { class: 'say' }), C = 24;
  const one = (n, name, c, R) => {
    const q = R.one[v.k].q, P = DV3.path(q), g = svg(DV3.W * C + 2, DV3.H * C + 2, name + '学到的走法'); g.setAttribute('style', 'width:100%;height:auto');
    for (let i = 0; i < DV3.W * DV3.H; i++) {
      const x = i % DV3.W * C + 1, y = Math.floor(i / DV3.W) * C + 1, w = DV3.wall.has(i), inP = P && P.includes(i);
      g.append(s('rect', { x, y, width: C, height: C, fill: w ? 'var(--mut)' : inP ? c : 'none', 'fill-opacity': w ? .55 : .3, stroke: 'var(--line)', 'stroke-width': 1 }));
      if (i === DV3.S || i === DV3.G) { g.append(s('text', { x: x + C / 2, y: y + C / 2 + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'currentColor' }, i === DV3.S ? '起' : '终')); continue; }
      if (w) continue; const u = [0, 1, 2, 3].map(a => q[i * 4 + a]), m = Math.max(...u); if (m <= 1e-6) continue;
      const [dx, dy] = DV3.D[u.indexOf(m)], X = x + C / 2, Y = y + C / 2, L = 7;
      g.append(s('path', { d: `M${X - dx * L} ${Y - dy * L}L${X + dx * L} ${Y + dy * L}M${X + dx * L - dx * 5 - dy * 4} ${Y + dy * L - dy * 5 - dx * 4}L${X + dx * L} ${Y + dy * L}L${X + dx * L - dx * 5 + dy * 4} ${Y + dy * L - dy * 5 + dx * 4}`, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6 }));
    }
    return h('div', {}, h('p', { style: 'margin:0 0 4px;font-size:14px;font-weight:600' }, name), g, h('p', { class: 'mut', style: 'margin:4px 0 0;font-size:13px' }, `到过终点 ${R.one[v.k].ep} 次，` + (P ? `现在 ${P.length - 1} 步走到` : '还不会走')));
  };
  const draw = () => {
    const A = NS3.map(([n]) => DV3.all(n, v.e)), X = v.k * 200, pc = q => Math.round(q * 100) + '%';
    const g = chart({ x: [0, DV3.N], y: [0, 1], xt: innerWidth < 600 ? [0, 2000, 4000, 6000] : range(0, 6000, 6), yt: [0, .5, 1], fy: pc, fx: q => q.toLocaleString('en-US'), xl: '真实走过的步数', yl: '学会走到终点的比例', ht: 220, marks: [{ x: X, t: '' }], series: NS3.map(([, name, color], i) => ({ name, color, pts: A[i].ok.map((y, j) => [j * 200, y]) })), label: '三种演练次数下学会的比例' });
    box.replaceChildren(h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin:10px 0 16px' }, NS3.map(([n, name, c], i) => one(n, name, c, A[i]))), key(NS3.map(([, t, c]) => [c, t])), g);
    say.innerHTML = `真实走 ${X.toLocaleString('en-US')} 步后，重复 ${DV3.RUN} 次实验，学会走到终点的比例：不演练 <b>${pc(A[0].ok[v.k])}</b>，演练 5 次 <b>${pc(A[1].ok[v.k])}</b>，演练 30 次 <b>${pc(A[2].ok[v.k])}</b>。` + (v.e ? (v.k < 5 ? '<br>走得还太少，往右拖。' : '<br>只有 1% 的想象是错的，演练 30 次却比 5 次更差：练得越多，越容易把错误当真。' + (A[0].ok[v.k] > A[1].ok[v.k] ? '走得够久以后，<b>不演练的反而最好</b>。' : '') + '所以世界模型必须学得准，还要不断用新的真实经历来校正。') : (v.k < 3 ? '<br>走得还太少，往右拖。' : '<br>走同样多的路，会演练的学得快得多。再试试让世界模型出一点错。'));
  };
  el.append(row(slider('真实走了多少步', 0, 30, 1, 5, q => { v.k = +q; draw(); }, q => (q * 200).toLocaleString('en-US'))), row(h('span', {}, '世界模型'), ...seg([[0, '准确'], [.01, '有 1% 想错']], 0, q => { v.e = +q; draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '迷宫画的是最接近多数情况的一次实验，曲线是 40 次的统计；箭头是它认为最好的方向，涂色是它会走的路线。这里用的是 1991 年的 Dyna 算法，世界模型只是一张“在哪、往哪走、到了哪”的表；“想错”指以为自己到了随机的一格。Dreamer 用神经网络代替这张表，道理相同，规模大得多。'));
  draw();
};
DEMO['retnorm'] = el => {
  const v = { z: 0, o: 0 }, ETA = 3e-4, box = h('div'), say = h('p', { class: 'say' }), r = rng(8), B = range(1, 200, 199).map(() => r()), Z = range(-6, 5, 110);
  const stat = z => { const k = 10 ** z, R = B.map((b, i) => (v.o && i % 40 === 7 ? 1000 * (1 + b) : b) * k), S = [...R].sort((a, b) => a - b), m = R.reduce((a, b) => a + b) / 200, sd = Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / 200), P = S[Math.floor(.95 * 199)] - S[Math.floor(.05 * 199)], gap = .25 * k; return { gap, P, sd, x: [gap / ETA, gap / sd / ETA, gap / Math.max(1, P) / ETA] }; };
  const N3 = [['不处理', 'var(--s1)'], ['除以标准差', 'var(--s2)'], ['Dreamer 的做法', 'var(--s3)']], p = q => 1 / (1 + Math.exp(-q)), pct = q => q > .999 ? '几乎 100%' : Math.round(q * 100) + '%';
  const times = q => q >= 1e4 ? DV3.f(q) + '倍' : q >= 1 ? DV3.f(q) + ' 倍' : q >= .01 ? +q.toPrecision(1) + ' 倍' : '不到 0.01 倍';
  const sc = z => { const k = 10 ** z; return k >= 1e4 ? '0 到 ' + DV3.f(k) : '0 到 ' + +k.toPrecision(1); };
  const draw = () => {
    const T = stat(v.z), g = chart({ x: [1e-6, 1e5], y: [1e-3, 1e9], logx: true, logy: true, xt: innerWidth < 600 ? [1e-6, 1e-3, 1, 1e4] : [1e-6, 1e-4, 1e-2, 1, 100, 1e4], yt: [1e-3, 1, 1e3, 1e6, 1e9], fx: q => q >= 1e4 ? DV3.f(q) : +q.toPrecision(1), fy: q => q >= 1e3 ? DV3.f(q) : +q.toPrecision(1), xl: '这个游戏的分数有多大', yl: '分数差距是探索奖励的几倍', marks: [{ x: 10 ** v.z, t: '' }, { y: 1, t: '' }], ht: 280,
      series: N3.map(([name, color], i) => ({ name, color, dash: i === 0 ? '6 4' : undefined, pts: Z.map(z => [10 ** z, stat(z).x[i]]) })), label: '不同归一化方法下，分数与探索奖励的相对大小' });
    T.x.forEach((y, i) => g.append(s('circle', { cx: g.X(10 ** v.z), cy: g.Y(y), r: 5, fill: N3[i][1], stroke: 'var(--bg)', 'stroke-width': 2, 'pointer-events': 'none' })));
    const tb = h('table', {}, h('tr', {}, ['做法', '除以多少', '分数差距是探索奖励的', '选较好动作的概率'].map(t => h('th', {}, t))), N3.map(([n], i) => h('tr', {}, [n, i === 0 ? '1' : i === 1 ? DV3.f(+T.sd.toPrecision(2)) : DV3.f(+Math.max(1, T.P).toPrecision(2)), times(T.x[i]), pct(p(T.x[i]))].map(t => h('td', {}, t)))));
    box.replaceChildren(key(N3.map(([n, c]) => [c, n])), g, h('div', { style: 'overflow-x:auto' }, tb));
    const [a, b, d] = T.x;
    say.innerHTML = v.o ? (v.z >= 0 ? '有 2.5% 的局得分高出上千倍。标准差被这几局撑大，正常的好坏之分被缩小了几百倍；Dreamer 只看 5% 到 95% 之间，<b>不受影响</b>。' : '少数高分局把标准差撑大了。把分数调大一点，看两种做法的差别。')
      : d < 1 ? `分数只有这么一点点，多半是<b>还没找到奖励</b>，看到的差别是网络的误差。Dreamer 不放大它，继续多尝试；除以标准差则把误差放大，立刻认准一个动作，不再探索。`
      : v.z > 0.3 ? `分数再大，Dreamer 除完都差不多，探索的力度<b>不随分数大小改变</b>。不处理的话，差距是探索奖励的 ${times(a)}，探索几乎不起作用。`
      : '分数是这个大小时，三种做法都能分清好坏。向左拖，模拟“还没找到奖励”；向右拖，模拟分数很大的游戏。';
  };
  el.append(row(slider('分数范围', -6, 5, .5, 0, q => { v.z = +q; draw(); }, sc)), row(h('span', {}, '得分分布'), ...seg([[0, '均匀'], [1, '混入少数超高分']], 0, q => { v.o = +q; draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '模拟 200 局的回报；“分数差距”取两个动作相差范围的四分之一，探索奖励的权重取论文的 0.0003。横线以下，探索占上风；以上，追求分数占上风。概率按两个动作、训练到平衡时计算，实际训练中还有别的因素。'));
  draw();
};
DEMO['symexp'] = el => {
  const v = { u: DV3.sl(10) }, box = h('div'), say = h('p', { class: 'say' }), W = innerWidth < 600 ? 400 : 760, HT = 190, X = u => 26 + (u + 20) / 40 * (W - 52), F = DV3.f;
  const draw = () => {
    const y = DV3.se(v.u), k = Math.min(19, Math.floor(v.u)), a = DV3.se(k), b = DV3.se(k + 1), wb = (y - a) / (b - a), wa = 1 - wb, base = 140, g = svg(W, HT, '目标数值落在哪两个格子之间');
    for (let i = -20; i <= 20; i++) { const p = i === k ? wa : i === k + 1 ? wb : 0; g.append(s('line', { x1: X(i), x2: X(i), y1: base, y2: base + 5, stroke: 'var(--mut)' })); if (p > .001) { g.append(s('rect', { x: X(i) - W / 110, y: base - p * 88, width: W / 55, height: p * 88, rx: 2, fill: 'var(--s1)' })); } }
    g.append(s('line', { x1: X(-20), x2: X(20), y1: base, y2: base, stroke: 'var(--mut)' }));
    for (const i of W < 500 ? [-20, -10, 0, 10, 20] : [-20, -15, -10, -5, 0, 5, 10, 15, 20]) g.append(s('text', { x: X(i), y: base + 20, 'text-anchor': i === -20 ? 'start' : i === 20 ? 'end' : 'middle', 'font-size': 12, fill: 'currentColor' }, F(DV3.se(i))));
    g.append(s('text', { x: W / 2, y: base + 40, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--mut)' }, '格子所在的数值（按 symexp 排开，每格约大 2.7 倍）'), s('path', { d: `M${X(v.u)} ${base - 96}l-5 -8h10z`, fill: 'var(--s2)' }), s('text', { x: Math.max(60, Math.min(W - 60, X(v.u))), y: base - 110, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'currentColor' }, '目标 ' + F(y)));
    // 网络输出全为 0 时的梯度大小：平方损失 |y|；symlog 平方损失 |symlog y|；twohot 为 softmax 减目标的长度
    const G = Math.sqrt(39 * (1 / 41) ** 2 + (1 / 41 - wa) ** 2 + (1 / 41 - wb) ** 2);
    const tb = h('table', {}, h('tr', {}, ['让网络预测什么', '刚开始训练时的梯度大小'].map(t => h('th', {}, t))), [['原数（平方损失）', F(Math.abs(y))], ['symlog 后的数（平方损失）', Math.abs(v.u).toFixed(2)], ['每个格子的概率（twohot）', G.toFixed(2)]].map(q => h('tr', {}, q.map(t => h('td', {}, t)))));
    box.replaceChildren(g, h('div', { style: 'overflow-x:auto' }, tb)); const P = q => (q * 100).toFixed(1) + '%';
    say.innerHTML = `写成两个格子：<b>${P(wa)}</b> 放在 ${F(a)}，<b>${P(wb)}</b> 放在 ${F(b)}。加权平均：${wa.toFixed(3)} × ${F(a)} + ${wb.toFixed(3)} × ${F(b)} ≈ <b>${F(wa * a + wb * b)}</b>，正好还原。`;
  };
  const ctl = h('div'), sl = () => ctl.replaceChildren(row(slider('目标数值', -14, 14, .05, +v.u.toFixed(2), q => { v.u = +q; draw(); }, q => F(DV3.se(+q)))));
  el.append(ctl, row(h('span', {}, '试试'), ...[-1000, 0, .5, 10, 1000, 1e6].map(n => button(F(n), () => { v.u = DV3.sl(n); sl(); draw(); }))), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '论文只写了格子从 −20 到 +20 再做 symexp，没有写总数；这里按间隔 1 画成 41 格，实际实现可以更密。梯度按网络输出全为 0（论文把输出权重初始化为 0）计算：此时每格概率相等，正负抵消，预测恰好是 0。'));
  sl(); draw();
};
