DEMO['guard'] = el => {
  let th = .5, base = 1, d = 2.6; const box = h('div'), st = h('div'), say = h('p', { class: 'say' });
  const cdf = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }, pdf = (x, m) => Math.exp(-(x - m) * (x - m) / 2) / Math.sqrt(2 * Math.PI);
  const draw = () => {
    const x0 = -3 + th * (d + 6), miss = cdf(x0 - d), fp = 1 - cdf(x0), X = range(-3, d + 3, 80), N = 1e6, bad = N * base / 100, hit = bad * (1 - miss), fa = (N - bad) * fp;
    box.replaceChildren(chart({ ht: 210, x: [0, 1], y: [0, .42], xt: [0, .25, .5, .75, 1], yt: [0, .2, .4], fy: v => v ? '' : '0', xl: '分类器给出的危险分数', yl: '请求的分布', series: [{ name: '正常请求', color: 'var(--s1)', pts: X.map(x => [(x + 3) / (d + 6), pdf(x, 0)]) }, { name: '有害请求', color: 'var(--s2)', pts: X.map(x => [(x + 3) / (d + 6), pdf(x, d)]) }], marks: [{ x: th, t: '超过就拦截' }], label: '分类器分数分布' }));
    st.replaceChildren(h('div', { class: 'stats' }, [['漏掉的有害请求', (miss * 100).toFixed(1) + '%'], ['误拦的正常请求', (fp * 100).toFixed(1) + '%'], ['被拦截的请求中，真正有害的', (hit / (hit + fa) * 100).toFixed(0) + '%']].map(([t, v]) => h('div', {}, h('b', {}, v), h('span', {}, t)))));
    say.innerHTML = `每 100 万次请求中有 ${fmtN(bad, 1)} 次有害。这条线拦住其中 ${fmtN(hit, 1)} 次，同时误伤 <b>${fmtN(fa, 1)}</b> 个正常用户。${base <= 1 && fa > hit ? '有害请求很少见时，哪怕误拦率只有百分之几，被误伤的人也会远多于被拦住的坏人。' : ''}`;
  };
  el.append(row(slider('拦截线', .15, .9, .01, th, v => { th = v; draw(); }, v => v.toFixed(2)), slider('有害请求占比', .1, 20, .1, base, v => { base = v; draw(); }, v => v + '%'), slider('分类器的区分能力', 1, 5, .1, d, v => { d = v; draw(); })), key([['var(--s1)', '正常请求'], ['var(--s2)', '有害请求']]), box, st, say); draw();
};
DEMO['wm'] = el => {
  const V = '的 了 在 和 是 很 有 就 春天 花 开 风 轻轻 吹 过 山 水 清澈 孩子 笑 着 跑 向 远方 阳光 温暖 树 影 摇 动 小路 安静'.split(' ');
  let dl = 2, n = 120, ed = 0; const box = h('div', { style: 'line-height:1.95;font-size:14px;max-height:190px;overflow:auto' }), st = h('div'), say = h('p', { class: 'say' });
  const green = (prev, w) => { const r = rng(prev * 7919 + 13), idx = V.map((_, i) => i); for (let i = V.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.indexOf(w) < V.length / 2; };
  const draw = () => {
    const r = rng(5), T = [0]; for (let t = 1; t <= n; t++) { const L = V.map((_, i) => (r() - .5) * 5 - (i === T[t - 1] ? 6 : 0)), P = softmax(L.map((x, i) => x + (green(T[t - 1], i) ? dl : 0))); let u = r(), k = 0; while (u > P[k] && k < V.length - 1) u -= P[k++]; T.push(k); }
    const e = rng(9); for (let t = 1; t <= n; t++) if (e() < ed) T[t] = Math.floor(e() * V.length);
    let g = 0; const S = []; for (let t = 1; t <= n; t++) { const on = green(T[t - 1], T[t]); g += on; S.push(h('span', { style: `background:${on ? 'color-mix(in srgb,var(--s3) 28%,transparent)' : 'color-mix(in srgb,var(--s2) 22%,transparent)'};border-radius:3px;padding:1px 3px;margin-right:2px` }, V[T[t]])); }
    const z = (g - n / 2) / Math.sqrt(n / 4); box.replaceChildren(...S); st.replaceChildren(h('div', { class: 'stats' }, [['绿色词占比', (g / n * 100).toFixed(0) + '%'], ['z 值', z.toFixed(1)], ['判断', z > 4 ? '有水印' : '证据不足']].map(([t, v]) => h('div', {}, h('b', {}, v), h('span', {}, t)))));
    say.innerHTML = dl === 0 ? '没有加水印：绿色和红色大约各占一半，z 值接近 0。' : z > 4 ? `绿色词明显偏多。没有水印的文字碰巧达到 z &gt; 4 的概率约为三万分之一。` : '文字太短、偏好太弱或改动太多，都会让证据不够。';
  };
  el.append(row(slider('偏爱绿色词的强度 δ', 0, 5, .25, dl, v => { dl = v; draw(); }), slider('文字长度', 20, 300, 10, n, v => { n = v; draw(); }), slider('被人改写的比例', 0, 1, .05, ed, v => { ed = v; draw(); }, v => Math.round(v * 100) + '%')), key([['var(--s3)', '绿色词'], ['var(--s2)', '红色词']]), box, st, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '用一个只有 32 个词的随机“模型”生成，内容没有意义，只为展示检测原理。')); draw();
};
DEMO['superpos'] = el => {
  let n = 5, on = new Set([0]); const box = h('div'), say = h('p', { class: 'say' }), N = ['猫', '法语', '代码', '数字', '生气', '音乐', '法律', '食物'];
  const draw = () => {
    const D = range(0, n - 1, n - 1).map(i => { const a = 2 * Math.PI * i / n - Math.PI / 2; return [Math.cos(a), Math.sin(a)]; }), h2 = [0, 1].map(k => [...on].reduce((s, i) => s + D[i][k], 0)), rd = D.map(v => v[0] * h2[0] + v[1] * h2[1]), g = svg(760, 270, '两个维度存放多个特征'), cx = 150, cy = 135, R = 78;
    g.append(s('circle', { cx, cy, r: R, fill: 'none', stroke: 'var(--line)' }));
    D.forEach((v, i) => { const a = on.has(i); g.append(s('path', { d: `M${cx} ${cy}L${cx + v[0] * R} ${cy + v[1] * R}`, stroke: a ? 'var(--s1)' : 'var(--mut)', 'stroke-width': a ? 3 : 1.4, fill: 'none' }), s('text', { class: a ? 't' : '', x: cx + v[0] * (R + 20), y: cy + v[1] * (R + 20) + 4, 'text-anchor': 'middle' }, N[i])); });
    g.append(s('path', { d: `M${cx} ${cy}L${cx + h2[0] * R * .9} ${cy + h2[1] * R * .9}`, stroke: 'var(--s2)', 'stroke-width': 3, 'stroke-dasharray': '6 4', fill: 'none' }));
    g.append(s('text', { x: 330, y: 22 }, '沿每个方向读出的数值（白线为判断“出现”的门槛 0.5）'));
    rd.forEach((v, i) => { const y = 34 + i * 28, a = on.has(i), sees = v > .5; g.append(s('text', { class: 't', x: 372, y: y + 15, 'text-anchor': 'end' }, N[i]), s('rect', { x: 384, y, width: Math.max(1, Math.min(2.2, Math.max(0, v)) * 120), height: 20, rx: 4, fill: a ? 'var(--s1)' : 'var(--mut)', 'fill-opacity': a ? 1 : .55 }), s('path', { d: `M${384 + 60} ${y}V${y + 20}`, stroke: 'var(--bg)', 'stroke-width': 2 }), s('text', { class: a === sees ? '' : 't', x: 384 + Math.min(2.2, Math.max(0, v)) * 120 + 8, y: y + 15, 'font-weight': a === sees ? 400 : 700 }, v.toFixed(2) + (a === sees ? '' : a ? '　漏读' : '　误读'))); });
    box.replaceChildren(g); const err = rd.filter((v, i) => (v > .5) !== on.has(i)).length;
    say.innerHTML = n <= 2 ? '两个特征、两个维度，互相垂直，毫无干扰。' : `2 个维度里挤了 <b>${n}</b> 个特征。当前有 ${on.size} 个同时出现，${err ? `读错了 <b>${err}</b> 个` : '全部读对'}。${on.size <= 1 ? '只有一个出现时，干扰不大；再点亮几个试试。' : '同时出现得越多，干扰越严重。'}`;
    btn.replaceChildren(...D.map((_, i) => { const b = button(N[i], () => { on.has(i) ? on.delete(i) : on.add(i); draw(); }); b.setAttribute('aria-pressed', String(on.has(i))); return b; }));
  };
  const btn = h('div', { class: 'row' });
  el.append(row(slider('特征个数', 2, 8, 1, n, v => { n = v; on = new Set([...on].filter(i => i < n)); draw(); })), h('p', { class: 'mut', style: 'margin:4px 0' }, '点一点，让哪些特征同时出现：'), btn, key([['var(--s1)', '出现的特征'], ['var(--s2)', '实际存下来的向量（它们的和）']]), box, say); draw();
};
