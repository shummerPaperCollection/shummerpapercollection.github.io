// METR 时间跨度的两个演示：拟合一条成功率曲线；把趋势线外推到更长的任务
const METR = {
  t: m => m < 0.995 ? +(m * 60).toPrecision(2) + ' 秒' : m < 59.5 ? +m.toPrecision(2) + ' 分钟' : +(m / 60).toPrecision(m < 6000 ? 2 : 3) + ' 小时',
  sg: z => 1 / (1 + Math.exp(-z)),
  // 逻辑回归：z = a + b·ln t，跨度 h = exp(-a/b)，陡度 = -b；带一点点正则，避免全对或全错时发散
  fit: D => {
    const X = D.map(d => Math.log(d[0])), F = (a, b) => D.reduce((q, d, i) => { const z = a + b * X[i]; return q - Math.log1p(Math.exp(d[1] ? -z : z)); }, -5e-4 * (a * a + b * b));
    let a = 0, b = 0, f = F(a, b);
    for (let k = 0; k < 60; k++) {
      let ga = -1e-3 * a, gb = -1e-3 * b, A = 1e-3, B = 0, C = 1e-3;
      D.forEach((d, i) => { const x = X[i], p = METR.sg(a + b * x), w = p * (1 - p); ga += d[1] - p; gb += (d[1] - p) * x; A += w; B += w * x; C += w * x * x; });
      const d = A * C - B * B, da = (C * ga - B * gb) / d, db = (A * gb - B * ga) / d; let s = 1, n;
      while ((n = F(a + s * da, b + s * db)) < f && s > 1e-6) s /= 2;
      a += s * da; b += s * db; if (Math.abs(n - f) < 1e-10) break; f = n;
    }
    return { h: Math.exp(-a / b), b: -b };
  },
  like: (D, h, b) => Math.exp(D.reduce((s, [t, y]) => { const p = METR.sg(b * Math.log(h / t)); return s + Math.log(Math.max(1e-9, y ? p : 1 - p)); }, 0) / D.length),
  M: [['GPT-2', 2019.12, 2 / 60], ['GPT-3', 2020.41, 9 / 60], ['GPT-3.5', 2022.2, 36 / 60], ['GPT-4', 2023.2, 5], ['GPT-4 1106', 2023.85, 8.56], ['GPT-4o', 2024.36, 9.17], ['Claude 3.5 Sonnet', 2024.47, 18.22], ['o1-preview', 2024.7, 22], ['Claude 3.5 Sonnet (New)', 2024.81, 28.98], ['o1', 2024.93, 39.21], ['Claude 3.7 Sonnet', 2025.15, 54], ['o3', 2025.29, 110]]
};
DEMO['horizonfit'] = el => {
  const v = { m: 39, seed: 1, lh: Math.log10(4), b: 0.5 }, box = h('div'), say = h('p', { class: 'say' }), ctl = h('div'), B0 = 0.86; let D = [], best;
  const gen = () => { const r = rng(v.seed * 97 + 5); D = range(0, 1, 79).map(q => { const t = Math.exp(Math.log(1 / 60) + (Math.log(960) - Math.log(1 / 60)) * (q + (r() - .5) / 90)); return [t, r() < METR.sg(B0 * Math.log(v.m / t)) ? 1 : 0, r()]; }); best = METR.fit(D); };
  const draw = () => {
    const H = 10 ** v.lh, h80 = H * Math.exp(-Math.log(4) / v.b), T = range(Math.log10(1 / 60), Math.log10(960), 120).map(q => 10 ** q);
    const g = chart({ x: [1 / 60, 960], y: [0, 1], logx: true, xt: innerWidth < 600 ? [1 / 60, 1, 60, 960] : [1 / 60, 1 / 6, 1, 10, 60, 480], yt: [0, .25, .5, .8, 1], fx: METR.t, fy: q => Math.round(q * 100) + '%', xl: '人要花多久', yl: '成功率', marks: [{ x: H, t: '' }],
      series: [{ name: '你的曲线', color: 'var(--s1)', pts: T.map(t => [t, METR.sg(v.b * Math.log(H / t))]) }], label: '任务长度与成功率的拟合曲线' });
    for (const [t, y, j] of D) g.append(s('circle', { cx: g.X(t), cy: g.Y(y ? 1 - j * .07 : j * .07), r: 3, fill: y ? 'var(--ok)' : 'var(--bad)', 'fill-opacity': .75, 'pointer-events': 'none' }));
    const right = g.X(H) < g.X(60); g.append(s('circle', { cx: g.X(H), cy: g.Y(.5), r: 5, fill: 'var(--s1)', stroke: 'var(--bg)', 'stroke-width': 2, 'pointer-events': 'none' }), s('text', { x: g.X(H) + (right ? 10 : -10), y: g.Y(.5) + (right ? -6 : 16), 'text-anchor': right ? 'start' : 'end', 'pointer-events': 'none' }, '一半成功：' + METR.t(H)));
    const L = METR.like(D, H, v.b), Lb = METR.like(D, best.h, best.b), ok = Lb - L < 0.004;
    box.replaceChildren(key([['var(--ok)', '做成的任务'], ['var(--bad)', '失败的任务'], ['var(--s1)', '你的曲线']]), g);
    say.innerHTML = `50% 时间跨度 <b>${METR.t(H)}</b>，80% 时间跨度 <b>${METR.t(h80)}</b>，相差 ${(H / h80).toFixed(1)} 倍。<br>贴合程度 <b>${(L * 100).toFixed(1)}</b> 分，这批数据最高能到 ${(Lb * 100).toFixed(1)} 分。` + (ok ? '已经很贴合了。' : '还能更贴合，继续调，或者点“自动拟合”。');
  };
  const sliders = () => ctl.replaceChildren(row(slider('时间跨度', -1.8, 3, .02, +v.lh.toFixed(2), q => { v.lh = +q; draw(); }, q => METR.t(10 ** q)), slider('曲线陡度', .2, 3, .02, +v.b.toFixed(2), q => { v.b = +q; draw(); }, q => (+q).toFixed(2))));
  const boot = h('p', { class: 'mut', style: 'font-size:13px' });
  const clear = () => { boot.textContent = '“重抽 300 次”会从这 80 个任务里反复随机抽取，看拟合出的跨度会晃动多大。这就是论文误差线的来历（论文还多了两层）。'; };
  el.append(row(h('span', {}, '模拟的模型'), ...seg([[5, 'GPT-4'], [39, 'o1'], [110, 'o3']], 39, q => { v.m = +q; gen(); clear(); draw(); })), ctl, row(
    button('自动拟合', () => { v.lh = Math.min(3, Math.max(-1.8, Math.log10(best.h))); v.b = Math.min(3, Math.max(.2, best.b)); sliders(); draw(); }),
    button('换一批任务', () => { v.seed++; gen(); clear(); draw(); }),
    button('重抽 300 次', () => { const r = rng(v.seed + 11), H = range(1, 300, 299).map(() => METR.fit(D.map(() => D[Math.floor(r() * D.length)])).h).sort((a, b) => a - b); boot.textContent = `重抽 300 次，95% 的结果落在 ${METR.t(H[7])} 到 ${METR.t(H[292])} 之间。真实答案（生成数据时用的）是 ${METR.t(v.m)}。只有 80 个任务，误差就是这么大。`; })),
    box, say, boot, h('p', { class: 'mut', style: 'font-size:13px' }, '数据是模拟的：时间跨度取论文图 4 的数值，陡度统一取 0.86，使 80% 跨度比 50% 短 5 倍，与论文所说的 4 至 6 倍相符。每个圆点是一个任务，不是论文的原始数据。'));
  gen(); clear(); sliders(); draw();
};
DEMO['horizontrend'] = el => {
  const v = { s: 2019, g: 10020, k: 3, d: 100 }, K = [.1, .25, .5, 1, 2], KN = ['十分之一', '四分之一', '一半', '不变', '两倍'], T0 = 2025.29, box = h('div'), say = h('p', { class: 'say' }), G = { 480: '8 小时', 2400: '40 小时（一周）', 10020: '167 小时（一个月）', 120000: '2,000 小时（一年）' };
  const reg = s0 => { const P = METR.M.filter(m => m[1] >= s0), n = P.length, x = P.map(m => m[1]), y = P.map(m => Math.log2(m[2])), mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n, b = x.reduce((a, q, i) => a + (q - mx) * (y[i] - my), 0) / x.reduce((a, q) => a + (q - mx) ** 2, 0); return { n, b, a: my - b * mx }; };
  const when = (r, k, d, g) => { const y0 = r.a + r.b * T0 + Math.log2(k), need = Math.log2(g) - y0, y = T0 + need / (need < 0 ? r.b : r.b / d); return y; };
  const ym = y => { const m = Math.min(12, Math.floor((y % 1) * 12) + 1); return y >= 2060 ? '2060 年以后' : `${Math.floor(y)} 年 ${m} 月`; };
  const draw = () => {
    const r = reg(v.s), k = K[v.k], d = v.d / 100, at = when(r, k, d, v.g), base = when(r, 1, 1, v.g), X1 = Math.max(2031, Math.min(2045, Math.ceil(at + 1))), y0 = r.a + r.b * T0 + Math.log2(k), top = Math.max(20000, v.g * 2);
    const L = t => t <= T0 ? 2 ** (r.a + r.b * t + Math.log2(k)) : 2 ** (y0 + (t - T0) * r.b / d);
    const cut = P => P.filter(p => p[1] <= top && p[1] >= 1 / 100), st = X1 - 2019 > 14 ? 5 : innerWidth < 600 ? 4 : 2;
    const g = chart({ x: [2018.8, X1], y: [1 / 100, top], logy: true, xt: range(0, Math.floor((X1 - 2019) / st), Math.floor((X1 - 2019) / st)).map(i => 2019 + i * st), yt: [1 / 60, 1, 60, 480, v.g].filter((q, i, A) => A.indexOf(q) === i), fx: q => q % 1 ? ym(q) : q, fy: METR.t, xl: '发布日期', yl: '50% 时间跨度', ht: 300, marks: at < X1 ? [{ x: at, t: '' }] : [],
      series: [{ name: '拟合', color: 'var(--s1)', pts: cut(range(Math.max(2018.8, v.s), T0, 60).map(t => [t, L(t)])) }, { name: '外推', color: 'var(--s2)', dash: '6 4', pts: cut(range(T0, X1, 200).map(t => [t, L(t)])) }], label: '时间跨度的趋势与外推' });
    for (const m of METR.M) g.append(s('circle', { cx: g.X(m[1]), cy: g.Y(m[2] * k), r: 4.5, fill: m[1] >= v.s ? 'var(--s1)' : 'var(--mut)', stroke: 'var(--bg)', 'stroke-width': 1.5, 'pointer-events': 'none' }, ));
    box.replaceChildren(key([['var(--s1)', `参与拟合的 ${r.n} 个模型`], ...(r.n < 12 ? [['var(--mut)', '没用上的模型']] : []), ['var(--s2)', '外推']]), g);
    const diff = at - base, day = 365.25 / r.b;
    say.innerHTML = `这 ${r.n} 个模型的翻倍时间约 <b>${Math.round(day)}</b> 天` + (d !== 1 ? `，之后假设变成 ${Math.round(day * d)} 天` : '') + `。照此外推，<b>${ym(at)}</b>前后达到 ${G[v.g]}。` + (k !== 1 || d !== 1 ? `<br>与不做任何改动相比，${Math.abs(diff) < .05 ? '几乎没有变化' : (diff > 0 ? '推迟' : '提前') + ' <b>' + Math.abs(diff).toFixed(1) + '</b> 年'}。` : '');
  };
  el.append(row(h('span', {}, '用哪些模型'), ...seg([[2019, '2019 年起'], [2023, '2023 年起'], [2024, '2024 年起']], 2019, q => { v.s = +q; draw(); })), row(select('目标长度', Object.entries(G), '10020', q => { v.g = +q; draw(); })),
    row(slider('假如跨度量错了，真实值是', 0, 4, 1, 3, q => { v.k = +q; draw(); }, q => KN[q]), slider('今后翻倍时间变成原来的', 50, 200, 10, 100, q => { v.d = +q; draw(); }, q => (q / 100).toFixed(1) + ' 倍')), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '跨度取自论文图 4 和表 9，发布日期由译者填写。只是把直线延长，不是预测；论文也强调，外推没有考虑趋势变化，也没有考虑换成真实工作会怎样。'));
  draw();
};
