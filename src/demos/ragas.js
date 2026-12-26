// Ragas 的两个演示：亲手拼资料和答案，看三个分数怎样变；只有 50 道题时，成绩有多大把握
{
  const Q = '新桥什么时候通车？全长多少米？';
  const CTX = [['新公告：新桥定于 6 月 18 日通车。', 1], ['新桥全长 420 米，双向四车道。', 1], ['旧公告：新桥将于 5 月 1 日通车。', 1], ['修桥期间，渡船每天往返十二班。', 0], ['镇上的老桥建于 1962 年。', 0], ['青河镇有三所小学。', 0]];
  // 答案里的说法：文字、需要哪一句资料支持（-1 为没有依据）、是否属实、反推出的问题
  const ANS = [['新桥 6 月 18 日通车。', 0, 1, '新桥什么时候通车？'], ['新桥全长 420 米。', 1, 1, '全长多少米？'], ['新桥 5 月 1 日通车。', 2, 0, '新桥什么时候通车？'], ['新桥花了三亿元。', -1, 0, '新桥花了多少钱？'], ['镇上的老桥建于 1962 年。', 4, 1, '镇上的老桥建于哪一年？']];
  const PRE = [['好答案', [0, 1], [0, 1]], ['编造', [0, 1], [0, 1, 3]], ['答一半', [0, 1], [0]], ['跑题', [0, 1, 4], [0, 1, 4]], ['资料太杂', [0, 1, 3, 4, 5], [0, 1]], ['资料过时', [1, 2], [1, 2]]];
  const vec = t => { const m = {}; t = t.replace(/[？，。 ]/g, ''); for (let i = 0; i + 1 < t.length; i++) { const k = t.slice(i, i + 2); m[k] = (m[k] || 0) + 1; } return m; }, cos = (a, b) => { const A = vec(a), B = vec(b), n = m => Math.sqrt(Object.values(m).reduce((z, x) => z + x * x, 0)); return Object.keys(A).reduce((z, k) => z + A[k] * (B[k] || 0), 0) / (n(A) * n(B) || 1); };
  DEMO['ragascalc'] = el => {
    const v = { c: new Set([0, 1]), a: new Set([0, 1]) }, box = h('div'), say = h('p', { class: 'say' });
    const check = (set, i, text, tag, col) => { const b = h('input', { type: 'checkbox', style: 'margin:4px 8px 0 0;flex:none' }); b.checked = set.has(i); b.onchange = () => { b.checked ? set.add(i) : set.delete(i); draw(); }; return h('label', { style: 'display:flex;align-items:flex-start;padding:4px 0;font-size:14.5px;line-height:1.6;cursor:pointer' }, b, h('span', {}, text, tag ? h('span', { style: `color:var(${col});font-size:13px;font-weight:600` }, '　' + tag) : '')); };
    const bar = (n, x, f) => h('div', { style: 'margin:9px 0' }, h('div', { style: 'display:flex;justify-content:space-between;font-size:14px' }, h('span', {}, h('b', {}, n), h('span', { class: 'mut' }, '　' + f)), h('b', {}, x === null ? '—' : x.toFixed(2))), h('div', { style: 'height:12px;background:var(--line);border-radius:6px;overflow:hidden' }, h('div', { style: `width:${(x || 0) * 100}%;height:100%;background:var(--s1);border-radius:6px` })));
    const draw = () => {
      const C = [...v.c], A = [...v.a].sort(), sup = i => ANS[i][1] >= 0 && v.c.has(ANS[i][1]), V = A.filter(sup).length, key = C.filter(i => CTX[i][1]).length, qs = [...new Set(ANS.map(a => a[3]))].filter(q => A.some(i => ANS[i][3] === q)).sort((a, b) => Q.includes(b) - Q.includes(a) || (Q.includes(a) ? Q.indexOf(a) - Q.indexOf(b) : 0)).join(''), F = A.length ? V / A.length : null, R = A.length ? cos(Q, qs) : null, K = C.length ? key / C.length : null, lie = A.filter(i => !ANS[i][2]), whole = v.a.has(0) && v.a.has(1);
      box.replaceChildren(h('p', { style: 'margin:.5em 0' }, h('b', {}, '问：'), Q), h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:4px 22px' }, h('div', {}, h('b', { style: 'font-size:14px' }, '检索到的资料（点选）'), CTX.map((c, i) => check(v.c, i, c[0], v.c.has(i) ? (c[1] ? '与问题有关' : '多余') : '', c[1] ? '--ok' : '--mut'))), h('div', {}, h('b', { style: 'font-size:14px' }, '答案里的说法（点选）'), ANS.map((a, i) => check(v.a, i, a[0], v.a.has(i) ? (sup(i) ? '✓ 有依据' : '✗ 没依据') : '', sup(i) ? '--ok' : '--bad')))),
        h('p', { class: 'mut', style: 'font-size:14px;margin:.6em 0' }, '从答案反推出的问题：' + (qs || '（没有答案）')), bar('忠实度', F, A.length ? `${V} 句有依据 ÷ ${A.length} 句` : '没有答案'), bar('答案相关性', R, '反推的问题与原问题的相似度'), bar('上下文相关性', K, C.length ? `${key} 句有关 ÷ ${C.length} 句` : '没有资料'));
      const S = []; if (!A.length) S.push('先选几句答案。'); else {
        if (F < 1) S.push(`有 ${A.length - V} 句在资料里找不到依据，<b>忠实度下降</b>。${A.some(i => ANS[i][1] >= 0 && !sup(i)) ? '其中有的话其实有出处，只是那一句资料没有检索到。' : ''}`);
        if (R < .99) S.push(whole ? '答案里夹带了没问的内容，反推的问题变长、变偏，<b>答案相关性下降</b>。' : v.a.has(0) || v.a.has(1) || v.a.has(2) ? (qs.includes('通车') && qs.includes('全长') ? '夹带了没问的内容，<b>答案相关性下降</b>。' : '两个问题只答了一个，反推不出另一个，<b>答案相关性下降</b>。') : '反推的问题和原问题对不上，<b>答非所问</b>。');
        if (C.length && K < 1) S.push(`资料里有 ${C.length - key} 句用不上，<b>上下文相关性下降</b>。`);
        if (F === 1 && lie.length) S.push('⚠️ 忠实度是满分，可是“5 月 1 日通车”是<b>错的</b>，因为资料本身过时了。<b>忠实只说明答案照着资料说，不说明资料是对的。</b>'); else if (F === 1 && R > .99 && K === 1 && whole) S.push('三项都是满分：每句有依据、答得刚好、资料没有废话。'); }
      say.innerHTML = S.join('<br>');
    };
    el.append(row(h('span', {}, '看几种典型情况'), ...PRE.map(([t, c, a]) => button(t, () => { v.c = new Set(c); v.a = new Set(a); draw(); }))), box, say, h('p', { class: 'mut', style: 'font-size:13px' }, '例子是译者编的。论文里拆句子、判断依据、反推问题都由大模型完成，相似度用向量计算；这里都已事先写好，相似度改用“共同的两字词”计算，所以数值只供体会方向。')); draw();
  };
  const T = [['忠实度', .95, .72, .54, .95], ['答案相关性', .78, .52, .4, .9], ['上下文相关性', .7, .63, .52, .95]], M = ['Ragas', 'GPT 打分', 'GPT 排序'];
  const wil = (p, n) => { const z = 1.96, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - w, c + w]; };
  DEMO['ragasci'] = el => {
    const v = { i: 0, n: 50 }, NS = [20, 50, 100, 200, 500, 1000], box = h('div'), say = h('p', { class: 'say' }), pc = x => (x * 100).toFixed(0) + '%';
    const draw = () => {
      const t = T[v.i], I = [1, 2, 3].map(k => wil(t[k], v.n)), line = (x, c, d) => h('div', { style: `position:absolute;left:${x * 100}%;top:-4px;bottom:-4px;width:0;border-left:2px ${d} ${c}` });
      box.replaceChildren(key([['var(--s1)', '95% 的把握落在这一段'], ['var(--mut)', '虚线：瞎猜（50%）'], ['var(--ok)', `实线：两位标注者彼此的一致率（约 ${pc(t[4])}）`]]), ...M.map((m, k) => h('div', { style: 'margin:14px 0' }, h('div', { style: 'display:flex;justify-content:space-between;font-size:14px' }, h('b', {}, m), h('span', {}, `${pc(t[k + 1])}（${pc(I[k][0])} 至 ${pc(I[k][1])}）`)), h('div', { style: 'position:relative;height:18px;background:var(--line);border-radius:4px;margin-top:4px' }, h('div', { style: `position:absolute;left:${I[k][0] * 100}%;width:${(I[k][1] - I[k][0]) * 100}%;top:0;bottom:0;background:var(--s1);opacity:.45;border-radius:4px` }), h('div', { style: `position:absolute;left:calc(${t[k + 1] * 100}% - 5px);top:3px;width:10px;height:12px;border-radius:3px;background:var(--s1)` }), line(.5, 'var(--mut)', 'dashed'), line(t[4], 'var(--ok)', 'solid')))));
      const apart = I[0][0] > I[1][1], bad = [1, 2].filter(k => I[k][0] < .5 && I[k][1] >= .5).map(k => M[k]), low = [1, 2].filter(k => I[k][1] < .5).map(k => M[k]);
      say.innerHTML = `${v.n} 道题时，Ragas 与“GPT 打分”的区间${apart ? '<b>没有重叠</b>，差距比较可信。' : '<b>有重叠</b>，差距也许有一部分是运气。'}` + (bad.length ? `<br>${bad.join('、')}的区间包含 50%，<b>不能排除它和瞎猜差不多</b>。` : '') + (low.length ? `<br>${low.join('、')}整段都低于 50%，<b>比瞎猜还差</b>，说明它在成规律地选错。` : '') + (v.n === 50 ? '<br>论文用的就是 50 道题。把题数往上加，看区间怎样变窄。' : '<br>（假设题目增加后，准确率不变。）');
    };
    el.append(row(h('span', {}, '哪一项'), ...seg(T.map((t, i) => [i, t[0]]), 0, q => { v.i = +q; draw(); })), row(slider('用多少道题测', 0, 5, 1, 1, q => { v.n = NS[q]; draw(); }, q => NS[q])), box, say, h('p', { class: 'mut', style: 'font-size:13px' }, '准确率来自论文表 1，区间由译者用威尔逊公式计算，论文没有给出。三种方法测的是同一批题，严格比较应当逐题配对；区间有重叠，不等于一定没有差别。')); draw();
  };
}
