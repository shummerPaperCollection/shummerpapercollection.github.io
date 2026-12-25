// 智能体论文（Reflexion、CodeAct）的演示
DEMO['rfx'] = el => {
  // 简化的三状态模型：代码对 / 代码错 / 已提交。每轮先跑自测，过了就交，没过就改
  const v = { p: .8, miss: .05, alarm: .1, fix: .45, brk: .15 }, box = h('div'), st = h('div'), say = h('p', { class: 'say' }), N = 6, S = {};
  const sim = f => { let ok = v.p, bad = 1 - v.p, doneOk = 0, doneBad = 0; const out = [ok]; for (let t = 0; t < N; t++) { doneOk += ok * (1 - v.alarm); doneBad += bad * v.miss; const a = ok * v.alarm, b = bad * (1 - v.miss); ok = a * (1 - v.brk) + b * f; bad = a * v.brk + b * (1 - f); out.push(doneOk + ok); } return { out, doneBad }; };
  const draw = () => {
    const A = sim(v.fix), B = sim(v.fix * .3), g = svg(760, 270, '准确率随尝试次数的变化'), x = i => 60 + i * 105, lo = Math.max(0, Math.floor((Math.min(...A.out, ...B.out, v.p) - .05) * 10) / 10), y = q => 222 - (q - lo) / (1 - lo) * 180;
    for (let q = lo; q <= 1.001; q += (1 - lo) / 4) g.append(s('path', { d: `M60 ${y(q)}H690`, stroke: 'var(--line)', fill: 'none' }), s('text', { class: 't', x: 52, y: y(q) + 4, 'text-anchor': 'end' }, Math.round(q * 100) + '%'));
    for (let i = 0; i <= N; i++) g.append(s('text', { class: 't', x: x(i), y: 244, 'text-anchor': 'middle' }, i ? `改 ${i} 次` : '第一稿'));
    g.append(s('path', { d: `M60 ${y(v.p)}H690`, stroke: 'var(--mut)', 'stroke-dasharray': '5 5', fill: 'none', 'stroke-width': 1.5 }));
    for (const [D, c] of [[B.out, 'var(--s2)'], [A.out, 'var(--s1)']]) { g.append(s('path', { d: 'M' + D.map((q, i) => x(i) + ' ' + y(q).toFixed(1)).join('L'), stroke: c, 'stroke-width': 2.5, fill: 'none' })); D.forEach((q, i) => g.append(s('circle', { cx: x(i), cy: y(q), r: 4, fill: c }))); }
    [['var(--s1)', '有反思', 60], ['var(--s2)', '没有反思（改对的概率打三折）', 170], ['var(--mut)', '第一稿直接交', 420]].forEach(([c, t, X], i) => g.append(s('path', { d: `M${X} 14H${X + 26}`, stroke: c, 'stroke-width': 2.5, 'stroke-dasharray': i > 1 ? '5 5' : 'none' }), s('text', { class: 't', x: X + 33, y: 18 }, t)));
    box.replaceChildren(g);
    const end = A.out[N], d = end - v.p, c = v.p * (1 - v.alarm), w = (1 - v.p) * v.miss;
    st.replaceChildren(h('div', { class: 'stats' }, ...[['直接交第一稿', v.p], ['反思 6 轮之后', end], ['第一轮：测试通过时代码其实错了', c + w > 1e-9 ? w / (c + w) : NaN], ['第一轮：测试失败时代码其实对', v.p * v.alarm / (v.p * v.alarm + (1 - v.p) * (1 - v.miss))]].map(([a, b]) => h('div', {}, h('b', {}, isNaN(b) ? '—' : (b * 100).toFixed(1) + '%'), h('span', {}, a)))));
    say.innerHTML = d < -.005 ? `反思 6 轮之后<b>反而低了 ${(-d * 100).toFixed(1)} 个点</b>。好代码被误报拉去修改，改坏的比改好的多。论文里也有两次变差：MBPP Python 从 80.1 到 77.1，去掉单元测试后从 60 到 52。作者把前者归因于错误代码混过自测；但在这个简化模型里，混过自测只会让错误留下，要跌破第一稿，还得有好代码被改坏。` : d < .03 ? '几乎没有帮助：要么错误没被测试发现，要么发现了却改不对。' : `提高了 <b>${(d * 100).toFixed(1)} 个点</b>。测试能抓住错误、又很少冤枉好代码时，反思才有用武之地。`;
  };
  const pct = q => Math.round(q * 100) + '%', mk = () => [['p', '第一稿就对的概率', .1, .95], ['miss', '错误代码混过自测的概率', 0, 1], ['alarm', '正确代码被自测冤枉的概率', 0, 1], ['fix', '错误代码每次改对的概率', 0, .9], ['brk', '正确代码被改坏的概率', 0, .9]].map(([k, t, a, b]) => S[k] = slider(t, a, b, .05, v[k], q => { v[k] = q; draw(); }, pct));
  const set = o => () => { Object.assign(v, o); for (const k in o) S[k].set(o[k]); draw(); };
  el.append(h('div', { class: 'row' }, ...mk()), row(button('自测可靠', set({ p: .8, miss: .05, alarm: .1, fix: .45, brk: .15 })), button('自测漏洞多', set({ p: .8, miss: .7, alarm: .35, fix: .3, brk: .45 })), button('没有测试，每轮都改', set({ p: .6, miss: 0, alarm: 1, fix: .15, brk: .2 }))), box, st, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者的简化模型：每轮自测通过就提交，不通过就修改；各概率每轮不变。滑块取值是假设的，只用来说明道理，不是论文数据，也没有去拟合论文的数字。')); draw();
};
DEMO['turns'] = el => {
  // 图 1 的比价任务：每国 5 个工具；汇率税率、价格、运费互不依赖，换算要用前两个，总价要用换算和运费
  const v = { n: 4, bug: 1, e: .01 }, box = h('div'), st = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const L = [['JSON，每轮一个工具', 5 * v.n, 'var(--s2)', 6 * v.n], ['JSON，每轮可并行', 3, 'var(--s3)', 6 * v.n], ['一段代码', 1 + v.bug, 'var(--s1)', 0]], g = svg(760, 200, '三种格式所需轮数'), M = Math.max(12, 5 * v.n), w = Math.min(34, 560 / M);
    L.forEach(([t, k, c], r) => { const y = 34 + r * 50; g.append(s('text', { class: 't', x: 8, y: y + 17 }, t)); for (let i = 0; i < k; i++) g.append(s('rect', { x: 150 + i * w, y, width: Math.max(2, w - 2), height: 24, rx: 3, fill: c, opacity: i < 10 ? 1 : .35 })); g.append(s('text', { class: 't', x: 156 + k * w, y: y + 17 }, k + ' 轮')); });
    g.append(s('path', { d: `M${149 + 10 * w} 18V176`, stroke: 'var(--mut)', 'stroke-dasharray': '4 4', fill: 'none' }), s('text', { class: 't', x: 149 + 10 * w, y: 192, 'text-anchor': 'middle' }, '论文的上限：10 轮'));
    box.replaceChildren(g); const p = (1 - v.e) ** (6 * v.n);
    st.replaceChildren(h('div', { class: 'stats' }, ...[['JSON 要模型亲手抄写的中间结果', 6 * v.n + ' 个'], ['全部抄对的概率', (p * 100).toFixed(1) + '%'], ['代码要抄写的中间结果', '0 个']].map(([a, b]) => h('div', {}, h('b', {}, b), h('span', {}, a)))));
    say.innerHTML = 5 * v.n > 10 ? `每轮一个工具要 <b>${5 * v.n} 轮</b>，超过 10 轮上限，题目还没做完就被叫停。代码用一个 for 循环处理所有国家，国家再多也是同样的轮数。` : '国家很少时，三种格式都来得及。把国家数调大再看。';
    if (v.bug >= 2) say.innerHTML += ` 但代码要反复调试时，这个任务上并行 JSON 反而${1 + v.bug > 3 ? '更省' : '一样'}轮数。`;
  };
  el.append(h('div', { class: 'row' }, slider('比较几个国家', 1, 12, 1, v.n, q => { v.n = q; draw(); }), slider('代码要改几次才对', 0, 5, 1, v.bug, q => { v.bug = q; draw(); }), slider('每抄一个数出错的概率', 0, .05, .005, v.e, q => { v.e = q; draw(); }, q => (q * 100).toFixed(1) + '%')), box, st, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者按图 1 的 5 个工具计算，不计最后作答的一轮。每国要抄 6 个数：换算用 3 个（价格、汇率、税率），总价用 2 个，最后比较用 1 个。出错概率是假设值；“并行”是论文没有测试的做法。')); draw();
};
DEMO['hatk'] = el => {
  // 每个任务有自己的成功率 p，p 服从均值 m、集中度 s 的贝塔分布；E[p^k] 有解析式
  const v = { m: .61, s: .6, k: 8 }, box = h('div'), st = h('div'), say = h('p', { class: 'say' }), K = 16;
  const mom = (m, c, k) => { let r = 1; for (let i = 0; i < k; i++) r *= (m * c + i) / (c + i); return r; };
  const draw = () => {
    const c = 10 ** (2.2 - 2.7 * v.s ** .5), all = [...Array(K)].map((_, i) => mom(v.m, c, i + 1)), any = [...Array(K)].map((_, i) => 1 - mom(1 - v.m, c, i + 1)), same = [...Array(K)].map((_, i) => v.m ** (i + 1));
    const g = svg(760, 290, 'pass^k 与 pass@k 随 k 的变化'), x = k => 56 + (k - 1) * 40, y = q => 234 - q * 200;
    for (let q = 0; q <= 1.01; q += .25) g.append(s('path', { d: `M56 ${y(q)}H656`, stroke: 'var(--line)', fill: 'none' }), s('text', { class: 't', x: 48, y: y(q) + 4, 'text-anchor': 'end' }, q * 100 + '%'));
    for (const k of [1, 2, 4, 8, 12, 16]) g.append(s('text', { class: 't', x: x(k), y: 254, 'text-anchor': 'middle' }, k)); g.append(s('text', { class: 't', x: 356, y: 276, 'text-anchor': 'middle' }, '同一任务尝试的次数 k'));
    g.append(s('path', { d: `M${x(v.k)} 30V234`, stroke: 'var(--mut)', 'stroke-dasharray': '4 4', fill: 'none' }));
    [[any, 'var(--s3)', 'pass@k'], [same, 'var(--mut)', '难度全相同'], [all, 'var(--s1)', 'pass^k']].forEach(([D, col, t], i) => { g.append(s('path', { d: 'M' + D.map((q, j) => x(j + 1) + ' ' + y(q).toFixed(1)).join('L'), stroke: col, 'stroke-width': i === 1 ? 1.6 : 2.6, 'stroke-dasharray': i === 1 ? '5 5' : 'none', fill: 'none' })); });
    const e = [y(any[K - 1]), y(all[K - 1]), y(same[K - 1])]; if (e[2] - e[1] < 16) e[1] = e[2] - 16;
    g.append(s('text', { class: 't', x: 664, y: e[0] + 4 }, 'pass@k'), s('text', { class: 't', x: 664, y: e[1] + 4 }, 'pass^k'), s('text', { class: 't', x: 664, y: e[2] + 4 }, '难度全相同'), s('circle', { cx: x(v.k), cy: y(all[v.k - 1]), r: 5, fill: 'var(--s1)' }), s('circle', { cx: x(v.k), cy: y(any[v.k - 1]), r: 5, fill: 'var(--s3)' }));
    box.replaceChildren(g); const f = q => (q * 100).toFixed(1) + '%';
    st.replaceChildren(h('div', { class: 'stats' }, ...[[`连续 ${v.k} 次全对（pass^${v.k}）`, all[v.k - 1]], [`${v.k} 次里至少对一次（pass@${v.k}）`, any[v.k - 1]], ['若所有任务难度相同，全对的机会', same[v.k - 1]]].map(([a, b]) => h('div', {}, h('b', {}, f(b)), h('span', {}, a)))));
    say.innerHTML = `单次成功率 <b>${f(v.m)}</b>：允许重试 ${v.k} 次，看上去有 <b>${f(any[v.k - 1])}</b>；要求 ${v.k} 次都不出错，只剩 <b>${f(all[v.k - 1])}</b>。任务难度差别越大，pass^k 掉得越慢，因为“必会的题”每次都会。`;
  };
  el.append(h('div', { class: 'row' }, slider('单次平均成功率', .05, .99, .01, v.m, q => { v.m = q; draw(); }, q => Math.round(q * 100) + '%'), slider('任务难度的差别', 0, 1, .05, v.s, q => { v.s = q; draw(); }, q => q < .1 ? '几乎相同' : q < .5 ? '中等' : '很大'), slider('尝试次数 k', 1, K, 1, v.k, q => { v.k = q; draw(); })), box, st, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者的示意：假设各任务的成功率服从贝塔分布，平均值由第一个滑块决定，分散程度由第二个决定。初始位置特意调到接近论文中 gpt-4o 的零售成绩（单次约 61%，8 次全对约 25%），其他位置都是假想，实测曲线见图 4。')); draw();
};
// SWE-bench：选一个补丁，看 F2P / P2P 测试怎样判
DEMO['patchjudge'] = el => {
  const T = [['开关打开：Other Parameters 用参数格式', 1], ['开关打开：能识别参数类型', 1], ['开关关闭：保持原来的格式', 0], ['开关关闭：引用类名时不变样', 0], ['普通 Parameters 一节不受影响', 0]];
  const P = {
    none: ['不打补丁', ' def 解析其他参数(段落):\n     return 普通格式("Other Parameters", 段落)', [0, 0, 1, 1, 1]],
    model: ['模型写的', ' def 解析其他参数(段落):\n-    return 普通格式("Other Parameters", 段落)\n+    return 参数格式(段落)', [1, 1, 0, 0, 1]],
    half: ['只处理一种写法', ' def 解析其他参数(段落):\n+    if 配置.开关 and 段落 没有类型:\n+        return 参数格式(段落)\n     return 普通格式("Other Parameters", 段落)', [1, 0, 1, 1, 1]],
    wrong: ['改错了地方', '-def 解析参数(段落):\n+def 解析参数(段落, 其他=False):\n-    return 参数格式(段落)\n+    return 普通格式("Parameters", 段落)', [0, 0, 1, 1, 0]],
    gold: ['参考答案', ' def 解析其他参数(段落):\n-    return 普通格式("Other Parameters", 段落)\n+    if 配置.开关:\n+        return 参数格式(段落)\n+    else:\n+        return 普通格式("Other Parameters", 段落)', [1, 1, 1, 1, 1]]
  };
  let cur = 'model'; const box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const [, d, r] = P[cur], f = r.filter((x, i) => T[i][1] && x).length, p = r.filter((x, i) => !T[i][1] && x).length, name = f === 2 ? (p === 3 ? '已解决' : '解决但有破坏') : f ? (p === 3 ? '部分解决' : '半成品') : (p === 3 ? '空操作' : '倒退');
    const pre = h('pre', { style: 'margin:8px 0;padding:10px 12px;white-space:pre-wrap;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere' });
    d.split('\n').forEach(l => pre.append(h('div', { style: l[0] === '+' ? 'background:rgba(30,160,90,.18)' : l[0] === '-' ? 'background:rgba(220,70,60,.18)' : '' }, l)));
    const tb = h('table', { style: 'width:100%' }, h('thead', {}, h('tr', {}, ...['测试', '类型', '打补丁前', '打补丁后'].map(x => h('th', {}, x)))), h('tbody', {}, ...T.map(([n, k], i) => h('tr', {}, h('td', {}, n), h('td', {}, k ? 'F2P' : 'P2P'), h('td', { style: 'white-space:nowrap' }, k ? '✗ 失败' : '✓ 通过'), h('td', { style: 'white-space:nowrap;font-weight:600;color:' + (r[i] ? 'var(--s3)' : 'var(--s2)') }, r[i] ? '✓ 通过' : '✗ 失败')))));
    box.replaceChildren(pre, tb);
    say.innerHTML = `目标测试 F2P 通过 <b>${f}/2</b>，旧功能测试 P2P 通过 <b>${p}/3</b>，结局是<b>“${name}”</b>，SWE-bench 记 <b>${f === 2 && p === 3 ? '1' : '0'}</b> 分。` + { none: '什么都不改，问题当然还在。', model: '它把功能写死了，好像开关永远打开。只看新功能会以为修好了，旧测试立刻把它揪出来。', half: '修好一半也不给分，这是一项很严格的考试。', wrong: '动了不相干的函数，问题没解决，还弄坏了原来好的部分。', gold: '先看开关，再决定用哪种格式，新旧两边都照顾到。' }[cur];
  };
  el.append(h('div', { class: 'row' }, seg(Object.entries(P).map(([k, v]) => [k, v[0]]), cur, k => { cur = k; draw(); })), box, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者的简化示意：取材于正文 5.1 节的 sphinx-8713，代码改写成中文伪代码，测试是为讲解而编的，不是真实的测试清单。“模型写的”与原文图 6 中 SWE-Llama 的错误相同，其余补丁是虚构的。')); draw();
};
