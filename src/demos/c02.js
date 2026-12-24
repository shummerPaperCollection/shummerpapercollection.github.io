DEMO['rules'] = el => {
  const ex = { '正常文章': '所谓导数，就是函数在某一点附近变化的快慢。汽车仪表盘上的速度，正是路程对时间的导数。如果路程随时间的平方增长，那么速度就是匀速增加的，这就是自由落体。\n理解了这一点，再看复杂的求导公式，就会发现它们说的都是同一件事。', '导航残骸': '首页 | 关于我们 | 联系方式 | 登录 | 注册\n首页 | 关于我们 | 联系方式 | 登录 | 注册\n>>> 更多 >>> ……\n点击阅读全文……\n查看详情……', '刷屏广告': '限时优惠！！！限时优惠！！！限时优惠！！！限时优惠！！！限时优惠！！！限时优惠！！！加微信 >>> $$$ <<<', '英文': 'The derivative of a function measures how quickly its value changes at a point. The speed shown on a car dashboard is the derivative of distance with respect to time.' };
  const ta = h('textarea', { 'aria-label': '待检查的文字', style: 'min-height:96px' }), out = h('div'), say = h('p', { class: 'say' });
  const check = () => {
    const t = ta.value, lines = t.split('\n').map(x => x.trim()).filter(Boolean), chars = [...t.replace(/\s/g, '')], n = chars.length || 1;
    const sym = chars.filter(c => !/[\p{L}\p{N}]/u.test(c)).length / n, ell = lines.filter(l => /(…|\.\.\.)$/.test(l)).length / (lines.length || 1), dup = 1 - new Set(lines).size / (lines.length || 1);
    const g = []; for (let i = 0; i + 5 <= chars.length; i++) g.push(chars.slice(i, i + 5).join('')); const rep = g.length ? 1 - new Set(g).size / g.length : 0;
    const stop = /[的了是在就和]/.test(t) || /\b(the|and|of|is|to)\b/i.test(t);
    const R = [['长度至少 50 个字符', n >= 50, n + ' 个'], ['标点和符号不超过 25%', sym <= .25, (sym * 100).toFixed(0) + '%'], ['以省略号结尾的行不超过 30%', ell <= .3, (ell * 100).toFixed(0) + '%'], ['重复的行不超过 30%', dup <= .3, (dup * 100).toFixed(0) + '%'], ['重复的 5 字片段不超过 20%', rep <= .2, (rep * 100).toFixed(0) + '%'], ['包含常见虚词', stop, stop ? '有' : '没有']];
    out.replaceChildren(h('div', { class: 'tw' }, h('table', {}, h('tbody', {}, R.map(([a, ok, v]) => h('tr', {}, h('td', {}, a), h('td', {}, v), h('td', { style: `color:var(${ok ? '--ok' : '--bad'});font-weight:700` }, ok ? '✓ 通过' : '✗ 不通过')))))));
    const bad = R.filter(r => !r[1]).length; say.innerHTML = bad ? `有 <b>${bad}</b> 条不通过，这段文字会被丢弃。` : '全部通过，进入下一道工序：去重。';
  };
  const set = k => { ta.value = ex[k]; check(); };
  ta.oninput = check; el.append(row(...Object.keys(ex).map(k => button(k, () => set(k)))), ta, out, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '门槛是为演示设的，各数据集的实际取值不同。')); set('正常文章');
};
DEMO['minhash'] = el => {
  const A = h('textarea', { 'aria-label': '文章 A' }), B = h('textarea', { 'aria-label': '文章 B' }); A.value = '水在标准大气压下的沸点是一百摄氏度。海拔越高，气压越低，沸点也越低。所以在高原上煮饭要用高压锅。'; B.value = '水在标准大气压下的沸点是一百摄氏度。海拔越高，气压越低，沸点也就越低。因此在高原煮饭要用高压锅。（转载）';
  let r = 8, b = 14; const K = 112, info = h('div'), box = h('div'), say = h('p', { class: 'say' });
  const hash = (str, seed) => { let x = 2166136261 ^ Math.imul(seed + 1, 0x9E3779B1); for (const c of str) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); } x ^= x >>> 15; x = Math.imul(x, 0x85EBCA6B); x ^= x >>> 13; x = Math.imul(x, 0xC2B2AE35); return (x ^ x >>> 16) >>> 0; };
  const grams = t => { const c = [...t.replace(/\s/g, '')], o = new Set(); for (let i = 0; i + 3 <= c.length; i++) o.add(c.slice(i, i + 3).join('')); return o; };
  const draw = () => {
    const a = grams(A.value), c = grams(B.value), inter = [...a].filter(x => c.has(x)).length, J = inter / (a.size + c.size - inter || 1);
    const sig = q => Array.from({ length: K }, (_, i) => Math.min(...[...q].map(x => hash(x, i)), 4294967295)), sa = sig(a), sb = sig(c), eq = sa.map((v, i) => v === sb[i]), est = eq.filter(Boolean).length / K;
    const g = svg(760, 84, '指纹对比'); eq.forEach((e, i) => g.append(s('rect', { x: 4 + (i % 56) * 13.4, y: 22 + (i >= 56) * 26, width: 11, height: 20, rx: 3, fill: e ? 'var(--s1)' : 'var(--line)' }))); g.append(s('text', { x: 4, y: 14 }, '112 个哈希函数的最小值：蓝色 = 两篇相同'));
    const P = x => 1 - (1 - x ** r) ** b, th = (1 / b) ** (1 / r);
    info.replaceChildren(g); box.replaceChildren(chart({ x: [0, 1], y: [0, 1], xt: [0, .2, .4, .6, .8, 1], yt: [0, .5, 1], xl: '真实相似度 s', yl: '进入同一个桶的概率', ht: 220, series: [{ name: '概率', color: 'var(--s1)', pts: range(0, 1, 100).map(x => [x, P(x)]) }], marks: [{ x: Math.min(Math.max(J, .001), 1), t: '当前两篇' }] }));
    say.innerHTML = `真实 Jaccard <b>${J.toFixed(3)}</b>，指纹估计 <b>${est.toFixed(3)}</b>。b = ${b}、r = ${r} 时门槛约 <b>${th.toFixed(2)}</b>，这两篇有 <b>${(P(J) * 100).toFixed(1)}%</b> 的概率被当作疑似重复。`;
  };
  A.oninput = B.oninput = draw;
  el.append(h('div', { class: 'row' }, h('div', { style: 'flex:1 1 260px' }, '文章 A', A), h('div', { style: 'flex:1 1 260px' }, '文章 B', B)), info, row(slider('段数 b', 1, 28, 1, b, v => { b = v; draw(); }), slider('每段行数 r', 1, 16, 1, r, v => { r = v; draw(); })), box, say); draw();
};
DEMO['mixture'] = el => {
  const D = [['Common Crawl', 410, 60], ['WebText2', 19, 22], ['Books1', 12, 8], ['Books2', 55, 8], ['维基百科', 3, 3]]; let N = 300; const box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const ep = D.map(([, z, w]) => N * w / 100 / z), m = 10, g = svg(760, 210, '每份数据被读的遍数'), X = v => 130 + Math.min(v, m) / m * 520;
    for (const v of [0, 2, 4, 6, 8, 10]) g.append(s('path', { class: 'ax', d: `M${X(v)} 22V178` }), s('text', { x: X(v), y: 196, 'text-anchor': 'middle' }, v + ' 遍'));
    D.forEach(([n, z, w], i) => { const y = 32 + i * 30; g.append(s('text', { x: 120, y: y + 12, 'text-anchor': 'end', class: 't' }, n), s('rect', { x: 130, y, width: Math.max(1, X(ep[i]) - 130), height: 16, rx: 3, fill: ep[i] > 4 ? 'var(--s2)' : 'var(--s1)' }), s('text', { x: X(ep[i]) + 8, y: y + 12, class: 't' }, `${ep[i].toFixed(2)}（占 ${w}%，库存 ${z * 10} 亿）`)); });
    box.replaceChildren(g); const over = D.filter((_, i) => ep[i] > 4).map(d => d[0]); say.innerHTML = `共训练 <b>${(N * 10).toLocaleString()}</b> 亿 token。` + (over.length ? `橙色的 ${over.join('、')} 已经读了超过 4 遍，再读收益很小。` : '还没有哪份数据被读超过 4 遍。');
  };
  el.append(row(slider('训练总量', 100, 1500, 50, 300, v => { N = v; draw(); }, v => v * 10 + ' 亿')), box, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '权重和库存取自 GPT-3 论文表 2.2，训练总量 3000 亿时即为原文设置。')); draw();
};
DEMO['packing'] = el => {
  const L = 32, C = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s7)']; let docs, mode = 'pad', seed = 3; const box = h('div'), say = h('p', { class: 'say' });
  const gen = () => { const r = rng(seed++); docs = Array.from({ length: 8 }, () => 4 + Math.floor(r() * r() * 40)); };
  const draw = () => {
    let cells = []; if (mode === 'pad') docs.forEach((n, i) => { const rows = Math.ceil(n / L); for (let k = 0; k < rows * L; k++) cells.push(k < n ? i : -1); }); else { docs.forEach((n, i) => { for (let k = 0; k < n; k++) cells.push(i); }); while (cells.length % L) cells.push(-1); }
    const R = cells.length / L, g = svg(760, R * 24 + 6, '样本矩阵'); cells.forEach((d, k) => { const x = 4 + (k % L) * 23.5, y = 4 + Math.floor(k / L) * 24, end = d >= 0 && cells[k + 1] !== d; g.append(s('rect', { x, y, width: 21, height: 20, rx: 3, fill: d < 0 ? 'var(--line)' : C[d % 4], opacity: d < 0 ? .7 : .85 })); if (end) g.append(s('text', { x: x + 10.5, y: y + 14, 'text-anchor': 'middle', style: 'fill:#fff;font-weight:700' }, '⏎')); });
    box.replaceChildren(g); const pad = cells.filter(c => c < 0).length; say.innerHTML = `8 篇文档共 <b>${cells.length - pad}</b> 个 token，占用 <b>${R}</b> 行 × ${L}。空白 <b>${(pad / cells.length * 100).toFixed(0)}%</b>。同一种颜色的连续方块是一篇文档，⏎ 是文档结束符。`;
  };
  gen(); el.append(row(...seg([['pad', '每行一篇，填充'], ['pack', '首尾相接，打包']], 'pad', m => { mode = m; draw(); }), button('换一批文档', () => { gen(); draw(); })), box, say); draw();
};
