DEMO['sinusoid'] = el => {
  const M = 48, D = 64, cw = 11, ch = 5.4, c = h('canvas', { width: D * cw * 2, height: M * ch * 2, style: 'width:100%;display:block;border-radius:4px;margin:8px 0', role: 'img', 'aria-label': '正弦位置编码热力图' }), say = h('p', { class: 'say' }); let m = 10;
  const val = (p, j) => { const w = 10000 ** (-(j - j % 2) / D); return j % 2 ? Math.cos(p * w) : Math.sin(p * w); };
  const draw = () => { const g = c.getContext('2d'), st = getComputedStyle(el); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, D * cw, M * ch); const rgb = v => v >= 0 ? [37, 125, 224] : [244, 114, 48]; for (let p = 0; p < M; p++) for (let j = 0; j < D; j++) { const v = val(p, j); g.fillStyle = `rgba(${rgb(v)},${Math.abs(v)})`; g.fillRect(j * cw, p * ch, cw - .5, ch - .4); } g.strokeStyle = st.color; g.lineWidth = 1.4; g.strokeRect(.7, m * ch - .7, D * cw - 1.4, ch + 1); say.innerHTML = `横向是 64 个维度，纵向是 48 个位置。第 <b>${m}</b> 行的前 4 个数：${[0, 1, 2, 3].map(j => val(m, j).toFixed(2)).join('，')}。左边的维度变化快，条纹密；右边的维度几乎不变。`; };
  el.append(row(slider('位置', 0, 47, 1, 10, v => { m = v; draw(); })), key([['var(--s1)', '正值'], ['var(--s2)', '负值']]), c, say); draw();
};
DEMO['rope2d'] = el => {
  let m = 5, n = 2, th = 20; const q0 = [1, 20], k0 = [.85, 55], box = h('div'), say = h('p', { class: 'say' }); // 长度、初始角度
  const draw = () => {
    const g = svg(760, 300, '二维旋转'), arrow = (cx, r, a, col, t, faint) => { const x = cx + r * 110 * Math.cos(a * Math.PI / 180), y = 150 - r * 110 * Math.sin(a * Math.PI / 180); g.append(s('path', { d: `M${cx} 150L${x} ${y}`, stroke: col, 'stroke-width': faint ? 1.6 : 3.2, 'stroke-dasharray': faint ? '4 4' : '', opacity: faint ? .6 : 1 }), s('circle', { cx: x, cy: y, r: faint ? 3 : 5, fill: col })); if (t) g.append(s('text', { x: x + (x > cx ? 8 : -8), y: y + (y < 150 ? -6 : 16), 'text-anchor': x > cx ? 'start' : 'end', class: 't', style: 'font-size:14px;font-weight:700' }, t)); };
    const qa = q0[1] + m * th, ka = k0[1] + n * th, base = k0[1] - q0[1], d = ka - qa, dot = q0[0] * k0[0] * Math.cos(d * Math.PI / 180);
    for (const [cx, t] of [[170, '旋转前（没有位置信息）'], [560, `旋转后（q 在第 ${m} 位，k 在第 ${n} 位）`]]) g.append(s('circle', { cx, cy: 150, r: 110, class: 'ax' }), s('text', { x: cx, y: 22, 'text-anchor': 'middle' }, t));
    arrow(170, q0[0], q0[1], 'var(--s1)', 'q'); arrow(170, k0[0], k0[1], 'var(--s2)', 'k');
    arrow(560, q0[0], q0[1], 'var(--s1)', '', 1); arrow(560, k0[0], k0[1], 'var(--s2)', '', 1); arrow(560, q0[0], qa, 'var(--s1)', 'q'); arrow(560, k0[0], ka, 'var(--s2)', 'k');
    g.append(s('text', { x: 170, y: 288, 'text-anchor': 'middle' }, `夹角 ${base}°`), s('text', { x: 560, y: 288, 'text-anchor': 'middle' }, `夹角 ${base}° ${m >= n ? '−' : '+'} ${Math.abs(m - n)} × ${th}° = ${d}°`));
    box.replaceChildren(g); say.innerHTML = `相对距离 m − n = <b>${m - n}</b>，点积 = <b>${dot.toFixed(3)}</b>。点“一起右移”，两支箭头都会转，但夹角和点积纹丝不动。`;
  };
  const sm = slider('q 的位置 m', 0, 30, 1, m, v => { m = v; draw(); }), sn = slider('k 的位置 n', 0, 30, 1, n, v => { n = v; draw(); });
  const shift = d => { if (Math.min(m, n) + d < 0 || Math.max(m, n) + d > 30) return; m += d; n += d; sm.set(m); sn.set(n); draw(); };
  el.append(row(sm, sn, slider('每步转角 θ', 1, 60, 1, th, v => { th = v; draw(); }, v => v + '°')), row(button('一起左移', () => shift(-1)), button('一起右移', () => shift(1))), box, say); draw();
};
DEMO['ropeclock'] = el => {
  let m = 12, n = 10, base = 10000, timer; const N = 8, box = h('div'), say = h('p', { class: 'say' });
  const draw = () => {
    const g = svg(760, 236, '各维度对的旋转角'); let sum = 0;
    for (let i = 0; i < N; i++) { const w = base ** (-i / N), cx = 48 + i * 95, cy = 78, R = 38, hand = (p, col, wd) => { const a = p * w - Math.PI / 2; g.append(s('path', { d: `M${cx} ${cy}L${cx + R * .86 * Math.cos(a)} ${cy + R * .86 * Math.sin(a)}`, stroke: col, 'stroke-width': wd, 'stroke-linecap': 'round' })); }; sum += Math.cos((m - n) * w);
      g.append(s('circle', { cx, cy, r: R, class: 'ax', style: 'fill:var(--bg)' })); hand(n, 'var(--s2)', 3); hand(m, 'var(--s1)', 3); const per = 2 * Math.PI / w;
      g.append(s('text', { x: cx, y: 24, 'text-anchor': 'middle', class: 't' }, `第 ${i} 对`), s('text', { x: cx, y: 136, 'text-anchor': 'middle' }, `每步 ${w >= .01 ? w.toFixed(3) : w.toExponential(1)}`), s('text', { x: cx, y: 154, 'text-anchor': 'middle' }, `一圈 ${per < 1e4 ? per.toFixed(0) : (per / 1e4).toFixed(1) + ' 万'}`));
      const c = Math.cos((m - n) * w); g.append(s('path', { class: 'ax', d: `M${cx - 30} 196H${cx + 30}` }), s('rect', { x: cx - 14, y: c >= 0 ? 196 - c * 28 : 196, width: 28, height: Math.max(1, Math.abs(c) * 28), rx: 3, fill: c >= 0 ? 'var(--s1)' : 'var(--s2)' })); }
    g.append(s('text', { x: 10, y: 232 }, '柱子：这一对维度上两个位置的角度差的余弦，向上表示方向一致')); box.replaceChildren(g);
    say.innerHTML = `相距 <b>${Math.abs(m - n)}</b> 个位置，8 对余弦的平均值 <b>${(sum / N).toFixed(3)}</b>。左边的指针飞快，右边的几乎不动。`;
  };
  const sm = slider('蓝针的位置', 0, 2000, 1, m, v => { m = v; draw(); }), sn = slider('橙针的位置', 0, 2000, 1, n, v => { n = v; draw(); });
  const play = button('播放蓝针', () => { if (timer) { clearInterval(timer); timer = 0; play.textContent = '播放蓝针'; } else { play.textContent = '暂停'; timer = setInterval(() => { m = (m + 1) % 2001; sm.set(m); draw(); }, 90); } });
  el.append(row(sm, sn, select('base', [['100', '100'], ['10000', '10000'], ['500000', '500000']], '10000', v => { base = +v; draw(); }), play), box, say); draw();
};
DEMO['ropedecay'] = el => {
  let d = 64; const on = { 1e4: 1, 5e5: 1 }, box = h('div');
  const f = (x, b) => { let t = 0; for (let i = 0; i < d / 2; i++) t += Math.cos(x * b ** (-2 * i / d)); return t / (d / 2); };
  const draw = () => { const xs = [...range(0, 40, 160), ...range(40, 2000, 700).slice(1)]; box.replaceChildren(chart({ x: [1, 2000], y: [-.2, 1], logx: true, xt: [1, 10, 100, 1000], yt: [0, .25, .5, .75, 1], xl: '相对距离（对数刻度）', yl: '相似度（各对余弦的平均）', fx: v => v < 10 ? +v.toFixed(1) : Math.round(v), series: [['base 100', 100, 'var(--s3)'], ['base 10000', 1e4, 'var(--s1)'], ['base 500000', 5e5, 'var(--s2)']].map(([name, b, color]) => ({ name, color, pts: xs.filter(x => x >= 1).map(x => [x, f(x, b)]) })) })); };
  el.append(row(select('每个头的维度', ['32', '64', '128', '256'], '64', v => { d = +v; draw(); })), key([['var(--s3)', 'base 100'], ['var(--s1)', 'base 10000'], ['var(--s2)', 'base 500000']]), box, h('p', { class: 'say' }, 'base 越大，慢指针越多，远处仍保持较高的相似度，适合长上下文；base 越小，衰减越快。曲线有起伏，说明这种衰减是“平均而言”，不是严格单调。')); draw();
};
DEMO['activation'] = el => {
  const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const F = { ReLU: x => Math.max(0, x), GELU: x => x * .5 * (1 + erf(x / Math.SQRT2)), SiLU: x => x / (1 + Math.exp(-x)) }, C = { ReLU: 'var(--s1)', GELU: 'var(--s2)', SiLU: 'var(--s3)' }, box = h('div');
  const draw = der => box.replaceChildren(chart({ x: [-4, 4], y: der ? [-.4, 1.4] : [-.5, 4], xt: [-4, -2, 0, 2, 4], yt: der ? [0, .5, 1] : [0, 1, 2, 3, 4], xl: '输入 x', yl: der ? '导数' : '输出', series: Object.keys(F).map(k => ({ name: k, color: C[k], pts: range(-4, 4, 200).map(x => [x, der ? (F[k](x + 1e-3) - F[k](x - 1e-3)) / 2e-3 : F[k](x)]) })) }));
  el.append(row(...seg([['', '函数值'], ['1', '导数']], '', draw)), key(Object.entries(C).map(([k, c]) => [c, k])), box, h('p', { class: 'say' }, 'GELU 和 SiLU 在 0 附近是平滑的，负数区还留有一点梯度，神经元不容易彻底“死掉”。')); draw('');
};
