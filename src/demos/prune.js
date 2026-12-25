// Minitron 的两个演示：真实训练的小网络剪枝；训练一个模型家族的开销
DEMO['prunetoy'] = el => {
  const f = x => Math.sin(2.2 * x) + .5 * Math.sin(5 * x + 1) + .25 * x, XS = range(-3, 3, 80), H0 = 32, STEPS = 400;
  const init = (H, r) => { const g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); return { H, w: Float64Array.from({ length: H * 3 + 1 }, (_, i) => i < H ? g() * 2 : i < 2 * H ? g() * 3 : i < 3 * H ? g() / Math.sqrt(H) : 0) }; };
  const fwd = (n, x, h) => { const { H, w } = n; let y = w[3 * H]; for (let j = 0; j < H; j++) { const a = Math.tanh(w[j] * x + w[H + j]); h[j] = a; y += a * w[2 * H + j]; } return y; };
  const err = n => { const h = new Float64Array(n.H); return XS.reduce((s, x) => s + (fwd(n, x, h) - f(x)) ** 2, 0) / XS.length; };
  const train = (n, target, steps, B, r, every) => { const N = n.w.length, m = new Float64Array(N), v = new Float64Array(N), g = new Float64Array(N), h = new Float64Array(n.H), H = n.H, w = n.w, out = []; for (let t = 0; t <= steps; t++) { if (every && t % every === 0) out.push([t, err(n)]); if (t === steps) break; g.fill(0); for (let b = 0; b < B; b++) { const x = -3 + 6 * r(), y = fwd(n, x, h), e = 2 * (y - target(x)) / B; g[3 * H] += e; for (let j = 0; j < H; j++) { g[2 * H + j] += e * h[j]; const q = e * w[2 * H + j] * (1 - h[j] * h[j]); g[j] += q * x; g[H + j] += q; } } const L = .02 * (.52 + .5 * Math.cos(Math.PI * t / steps)); for (let i = 0; i < N; i++) { m[i] = .9 * m[i] + .1 * g[i]; v[i] = .99 * v[i] + .01 * g[i] * g[i]; w[i] -= L * m[i] / (1 - .9 ** (t + 1)) / (Math.sqrt(v[i] / (1 - .99 ** (t + 1))) + 1e-8); } } return out; };
  const v = { K: 8, seed: 2, step: 0 }; let T, ord, mean, R; const box = h('div'), say = h('p', { class: 'say' });
  const teacher = () => { const r = rng(v.seed); T = init(H0, r); train(T, x => f(x) + .8 * (r() + r() + r() - 1.5), 4000, 32, r, 0); const a = new Float64Array(H0), s = new Float64Array(H0); mean = new Float64Array(H0); for (const x of XS) { fwd(T, x, a); a.forEach((q, j) => mean[j] += q / XS.length); } for (const x of XS) { fwd(T, x, a); a.forEach((q, j) => s[j] += Math.abs((q - mean[j]) * T.w[2 * H0 + j]) / XS.length); } ord = [...s.keys()].sort((x, y) => s[y] - s[x]); };
  const cut = o => { const K = v.K, n = { H: K, w: new Float64Array(3 * K + 1) }; o.slice(0, K).forEach((j, i) => { n.w[i] = T.w[j]; n.w[K + i] = T.w[H0 + j]; n.w[2 * K + i] = T.w[2 * H0 + j]; }); n.w[3 * K] = T.w[3 * H0] + o.slice(K).reduce((a, j) => a + mean[j] * T.w[2 * H0 + j], 0); return n; };
  const run = () => { const a = new Float64Array(H0), tea = x => fwd(T, x, a), q = rng(v.seed * 9 + 1), noisy = x => f(x) + 2 * (q() + q() + q() - 1.5), go = (n, tg) => train(n, tg, STEPS, 4, rng(v.seed * 77 + v.K), 20);
    R = [['剪掉不重要的 ＋ 老师教', 'var(--s1)', go(cut(ord), tea)], ['剪掉不重要的 ＋ 看带噪声的答案', 'var(--s2)', go(cut(ord), noisy), '6 4'], ['剪掉重要的 ＋ 老师教', 'var(--s3)', go(cut([...ord].reverse()), tea)], ['从零开始 ＋ 老师教', 'var(--s4)', go(init(v.K, rng(v.seed * 5)), tea)]]; };
  const draw = () => { const i = v.step / 20, N = R.map(([n, , p]) => [n, p[i][1]]);
    box.replaceChildren(key(R.map(([n, c]) => [c, n])), chart({ x: [0, STEPS], y: [.01, 10], logy: true, xt: [0, 100, 200, 300, 400], yt: [.01, .1, 1, 10], xl: '再训练的步数', yl: '与真实曲线的误差（对数刻度）', label: '四种做法的误差随再训练步数的变化', marks: v.step < STEPS ? [{ x: v.step, t: v.step + ' 步' }] : [], series: R.map(([name, color, p, dash]) => ({ name, color, dash, pts: p.map(([x, y]) => [x, Math.max(.01, Math.min(10, y))]) })) }));
    const S = [...N].sort((a, b) => a[1] - b[1]);
    say.innerHTML = `大网络有 32 个神经元，误差 ${err(T).toFixed(3)}；小网络留 <b>${v.K}</b> 个。第 <b>${v.step}</b> 步时，从好到坏：` + S.map(([n, e]) => `${n} <b>${e.toFixed(2)}</b>`).join('；') + '。' + (v.step === 0 ? '<br>刚剪完的排名先别当真，把步数往右拖，看名次怎样变。' : ''); };
  const redo = () => { run(); draw(); };
  el.append(row(slider('留下的神经元', 4, 24, 1, 8, q => { v.K = q; redo(); }), slider('看第几步', 0, STEPS, 20, 0, q => { v.step = q; draw(); }), button('换一个大网络', () => { v.seed = v.seed % 40 + 1; teacher(); redo(); })), box, say, h('p', { class: 'mut' }, '四条线都是浏览器里现场训练的真实小网络，任务是画一条曲线，不是语言模型。'));
  teacher(); redo();
};
DEMO['famcost'] = el => {
  const A = 4.4, S = [['8B', 2.5], ['4B', 1.2]], v = { r: 40, n: 1, t: false }, box = h('div'), say = h('p', { class: 'say' });
  const draw = () => { const small = S.reduce((s, [, c]) => s + c, 0) * v.n, full = A + small, extra = v.t ? A / 3 * S.length * v.n : 0, ours = A + (small + extra) / v.r, W = innerWidth < 600 ? 380 : 640, x = q => q / full * (W - 130), g = svg(W, 120, '两种做法的训练开销对比');
    const bar = (y, name, parts) => { let p = 118; g.append(s('text', { x: 0, y: y + 20, 'font-size': 13, fill: 'currentColor' }, name)); for (const [w, c] of parts) { const q = Math.max(1.5, x(w)); g.append(s('rect', { x: p, y, width: Math.max(1, q - 1.5), height: 30, rx: 3, fill: c })); p += q; } };
    bar(14, '每个都从头训练', [[A, 'var(--s1)'], [small, 'var(--s2)']]); bar(66, '剪枝再蒸馏', [[A, 'var(--s1)'], [(small + extra) / v.r, 'var(--s2)']]);
    box.replaceChildren(key([['var(--s1)', '15B 大模型'], ['var(--s2)', '所有小模型']]), g);
    say.innerHTML = `总开销从 ${full.toFixed(1)} 降到 ${ours.toFixed(2)}（单位：10¹⁷ × 步数），是原来的 1/${(full / ours).toFixed(2)}，也就是省 <b>${(full / ours).toFixed(1)} 倍</b>。` + `小模型那部分省了 ${(small / ((small + extra) / v.r)).toFixed(0)} 倍，但 15B 必须老老实实训完，所以无论小模型做得多省，总倍数都不会超过 <b>${(full / A).toFixed(2)}</b>。`; };
  el.append(row(slider('小模型的数据量缩小', 1, 100, 1, 40, q => { v.r = q; draw(); }, q => q + ' 倍'), select('家族里的小模型', [['1', '8B、4B 各一个（论文）'], ['2', '各两个'], ['4', '各四个']], '1', q => { v.n = +q; draw(); }), select('老师做前向计算的开销', [['0', '不计（论文）'], ['1', '计入（译者估算）']], '0', q => { v.t = q === '1'; draw(); })), box, say); draw();
};
