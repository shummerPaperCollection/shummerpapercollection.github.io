// 长度校正 AlpacaEval 的两个演示：在浏览器里做一次真正的回归校正；用论文图 4 的数据重排榜单
DEMO['lcsim'] = el => {
  const v = { P: .5, L: 400, sd: 400, f: 1 }, box = h('div'), say = h('p', { class: 'say' }), lg = x => 1 / (1 + Math.exp(-x)), gs = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), N = 805;
  const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } } return M.map((r, i) => r[n] / r[i]); };
  // 一次实验：805 道题，每题有难度 G 和长度差 D；裁判按公式 (1) 的形状投票；再用带弱正则的逻辑回归拟合，最后把长度项清零
  const run = seed => {
    const r = rng(seed), G = [], D = []; for (let i = 0; i < N; i++) { G.push(gs(r)); D.push(v.L + v.sd * gs(r)); }
    let lo = -6, hi = 6; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (G.reduce((z, g) => z + lg(m + .8 * g), 0) / N < v.P) lo = m; else hi = m; } const th = (lo + hi) / 2;
    const mu = D.reduce((a, b) => a + b) / N, s0 = Math.sqrt(D.reduce((a, b) => a + (b - mu) ** 2, 0) / N), T = D.map(d => Math.tanh(d / s0)), y = T.map((t, i) => r() < lg(th + v.f * t + .8 * G[i]) ? 1 : 0); let w = [0, 0, 0];
    for (let k = 0; k < 12; k++) { const g = [0, -2 * w[1], 0], H = [[1e-6, 0, 0], [0, 2, 0], [0, 0, 1e-6]]; for (let i = 0; i < N; i++) { const x = [1, T[i], G[i]], p = lg(w[0] + w[1] * T[i] + w[2] * G[i]), q = p * (1 - p); for (let a = 0; a < 3; a++) { g[a] += (y[i] - p) * x[a]; for (let b = 0; b < 3; b++) H[a][b] += q * x[a] * x[b]; } } const d = solve(H, g); w = w.map((z, i) => z + d[i]); }
    return [y.reduce((a, b) => a + b) / N, G.reduce((z, g) => z + lg(w[0] + w[2] * g), 0) / N];
  };
  const bar = (n, x, c, t) => h('div', { style: 'margin:11px 0' }, h('div', { style: 'display:flex;justify-content:space-between;font-size:14px' }, h('b', {}, n), h('b', {}, (x * 100).toFixed(0) + '%')), h('div', { style: 'position:relative;height:16px;background:var(--line);border-radius:5px' }, h('div', { style: `width:${x * 100}%;height:100%;background:${c};border-radius:5px` }), h('div', { style: `position:absolute;left:${t * 100}%;top:-4px;bottom:-4px;width:0;border-left:2px dashed currentColor` })));
  const draw = () => {
    const R = range(1, 12, 11).map(run), raw = R.reduce((z, r) => z + r[0], 0) / 12, lc = R.reduce((z, r) => z + r[1], 0) / 12, e0 = Math.abs(raw - v.P), e1 = Math.abs(lc - v.P);
    box.replaceChildren(bar('真实水平（两边一样长时的胜率）', v.P, 'var(--ok)', v.P), bar('原始胜率（裁判直接投票）', raw, 'var(--s2)', v.P), bar('校正后的胜率（回归后把长度项清零）', lc, 'var(--s1)', v.P));
    say.innerHTML = v.f === 0 ? '裁判不在乎长短，原始胜率本来就是准的，校正也没有把它改坏。' : e0 < .015 ? '两边平均一样长，长短的影响互相抵消，不校正也差不多。' : `写得${v.L > 0 ? '长' : '短'}，让原始胜率${raw > v.P ? '虚高' : '吃亏'} <b>${(e0 * 100).toFixed(0)}</b> 个百分点。` + (e1 < .025 ? `校正后${e1 < .01 ? '差不到 <b>1</b>' : `只差 <b>${(e1 * 100).toFixed(0)}</b>`} 个百分点，基本还原了真实水平。` : e1 < e0 * .5 ? `校正后还差 ${(e1 * 100).toFixed(0)} 个百分点，改善很多，但没有完全还原。` : `校正后仍差 <b>${(e1 * 100).toFixed(0)}</b> 个百分点，<b>几乎没起作用</b>。因为每道题都差不多${v.L > 0 ? '长' : '短'}出同样一截，回归分不清赢在实力还是赢在长度，只好全算成实力。`);
  };
  el.append(row(slider('真实水平', 20, 80, 5, 50, q => { v.P = q / 100; draw(); }, q => q + '%'), slider('平均比对手多写几个字', -800, 800, 100, 400, q => { v.L = +q; draw(); })), row(h('span', {}, '裁判多偏爱长答案'), ...seg([[0, '不偏爱'], [.5, '一点'], [1, '明显'], [1.5, '很强']], 1, q => { v.f = +q; draw(); })), row(h('span', {}, '每道题的长短差'), ...seg([[400, '有长有短'], [60, '总是差一截']], 400, q => { v.sd = +q; draw(); })), box, say,
    h('p', { class: 'mut', style: 'font-size:13px' }, '译者的模拟：805 道题，裁判按论文公式 (1) 的形状投票，再在你的浏览器里做一次真正的逻辑回归（带弱正则），把长度项清零得到校正胜率。结果是 12 次模拟的平均，虚线是真实水平。与论文不同的是，这里的题目难度直接告诉了回归，论文要先估计它。')); draw();
};
DEMO['lcboard'] = el => {
  // 图 4：[模型, 平均长度, 原始胜率, 校正后胜率, 论文全榜的名次变化]
  const D = [['gpt4_1106_preview', 2049, 50, 50, 0], ['claude-3-opus', 1388, 29, 40.4, 5], ['gpt4', 1365, 23.6, 38.1, 8], ['Qwen1.5-72B-Chat', 1549, 26.5, 36.6, 5], ['gpt4_0314', 1371, 22.1, 35.3, 7], ['claude-3-sonnet', 1420, 25.6, 34.9, 4], ['mistral-large-2402', 1362, 21.4, 32.7, 10], ['Samba-CoE-v0.2-best-of-16', 1578, 27, 31.5, 0], ['gpt4_0613', 1140, 15.8, 30.2, 20], ['Snorkel-Mistral-PairRM-DPO-best-of-16', 2616, 34.9, 30, -8], ['Contextual-KTO-Mistral-PairRM', 2521, 33.2, 29.7, -8], ['pairrm-Yi-34B-Chat', 2195, 31.2, 28.8, -8], ['mistral-medium', 1500, 21.9, 28.6, 0], ['claude-2', 1069, 17.2, 28.2, 9], ['Samba-CoE-v0.2', 1469, 21.8, 27.6, -1]];
  const v = { m: 0 }, box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const k = v.m === 2 ? 1 : v.m ? 3 : 2, S = [...D].sort((a, b) => b[k] - a[k]), rk = j => [...D].sort((a, b) => b[j] - a[j]), r0 = rk(2);
    box.replaceChildren(key([['var(--s2)', '原始胜率'], ['var(--s1)', '校正后的胜率']]), h('div', {}, S.map((d, i) => { const mv = r0.indexOf(d) - i, long = d[1] > 2049; return h('div', { style: 'display:grid;grid-template-columns:26px 1fr;gap:6px;align-items:center;margin:7px 0' }, h('b', { style: 'text-align:right;font-size:14px' }, String(i + 1)), h('div', {}, h('div', { style: 'display:flex;justify-content:space-between;gap:8px;font-size:13.5px;line-height:1.35' }, h('span', { style: 'overflow-wrap:anywhere' }, d[0], h('span', { class: 'mut' }, `　长 ${d[1]}`), long ? h('span', { style: 'color:var(--bad)' }, '　比基线还长') : ''), v.m === 1 && mv ? h('b', { style: `flex:none;color:var(${mv > 0 ? '--ok' : '--bad'})` }, (mv > 0 ? '↑' : '↓') + Math.abs(mv)) : ''), ...[[2, 'var(--s2)'], [3, 'var(--s1)']].map(([j, c]) => h('div', { style: 'display:flex;align-items:center;gap:6px;height:12px' }, h('div', { style: `width:${d[j] * 1.6}%;height:7px;border-radius:4px;background:${c}` }), h('span', { style: 'font-size:11.5px' }, d[j].toFixed(1)))))); })));
    say.innerHTML = v.m === 0 ? '按原始胜率排，紧跟在基线后面的三名<b>都是写得最长的</b>：平均长度都超过基线的 2049。点“按校正后排”看它们去哪了。' : v.m === 1 ? '三个写得最长的模型一起往下掉，写得短的 gpt4、mistral-large-2402 和 gpt4_0613 往上升。箭头是在这 15 个模型里的名次变化；论文图 4 的名次变化按 120 多个模型的全榜计算，数字更大。' : '按长度排：最长的四个里有三个校正后<b>降分</b>，比基线短的全都<b>涨分</b>。校正做的就是这件事。';
  };
  el.append(row(h('span', {}, '怎样排'), ...seg([[0, '按原始胜率'], [1, '按校正后'], [2, '按答案长度']], 0, q => { v.m = +q; draw(); })), box, say, h('p', { class: 'mut', style: 'font-size:13px' }, '数据来自论文图 4 的前 15 名（2024 年 3 月 19 日的榜单）。基线是 gpt4_1106_preview，它和自己比，永远是 50%。论文没有注明长度的单位。')); draw();
};
