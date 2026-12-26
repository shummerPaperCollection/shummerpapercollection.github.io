// TTT 层的两个演示：把记忆当小模型训练；小批次大小的取舍
DEMO['tttmem'] = el => {
  const O = ['苹果', '天空', '草地', '香蕉'], C = ['红', '蓝', '绿', '黄'], HUE = ['#d64545', '#2a78d6', '#2f9e5b', '#d9a514'];
  // 每样东西一个 6 维的“题目”向量，彼此有一点像（真实的词向量也是如此）；颜色用 4 维 one-hot 作“答案”
  const raw = [[1, 0, .1, .3, 0, .3], [0, 1, .2, 0, .3, 0], [.1, .2, 1, 0, .3, 0], [.3, 0, 0, 1, 0, .3]], K = raw.map(v => { const n = Math.hypot(...v); return v.map(q => q / n); });
  const S = [[0, 0, '苹果是红的'], [1, 1, '天空是蓝的'], [2, 2, '草地是绿的'], [3, 3, '香蕉是黄的'], [1, 1, '天空真蓝啊'], [0, 0, '红红的苹果'], [0, 2, '这个苹果是青的，绿色'], [0, 2, '青苹果，绿油油的']];
  const box = h('div'), say = h('p', { class: 'say' }), dot = (a, b) => a.reduce((q, x, i) => q + x * b[i], 0);
  let t = 0, W, log;
  const zero = () => C.map(() => Array(6).fill(0)), ask = (M, k) => M.map(r => dot(r, k)), reset = () => { t = 0; W = [zero(), zero()]; log = null; };
  const read = () => {
    const [o, c, txt] = S[t++], k = K[o], y = C.map((_, i) => i === c ? 1 : 0); log = { txt, e: [] };
    W.forEach((M, j) => { const a = ask(M, k), b = j ? a : [0, 0, 0, 0], err = p => p.reduce((q, x, i) => q + (x - y[i]) ** 2, 0); const e0 = err(a); M.forEach((r, i) => r.forEach((_, d) => r[d] -= (b[i] - y[i]) * k[d])); log.e.push([e0, err(ask(M, k))]); }); // η = 1/2，梯度 2(Wk−v)kᵀ
  };
  const truth = () => { const m = {}; S.slice(0, t).forEach(([o, c]) => m[o] = c); return m; };
  const bars = (M, o) => { const v = ask(M, K[o]), hi = Math.max(1, ...W.flatMap(m => O.flatMap((_, i) => ask(m, K[i])))), g = h('div', { style: 'max-width:210px;margin-top:4px' }); v.forEach((q, i) => g.append(h('div', { style: 'display:flex;align-items:center;gap:6px;font-size:12px;line-height:1.35' }, h('span', { class: 'mut' }, C[i]), h('span', { style: 'flex:1;height:8px' }, h('span', { style: `display:block;height:8px;border-radius:2px;background:${HUE[i]};width:${Math.max(.8, Math.max(0, q) / hi * 100).toFixed(1)}%` }))))); return g; };
  const draw = () => {
    const T = truth(), ok = [0, 0], cell = (M, j, o) => { if (!(o in T)) return h('td', { class: 'mut' }, '还没读到'); const v = ask(M, K[o]), a = v.indexOf(Math.max(...v)), r = [...v].sort((x, y) => y - x), good = a === T[o]; if (good) ok[j]++; return h('td', {}, h('div', { style: 'font-weight:600' }, C[a] + (good ? ' ✓' : ' ✗') + (r[1] > .8 * r[0] ? '，拿不准' : '')), bars(M, o)); };
    const rows = O.map((n, o) => h('tr', {}, h('td', {}, n + '是什么颜色？', h('br'), h('span', { class: 'mut', style: 'font-size:13px' }, o in T ? '应答：' + C[T[o]] : '')), cell(W[0], 0, o), cell(W[1], 1, o)));
    box.replaceChildren(h('p', { style: 'margin:10px 0' }, ...S.map((q, i) => h('span', { style: `display:inline-block;margin:0 8px 6px 0;padding:2px 8px;border-radius:6px;border:1px solid var(--line);${i === t - 1 ? 'font-weight:700;border-color:currentColor;' : ''}${i >= t ? 'opacity:.4' : ''}` }, q[2]))), h('div', { style: 'overflow-x:auto' }, h('table', {}, h('tr', {}, ['问小模型', '只累加（线性注意力）', '先看差多少，再补（逐词训练）'].map(q => h('th', {}, q))), rows)));
    const n = Object.keys(T).length, f = q => q.toFixed(2);
    say.innerHTML = !log ? '记忆还是空的。点“读下一句”。' : `刚读完“${log.txt}”。读之前先考一下，误差：只累加 ${f(log.e[0][0])}，逐词训练 ${f(log.e[1][0])}；读完再考：${f(log.e[0][1])} 和 <b>${f(log.e[1][1])}</b>。<br>${n} 样东西里，只累加答对 <b>${ok[0]}</b> 样，逐词训练答对 <b>${ok[1]}</b> 样。` + (t === 5 || t === 6 ? '再次听到旧知识，逐词训练只补上差的那一点；只累加的却原样又加了一遍，越来越偏向说过多次的东西。' : t === 7 ? '苹果变绿了：逐词训练马上改口；只累加的还记着两次“红”。' : t === 8 ? '听了两次绿之后，只累加的红绿各半，拿不准；逐词训练早已改好。' : '');
  };
  el.append(row(button('读下一句', () => { if (t < S.length) read(); draw(); }), button('全部读完', () => { while (t < S.length) read(); draw(); }), button('重来', () => { reset(); draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '两个小模型都只有一个 4×6 的矩阵 W，读每句话都做一步梯度下降，学习率 1/2。区别只在梯度在哪里算：左边总在 W₀=0 处算（批量梯度下降），右边在当前的 W 处算（在线梯度下降）。题目向量是译者设定的，彼此有一点像，所以会互相干扰。换成随机的题目向量试 3000 次，读完 8 句后平均答对：只累加约 3.0 样，逐词训练约 3.5 样，可见逐词训练也不是每次全对。'));
  reset(); read(); read(); draw();
};
DEMO['tttbatch'] = el => {
  const d = 8, T = 512, BS = [1, 4, 16, 64, 128, 256, 512], SEED = [13, 26, 39, 52, 65, 78], v = { b: 2, sw: 0 }, box = h('div'), say = h('p', { class: 'say' }), memo = {};
  const gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const data = (seed, sw) => { const r = rng(seed), A = [0, 1].map(() => Array.from({ length: d }, () => Array.from({ length: d }, () => gs(r) / Math.sqrt(d)))); return Array.from({ length: T }, (_, t) => { const k = Array.from({ length: d }, () => gs(r) / Math.sqrt(d)), M = A[sw && t >= T / 2 ? 1 : 0]; return [k, M.map(w => w.reduce((q, x, i) => q + x * k[i], 0) * Math.sqrt(d) + .1 * gs(r))]; }); };
  // 误差记的是“学这个词之前”的误差；W 每个词都更新，但梯度统一在上一批结束时的 B 处计算
  const run = (D, b, eta) => { const W = new Float64Array(d * d), B = new Float64Array(d * d), out = []; D.forEach(([k, y], t) => { if (t % b === 0) B.set(W); let l = 0; for (let i = 0; i < d; i++) { let p = 0, q = 0; for (let j = 0; j < d; j++) { p += W[i * d + j] * k[j]; q += B[i * d + j] * k[j]; } l += (p - y[i]) ** 2; const g = 2 * eta * (q - y[i]); for (let j = 0; j < d; j++) W[i * d + j] -= g * k[j]; } out.push(Math.min(1e6, l)); }); return out; };
  const get = sw => memo[sw] ||= (() => { const Ds = SEED.map(q => data(q, sw)); return BS.map(b => { let best = [1e9]; for (const e of range(-10, 0, 20)) { const R = Ds.map(D => run(D, b, 2 ** e)), m = mean(R.map(mean)); if (m < best[0]) best = [m, R]; } const avg = Array.from({ length: T }, (_, t) => mean(best[1].map(r => r[t]))); return { m: best[0], c: range(0, 31, 31).map(i => [i * 16 + 8, mean(avg.slice(i * 16, i * 16 + 16))]) }; }); })();
  const draw = () => {
    const A = get(v.sw), b = BS[v.b], one = A[0], cur = A[v.b], top = Math.max(9, ...cur.c.map(p => p[1])) * 1.18;
    const g = chart({ x: [0, T], y: [0, top], xt: [0, 128, 256, 384, 512], yt: [0, 3, 6, 9, 12, 15].filter(q => q <= top), xl: '读到第几个词', yl: '小模型的误差', ht: 230, marks: v.sw ? [{ x: 256, t: '换话题' }] : [], series: [{ name: '每个词学一次', color: 'var(--mut)', dash: '6 4', pts: one.c }, { name: '当前选择', color: 'var(--s1)', pts: cur.c }], label: '不同小批次大小下的误差变化' });
    const tb = h('table', {}, h('tr', {}, ['几个词学一次', '平均误差', '要排队做几轮'].map(q => h('th', {}, q))), BS.map((q, i) => h('tr', { style: i === v.b ? 'font-weight:700' : '' }, [(q === T ? '512（整段一次）' : q) + (i === v.b ? ' ◀' : ''), A[i].m.toFixed(2), T / q].map(z => h('td', {}, String(z))))));
    box.replaceChildren(key([['var(--s1)', b === 1 ? '每 1 个词学一次' : `每 ${b} 个词学一次`], ['var(--mut)', '对照：每个词学一次']]), g, h('div', { style: 'overflow-x:auto' }, tb));
    say.innerHTML = `每 ${b} 个词学一次：平均误差 <b>${cur.m.toFixed(2)}</b>，是逐词学习的 <b>${(cur.m / one.m).toFixed(1)}</b> 倍；要排队做的轮数是 ${T / b}，` + (b === 1 ? '一个等一个，没法并行。' : `是逐词学习的 ${b} 分之一。`) + (b === 16 ? '<br>论文选的就是 16：误差只差一点，排队的轮数少了一大截。' : b >= 256 ? '<br>攒得太多，算梯度时用的还是很早以前的参数，<b>不知道自己已经学会了多少</b>，步子一大就改过头。所以只能用很小的学习率，误差也就降得很慢。' : '') + (v.sw ? '<br>话题一换，误差猛涨；学得越勤，恢复得越快。' : '');
  };
  el.append(row(slider('攒几个词学一次', 0, 6, 1, 2, q => { v.b = +q; draw(); }, q => BS[q])), row(h('span', {}, '文章'), ...seg([[0, '一个话题'], [1, '中途换话题']], 0, q => { v.sw = +q; draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '模拟数据：512 个词，每个词的“题目”和“答案”之间有一个固定的线性规律，小模型要边读边找出它；每种大小各自选用最合适的固定学习率，结果取 6 段的平均。论文里的真实结果见图 7。'));
  draw();
};
