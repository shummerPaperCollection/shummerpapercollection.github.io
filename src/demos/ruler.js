// RULER 的两个演示
DEMO['rulerq'] = el => {
  const v = { k: 'one', n: 40, seed: 3, open: 0 }, box = h('div', { style: 'max-height:230px;overflow:auto;border:1px solid var(--line);border-radius:6px;padding:10px 12px;line-height:1.9;margin:8px 0' }), ask = h('p', { class: 'say' }), say = h('p', { class: 'say' });
  const K = { one: '单针', keys: '多键：有干扰', vals: '多值：要找全', vt: '变量追踪', cw: '常见词' }, N = ['草是绿的。', '天是蓝的。', '太阳是黄的。', '我们出发吧。', '来了又去。'], W = ['海棠', '松鼠', '灯塔', '算盘', '风筝', '砚台', '驼铃', '琥珀', '渡船', '麦田', '围巾', '竹笛'];
  const btn = button('显示答案', () => { v.open ^= 1; draw(); });
  const draw = () => {
    const r = rng(v.seed * 131 + Object.keys(K).indexOf(v.k)), pick = a => a.splice(r() * a.length | 0, 1)[0], num = () => String(1000000 + (r() * 9e6 | 0)), w = [...W]; let need = [], bad = [], q, a, note, items;
    if (v.k === 'cw') {
      const A = ['ba', 'ko', 'mi', 'ru', 'te', 'sa', 'no', 'lu', 'pe', 'gi'], word = () => A[r() * 10 | 0] + A[r() * 10 | 0] + A[r() * 10 | 0], S = new Set(); while (S.size < 3 + v.n) S.add(word()); const L = [...S], c = L.slice(0, 3); items = [];
      c.forEach(x => { for (let i = 0; i < 6; i++) items.push([x, 1]); }); L.slice(3).forEach(x => { items.push([x, 0], [x, 0]); }); for (let i = items.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[items[i], items[j]] = [items[j], items[i]]; }
      items = items.map(([t, g]) => [t + ' ', g]); q = '上面出现最多的 3 个词是什么？'; a = c.join('、'); note = '答案的每个词都出现 6 次，其余各 2 次。没有哪一句话写着答案，必须全部数一遍。';
    } else {
      const say1 = (k, x) => `“${k}”的神奇数字之一是：${x}。`;
      if (v.k === 'one') { const k = pick(w), x = num(); need = [say1(k, x)]; q = `“${k}”的神奇数字是什么？`; a = x; note = '只有一根针，搜一下关键词就能找到。当时几乎所有模型都接近满分。'; }
      if (v.k === 'keys') { const k = pick(w), x = num(); need = [say1(k, x)]; for (let i = 0; i < 6; i++) bad.push(say1(pick(w), num())); q = `“${k}”的神奇数字是什么？`; a = x; note = '6 根假针的句式一模一样。模型常常找对了大致位置，却报出隔壁那根的数字。'; }
      if (v.k === 'vals') { const k = pick(w), x = [num(), num(), num(), num()]; need = x.map(y => say1(k, y)); q = `“${k}”的所有神奇数字是什么？`; a = x.join('、'); note = '少说一个就要扣分。模型常见的毛病是漏答，或把同一个重复写两遍。'; }
      if (v.k === 'vt') { const x = String(10000 + (r() * 9e4 | 0)), y = String(10000 + (r() * 9e4 | 0)), P = 'ABCDEFGHJKLMNPQRSTUVWXYZ', nm = () => P[r() * 24 | 0] + P[r() * 24 | 0] + (r() * 90 + 10 | 0), X = [nm(), nm(), nm(), nm(), nm()], Y = [nm(), nm(), nm(), nm(), nm()], ch = (Z, z) => Z.map((n, i) => `变量 ${n} = ${i ? Z[i - 1] : z}。`); need = ch(X, x); bad = ch(Y, y); q = `哪些变量的值是 ${x}？`; a = X.join('、'); note = '直接搜这个数字，只能找到第一个变量。其余四个要顺着“谁等于谁”一步步连下去，旁边还有另一条链捣乱。'; }
      items = range(0, v.n - 1, v.n - 1).map(i => [N[Math.round(i) % 5], 0]); const m = need.length, all = [...need.map(t => [t, 1]), ...bad.map(t => [t, 2])], ord = v.k === 'vt' ? need.flatMap((t, i) => [[t, 1], [bad[i], 2]]) : all.sort(() => r() - .5), pos = ord.map(() => r() * v.n | 0).sort((p, z) => p - z); for (let i = ord.length - 1; i >= 0; i--) items.splice(pos[i], 0, ord[i]);
    }
    box.replaceChildren(...items.map(([t, g]) => h('span', v.open && g ? { style: g === 1 ? 'background:var(--s1);color:#fff;border-radius:3px;padding:1px 3px' : 'border-bottom:2px dotted var(--s2)' } : {}, t))); if (!v.open) box.scrollTop = 0;
    ask.innerHTML = `<b>问：</b>${q}`; btn.textContent = v.open ? '藏起答案' : '显示答案'; say.innerHTML = v.open ? `<b>答：</b>${a}。${note}` : '先自己找一找，再点“显示答案”。';
  };
  el.append(h('div', { class: 'row' }, seg(Object.entries(K), v.k, k => { v.k = k; v.open = 0; draw(); })), h('div', { class: 'row' }, slider('草堆大小', 10, 300, 10, v.n, q => { v.n = q; v.open = 0; draw(); }), button('换一题', () => { v.seed++; v.open = 0; draw(); }), btn), box, ask, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '译者仿照表 2 的格式出的中文题，句子为译写。蓝底是需要的内容，橙色点线是干扰项。300 句还不到 2000 字，论文里最长的题是它的几十倍。')); draw();
};
DEMO['efflen'] = el => {
  const D = [["Gemini-1.5-Pro", "1M", [96.7, 95.8, 96.0, 95.9, 95.9, 94.4]], ["GPT-4", "128K", [96.6, 96.3, 95.2, 93.2, 87.0, 81.2]], ["Llama3.1 (70B)", "128K", [96.5, 95.8, 95.4, 94.8, 88.4, 66.6]], ["Qwen2 (72B)", "128K", [96.9, 96.1, 94.9, 94.1, 79.8, 53.7]], ["Command-R-plus (104B)", "128K", [95.6, 95.2, 94.2, 92.0, 84.3, 63.1]], ["GLM4 (9B)", "1M", [94.7, 92.8, 92.1, 89.9, 86.7, 83.1]], ["Llama3.1 (8B)", "128K", [95.5, 93.8, 91.6, 87.4, 84.7, 77.0]], ["GradientAI/Llama3 (70B)", "1M", [95.1, 94.4, 90.8, 85.4, 80.9, 72.1]], ["Mixtral-8x22B (39B/141B)", "64K", [95.6, 94.9, 93.4, 90.9, 84.7, 31.7]], ["Yi (34B)", "200K", [93.3, 92.2, 91.3, 87.5, 83.2, 77.3]], ["Phi3-medium (14B)", "128K", [93.3, 93.2, 91.1, 86.8, 78.6, 46.1]], ["Mistral-v0.2 (7B)", "32K", [93.6, 91.2, 87.2, 75.4, 49.0, 13.8]], ["LWM (7B)", "1M", [82.3, 78.4, 73.7, 69.1, 68.1, 65.0]], ["DBRX (36B/132B)", "32K", [95.1, 93.8, 83.6, 63.1, 2.4, 0.0]], ["Together (7B)", "32K", [88.2, 81.1, 69.4, 63.0, 0.0, 0.0]], ["LongChat (7B)", "32K", [84.7, 79.9, 70.8, 59.3, 0.0, 0.0]], ["LongAlpaca (13B)", "32K", [60.6, 57.0, 56.6, 43.6, 0.0, 0.0]]], L = [4, 8, 16, 32, 64, 128], v = { a: 9, b: 1, t: 85.6 }, box = h('div'), say = h('p', { class: 'say' });
  const eff = d => { const i = d.map((x, i) => x > v.t ? i : -1).reduce((a, b) => Math.max(a, b), -1); return i < 0 ? '不到 4K' : i === 5 ? '至少 128K' : L[i] + 'K'; }, wa = (d, up) => (d.reduce((a, x, i) => a + x * (up ? i + 1 : 6 - i), 0) / 21).toFixed(1);
  const draw = () => {
    const A = D[v.a], B = D[v.b], S = A === B ? [A] : [A, B];
    box.replaceChildren(key(S.map((d, i) => [i ? 'var(--s2)' : 'var(--s1)', d[0]])), chart({ x: [4, 128], y: [0, 100], xt: L, yt: [0, 25, 50, 75, 100], logx: true, xl: '输入长度（K 词元）', yl: '13 项平均得分（%）', fx: q => q + 'K', marks: [{ y: v.t, t: '及格线 ' + v.t.toFixed(1) }], series: S.map((d, i) => ({ name: d[0], color: i ? 'var(--s2)' : 'var(--s1)', pts: d[2].map((y, j) => [L[j], y]) })), label: '得分随输入长度的变化' }));
    say.innerHTML = S.map(d => `<b>${d[0]}</b>：声称 ${d[1]}，有效 <b>${eff(d[2])}</b>；重长 ${wa(d[2], 1)} 分，重短 ${wa(d[2], 0)} 分。`).join('<br>') + `<br>17 个模型中，有 <b>${D.filter(d => d[2][3] > v.t).length}</b> 个在 32K 及格，<b>${D.filter(d => d[2][5] > v.t).length}</b> 个在 128K 及格。`;
  };
  const O = D.map((d, i) => [String(i), d[0]]);
  el.append(h('div', { class: 'row' }, select('模型一', O, String(v.a), q => { v.a = +q; draw(); }), select('模型二', O, String(v.b), q => { v.b = +q; draw(); }), slider('及格线', 60, 96, .2, v.t, q => { v.t = q; draw(); }, q => q.toFixed(1))), box, say,
    h('p', { class: 'mut', style: 'margin:4px 0 0' }, '得分全部取自论文表 3，论文的及格线是 85.6。加权分由译者按同样的公式重新计算。')); draw();
};
