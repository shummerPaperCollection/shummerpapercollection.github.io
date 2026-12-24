DEMO['xent'] = el => {
  const say = h('p', { class: 'say' }), box = h('div');
  const pts = range(0.005, 1, 200).map(p => [p, -Math.log(p)]);
  const draw = p => {
    const L = -Math.log(p), g = chart({ x: [0, 1], y: [0, 5], xt: [0, .25, .5, .75, 1], yt: [0, 1, 2, 3, 4, 5], xl: '正确答案的概率 p', yl: '损失 −ln p', series: [{ name: '损失', color: 'var(--s1)', pts }], ht: 230 });
    g.append(s('circle', { cx: g.X(p), cy: g.Y(Math.min(L, 5)), r: 6, fill: 'var(--s2)', stroke: 'var(--side)', 'stroke-width': 2 }));
    box.replaceChildren(g); say.innerHTML = `损失 <b>${L.toFixed(3)}</b>，困惑度 <b>${Math.exp(L).toFixed(2)}</b>：不确定程度相当于在 ${Math.exp(L).toFixed(1)} 个词里瞎猜。`;
  };
  el.append(row(slider('正确答案的概率', 0.01, 1, 0.01, 0.4, draw, v => v.toFixed(2))), box, say); draw(0.4);
};
DEMO['mask'] = el => {
  const T = 8, words = ['我', '今天', '去', '公园', '看', '了', '樱花', '。'], box = h('div'), say = h('p', { class: 'say' });
  const M = {
    causal: ['自回归', (i, j) => j <= i, [], '每一行只能看到自己和左边。8 个位置都在预测“下一个词”，所以全部有监督。'],
    mlm: ['掩码', () => true, [3, 6], '所有位置互相可见，但“公园”和“樱花”被换成了遮罩。只有这两行有监督。'],
    prefix: ['前缀', (i, j) => j < 4 || j <= i, [], '前 4 个词是前缀，互相可见；后 4 个词只能看左边。多模态模型常把图像放在前缀里。'],
    diff: ['扩散', () => true, [1, 3, 4, 6, 7], '遮罩比例是随机的，这次遮了 5 个。模型要一次猜出全部，生成时再分几轮逐步揭开。'],
  };
  const draw = k => {
    const [, f, masked, t] = M[k], g = svg(620, 330, '注意力可见范围'), c = 32, X = 120, Y = 46;
    words.forEach((w, i) => { const m = masked.includes(i); g.append(s('text', { x: X + i * c + c / 2, y: 36, 'text-anchor': 'middle', class: 't' }, m ? '▨' : w), s('text', { x: X - 12, y: Y + i * c + 21, 'text-anchor': 'end', class: 't' }, m ? '遮罩' : w)); });
    for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) g.append(s('rect', { x: X + j * c + 1, y: Y + i * c + 1, width: c - 2, height: c - 2, rx: 4, fill: f(i, j) ? 'var(--s1)' : 'var(--line)', opacity: f(i, j) ? (masked.length && !masked.includes(i) ? .35 : .9) : .6 }));
    g.append(s('rect', { x: 420, y: 90, width: 16, height: 16, rx: 4, fill: 'var(--s1)' }), s('text', { x: 444, y: 103, class: 't' }, '能看见'), s('rect', { x: 420, y: 120, width: 16, height: 16, rx: 4, fill: 'var(--line)' }), s('text', { x: 444, y: 133, class: 't' }, '看不见'), s('rect', { x: 420, y: 150, width: 16, height: 16, rx: 4, fill: 'var(--s1)', opacity: .35 }), s('text', { x: 444, y: 163, class: 't' }, '能看见，但这一行没有监督'), s('text', { x: 420, y: 66 }, '行 = 正在计算的位置'), s('text', { x: 120, y: 14 }, '列 = 被看的位置'));
    box.replaceChildren(g); say.textContent = t;
  };
  el.append(row(...seg(Object.entries(M).map(([k, v]) => [k, v[0]]), 'causal', draw)), box, say); draw('causal');
};
DEMO['bpe'] = el => {
  const inp = h('textarea', { 'aria-label': '训练文本' }); inp.value = 'low low low low low lower lower newest newest newest newest newest newest widest widest widest';
  let vocab, merges; const out = h('div'), say = h('p', { class: 'say' });
  const reset = () => { const m = new Map(); for (const w of inp.value.split(/\s+/).filter(Boolean).slice(0, 400)) m.set(w, (m.get(w) || 0) + 1); vocab = [...m].map(([w, c]) => [[...w], c]); merges = []; draw(); };
  const count = () => { const p = new Map(); for (const [w, c] of vocab) for (let i = 0; i + 1 < w.length; i++) { const k = w[i] + '\u0001' + w[i + 1]; p.set(k, (p.get(k) || 0) + c); } return [...p].sort((a, b) => b[1] - a[1]); };
  const step = () => { const p = count(); if (!p.length || p[0][1] < 2) return false; const [a, b] = p[0][0].split('\u0001'); merges.push([a, b, p[0][1]]); vocab = vocab.map(([w, c]) => { const o = []; for (let i = 0; i < w.length; i++) if (w[i] === a && w[i + 1] === b) { o.push(a + b); i++; } else o.push(w[i]); return [o, c]; }); return true; };
  const draw = () => {
    const p = count().slice(0, 5), toks = new Set(vocab.flatMap(v => v[0])), last = merges.at(-1), n = vocab.reduce((q, [w, c]) => q + w.length * c, 0);
    out.replaceChildren(h('div', { class: 'toks' }, vocab.slice(0, 14).flatMap(([w, c]) => [...w.map(t => h('span', last && t === last[0] + last[1] ? { style: 'border-color:var(--s2);background:color-mix(in srgb,var(--s2) 18%,var(--bg))' } : {}, t)), h('span', { style: 'border:0;background:none;color:var(--mut)' }, `×${c}　`)])),
      h('p', { class: 'mut', style: 'margin:4px 0' }, '当前最常见的相邻对：' + (p.map(([k, c]) => `${k.replace('\u0001', ' + ')}（${c} 次）`).join('，') || '没有了')),
      h('p', { class: 'mut', style: 'margin:4px 0' }, '已学到的合并规则：' + (merges.map(([a, b]) => `${a}+${b}`).join('，') || '还没有')));
    say.innerHTML = `合并 <b>${merges.length}</b> 次，正在使用的 token 种类 <b>${toks.size}</b>，整段文本共 <b>${n}</b> 个 token。` + (last ? `刚刚粘起来的是“${last[0]}”和“${last[1]}”。`.replace(/</g, '&lt;') : '');
  };
  inp.oninput = reset;
  el.append(h('p', { class: 'mut', style: 'margin:0 0 6px' }, '训练文本可以改，中文也行（词之间用空格隔开）：'), inp, row(button('合并一次', () => { step(); draw(); }), button('合并 10 次', () => { for (let i = 0; i < 10 && step(); i++); draw(); }), button('重来', reset)), out, say); reset();
};
DEMO['sampling'] = el => {
  const words = ['好', '不错', '热', '冷', '糟糕', '舒服', '奇怪', '晴朗', '香蕉', '函数'], z = [5.2, 3.6, 3.2, 2.7, 1.9, 1.7, 0.9, 0.7, -0.6, -1.2];
  let T = 1, k = 10, p = 1, mp = 0; const box = h('div'), say = h('p', { class: 'say' }), res = h('div', { class: 'toks' }), r = rng(7);
  const dist = () => { const a = softmax(z, T); let keep = a.map((_, i) => i < k), c = 0; keep = keep.map((v, i) => { const ok = v && c < p; c += a[i]; return ok && a[i] >= mp * a[0]; }); const Z = a.reduce((q, x, i) => q + (keep[i] ? x : 0), 0); return [a, keep, a.map((x, i) => keep[i] ? x / Z : 0)]; };
  const draw = () => {
    const [a, keep, q] = dist(), g = svg(760, 268, '候选词概率');
    g.append(s('text', { x: 70, y: 14 }, '提示：今天天气真＿＿'));
    words.forEach((w, i) => { const y = 24 + i * 24, W = 560; g.append(s('text', { x: 58, y: y + 14, 'text-anchor': 'end', class: 't' }, w), s('rect', { x: 70, y: y + 3, width: Math.max(1, a[i] * W), height: 7, rx: 2, fill: 'var(--line)' }), s('rect', { x: 70, y: y + 11, width: Math.max(keep[i] ? 1 : 0, q[i] * W), height: 7, rx: 2, fill: 'var(--s1)' }), s('text', { x: 742, y: y + 14, 'text-anchor': 'end', class: keep[i] ? 't' : '' }, keep[i] ? (q[i] * 100).toFixed(1) + '%' : '已排除')); });
    box.replaceChildren(g); const ent = -q.reduce((e, x) => e + (x ? x * Math.log(x) : 0), 0);
    say.innerHTML = `剩下 <b>${keep.filter(Boolean).length}</b> 个候选，等效候选数（熵的指数）约 <b>${Math.exp(ent).toFixed(1)}</b>。`;
  };
  const go = () => { const [, , q] = dist(), o = []; for (let n = 0; n < 24; n++) { let u = r(), i = 0; while (i < 9 && (u -= q[i]) > 0) i++; o.push(h('span', {}, words[q[i] ? i : 0])); } res.replaceChildren(...o); };
  el.append(row(slider('温度', 0.1, 3, 0.1, 1, v => { T = v; draw(); }, v => v.toFixed(1)), slider('top-k', 1, 10, 1, 10, v => { k = v; draw(); }), slider('top-p', 0.05, 1, 0.05, 1, v => { p = v; draw(); }, v => v.toFixed(2)), slider('min-p', 0, 0.5, 0.01, 0, v => { mp = v; draw(); }, v => v.toFixed(2))), key([['var(--line)', '调温度之后、截断之前'], ['var(--s1)', '截断并重新归一化之后']]), box, say, row(button('抽 24 次看看', go)), res); draw();
};
