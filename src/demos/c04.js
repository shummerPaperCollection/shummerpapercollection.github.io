DEMO['kvcache'] = el => {
  const M = [['MHA', 32768], ['GQA（8 组）', 2048], ['MLA', 576], ['MQA', 256]]; let L = 61, e = 5, b = 2, users = 1; const box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const n = Math.round(10 ** e), sz = M.map(([, k]) => k * L * n * b * users), g = svg(760, 178, 'KV 缓存大小'), lo = 28, X = v => 110 + Math.max(0, (Math.log2(v) - lo) / (52 - lo)) * 500;
    for (const p of [30, 40, 50]) g.append(s('path', { class: 'ax', d: `M${X(2 ** p)} 14V150` }), s('text', { x: X(2 ** p), y: 168, 'text-anchor': 'middle' }, fmtB(2 ** p)));
    g.append(s('path', { d: `M${X(80 * 2 ** 30)} 14V150`, stroke: 'var(--s2)', 'stroke-dasharray': '4 4' }), s('text', { x: X(80 * 2 ** 30) + 5, y: 12 }, '一张 80 GB 显卡'));
    M.forEach(([t], i) => { const y = 24 + i * 32; g.append(s('text', { x: 100, y: y + 13, 'text-anchor': 'end', class: 't' }, t), s('path', { d: `M110 ${y + 9}H${X(sz[i])}`, stroke: 'var(--line)', 'stroke-width': 2 }), s('circle', { cx: X(sz[i]), cy: y + 9, r: 7, fill: 'var(--s1)' }), s('text', { x: X(sz[i]) + 13, y: y + 13, class: 't' }, fmtB(sz[i]))); });
    box.replaceChildren(g); const fit = Math.floor(80 * 2 ** 30 / (sz[2] / users)); say.innerHTML = `横轴是对数刻度。上下文 <b>${n.toLocaleString()}</b> token 时，80 GB 显存就算全部拿来放缓存，MHA 能同时放 <b>${Math.floor(80 * 2 ** 30 / (sz[0] / users))}</b> 个用户，MLA 能放 <b>${fit}</b> 个。`;
  };
  el.append(row(slider('上下文长度', 3, 6, .1, e, v => { e = v; draw(); }, v => fmtN(Math.round(10 ** v), 1)), slider('层数', 16, 128, 1, L, v => { L = v; draw(); }), slider('并发用户', 1, 64, 1, 1, v => { users = v; draw(); }), select('精度', [['2', '16 位'], ['1', '8 位'], ['0.5', '4 位']], '2', v => { b = +v; draw(); })), box, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '按 128 个 Q 头、每头 128 维计算，MLA 取 512 + 64 维，与 DeepSeek-V3 相同。')); draw();
};
DEMO['attnpattern'] = el => {
  const N = 32, box = h('div'), say = h('p', { class: 'say' }), r = rng(11), hot = Array.from({ length: N }, (_, i) => { const nb = Math.floor(i / 4), o = new Set([0, nb]); while (o.size < Math.min(3, nb + 1)) o.add(Math.floor(r() * nb)); return o; });
  const P = { full: ['全注意力', (i, j) => true, '每个词看所有前文。最准确，计算量随长度平方增长。'], win: ['滑动窗口', (i, j) => i - j < 6, '只看最近 6 个词。计算量线性增长，远处的信息要靠多层接力。'], dil: ['空洞窗口', (i, j) => i - j < 18 && (i - j) % 3 === 0, '每隔 3 个看一个，视野扩大 3 倍，但中间有空洞。'], glob: ['窗口 + 全局', (i, j) => i - j < 5 || j < 2 || i < 2, '前两个词是全局 token，所有人都能看见它们。Longformer 的思路。'], sink: ['窗口 + 首词', (i, j) => i - j < 6 || j === 0, '滑动窗口，但永远保留第一个词，避免注意力沉积被打破。StreamingLLM 的思路。'], block: ['可学习的块稀疏', (i, j) => hot[i].has(Math.floor(j / 4)), '每个词由索引器挑选几个 4 词小块，第一块和自己所在的块必选。NSA、MoBA、MSA 属于这一类。图中的选择是随机示意。'] };
  const draw = k => { const c = 10, g = svg(620, N * c + 10, '注意力模式'); let n = 0; for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) { const on = P[k][1](i, j); n += on; g.append(s('rect', { x: 20 + j * c, y: 5 + i * c, width: c - 1.5, height: c - 1.5, rx: 2, fill: on ? 'var(--s1)' : 'var(--line)', opacity: on ? 1 : .7 })); }
    const tot = N * (N + 1) / 2; g.append(s('text', { x: 370, y: 60, class: 't', style: 'font-size:34px;font-weight:700' }, (n / tot * 100).toFixed(0) + '%'), s('text', { x: 370, y: 84 }, '需要计算的格子占比'), s('text', { x: 370, y: 116 }, `长度 ${N} 时计算 ${n} 格`), s('text', { x: 370, y: 136 }, '（因果掩码之外的不画）')); box.replaceChildren(g); say.textContent = P[k][2]; };
  el.append(row(...seg(Object.entries(P).map(([k, v]) => [k, v[0]]), 'full', draw)), box, say); draw('full');
};
DEMO['linatt'] = el => {
  let d = 128, w = 2048; const box = h('div'), S = [['全注意力 n²d', 'var(--s1)', n => n * n * d], ['稀疏：扫目录 n²·d/64 + 精读 nkd', 'var(--s2)', n => n * n * d / 64 + n * Math.min(n, w) * d], ['线性 n·d²', 'var(--s3)', n => n * d * d]];
  const draw = () => box.replaceChildren(chart({ x: [1e3, 1e6], y: [1e6, 1e15], logx: true, logy: true, xt: [1e3, 1e4, 1e5, 1e6], yt: [1e6, 1e9, 1e12, 1e15], fx: v => fmtN(Math.round(v), 1), fy: v => fmtN(v, 0).replace(' ', ''), xl: '序列长度 n', yl: '一层、一个头的乘加次数（对数刻度）', series: S.map(([name, color, f]) => ({ name: name.split(/[ ：]/)[0], color, pts: range(3, 6, 60).map(e => [10 ** e, f(10 ** e)]) })) }));
  el.append(row(slider('每头维度 d', 32, 256, 32, d, v => { d = v; draw(); }), slider('稀疏精读的词数 k', 256, 8192, 256, w, v => { w = v; draw(); })), key(S.map(q => [q[1], q[0]])), box, h('p', { class: 'say' }, '稀疏注意力在中等长度时接近线性；非常长时，“扫目录”那一项又会抬头，所以还要想办法压缩目录。假设扫目录的单价是精读的 1/64，仅为示意。')); draw();
};
