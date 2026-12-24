DEMO['bench'] = el => {
  const D = `VQAv2|2016|综合|日常照片问答，每题配一对相似图|VQA 准确率|饱和|1612.00837
GQA|2019|综合|场景图生成的关系与组合推理，2200 万题|准确率|饱和|1902.09506
OK-VQA|2019|综合|需要外部常识，1.4 万余题|VQA 准确率|少用|1906.00067
VizWiz|2018|综合|盲人拍摄提问，3.1 万余题，含无法回答|VQA 准确率|仍有价值|1802.08218
MME|2023|综合|14 个子任务的成对是非题|准确率 + 成对准确率|饱和|2306.13394
MMBench|2023|综合|20 个细项能力的选择题，中英双语|循环评测准确率|接近饱和|2307.06281
SEED-Bench|2023|综合|1.9 万道选择题，12 个维度|准确率|接近饱和|2307.16125
MM-Vet|2023|综合|218 道开放题，综合 6 种能力|语言模型打分|题少|2308.02490
MMStar|2024|综合|1500 道必须看图的题|准确率|常用|2403.20330
MME-RealWorld|2024|综合|1.3 万余张高清真实场景图|准确率|常用|2408.13257
V* Bench|2023|细节感知|191 道，高清图里找小目标|准确率|常用|2312.14135
HR-Bench|2024|细节感知|4K、8K 图片各 200 题|循环准确率|常用|2408.15556
BLINK|2024|细节感知|14 类基础视觉任务，3807 题|准确率|常用|2404.12390
PerceptionBench|2026|细节感知|10 种原子感知能力，3000 题|准确率|新|2607.24957
EmbSpatial-Bench|2024|空间|具身视角下的 6 种空间关系|准确率|常用|2406.05756
VSI-Bench|2024|空间|室内视频中的距离、大小、路线，5000 余题|准确率 / 相对误差|常用|2412.14171
ERQA|2025|空间|400 道具身推理题|准确率|常用|2503.20020
TextVQA|2019|文字文档|照片中的文字，4.5 万题|VQA 准确率|接近饱和|1904.08920
DocVQA|2020|文字文档|扫描文档，5 万题|ANLS|接近饱和|2007.00398
InfographicVQA|2021|文字文档|信息图问答|ANLS|常用|2104.12756
AI2D|2016|文字文档|小学科学示意图，1.5 万题|准确率|接近饱和|1603.07396
OCRBench v2|2025|文字文档|1 万道双语题，31 种场景|多指标|常用|2501.00321
OmniDocBench|2024|文字文档|PDF 解析：文字、表格、公式、顺序|编辑距离、TEDS 等|常用|2412.07626
MMLongBench-Doc|2024|文字文档|130 份长文档，1062 题|准确率、F1|常用|2407.01523
ChartQA|2022|图表|人工 9600 题加自动生成 2.31 万题|宽松准确率|接近饱和|2203.10244
CharXiv|2024|图表|2323 张论文图表，描述题与推理题|评委判定|常用|2406.18521
ChartQAPro|2025|图表|1341 张图，1948 题，来源多样|宽松准确率变体|常用|2504.05506
ScienceQA|2022|知识推理|约 2.1 万道中小学科学题|准确率|饱和|2209.09513
MMMU|2023|知识推理|1.15 万道大学水平题，30 个科目|准确率|接近饱和|2311.16502
MMMU-Pro|2024|知识推理|过滤可盲答的题，最多 10 个选项|准确率|常用|2409.02813
MathVista|2023|知识推理|6141 道视觉数学题|准确率|接近饱和|2310.02255
MathVerse|2024|知识推理|2612 题，每题 6 个图文比例不同的版本|分步打分|诊断用|2403.14624
MATH-Vision|2024|知识推理|3040 道竞赛题|准确率|常用|2402.14804
OlympiadBench|2024|知识推理|8476 道奥赛题，双语|准确率|常用|2402.14008
VisuLogic|2025|知识推理|1000 道图形推理题|准确率|常用|2504.15279
EMMA|2025|知识推理|2788 道必须图文协同推理的题|准确率|常用|2501.05444
ZeroBench|2025|知识推理|发布时前沿模型全部 0 分|pass@5、pass^5|很难|2502.09696
HLE|2025|知识推理|2500 道专家难题，部分带图|准确率与校准|很难|2501.14249
VisReason|2026|知识推理|1505 道日常视觉推理题|准确率|新|2605.25364
POPE|2023|幻觉|“图中有没有某物”的是非题|准确率、F1、回答“是”的比例|接近饱和|2305.10355
CHAIR|2018|幻觉|描述中不存在的物体所占比例|比例，越低越好|常用|1809.02156
HallusionBench|2023|幻觉|346 张图，1129 题，含错觉与改图|成组准确率|常用|2310.14566
MuirBench|2024|多图与视频|12 类多图任务，2600 题|准确率|常用|2406.09411
MVBench|2023|多图与视频|20 类短视频时间任务|准确率|接近饱和|2311.17005
TempCompass|2024|多图与视频|速度、方向、顺序不同的成对视频|准确率|诊断用|2403.00476
TOMATO|2024|多图与视频|1484 道时间推理题|准确率|诊断用|2410.23266
EgoSchema|2023|多图与视频|第一人称长视频，5000 余题|准确率|常用|2308.09126
Perception Test|2023|多图与视频|1.16 万段专门拍摄的视频|准确率等|常用|2305.13786
Video-MME|2024|多图与视频|11 秒到 1 小时，900 段 2700 题|准确率|接近饱和|2405.21075
Video-MME-v2|2026|多图与视频|800 段视频，3200 题，成组计分|成组非线性得分|新|2604.05015
LongVideoBench|2024|多图与视频|3763 段视频，6678 题|准确率|常用|2407.15754
MLVU|2024|多图与视频|3 分钟到 2 小时的多任务长视频|准确率等|常用|2406.04264
LVBench|2024|多图与视频|超长视频，1549 题|准确率|常用|2406.08035
Video-MMMU|2025|多图与视频|300 段教学视频，900 题|准确率与知识增益|常用|2501.13826
MMVU|2025|多图与视频|3000 道专家题，27 个学科|准确率|常用|2501.12380
OVO-Bench|2025|多图与视频|实时视频流问答|准确率|常用|2501.05510
Charades-STA|2017|多图与视频|找出一句话对应的时间段|时间 IoU|常用|1705.02101
MMAU|2024|音频|1 万段语音、环境声、音乐|准确率|常用|2410.19168
AIR-Bench|2024|音频|基础选择题与开放对话|准确率、评委|常用|2402.07729
ScreenSpot-Pro|2025|智能体|专业软件界面定位，23 款应用|点是否落在框内|常用|2504.07981
VisualWebArena|2024|智能体|自建网站上的视觉任务，910 个|成功率|常用|2401.13649
WebVoyager|2024|智能体|15 个真实网站，643 个任务|评委判定成功率|常用|2401.13919
AndroidWorld|2024|智能体|116 类安卓任务，20 款应用|成功率|常用|2405.14573
OSWorld|2024|智能体|369 个真实电脑任务|成功率|常用|2404.07972
OSWorld 2.0|2026|智能体|108 个长流程任务|全部检查点通过的比例|新，很难|2606.29537
Design2Code|2024|智能体|484 个网页，截图还原代码|视觉与文字相似度|常用|2403.03163
ChartMimic|2024|智能体|4800 组图表，看图写代码|多项相似度|常用|2406.09961
SWE-bench Multimodal|2024|智能体|617 个带图的前端代码问题|测试通过率|常用|2410.03859
MM-BrowseComp|2025|智能体|400 道需看图看视频的检索难题|准确率|很难|2508.13186
GenEval|2023|生成|物体、数量、颜色、位置|检测器判定|接近饱和|2310.11513
T2I-CompBench++|2023|生成|8000 条组合提示词|检测器与评委|常用|2307.06350
DPG-Bench|2024|生成|1000 条密集长提示词|逐条问答核对|常用|2403.05135
VBench|2023|生成|视频生成的 16 个维度|各维度专用指标|常用|2311.17982`.split('\n').map(l => l.split('|'));
  let cat = '全部', q = ''; const cats = ['全部', ...new Set(D.map(d => d[2]))], box = h('div', { class: 'tw', style: 'max-height:460px;overflow:auto' }), say = h('p', { class: 'say' }), inp = h('input', { type: 'search', placeholder: '例如：图表、2026、ANLS', 'aria-label': '关键字', oninput: () => { q = inp.value.trim().toLowerCase(); draw(); } });
  const col = st => /饱和|少用/.test(st) ? 'var(--mut)' : /新|很难/.test(st) ? 'var(--s2)' : 'var(--fg)';
  const draw = () => { const L = D.filter(d => (cat === '全部' || d[2] === cat) && (!q || d.join(' ').toLowerCase().includes(q))); box.replaceChildren(h('table', {}, h('thead', {}, h('tr', {}, ['名称', '年份', '能力', '内容与规模', '怎样打分', '现状'].map(t => h('th', { style: 'position:sticky;top:0' }, t)))), h('tbody', {}, L.map(d => h('tr', {}, h('td', { style: 'white-space:nowrap' }, h('a', { href: 'https://arxiv.org/abs/' + d[6], target: '_blank', rel: 'noopener' }, d[0])), h('td', {}, d[1]), h('td', { style: 'white-space:nowrap' }, d[2]), h('td', {}, d[3]), h('td', {}, d[4]), h('td', { style: `color:${col(d[5])};white-space:nowrap` }, d[5])))))); say.innerHTML = `显示 <b>${L.length}</b> / ${D.length} 个。名称链接到论文。“现状”是本笔记作者根据公开成绩作出的粗略判断。`; };
  el.append(row(...seg(cats.map(c => [c, c]), cat, v => { cat = v; draw(); })), row(h('label', {}, '关键字', inp)), box, say); draw();
};
DEMO['anls'] = el => {
  let gold = 'Jan 15, 1998', pred = 'Jan 5, 1998'; const box = h('div'), say = h('p', { class: 'say' }), E = (a, b) => { let d = range(0, b.length, b.length || 1); if (!b.length) d = [0]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = t; } } return d[b.length]; };
  const gi = h('input', { value: gold, 'aria-label': '标准答案', oninput: () => { gold = gi.value; draw(); } }), pi = h('input', { value: pred, 'aria-label': '模型回答', oninput: () => { pred = pi.value; draw(); } });
  const draw = () => { const a = pred.trim().toLowerCase(), b = gold.trim().toLowerCase(), e = E(a, b), nl = e / Math.max(a.length, b.length, 1), an = nl < .5 ? 1 - nl : 0, x = parseFloat(a), y = parseFloat(b), num = /^[-\d.]+%?$/.test(a) && /^[-\d.]+%?$/.test(b), rx = num ? Math.abs(x - y) <= .05 * Math.abs(y) : a === b; box.replaceChildren(h('div', { class: 'stats' }, [['编辑距离', e], ['ANLS', an.toFixed(3)], ['宽松准确率', rx ? '1（对）' : '0（错）'], ['完全一致', a === b ? '1（对）' : '0（错）']].map(([t, v]) => h('div', {}, h('b', {}, v), h('span', {}, t))))); say.innerHTML = num ? `两者都是数字，宽松准确率允许 5% 的误差：相差 ${y ? (Math.abs(x - y) / Math.abs(y) * 100).toFixed(1) : '—'}%。` : an > 0 && an < 1 ? '写错一点点仍有不少分。对日期、金额这类内容，请同时看“完全一致”。' : ''; };
  const set = (g, p) => () => { gi.value = gold = g; pi.value = pred = p; draw(); };
  el.append(row(h('label', {}, '标准答案', gi), h('label', {}, '模型回答', pi)), row(button('少读一个数字', set('Jan 15, 1998', 'Jan 5, 1998')), button('答案对但多说了话', set('42%', 'The answer is 42%')), button('数值接近', set('100', '96')), button('完全不同', set('Total cost', 'Paris'))), box, say); draw();
};
DEMO['iou'] = el => {
  let x = 60, y = 30, w = 170, H = 110; const G = [250, 60, 200, 130], box = h('div'), say = h('p', { class: 'say' });
  x = 290; y = 84;
  const draw = () => { const g = svg(760, 250, 'IoU'), ix = Math.max(0, Math.min(x + w, G[0] + G[2]) - Math.max(x, G[0])), iy = Math.max(0, Math.min(y + H, G[1] + G[3]) - Math.max(y, G[1])), I = ix * iy, U = w * H + G[2] * G[3] - I, v = I / U; g.append(s('rect', { x: G[0], y: G[1], width: G[2], height: G[3], fill: 'var(--s3)', 'fill-opacity': .14, stroke: 'var(--s3)', 'stroke-width': 2 }), s('rect', { x, y, width: w, height: H, fill: 'var(--s2)', 'fill-opacity': .14, stroke: 'var(--s2)', 'stroke-width': 2 })); if (I) g.append(s('rect', { x: Math.max(x, G[0]), y: Math.max(y, G[1]), width: ix, height: iy, fill: 'var(--s1)', 'fill-opacity': .45 })); const cx = x + w / 2, cy = y + H / 2, hit = cx >= G[0] && cx <= G[0] + G[2] && cy >= G[1] && cy <= G[1] + G[3]; g.append(s('circle', { cx, cy, r: 5, fill: 'var(--s2)', stroke: 'var(--side)', 'stroke-width': 2 })); box.replaceChildren(g); say.innerHTML = `重叠 ${fmtN(I, 0)}，合并 ${fmtN(U, 0)}，IoU = <b>${v.toFixed(3)}</b>。阈值 0.5：<b style="color:var(${v >= .5 ? '--ok' : '--bad'})">${v >= .5 ? '算对' : '算错'}</b>。如果只看中心点是否落在目标里（点击任务）：<b>${hit ? '算对' : '算错'}</b>。`; };
  el.append(row(slider('左右', 0, 580, 1, x, v => { x = v; draw(); }), slider('上下', 0, 140, 1, y, v => { y = v; draw(); }), slider('宽', 20, 300, 1, w, v => { w = v; draw(); }), slider('高', 20, 200, 1, H, v => { H = v; draw(); })), key([['var(--s3)', '标准答案'], ['var(--s2)', '模型的框'], ['var(--s1)', '重叠部分']]), box, say); draw();
};
DEMO['circular'] = el => {
  let k = .5, n = 4, bias = 0; const box = h('div'), say = h('p', { class: 'say' });
  const draw = () => { const g = 1 / n, plain = k + (1 - k) * g, cyc = k + (1 - k) * (1 - bias) * g ** n, G = svg(760, 112, '两种计分'); [[plain, '普通准确率', 'var(--s2)', 12], [cyc, `循环评测（${n} 次全对）`, 'var(--s1)', 62]].forEach(([v, t, c, y]) => G.append(s('text', { x: 0, y: y + 21, class: 't' }, t), s('rect', { x: 170, y, width: 500, height: 32, rx: 4, fill: 'var(--line)', 'fill-opacity': .4 }), s('rect', { x: 170, y, width: 500 * v, height: 32, rx: 4, fill: c }), s('text', { x: 680, y: y + 21, class: 't', 'font-weight': 700 }, (v * 100).toFixed(1) + '%'))); G.append(s('path', { d: `M${170 + 500 * k} 4V102`, stroke: 'var(--fg)', 'stroke-dasharray': '4 3' })); box.replaceChildren(G); say.innerHTML = `虚线是真正会做的比例。普通计分虚高 <b>${((plain - k) * 100).toFixed(1)}</b> 分，循环评测只虚高 <b>${((cyc - k) * 100).toFixed(2)}</b> 分。`; };
  el.append(row(slider('真正会做的比例', 0, 1, .05, k, v => { k = v; draw(); }, v => Math.round(v * 100) + '%'), slider('选项个数', 2, 10, 1, n, v => { n = v; draw(); }), slider('不会时固定选某个字母的比例', 0, 1, .1, bias, v => { bias = v; draw(); }, v => Math.round(v * 100) + '%')), box, say); draw();
};
DEMO['pope'] = el => {
  let see = .9, yes = .3; const box = h('div'), say = h('p', { class: 'say' });
  const draw = () => { const tp = see + (1 - see) * yes, fp = (1 - see) * yes + see * yes * .5, FP = Math.min(1, fp), acc = (tp + 1 - FP) / 2, pr = tp / (tp + FP || 1), f1 = 2 * pr * tp / (pr + tp || 1), yr = (tp + FP) / 2; box.replaceChildren(h('div', { class: 'stats' }, [['准确率', acc], ['精确率', pr], ['召回率', tp], ['F1', f1], ['回答“有”的比例', yr]].map(([t, v]) => h('div', {}, h('b', {}, (v * 100).toFixed(1) + '%'), h('span', {}, t))))); say.innerHTML = yr > .6 ? `标准答案一半“有”一半“没有”，它却有 <b>${(yr * 100).toFixed(0)}%</b> 的时候说“有”。召回率很漂亮，但这正是幻觉。` : yr < .42 ? '它过于谨慎，经常漏掉真实存在的物体。' : '回答“有”的比例接近一半，没有明显的偏向。'; };
  el.append(row(slider('视觉能力', 0, 1, .05, see, v => { see = v; draw(); }, v => Math.round(v * 100) + '%'), slider('爱说“有”的倾向', 0, 1, .05, yes, v => { yes = v; draw(); }, v => Math.round(v * 100) + '%')), box, say, h('p', { class: 'mut', style: 'margin:4px 0 0' }, '用一个简化模型计算，只为说明几个指标之间的关系。')); draw();
};
