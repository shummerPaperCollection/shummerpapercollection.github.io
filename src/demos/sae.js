// 稀疏自编码器的两个演示：现场训练，找出藏起来的方向；修补几个方向才能换掉一个概念
DEMO['saefind'] = el => {
  const TRUE = [12, 80, 155, 226, 300].map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]), AL = [0, .1, .3, .6, 1], PS = [.08, .2, .5], ST = [0, 40, 120, 300, 700, 1500], v = { a: 0, p: 0, H: 5, s: 5 }, box = h('div'), say = h('p', { class: 'say' }), memo = {};
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1], gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const make = (p, r) => { const X = []; while (X.length < 1400) { const x = [0, 0]; TRUE.forEach(g => { if (r() < p) { const a = .6 + .8 * r(); x[0] += a * g[0]; x[1] += a * g[1]; } }); if (x[0] || x[1]) X.push(x); } return X; };
  // 绑定权重、每行归一化、ReLU 加偏置、平方误差加 α·Σc；Adam，和论文的公式 (1)–(4) 相同，只是缩小到 2 维
  const train = (X, H, al, r) => {
    const N = 3 * H, W = new Float64Array(N), m = new Float64Array(N), q = new Float64Array(N), snap = [], norm = () => { for (let i = 0; i < H; i++) { const z = Math.hypot(W[2 * i], W[2 * i + 1]) || 1; W[2 * i] /= z; W[2 * i + 1] /= z; } }; for (let i = 0; i < 2 * H; i++) W[i] = gs(r); norm();
    for (let t = 1; t <= 1501; t++) {
      if (ST.includes(t - 1)) snap.push(Array.from({ length: H }, (_, i) => [W[2 * i], W[2 * i + 1], W[2 * H + i]])); const g = new Float64Array(N);
      for (let b = 0; b < 32; b++) { const x = X[r() * X.length | 0], c = [], e = [-x[0], -x[1]]; for (let i = 0; i < H; i++) { const z = W[2 * i] * x[0] + W[2 * i + 1] * x[1] + W[2 * H + i]; c.push(z); if (z > 0) { e[0] += z * W[2 * i]; e[1] += z * W[2 * i + 1]; } } for (let i = 0; i < H; i++) if (c[i] > 0) { const d = al + 2 * (e[0] * W[2 * i] + e[1] * W[2 * i + 1]); g[2 * H + i] += d / 32; g[2 * i] += (d * x[0] + 2 * e[0] * c[i]) / 32; g[2 * i + 1] += (d * x[1] + 2 * e[1] * c[i]) / 32; } }
      const L = .01 * Math.min(1, 2 * (1 - t / 1500) + .02); for (let k = 0; k < N; k++) { m[k] = .9 * m[k] + .1 * g[k]; q[k] = .999 * q[k] + .001 * g[k] * g[k]; W[k] -= L * m[k] / (1 - .9 ** t) / (Math.sqrt(q[k] / (1 - .999 ** t)) + 1e-8); } norm();
    } return snap;
  };
  const stat = (X, F) => { let on = 0, e = 0, T = 0; const use = F.map(() => 0); X.forEach(x => { const R = [-x[0], -x[1]]; F.forEach((f, i) => { const c = dot(f, x) + f[2]; if (c > 0) { on++; use[i]++; R[0] += c * f[0]; R[1] += c * f[1]; } }); e += dot(R, R); T += dot(x, x); }); return { on: on / X.length, e: e / T, hit: TRUE.map(g => F.some((f, i) => use[i] > X.length * .002 && dot(f, g) > .985)), use }; };
  const get = () => memo[[v.a, v.p, v.H]] ||= range(1, 16, 15).map(s => { const r = rng(s * 7), X = make(PS[v.p], r); return { X, S: train(X, v.H, AL[v.a], r) }; });
  const draw = () => {
    const R = get(), Q = R.map(o => stat(o.X, o.S[v.s])), avg = k => Q.reduce((z, q) => z + k(q), 0) / Q.length, nh = q => q.hit.filter(Boolean).length, mh = avg(nh), pick = Q.map((q, i) => [Math.abs(nh(q) - mh), i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][1], F = R[pick].S[v.s], q = Q[pick];
    const g = svg(420, 330, '数据点、藏起来的方向和学到的方向'), cx = 210, cy = 165, U = 62; R[pick].X.slice(0, 700).forEach(x => g.append(s('circle', { cx: cx + x[0] * U, cy: cy - x[1] * U, r: 1.7, fill: 'currentColor', 'fill-opacity': .22 })));
    TRUE.forEach((t, i) => g.append(s('path', { d: `M${cx} ${cy}L${cx + t[0] * 150} ${cy - t[1] * 150}`, stroke: q.hit[i] ? 'var(--ok)' : 'var(--mut)', 'stroke-width': q.hit[i] ? 2.4 : 1.6, 'stroke-dasharray': '6 5', fill: 'none' })));
    F.forEach((f, i) => { const L = 112, x = cx + f[0] * L, y = cy - f[1] * L, a = Math.atan2(-f[1], f[0]), dead = q.use[i] <= R[pick].X.length * .002, c = dead ? 'var(--mut)' : 'var(--s2)', w = z => `${x - 13 * Math.cos(a + z)} ${y - 13 * Math.sin(a + z)}`; g.append(s('path', { d: `M${cx} ${cy}L${x} ${y}M${w(.42)}L${x} ${y}L${w(-.42)}`, stroke: c, 'stroke-width': 3.2, fill: 'none', 'stroke-opacity': dead ? .5 : 1, 'stroke-linecap': 'round' })); }); g.style.maxWidth = '520px';
    const f1 = z => z.toFixed(1), pc = z => (z * 100).toFixed(z < .1 && z > 0.0005 ? 1 : 0) + '%', H = avg(q => q.e), T = h('table', {}, h('tr', {}, ['16 次训练的平均', '结果'].map(z => h('th', {}, z))), [['找对的方向（共 5 个）', f1(mh)], ['每个数据点亮几个开关', f1(avg(q => q.on))], ['没能还原的比例', pc(H)]].map(z => h('tr', {}, h('td', {}, z[0]), h('td', {}, h('b', {}, z[1])))));
    box.replaceChildren(key([['currentColor', '数据点（激活向量）'], ['var(--mut)', '藏起来的真实方向'], ['var(--ok)', '真实方向，已找到'], ['var(--s2)', '学到的开关']]), g, h('div', { style: 'overflow-x:auto' }, T));
    say.innerHTML = v.s < 5 ? (v.s === 0 ? '还没开始训练，箭头是随机的。往右拖“训练到第几步”。' : `训练到第 ${ST[v.s]} 步，箭头正在转动。`) : v.H < 5 ? `只给 ${v.H} 个开关，却有 5 个方向，最多只能找到 ${v.H} 个；实际平均只找对 <b>${f1(mh)}</b> 个，因为一个箭头得兼顾好几个方向。真实的模型里，没人知道该给多少个。` : v.p === 2 ? '每个方向有一半机会出现，数据点几乎都是好几个方向混在一起。<b>没有稀疏，就很难看出原来的方向</b>，怎么调惩罚都不理想。' : v.a === 0 ? `不加惩罚：还原得<b>几乎一点不差</b>，平均却只找对 <b>${f1(mh)}</b> 个。这和训练前随便指的水平差不多：箭头不用对准真实方向，也能把平面上的点拼出来。` : v.a <= 2 ? `加了一点惩罚，平均找对 <b>${f1(mh)}</b> 个，每个点亮 ${f1(avg(q => q.on))} 个开关。${mh < 3.5 ? '还不够。' : '已经接近，再加一点试试。'}` : `平均找对 <b>${f1(mh)}</b> 个，每个点只亮约 ${f1(avg(q => q.on))} 个。代价是有 <b>${pc(H)}</b> 没能还原：惩罚把每个开关的亮度都压低了一截。` + (v.p === 1 && v.H === 5 ? '<br>方向同时出现得多了，比 8% 时更难找全。' : '');
  };
  el.append(row(slider('稀疏惩罚 α', 0, 4, 1, 0, q => { v.a = +q; draw(); }, q => AL[q]), slider('训练到第几步', 0, 5, 1, 5, q => { v.s = +q; draw(); }, q => ST[q])), row(h('span', {}, '每个方向出现的机会'), ...seg([[0, '8%'], [1, '20%'], [2, '50%']], 0, q => { v.p = +q; draw(); })), row(h('span', {}, '开关个数'), ...seg([[3, '3'], [5, '5'], [8, '8']], 5, q => { v.H = +q; draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '训练就在你的浏览器里进行。平面上藏着 5 个方向，每个数据点由其中出现的几个加在一起。公式与论文相同，只是从 512 维缩小到 2 维。学到的箭头与真实方向夹角小于约 10 度（余弦大于 0.985）算找对，随便指也能碰巧对上一个多。图中画的是 16 次训练里最接近平均的一次；灰色箭头是几乎从不亮的“死开关”。')); draw();
};
DEMO['saepatch'] = el => {
  // 译者离线模拟，4 种惩罚各 12 组、每组 60 对句子的平均：16 维空间里藏 32 个方向；目标与原句只差一个方向
  const D = { 0: [1, .85, .74, .65, .57, .5, .44, .38, .33, .29, .25, .21, .18], .1: [1, .78, .61, .5, .42, .36, .32, .28, .25, .23, .22, .21, .2], .3: [1, .76, .51, .45, .42, .4, .39, .39, .39, .39, .39, .39, .39], .6: [1, .78, .58, .54, .53, .52, .52, .52, .52, .52, .52, .52, .52] }, PCA = [1, .81, .67, .57, .49, .41, .35, .29, .24, .2, .15, .12, .09], FD = { 0: 0, .1: 1.4, .3: 16.9, .6: 21.4 };
  const v = { a: .3, k: 2 }, box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const A = D[v.a], pts = B => B.map((q, i) => [i, q * 100]), g = chart({ x: [0, 12], y: [0, 105], xt: [0, 2, 4, 6, 8, 10, 12], yt: [0, 25, 50, 75, 100], xl: '改动了几个方向', yl: '与目标的差距还剩（%）', ht: 230, marks: [{ x: v.k, t: '' }], series: [{ name: '字典', color: 'var(--s1)', pts: pts(A) }, { name: 'PCA', color: 'var(--s2)', dash: '6 4', pts: pts(PCA) }], label: '改动的方向数与剩余差距' });
    [[A, 'var(--s1)'], [PCA, 'var(--s2)']].forEach(([B, c]) => g.append(s('circle', { cx: g.X(v.k), cy: g.Y(B[v.k] * 100), r: 5.5, fill: c })));
    box.replaceChildren(key([['var(--s1)', '稀疏自编码器的字典'], ['var(--s2)', 'PCA']]), g); const a = A[v.k] * 100, p = PCA[v.k] * 100, cr = A.findIndex((q, i) => i > 0 && q > PCA[i]);
    say.innerHTML = (v.k === 0 ? '还没有改动，差距是 100%。' : `改 ${v.k} 个方向后，字典还差 <b>${a.toFixed(0)}%</b>，PCA 还差 <b>${p.toFixed(0)}%</b>。`) + `<br>` + (v.a === 0 ? `不加惩罚的字典，32 个真实方向<b>一个都没找对</b>，所以从头到尾都不如 PCA。` : `这个字典平均找对了 32 个真实方向中的约 ${FD[v.a].toFixed(0)} 个。改到第 ${cr} 个时，PCA 开始反超。`) + (v.a >= .3 ? `它很快就停在约 ${(A[12] * 100).toFixed(0)}%：惩罚越重，丢掉的信息越多，再改也补不回来。` : v.a === .1 ? '惩罚很轻时，前期的优势也很小。' : '');
  };
  el.append(row(slider('改动几个方向', 0, 12, 1, 2, q => { v.k = +q; draw(); })), row(h('span', {}, '训练字典时的惩罚 α'), ...seg([[0, '0'], [.1, '0.1'], [.3, '0.3'], [.6, '0.6']], .3, q => { v.a = +q; draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '译者的模拟：16 维空间里藏着 32 个方向，原句和目标句只差一个（“Bob”换成“Vanessa”），每步挑最有用的方向改。纵轴是向量之间的距离，论文图 3 用的是模型输出的 KL 散度，数值不能直接对比，但形状相似：字典起步快、后来停住，PCA 起步慢、最后更低。')); draw();
};
