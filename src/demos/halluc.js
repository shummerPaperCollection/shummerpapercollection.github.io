// 《语言模型为什么会产生幻觉》的演示
DEMO['singleton'] = el => {
  // 300 人，被提到的热度按幂律分布；抽 N 条训练数据，数每人出现几次
  const v = { lg: 2.6, a: 1, seed: 1 }, M = 300, box = h('div'), st = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const N = Math.round(10 ** v.lg), r = rng(v.seed * 97 + 5), w = [...Array(M)].map((_, i) => (i + 1) ** -v.a), Z = w.reduce((a, b) => a + b), cum = []; w.reduce((a, b, i) => cum[i] = a + b / Z, 0);
    const c = Array(M).fill(0); for (let i = 0; i < N; i++) { const u = r(); let lo = 0, hi = M - 1; while (lo < hi) { const m = lo + hi >> 1; cum[m] < u ? lo = m + 1 : hi = m; } c[lo]++; }
    const one = c.filter(x => x === 1).length, miss = c.reduce((a, x, i) => a + (x ? 0 : w[i] / Z), 0), g = svg(760, 216, '每个人在训练数据中出现的次数');
    c.forEach((x, i) => g.append(s('rect', { x: 20 + i % 30 * 24, y: 30 + (i / 30 | 0) * 18, width: 21, height: 15, rx: 3, fill: x > 1 ? 'var(--s1)' : x ? 'var(--s2)' : 'none', stroke: x ? 'none' : 'var(--mut)', 'stroke-width': 1, opacity: x > 1 ? Math.min(1, .4 + Math.log10(x) * .35) : 1 })));
    [['var(--s1)', '见过多次（越深越多）', 20], ['var(--s2)', '只见过一次：单例', 210], ['none', '从没见过', 370]].forEach(([f, t, x]) => g.append(s('rect', { x, y: 6, width: 16, height: 12, rx: 3, fill: f, stroke: f === 'none' ? 'var(--mut)' : 'none' }), s('text', { class: 't', x: x + 22, y: 17 }, t)));
    box.replaceChildren(g); const f = q => (q * 100).toFixed(1) + '%', err = miss * 364 / 365;
    st.replaceChildren(h('div', { class: 'stats' }, ...[['训练数据条数 N', N.toLocaleString('en-US')], ['单例率：只见过一次的人数 ÷ N', f(one / N)], ['真实幻觉率：问到没见过的人，只能乱猜', f(err)]].map(([a, b]) => h('div', {}, h('b', {}, b), h('span', {}, a)))));
    say.innerHTML = `数出 ${one} 个只见过一次的人，${one} ÷ ${N.toLocaleString('en-US')} = <b>${f(one / N)}</b>；而模型实际答错的比例是 <b>${f(err)}</b>。${Math.abs(one / N - err) < .03 ? '两者很接近，' : '抽样有波动，两者差了一些，'}可是计算单例率时，完全不需要知道漏掉了谁。`;
  };
  el.append(h('div', { class: 'row' }, slider('训练数据条数', 1.7, 4.3, .05, v.lg, q => { v.lg = q; draw(); }, q => Math.round(10 ** q).toLocaleString('en-US')), slider('名气差距', 0, 2, .1, v.a, q => { v.a = q; draw(); }, q => q < .3 ? '人人差不多' : q.toFixed(1)), button('重新抽样', () => { v.seed++; draw(); })), box, st, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者的模拟：300 个虚构的人，每格一人，按名气从高到低排列；提问与训练数据来自同一分布；见过的一律答对，没见过的从 365 天中随机猜一天，不许说“不知道”。')); draw();
};
DEMO['idkscore'] = el => {
  const v = { u: .4, c: .3, t: .75 }, box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const k = 1 - v.u, pen = v.t / (1 - v.t), A = [k, k], B = [k + v.u * v.c, k + v.u * (v.c - (1 - v.c) * pen)], lo = Math.min(0, B[1]), g = svg(760, 250, '两种评分规则下的得分'), L = 250, W = 440, x = q => L + (q - lo) / (1 - lo) * W;
    [['现在的考卷：答错不扣分', 0, 30], [`写明门槛 t = ${v.t.toFixed(2)}：答错扣 ${pen.toFixed(pen < 1 ? 2 : 1)} 分`, 1, 136]].forEach(([t, j, y]) => {
      g.append(s('text', { class: 't', x: 8, y, 'font-weight': 600 }, t)); const win = A[j] > B[j] + 1e-9 ? 0 : B[j] > A[j] + 1e-9 ? 1 : -1;
      [['甲：没把握就说不知道', A[j], 'var(--s1)'], ['乙：没把握也猜一个', B[j], 'var(--s2)']].forEach(([n, q, c], i) => { const yy = y + 12 + i * 34, a = x(Math.min(0, q)), b = x(Math.max(0, q)); g.append(s('text', { class: 't', x: 8, y: yy + 17 }, n), s('rect', { x: a, y: yy, width: Math.max(1, b - a), height: 24, rx: 3, fill: c }), s('text', { class: 't', x: b + 8, y: yy + 17 }, (q * 100).toFixed(1) + (win === i ? '　← 胜' : ''))); });
    });
    g.append(s('path', { d: `M${x(0)} 36V222`, stroke: 'var(--mut)', fill: 'none' }), s('text', { class: 't', x: x(0), y: 240, 'text-anchor': 'middle' }, '0'));
    box.replaceChildren(g); const wr = v.u * (1 - v.c) * 100;
    say.innerHTML = `每 100 题里，甲说错 <b>0</b> 句，乙说错 <b>${wr.toFixed(0)}</b> 句。现在的考卷却判${v.c > 0 ? '乙胜' : '两者打平'}。` + (Math.abs(v.c - v.t) < 1e-9 ? '写明门槛后，把握恰好等于门槛，猜与不猜得分相同。' : v.c < v.t ? `写明门槛后，乙的把握（${(v.c * 100).toFixed(0)}%）低于门槛，猜得越多扣得越多，甲反超。` : `乙的把握（${(v.c * 100).toFixed(0)}%）高于门槛，这时候猜是对的，乙仍然领先；甲过于保守了。`);
  };
  const p = q => Math.round(q * 100) + '%';
  el.append(h('div', { class: 'row' }, slider('没把握的题占多少', .05, .9, .05, v.u, q => { v.u = q; draw(); }, p), slider('没把握的题猜对的机会', 0, .95, .05, v.c, q => { v.c = q; draw(); }, p), slider('门槛 t', 0, .9, .05, v.t, q => { v.t = q; draw(); }, q => q.toFixed(2))), box, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者的示意：假设有把握的题两个模型全部答对，满分 100。数字是假设的，不是任何真实模型的成绩。')); draw();
};
