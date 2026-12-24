DEMO['route'] = el => {
  const T = { 1: '语言模型在学什么', 2: '数据', 3: '位置编码与基础零件', 4: '注意力', 5: 'MoE', 6: '优化器与精度', 7: '缩放、预训练与长上下文', 8: '基础设施', 9: '微调', 10: '强化学习与对齐', 11: '多模态', 12: '怎样评测', 13: '多模态基准', 14: '智能体' };
  const R = {
    all: ['从头学完', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], '按顺序读。前 7 章是地基，不建议跳；第 8 章的显卡细节第一遍可以只看小结。'],
    ft: ['我要微调一个模型', [1, 9, 2, 10, 12, 6], '先弄清损失和 token，再学微调。第 2 章重点看 2.11 节“后训练的数据长什么样”，第 6 章用来调学习率和精度。'],
    pre: ['我要预训练', [1, 2, 3, 4, 5, 6, 7, 8, 12], '数据、架构、优化器、规模、基础设施，缺一不可。第 12 章帮你判断一次改动是真有效还是运气。'],
    mm: ['我做多模态', [1, 3, 4, 11, 13, 12, 9, 10], '第 3 章的 RoPE 是理解图像位置编码的前提。第 13 章的表格可以当作查询手册。'],
    ag: ['我做智能体', [1, 9, 10, 14, 7, 12], '智能体训练大量借用强化学习，所以先读第 10 章。第 7 章重点看长上下文。'],
    inf: ['我做推理部署', [1, 4, 8, 5, 6], 'KV 缓存在第 4 章，批处理、量化和投机解码在第 8 章，第 6 章补足数值精度。']
  };
  let k = 'all'; const box = h('div', { class: 'row', style: 'align-items:center;gap:6px 8px' }), say = h('p', { class: 'say' });
  const draw = () => { const [, L, t] = R[k]; box.replaceChildren(...L.flatMap((n, i) => [...(i ? [h('span', { class: 'mut', 'aria-hidden': 'true' }, '→')] : []), h('a', { href: `llm-notes-${String(n).padStart(2, '0')}.html`, style: 'border:1px solid var(--line);border-radius:6px;padding:5px 10px;text-decoration:none' }, `${n} ${T[n]}`)])); say.textContent = t; };
  el.append(row(...seg(Object.entries(R).map(([a, b]) => [a, b[0]]), k, v => { k = v; draw(); })), box, say); draw();
};
DEMO['gloss'] = el => {
  const D = `token|词元|模型读写的最小单位，可以是一个字、半个词或一个标点|1
logits|未归一化得分|模型最后一层给每个候选 token 的原始分数，经过 softmax 才变成概率|1
Softmax|归一化指数函数|把一组任意数字变成加起来等于 1 的概率|1
Cross-Entropy|交叉熵|正确答案概率的负对数。概率越低，罚得越重|1
Perplexity|困惑度|交叉熵取指数，相当于模型每一步在多少个词之间犹豫|1
BPE|字节对编码|反复合并最常相邻的两个符号，长出词表|1
Temperature|温度|调节输出分布的平与尖。越高越随机|1
Top-p|核采样|只在累计概率达到 p 的最小候选集合里抽样|1
Zero-shot|零样本|不给例子，直接用文字描述任务|1
ICL|上下文学习|例子写在提示里，权重不变，模型却能照着做|1
CoT|思维链|先写出推理步骤，再给答案|1
FIM|中间填空|给出前后文，补全中间，代码补全的基础|1
Common Crawl|公共爬取|公益组织定期抓取的网页快照，多数预训练数据的来源|2
MinHash|最小哈希|用一小串指纹估计两篇文章的相似度，用来去重|2
LSH|局部敏感哈希|把指纹分桶，只比较落在同一桶里的文章|2
Decontamination|去污染|从训练数据里删掉与考题重合的内容|2
Packing|打包|把多篇短文拼成一条定长序列，减少填充浪费|2
Synthetic Data|合成数据|由模型生成或改写的训练数据|2
RoPE|旋转位置编码|把位置变成向量的旋转角度，点积只取决于相对距离|3
ALiBi|线性偏置注意力|按距离给注意力分数减分|3
RMSNorm|均方根归一化|只除以向量的长度，不减均值|3
Pre-Norm|前置归一化|先归一化再进子层，深层网络更稳|3
SwiGLU|门控前馈层|用一路信号控制另一路的开关|3
Residual|残差连接|输出 = 输入 + 改动，让梯度有直通的路|3
KV Cache|KV 缓存|把算过的键和值存下来，生成时不必重算|4
MQA|多查询注意力|所有查询头共用一组键值|4
GQA|分组查询注意力|几个查询头共用一组键值|4
MLA|多头潜在注意力|把键值压缩成短向量再存|4
Sliding Window|滑动窗口注意力|每个词只看附近的若干词|4
Sparse Attention|稀疏注意力|只计算一部分位置之间的注意力|4
Linear Attention|线性注意力|换一种公式，计算量随长度线性增长|4
SSM|状态空间模型|用固定大小的状态逐步记录历史，Mamba 属于这一类|4
FlashAttention|快速精确注意力|分块计算，减少显存读写，结果不变|4
MoE|混合专家|准备很多前馈网络，每个词只用其中几个|5
Router|路由器|决定每个词交给哪些专家|5
Load Balancing|负载均衡|避免少数专家过忙、其余闲置|5
SGD|随机梯度下降|每次用一小批数据估计下山方向|6
AdamW|自适应矩估计与解耦权重衰减|每个参数有自己的步长，目前最常用的优化器|6
Muon|正交化动量优化器|把更新矩阵各方向的力度拉平|6
Warmup|预热|开头用很小的学习率，慢慢升上去|6
Gradient Clipping|梯度裁剪|梯度过大时按比例缩小|6
BF16|脑浮点 16 位|范围与 32 位相同，精度较低，训练常用|6
QAT|量化感知训练|训练时就模拟低精度，部署时少掉分|6
Scaling Laws|缩放定律|损失随模型、数据和算力按幂律下降|7
FLOPs|浮点运算次数|计算量的单位|7
Mid-training|中训练|预训练之后、后训练之前，用高质量数据继续训练|7
NTK-aware|按频率缩放|主要放慢低频维度的上下文扩展法|7
YaRN|分段频率缩放|按维度转过的圈数分段处理，再调整温度|7
MTP|多词元预测|训练时顺带预测后面第二、第三个词|7
RAG|检索增强生成|先查资料，再把片段放进上下文回答|7
Data Parallel|数据并行|每张卡一份模型，各算一部分数据|8
Tensor Parallel|张量并行|把一层里的矩阵切给多张卡|8
Pipeline Parallel|流水线并行|不同的层放在不同的卡上|8
ZeRO|零冗余优化器|把优化器状态、梯度和参数分片存放|8
Checkpointing|激活重算|少存中间结果，反向时重新算|8
Quantization|量化|用更少的位数存放权重|8
Speculative Decoding|投机解码|小模型先写草稿，大模型一次检查多个词|8
Continuous Batching|连续批处理|有请求完成就立刻补进新请求|8
TTFT|首词延迟|从发出请求到出现第一个词的时间|8
SFT|监督微调|用“问题—标准答案”继续训练|9
LoRA|低秩适配|冻结原权重，只训练两个细长矩阵|9
QLoRA|量化低秩适配|基座压成 4 位，再配合 LoRA|9
Distillation|蒸馏|让小模型模仿大模型的输出|9
RFT|拒绝采样微调|让模型多做几遍，只留下做对的来训练|9
KL Divergence|KL 散度|两个概率分布的差距|9
Policy|策略|在强化学习里，就是模型本身|10
Reward Model|奖励模型|学会给回答打分的模型|10
Advantage|优势|这次比平均水平好多少|10
RLHF|基于人类反馈的强化学习|人比较，奖励模型学打分，再用强化学习优化|10
PPO|近端策略优化|截断更新幅度，防止一步迈太大|10
DPO|直接偏好优化|不训练奖励模型，直接用偏好对更新|10
KTO|卡尼曼—特沃斯基优化|只需要“好”或“不好”的单条反馈|10
GRPO|组相对策略优化|同一题答多遍，用组内平均当基准|10
RLVR|可验证奖励的强化学习|奖励来自程序判断对错|10
Reward Hacking|奖励作弊|钻打分规则的空子，而不是真正做好|10
PRM|过程奖励模型|给推理的每一步打分|10
RLAIF|基于 AI 反馈的强化学习|用模型代替人来比较|10
ViT|视觉 Transformer|把图片切成小块，当成 token|11
CLIP|图文对比预训练|让配对的图和文靠近，不配对的远离|11
Projector|投影层|把视觉特征换算成语言模型能读的向量|11
M-RoPE|多模态旋转编码|时间、高、宽各用一部分维度旋转|11
Diffusion|扩散模型|从噪声一步步还原图像|11
Flow Matching|流匹配|学习从噪声走向数据的速度|11
VLA|视觉—语言—动作模型|看图听指令，直接输出动作|11
Benchmark|基准|固定的题目加固定的打分方法|12
LLM-as-a-Judge|模型当评委|用大模型给回答打分|12
Elo|等级分|从两两胜负推算相对实力|12
pass@k|k 次通过率|做 k 遍，至少有一遍对的概率|12
Contamination|污染|考题出现在训练数据里，分数虚高|12
ANLS|平均归一化编辑相似度|允许少量拼写误差的文字匹配分数|13
IoU|交并比|两个框的重叠面积除以总面积|13
Hallucination|幻觉|说出图里或事实中并不存在的内容|13
Agent|智能体|能循环地思考、行动、看结果的模型系统|14
Harness|执行框架|包在模型外面，负责工具、上下文、权限和循环的程序|14
Tool Calling|工具调用|模型写出结构化请求，由程序真正执行|14
ReAct|推理与行动交替|想一步，做一步，看结果，再想|14
ACI|智能体与计算机的界面|专为模型设计的命令和反馈|14
MCP|模型上下文协议|连接模型与外部工具、数据的通用接口|14
Trajectory|轨迹|一次任务从头到尾的全部思考、动作和结果|14
Loss Mask|损失遮罩|工具返回的文字不计入损失|14
Compaction|上下文压缩|快满时把旧内容总结成摘要|14
Subagent|子智能体|在独立上下文里完成一块工作，只交回结论|14
Prompt Injection|提示注入|藏在网页或文件里的文字企图指挥模型|14`.split('\n').map(l => l.split('|'));
  let q = '', c = '0'; const box = h('div', { class: 'tw', style: 'max-height:480px;overflow:auto' }), say = h('p', { class: 'say' }), inp = h('input', { type: 'search', placeholder: '例如：RoPE、量化、奖励', 'aria-label': '搜索术语', oninput: () => { q = inp.value.trim().toLowerCase(); draw(); } });
  const draw = () => { const L = D.filter(d => (c === '0' || d[3] === c) && (!q || d.slice(0, 3).join(' ').toLowerCase().includes(q))); box.replaceChildren(h('table', {}, h('thead', {}, h('tr', {}, ['术语', '中文', '一句话解释', '章'].map(t => h('th', { style: 'position:sticky;top:0' }, t)))), h('tbody', {}, L.map(d => h('tr', {}, h('td', { style: 'white-space:nowrap;font-weight:600' }, d[0]), h('td', {}, d[1]), h('td', {}, d[2]), h('td', { style: 'white-space:nowrap' }, h('a', { href: `llm-notes-${d[3].padStart(2, '0')}.html` }, `第 ${d[3]} 章`))))))); say.innerHTML = L.length ? `显示 <b>${L.length}</b> / ${D.length} 个术语。` : '没有找到。换个写法试试，或直接翻对应的章节。'; };
  el.append(row(h('label', {}, '搜索', inp), select('章节', [['0', '全部'], ...range(1, 14, 13).map(n => [String(n), `第 ${n} 章`])], '0', v => { c = v; draw(); })), box, say); draw();
};
