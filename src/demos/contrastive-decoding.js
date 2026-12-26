// 对比解码的三个演示：设门槛再相减；给文字算多样性；把人工评估画成条形
{
  const bar = (x, c, ht = 9) => h('div', { style: `flex:1;height:${ht}px;background:var(--line);border-radius:5px;overflow:hidden;min-width:60px` }, h('div', { style: `width:${Math.max(x > 0 ? .8 : 0, x * 100)}%;height:100%;background:${c};border-radius:5px` }));
  const sup = n => String(n).replace(/./g, c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]);
  const P = p => { if (p >= .001) return String(+p.toPrecision(4)); const e = Math.floor(Math.log10(p) + 1e-9); return p >= 1e-4 ? String(+p.toFixed(5)) : `${+(p / 10 ** e).toFixed(1)}×10${sup(e)}`; };
  DEMO['cdnext'] = el => {
    const S = { a: ['奥巴马出生于夏威夷州檀香山。他出生于\u00a0[\u00a0?\u00a0]', [['Hawaii（夏威夷）', .27, .026], ['the', .18, .04], ['Honolulu（檀香山）', .16, .08], ['1961', .1, .0016], ['Washington（华盛顿）', .02, .04], ['NetMessage（乱码）', 3e-9, 8e-14]], '专家概率来自论文图 1；NetMessage 来自第 3.2 节。业余者给 Hawaii 和 1961 的概率，由图上的得分倒推。'],
      b: ['unic\u00a0+\u00a0[\u00a0?\u00a0]（接半个词）', [['#orn（合成 unicorn，独角兽）', .99, .9894], ['#ode（合成 unicode）', .003, .0004], ['#ycle（合成 unicycle）', .001, .0002]], '#orn 的数字来自论文第 3.2 节（得分 6×10⁻⁴）；另外两个词是译者编的。'],
      c: ['把 cat 译成中文：[\u00a0?\u00a0]', [['猫', .6, .55], ['猫咪', .2, .05], ['喵', .1, .01], ['狗', .01, .05]], '这一组全部是译者编的，用来说明论文“局限性”一节的道理。'] };
    const T = [.1, .3, .5, 1, 1.5, 3, 10], v = { s: 'a', a: .1, t: 3, sub: 1 }, q = h('p', { style: 'font-size:16.5px;font-weight:700;margin:12px 0 6px' }), box = h('div'), say = h('p', { class: 'say' }), src = h('p', { class: 'mut', style: 'font-size:13px' });
    const draw = () => {
      const [Q, W, note] = S[v.s], tau = T[v.t], mx = Math.max(...W.map(w => w[1])), cut = v.a * mx, sc = W.map(w => Math.log(w[1]) - (v.sub ? Math.log(w[2]) / tau : 0)), ok = W.map(w => w[1] >= cut - 1e-12), best = sc.reduce((b, x, i) => ok[i] && (b < 0 || x > sc[b]) ? i : b, -1), gre = W.findIndex(w => w[1] === mx), n = ok.filter(Boolean).length;
      q.textContent = Q; src.textContent = note + ' 对数以 e 为底。' + (v.sub && tau !== 1 ? '温度不为 1 时，得分省略了一个对所有词都相同的常数，排名不受影响。' : '');
      box.replaceChildren(...W.map((w, i) => h('div', { style: `padding:8px 10px;margin:6px 0;border:1.5px solid ${i === best ? 'var(--ok)' : 'var(--line)'};border-radius:9px;${ok[i] ? '' : 'opacity:.6;'}` },
        h('div', { style: 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;font-size:15px' }, h('b', { style: ok[i] ? '' : 'text-decoration:line-through' }, w[0]), h('span', {}, ok[i] ? [h('b', {}, `得分 ${sc[i].toFixed(2).replace('-', '−')}`), i === best ? h('b', { style: 'color:var(--ok)' }, '　✓ 选它') : ''] : '没过门槛，出局')),
        ...[['专家', w[1], 'var(--s1)'], ['业余者', w[2], 'var(--s2)']].map(([a, x, c]) => h('div', { style: 'display:flex;align-items:center;gap:8px;font-size:13px;margin-top:4px' }, h('span', { class: 'mut', style: 'width:3.2em;flex:none' }, a), bar(x, c), h('span', { style: 'width:5.2em;flex:none;text-align:right' }, P(x)))))));
      const b = W[best][0], g = W[gre][0]; let m;
      if (!v.sub) m = `不减业余者，就是贪心解码：永远选专家概率最高的“${g}”。`;
      else if (v.a >= 1) m = `门槛等于第一名，名单里只剩“${g}”，减法不起作用，<b>变回了贪心解码</b>。`;
      else if (v.s === 'a' && b.startsWith('Net')) m = '没有门槛，<b>乱码夺冠</b>：专家觉得它只有十亿分之三的可能，业余者觉得更不可能，倍数反而最大。这就是论文说的“假阳性”。';
      else if (v.s === 'a' && b === '1961') m = `门槛是 ${P(+cut.toFixed(4))}，留下 ${n} 个词。里面“1961”的得分最高：专家想得到，业余者几乎想不到。${tau < 1 ? '温度低，扣分更狠，差距拉得更开。' : ''}`;
      else if (v.s === 'a') m = tau > 1 ? `温度这么高，业余者的意见几乎不算数，<b>又选回了专家的第一名“${g}”</b>，重复的毛病回来了。` : `门槛是 ${P(+cut.toFixed(4))}，“1961”的概率不够，被挡在外面，只好在剩下的 ${n} 个词里选“${b}”。门槛太高，好词也会被误伤。`;
      else if (v.s === 'b') m = best === gre ? `专家很有把握，门槛升到 ${P(+cut.toFixed(4))}，别的词都没过，名单里只剩正确答案。<b>门槛保护了“大家都会”的词。</b>` : `“#orn”两个模型都答对了，减完约等于 0，<b>正确答案反而输了</b>。这就是论文说的“假阴性”。把门槛调回 0.1 试试。`;
      else m = best === gre ? `这次选了“猫”，因为${n === 1 ? '别的词都没过门槛' : '业余者的意见几乎不算数'}。` : `正确答案“猫”业余者也会，于是被扣分，<b>选成了“${b}”</b>。答案基本唯一的任务，不适合用对比解码。`;
      say.innerHTML = m;
    };
    el.append(row(h('span', {}, '例子'), ...seg([['a', '出生于……'], ['b', '半个词'], ['c', '翻译']], 'a', x => { v.s = x; draw(); })), row(slider('门槛 α', 0, 100, 5, 10, x => { v.a = x / 100; draw(); }, x => (x / 100).toFixed(2)), slider('业余者的温度 τ', 0, 6, 1, 3, x => { v.t = +x; draw(); }, x => String(T[x]))), row(h('span', {}, '业余者'), ...seg([[1, '减去它'], [0, '不减（贪心）']], 1, x => { v.sub = +x; draw(); })), q, box, say, src); draw();
  };
  DEMO['cddiv'] = el => {
    const T = { a: ['死循环', '他出生于夏威夷。他出生于夏威夷。他出生于夏威夷。他出生于夏威夷。他出生于夏威夷。他出生于夏威夷。'], b: ['换词不换句', '他因在战役中的行动被授予银星勋章。他因在战役中的行动被授予铜星勋章。他因在战役中的行动被授予紫心勋章。他因在战役中的行动被授予杰出服役勋章。'], c: ['正常文字', '这个机场建在市中心，离最近的居民楼只有几百米。飞机起降的声音很大，夜里常常把人吵醒。后来城市越长越大，跑道没有地方延长，政府就在十公里外修了一座新的，旧的只留给包机使用。'], d: ['乱码', '桌海七跑蓝吗昨飞石冷了书向鱼九窗甜把雷走纸低猫云算红椅慢刀雪左盐问船亮梦土钟轻虎笔远糖夜门'] };
    const ta = h('textarea', { rows: 4, 'aria-label': '要计算的文字', style: 'width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:inherit;resize:vertical' }), out = h('div', { style: 'line-height:2;font-size:15.5px;margin:10px 0;word-break:break-all' }), bars = h('div'), say = h('p', { class: 'say' });
    const calc = () => {
      const U = ta.value.slice(0, 1500).match(/[A-Za-z0-9'’#-]+|[^\sA-Za-z0-9]/g) || [], G = n => U.length < n ? [] : range(0, U.length - n, U.length - n || 1).slice(0, U.length - n + 1).map(i => U.slice(i, i + n).join('\u0001')), R = [2, 3, 4].map(n => { const g = G(n); return g.length ? 1 - new Set(g).size / g.length : 0; }), D = R.reduce((a, r) => a * (1 - r), 1), g4 = G(4), c = {}, hot = U.map(() => 0); g4.forEach(x => c[x] = (c[x] || 0) + 1); g4.forEach((x, i) => { if (c[x] > 1) for (let k = 0; k < 4; k++) hot[i + k] = 1; });
      const seq = []; U.forEach((u, i) => { const l = seq[seq.length - 1], t = u + (/^[A-Za-z0-9]/.test(u) ? ' ' : ''); l && l[0] === hot[i] ? l[1] += t : seq.push([hot[i], t]); });
      out.replaceChildren(...seq.map(([k, t]) => k ? h('span', { style: 'background:color-mix(in srgb,var(--s2) 30%,transparent);border-radius:4px;padding:2px 1px' }, t) : t));
      bars.replaceChildren(...[2, 3, 4].map((n, i) => h('div', { style: 'display:flex;align-items:center;gap:10px;font-size:14px;margin:6px 0' }, h('span', { style: 'width:8.4em;flex:none' }, `重复的${'二三四'[i]}连词`), bar(R[i], 'var(--s2)', 11), h('b', { style: 'width:3.4em;flex:none;text-align:right' }, (R[i] * 100).toFixed(0) + '%'))), h('p', { style: 'margin:10px 0 0;font-size:16px' }, `DIV = ${R.map(r => (1 - r).toFixed(2)).join(' × ')} = `, h('b', {}, D.toFixed(2))));
      const cur = Object.keys(T).find(k => T[k][1] === ta.value); say.innerHTML = U.length < 5 ? '再多写几个字，才数得出重复。' : cur === 'd' ? '<b>乱码拿了满分。</b>它从不重复，可是毫无意义。所以多样性不能单独使用。' : cur === 'b' ? '每句只换了勋章的名字，读着已经很烦。DIV 把这种“换汤不换药”也抓住了。' : D < .1 ? '几乎全是重复，和论文里贪心解码的得分（0.01 到 0.08）是一个水平。' : D < .7 ? '重复明显。论文里对比解码的得分在 0.83 到 0.94 之间。' : '重复很少，属于正常水平。论文里各种采样方法和对比解码大多在 0.8 到 0.96 之间。';
    };
    ta.oninput = calc; ta.value = T.a[1];
    el.append(row(...seg(Object.entries(T).map(([k, x]) => [k, x[0]]), 'a', k => { ta.value = T[k][1]; calc(); })), ta, h('p', { style: 'font-size:13.5px;margin:10px 0 0' }, h('span', { style: 'background:color-mix(in srgb,var(--s2) 30%,transparent);border-radius:4px;padding:2px 6px' }, '有底色'), ' 的部分，属于出现过不止一次的四连词'), out, bars, say, h('p', { class: 'mut', style: 'font-size:13px' }, '按论文的 DIV 公式在你的浏览器里计算，文字不会上传。汉字按一个字算一个单位，标点也算；英文按单词算。论文用的是英文，单位不同，数值只能大致对照。例文是译者写的。')); calc();
  };
  DEMO['cdhuman'] = el => {
    const D = [['维基', 'GPT-2 XL', 0, [.714, .083, .202, 1], [.548, .083, .369, 0]], ['维基', 'GPT-2 XL', 1, [.887, .046, .067, 1], [.703, .082, .215, 1]], ['维基', 'OPT-13B', 0, [.556, .202, .242, 0], [.419, .197, .384, 0]], ['维基', 'OPT-13B', 1, [.773, .106, .121, 1], [.687, .152, .162, 1]], ['新闻', 'GPT-2 XL', 0, [.708, .042, .25, 1], [.583, .12, .297, 1]], ['新闻', 'GPT-2 XL', 1, [.771, .151, .078, 1], [.755, .151, .094, 1]], ['新闻', 'OPT-13B', 0, [.585, .221, .195, 1], [.518, .123, .359, 0]], ['新闻', 'OPT-13B', 1, [.693, .099, .208, 1], [.49, .297, .214, 0]], ['故事', 'GPT-2 XL', 0, [.636, .045, .318, 1], [.404, .106, .49, 0]], ['故事', 'GPT-2 XL', 1, [.506, .256, .238, 0], [.387, .363, .25, 0]], ['故事', 'OPT-13B', 0, [.616, .101, .283, 1], [.449, .293, .258, 0]], ['故事', 'OPT-13B', 1, [.626, .202, .172, 1], [.52, .212, .268, 0]]];
    const v = { m: 0, r: 0 }, N = ['核采样', '典型采样'], C = ['var(--s1)', 'var(--line)', 'var(--s2)'], box = h('div'), say = h('p', { class: 'say' }), k = h('div');
    const draw = () => {
      const L = D.filter(d => d[2] === v.r), X = L.map(d => d[3 + v.m]);
      k.replaceChildren(key([[C[0], '对比解码更好'], [C[1], '差不多'], [C[2], N[v.r] + '更好']]));
      box.replaceChildren(...L.map((d, i) => h('div', { style: 'margin:11px 0' }, h('div', { style: 'font-size:14px;margin-bottom:3px' }, h('b', {}, `${d[0]} · ${d[1]}`), X[i][3] ? h('span', { class: 'mut' }, '　差距显著') : ''), h('div', { style: 'display:flex;gap:2px;height:24px' }, ...[0, 1, 2].map(j => h('div', { title: `${['对比解码更好', '差不多', N[v.r] + '更好'][j]}：${(X[i][j] * 100).toFixed(1)}%`, style: `width:${X[i][j] * 100}%;background:${C[j]};border-radius:${j === 0 ? '5px 0 0 5px' : j === 2 ? '0 5px 5px 0' : '0'}` }))), h('div', { style: 'display:flex;justify-content:space-between;font-size:13px;margin-top:2px' }, h('span', {}, `${(X[i][0] * 100).toFixed(0)}%`), h('span', { class: 'mut' }, `差不多 ${(X[i][1] * 100).toFixed(0)}%`), h('span', {}, `${(X[i][2] * 100).toFixed(0)}%`)))));
      const win = X.filter(x => x[0] > x[2]).length, st = X.filter(x => x[3]).length, r1 = X.reduce((a, x) => a + x[0] / x[2], 0) / 6, r2 = X.reduce((a, x) => a + x[0], 0) / X.reduce((a, x) => a + x[2], 0);
      say.innerHTML = `${['连贯性', '流畅性'][v.m]}，对手是${N[v.r]}：6 组里对比解码领先 <b>${win}</b> 组，其中 <b>${st}</b> 组差距显著。更受喜欢的次数，平均是对手的 <b>${r1.toFixed(2)} 倍</b>（论文的算法：逐组相除再平均）；把票数加总再相除是 ${r2.toFixed(2)} 倍。${win < 6 ? '写故事、用 GPT-2 XL 时，标注者反而觉得核采样更流畅。' : ''}`;
    };
    el.append(row(h('span', {}, '比什么'), ...seg([[0, '连贯（切题）'], [1, '流畅（通顺）']], 0, x => { v.m = +x; draw(); })), row(h('span', {}, '对手'), ...seg([[0, '核采样'], [1, '典型采样']], 0, x => { v.r = +x; draw(); })), k, box, say, h('p', { class: 'mut', style: 'font-size:13px' }, '数据来自论文表 2。“差距显著”是论文标星号的组：选对比解码的人，显著多于另外两种回答之和。')); draw();
  };
}
