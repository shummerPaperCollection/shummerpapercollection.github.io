// Titans 的两个演示：都在浏览器里真实计算，向量为随机生成
const tiVec = (r, d) => { const v = Array.from({ length: d }, () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r())), n = Math.hypot(...v); return v.map(x => x / n); }, tiDot = (a, b) => a.reduce((q, x, i) => q + x * b[i], 0), tiZero = d => Array.from({ length: d }, () => Array(d).fill(0));
DEMO['memcap'] = el => {
  const d = 16, v = { m: 'add', n: 32, a: 0, seed: 1 }, box = h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin:10px 0' }), say = h('p', { class: 'say' });
  const run = seed => {
    const r = rng(seed * 97), K = [], V = [], M = tiZero(d); for (let i = 0; i < v.n; i++) { K.push(tiVec(r, d)); V.push(tiVec(r, d)); }
    for (let t = 0; t < v.n; t++) { const y = M.map(q => tiDot(q, K[t])), e = v.m === 'add' ? V[t] : V[t].map((x, i) => (x - y[i]) * .8); for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) M[i][j] = (1 - v.a) * M[i][j] + e[i] * K[t][j]; }
    return K.map((k, i) => { const y = M.map(q => tiDot(q, k)), n = Math.hypot(...y) || 1, c = V.map(x => tiDot(x, y) / n); return { c: c[i], ok: c.indexOf(Math.max(...c)) === i }; });
  };
  const draw = () => {
    const R = run(v.seed), q = Math.max(2, Math.round(v.n / 4)), cnt = A => A.filter(x => x.ok).length, B = range(1, 20, 19).map(i => run(v.seed + 1000 + i)), pc = f => Math.round(B.reduce((a, x) => a + cnt(f(x)), 0) / B.length / q * 100) + '%';
    box.replaceChildren(...R.map((x, i) => h('span', { title: `第 ${i + 1} 条，相似度 ${x.c.toFixed(2)}`, style: `width:30px;height:34px;border-radius:4px;display:grid;place-items:center;font-size:12px;line-height:1.1;text-align:center;` + (x.ok ? 'background:var(--s1);color:#fff' : 'border:1px dashed var(--mut);color:var(--mut)') }, h('span', { html: `${i + 1}<br>${x.ok ? '✓' : '×'}` }))));
    say.innerHTML = `存入 ${v.n} 条，这一批取对 <b>${cnt(R)}</b> 条。换 20 批取平均：最早的 ${q} 条取对 <b>${pc(x => x.slice(0, q))}</b>，最近的 ${q} 条取对 <b>${pc(x => x.slice(-q))}</b>。<br>` + (v.n <= 8 ? '条目还少，表里放得下。把条目数往右拉。' : v.m === 'add' ? (v.a ? '每步都淡化旧内容，新内容受到的干扰变小，代价是旧的先丢。' : '只管往上叠：旧的没有被删，但所有内容互相干扰，新旧一起变糊。这就是“记忆溢出”。') : '先看已经记住多少，只补上差的部分。新内容写得很准，但表就这么大，旧内容会被挤掉。') + '无论哪种规则，容量都有限，所以“记什么、忘什么”才重要。';
  };
  el.append(row(...[].concat(seg([['add', '只会累加（线性注意力）'], ['err', '先算差再写（梯度更新）']], v.m, q => { v.m = q; draw(); }))), row(slider('存入多少条', 4, 64, 4, v.n, q => { v.n = q; draw(); }), slider('每步遗忘', 0, .2, .01, v.a, q => { v.a = q; draw(); }, q => Math.round(q * 100) + '%'), button('换一批', () => { v.seed++; draw(); })), box, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, `按存入的先后排列。记忆是一张 ${d}×${d} 的表，键和值是随机的 ${d} 维向量；用键去取，取回的向量与自己的值最像，才算对。这里只演示一层线性记忆，论文中的记忆是多层网络，遗忘比例也由模型自己决定。`)); draw();
};
DEMO['surprise'] = el => {
  const P = '今天 天气 很 好 我 去 散步'.split(' '), T = [...P, ...P, ...P, ...'忽然 停电 了 大家 点 起 蜡烛'.split(' '), ...P], d = 48, v = { e: 0 }, box = h('div'), say = h('p', { class: 'say' });
  const run = eta => {
    const r = rng(5), E = {}; T.forEach(x => E[x] ??= tiVec(r, d)); const M = tiZero(d), S = tiZero(d), o = [];
    for (let t = 0; t < T.length - 1; t++) { const k = E[T[t]], y = M.map(q => tiDot(q, k)), e = E[T[t + 1]].map((x, i) => x - y[i]); let n = 0; for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { S[i][j] = eta * S[i][j] + .6 * e[i] * k[j]; n += S[i][j] ** 2; M[i][j] += S[i][j]; } o.push([Math.hypot(...e), Math.sqrt(n)]); }
    return o;
  };
  const draw = () => {
    const R = run(v.e), W = 820, H = 262, L = 34, w = (W - L - 6) / R.length, top = Math.max(1.5, ...R.flat()) * 1.05, Y = q => 190 - q / top * 150, g = svg(W, H, '每读到下一个词时的惊讶程度与写入量');
    for (const y of [0, .5, 1, 1.5, 2, 2.5].filter(q => q <= top)) g.append(s('path', { class: 'ax', d: `M${L} ${Y(y)}H${W - 6}` }), s('text', { x: L - 6, y: Y(y) + 4, 'text-anchor': 'end' }, String(y)));
    R.forEach(([e], i) => { const x = L + i * w; g.append(s('rect', { x: x + 2, y: Y(e), width: w - 4, height: 190 - Y(e), rx: 2, fill: 'var(--s1)', opacity: i >= 20 && i < 27 ? 1 : .55 }), s('text', { x: x + w / 2, y: 205 + i % 2 * 13, 'text-anchor': 'middle', style: 'font-size:12px' }, T[i + 1])); });
    g.append(s('path', { d: R.map(([, q], i) => (i ? 'L' : 'M') + (L + (i + .5) * w).toFixed(1) + ' ' + Y(q).toFixed(1)).join(''), fill: 'none', stroke: 'var(--s2)', 'stroke-width': 2.4 }));
    [['第一遍', 0, 6], ['第二遍', 6, 13], ['第三遍', 13, 20], ['突发事件', 20, 27], ['又读到老话', 27, 34]].forEach(([t, a, b]) => { g.append(s('path', { d: `M${L + a * w + 4} 228H${L + b * w - 4}`, stroke: 'var(--mut)', fill: 'none' }), s('text', { x: L + (a + b) / 2 * w, y: 247, 'text-anchor': 'middle' }, t)); });
    box.replaceChildren(key([['var(--s1)', '瞬时惊讶（预测差了多少）'], ['var(--s2)', '实际写入量']]), h('div', { style: 'overflow-x:auto' }, g));
    const f = i => R[i][0].toFixed(2);
    say.innerHTML = `“天气”第一次出现时惊讶 <b>${f(0)}</b>，第二遍 <b>${f(7)}</b>，第三遍 <b>${f(14)}</b>；读到“忽然”时变为 <b>${f(20)}</b>。突发事件过后的第一个老词“天气”，写入量是 <b>${R[28][1].toFixed(2)}</b>。` + (v.e === 0 ? '现在没有延续，惊讶一过，写入量立刻回落。把“惊讶延续”调到 0.5，看这个数字怎么变。' : v.e <= .6 ? '有了延续，惊讶刚过去的几个词也会被多写一些。' : '<b>延续太强，冲过头了</b>：老话重复几遍后反而预测得更差。所以论文让模型自己按内容决定延续多少。');
  };
  el.append(row(slider('惊讶延续 η', 0, .8, .1, v.e, q => { v.e = q; draw(); }, q => q.toFixed(1))), box, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '记忆的任务是“由当前词预测下一个词”，每个词是一个随机的 48 维向量，写入力度固定，没有遗忘。只为说明机制，数值不代表真实模型。')); draw();
};
