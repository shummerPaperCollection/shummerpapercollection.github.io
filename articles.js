window.ARTICLES = [
  {
    "id": "llm-notes",
    "pin": true,
    "title": "大模型学习笔记：从会 Transformer 到懂整个大模型",
    "original": "共 16 章，附 67 个交互演示、学习路线和术语表",
    "summary": "写给刚学会 Transformer 的你。从网页怎样变成训练数据讲起，依次讲位置编码、注意力、混合专家、优化器、预训练、基础设施、微调、强化学习对齐、多模态、评测，一直到怎样训练会用工具的智能体，以及检索增强、安全与可解释性。每个概念都有比方、公式拆解和手算例子，很多还能动手拖一拖。",
    "tags": [
      "学习笔记",
      "大模型",
      "预训练",
      "后训练",
      "多模态",
      "智能体"
    ],
    "date": "2026-12-24",
    "length": "约 7.4 万字",
    "file": "papers/llm-notes.html",
    "cover": "covers/llm-notes.svg",
    "pdf": ""
  },
  {
    "id": "vjepa2",
    "title": "V-JEPA 2 会理解、预测和规划的视频模型：正文全译与注释",
    "original": "V-JEPA 2: Self-Supervised Video Models Enable Understanding, Prediction and Planning",
    "summary": "先看 100 万小时视频学会“看”，再用不到 62 小时的机器人录像学会“动”，就能在没见过的实验室里抓取和摆放物体。附可操作的规划演示，看候选动作怎样一轮轮收紧。",
    "tags": [
      "大模型",
      "多模态",
      "自监督",
      "世界模型",
      "机器人"
    ],
    "date": "2026-12-25",
    "length": "约 2.6 万字",
    "file": "papers/vjepa2.html",
    "cover": "covers/vjepa2.svg",
    "pdf": "papers/vjepa2.pdf"
  },
  {
    "id": "codeact",
    "title": "CodeAct 让智能体用代码来行动：正文全译与注释",
    "original": "Executable Code Actions Elicit Better LLM Agents",
    "summary": "让模型写一段 Python 当作行动，循环、判断和变量都能用，一轮就能做完 JSON 工具调用十几轮的事。附可操作的轮数对比，和一个能直接运行的最小执行器。",
    "tags": [
      "大模型",
      "智能体",
      "工具调用",
      "代码"
    ],
    "date": "2026-12-25",
    "length": "约 1.3 万字",
    "file": "papers/codeact.html",
    "cover": "covers/codeact.svg",
    "pdf": "papers/codeact.pdf"
  },
  {
    "id": "reflexion",
    "title": "Reflexion 用语言反思来强化智能体：中文全译与注释",
    "original": "Reflexion: Language Agents with Verbal Reinforcement Learning",
    "summary": "失败之后写一段检讨，下次带着它再来，不改权重也能进步。附可操作的演示，看自己写的测试不可靠时，反思为什么会帮倒忙。",
    "tags": [
      "大模型",
      "智能体",
      "强化学习",
      "代码"
    ],
    "date": "2026-12-25",
    "length": "约 1.2 万字",
    "file": "papers/reflexion.html",
    "cover": "covers/reflexion.svg",
    "pdf": "papers/reflexion.pdf"
  },
  {
    "id": "tau-bench",
    "title": "τ-bench 智能体能不能次次都做对：正文全译与注释",
    "original": "τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains",
    "summary": "让智能体当客服：一边和模拟用户聊天，一边查规则、改数据库。做对一次有六成，连续八次都对不到四分之一。附零售规则全文和可操作的 pass^k 曲线。",
    "tags": [
      "大模型",
      "智能体",
      "评测",
      "工具调用"
    ],
    "date": "2026-12-25",
    "length": "约 1.3 万字",
    "file": "papers/tau-bench.html",
    "cover": "covers/tau-bench.svg",
    "pdf": "papers/tau-bench.pdf"
  },
  {
    "id": "hallucinate",
    "title": "语言模型为什么会产生幻觉：正文全译与注释",
    "original": "Why Language Models Hallucinate",
    "summary": "幻觉从哪来，为什么赶不走：没有规律的事实只能猜，而现在的考卷奖励猜。公式逐项拆解，附“只见过一次”的模拟和两种评分规则的对比。",
    "tags": [
      "大模型",
      "预训练",
      "评测",
      "安全"
    ],
    "date": "2026-12-25",
    "length": "约 1.5 万字",
    "file": "papers/hallucinate.html",
    "cover": "covers/hallucinate.svg",
    "pdf": "papers/hallucinate.pdf"
  },
  {
    "id": "swe-bench",
    "title": "SWE-bench 语言模型能修好真实的 GitHub 问题吗：正文全译与注释",
    "original": "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?",
    "summary": "编程智能体最常引用的考卷是怎么来的：把仓库倒回修复之前，让模型修，再用当年的测试判分。附可操作的补丁判卷演示，和六种没修好的方式。",
    "tags": [
      "大模型",
      "智能体",
      "评测",
      "代码"
    ],
    "date": "2026-12-25",
    "length": "约 1.2 万字",
    "file": "papers/swe-bench.html",
    "cover": "covers/swe-bench.svg",
    "pdf": "papers/swe-bench.pdf"
  },
  {
    "id": "ruler",
    "title": "RULER 长上下文模型的真实上下文有多长：正文全译与注释",
    "original": "RULER: What's the Real Context Size of Your Long-Context Language Models?",
    "summary": "宣传 100 万词元，有的连 4 千都读不好。用找、串、数、答四类题量出有效长度。附自动出题的小游戏和 17 个模型的对比曲线。",
    "tags": [
      "大模型",
      "长上下文",
      "评测"
    ],
    "date": "2026-12-25",
    "length": "约 1 万字",
    "file": "papers/ruler.html",
    "cover": "covers/ruler.svg",
    "pdf": "papers/ruler.pdf"
  },
  {
    "id": "titans",
    "title": "Titans 在测试时学习记忆：全文翻译与注释",
    "original": "Titans: Learning to Memorize at Test Time",
    "summary": "让模型在读文章时更新自己的一小块参数，越出乎意料的内容记得越牢。正文和附录全译，附两个真实计算的演示，并指出原文几处对不上的数字。",
    "tags": [
      "大模型",
      "注意力",
      "长上下文",
      "架构"
    ],
    "date": "2026-12-25",
    "length": "约 1.9 万字",
    "file": "papers/titans.html",
    "cover": "covers/titans.svg",
    "pdf": "papers/titans.pdf"
  },
  {
    "id": "terminal-bench",
    "title": "Terminal-Bench 智能体能在命令行里干好专业的活吗：正文全译与注释",
    "original": "Terminal-Bench: Benchmarking Agents on Hard, Realistic Tasks in Command Line Interfaces",
    "summary": "89 道真实的命令行难题，每题一台独立的小电脑，只看最后结果。附全部 55 种“模型 + 外壳”组合的成绩，以及智能体最常犯的九种错误。演示：亲手当一回智能体做题并接受测试；比较同一模型换外壳后的差距。注释里说明了 2.1 版为何修正 28 道题。",
    "tags": [
      "智能体",
      "评测",
      "Harness"
    ],
    "date": "2026-12-25",
    "length": "约 1.2 万字",
    "file": "papers/terminal-bench.html",
    "cover": "covers/terminal-bench.svg",
    "pdf": "papers/terminal-bench.pdf"
  },
  {
    "id": "absolute-zero",
    "title": "Absolute Zero 自己出题、自己解题的推理训练：正文全译与注释",
    "original": "Absolute Zero: Reinforced Self-play Reasoning with Zero Data",
    "summary": "题目用完了怎么办？让同一个模型轮流当老师和学生，Python 负责检查题目、给出答案和判分。强化学习阶段不用任何人写的题。演示：出题者的奖励为什么会偏爱“四次能对一次”的题；演绎、溯因、归纳三种考法你来做。注释里拆解了“零数据”和“领先 1.8 分”该怎样理解。",
    "tags": [
      "强化学习",
      "推理",
      "自我博弈"
    ],
    "date": "2026-12-25",
    "length": "约 2.2 万字",
    "file": "papers/absolute-zero.html",
    "cover": "covers/absolute-zero.svg",
    "pdf": "papers/absolute-zero.pdf"
  },
  {
    "id": "minitron",
    "title": "Minitron 用剪枝和蒸馏得到小模型：全文翻译与注释",
    "original": "Compact Language Models via Pruning and Knowledge Distillation",
    "summary": "只训最大的模型，小的从它身上剪出来，再让大模型当老师教一教，每个小模型只需四十分之一的词元。论文把剪哪里、怎样打分、怎样教都试了一遍，写成十条经验。演示：亲手剪一个小网络，看名次怎样在再训练后翻转；算一算为什么省 40 倍最后只剩 1.8 倍。",
    "tags": [
      "模型压缩",
      "剪枝",
      "知识蒸馏"
    ],
    "date": "2026-12-25",
    "length": "约 1.4 万字",
    "file": "papers/minitron.html",
    "cover": "covers/minitron.svg",
    "pdf": "papers/minitron.pdf"
  },
  {
    "id": "cot-monitor",
    "title": "思维链可监控性：看得见的思考，是一个脆弱的机会（全文翻译与注释）",
    "original": "Chain of Thought Monitorability: A New and Fragile Opportunity for AI Safety",
    "summary": "推理模型会把想法写成人能读懂的文字，作弊前常常先写出来。41 位来自不同机构的研究者一起提醒：这扇窗很有用，但可能被我们自己不小心关上。篇幅短，适合作为安全方向的入门。演示：你来当监控员，比较看得见思考和看不见思考时的判断；算一算误报很多的监控器为什么也能用。",
    "tags": [
      "人工智能安全",
      "推理",
      "思维链"
    ],
    "date": "2026-12-25",
    "length": "约 8500 字",
    "file": "papers/cot-monitor.html",
    "cover": "covers/cot-monitor.svg",
    "pdf": "papers/cot-monitor.pdf"
  },
  {
    "id": "embedding-limits",
    "title": "向量检索的理论上限（全文翻译与注释）",
    "original": "On the Theoretical Limitations of Embedding-Based Retrieval",
    "summary": "每篇文档变成一个向量，再找最接近问题的几个，这是知识库问答的常见做法。论文证明它有上限：维度固定时，总有一些文档组合怎么问都找不出来。作者还出了一份像小学题的测试，最好的嵌入模型几乎全军覆没，老式的关键词检索却接近满分。演示：在圆周上亲手找出“找不到的组合”，计算需要多少维，并在浏览器里重做论文的优化实验。",
    "tags": [
      "检索",
      "嵌入",
      "RAG"
    ],
    "date": "2026-12-25",
    "length": "约 1.5 万字",
    "file": "papers/embedding-limits.html",
    "cover": "covers/embedding-limits.svg",
    "pdf": "papers/embedding-limits.pdf"
  },
  {
    "id": "pissa",
    "title": "PiSSA：让 LoRA 从“最重要的部分”起步（全文翻译与注释）",
    "original": "PiSSA: Principal Singular Values and Singular Vectors Adaptation of Large Language Models",
    "summary": "LoRA 微调从零和随机数开始，头几十步几乎学不到东西。PiSSA 只改了起点：把原权重最重要的一小块切出来训练，剩下的冻住，学得更快，压成 4 位时误差也更小。演示：让三种微调方法在浏览器里赛跑，也能看到 PiSSA 什么时候会卡住；动手切下主成分，再看量化误差。",
    "tags": [
      "微调",
      "LoRA",
      "量化"
    ],
    "date": "2026-12-26",
    "length": "约 1.4 万字",
    "file": "papers/pissa.html",
    "cover": "covers/pissa.svg",
    "pdf": "papers/pissa.pdf"
  },
  {
    "id": "gsm1k",
    "title": "GSM1k：大模型是会做数学题，还是背过题？（全文翻译与注释）",
    "original": "A Careful Examination of Large Language Model Performance on Grade School Arithmetic",
    "summary": "GSM8k 的题早就公开了，高分是真会做还是背过？作者花约 18 万美元请人重新出了 1205 道没公开过的题，让 60 多个模型两套都考：有的掉 8 分，最强的一批几乎不掉。演示：按家族查看 63 个模型掉几分、超没超出误差；自己调“背了多少题”，看新考卷什么时候查得出来。",
    "tags": [
      "评测",
      "数据污染",
      "数学"
    ],
    "date": "2026-12-26",
    "length": "约 2 万字",
    "file": "papers/gsm1k.html",
    "cover": "covers/gsm1k.svg",
    "pdf": "papers/gsm1k.pdf"
  },
  {
    "id": "metr",
    "title": "METR 时间跨度：AI 能独立完成多长的任务？（全文翻译与注释）",
    "original": "Measuring AI Ability to Complete Long Software Tasks",
    "summary": "不看 AI 考多少分，看它能做多长的活：请专业人士做 170 个任务并计时，再找出 AI 有一半把握做成的长度。2019 年的 GPT-2 是 2 秒，2025 年的 o3 是 110 分钟，大约每 7 个月翻一倍。演示：自己拟合一条成功率曲线，看误差有多大；把趋势线往后延长，看换个假设日期会差几年。",
    "tags": [
      "评测",
      "智能体",
      "趋势预测"
    ],
    "date": "2026-12-26",
    "length": "约 3.2 万字",
    "file": "papers/metr.html",
    "cover": "covers/metr.svg",
    "pdf": "papers/metr.pdf"
  },
  {
    "id": "dreamerv3",
    "title": "DreamerV3：先学会想象，再在想象里练习（全文翻译与注释）",
    "original": "Mastering Diverse Domains through World Models",
    "summary": "先学一个能预测“我这么做会怎样”的世界模型，再在脑中反复演练。同一套参数用在 150 多个任务上，还第一次不靠人类示范，在《我的世界》里从零挖到了钻石。演示：看脑中演练能省多少真实尝试，以及世界模型出错时会怎样；把任意大小的分数变成两个格子上的概率。",
    "tags": [
      "世界模型",
      "强化学习"
    ],
    "date": "2026-12-26",
    "length": "约 1.6 万字",
    "file": "papers/dreamerv3.html",
    "cover": "covers/dreamerv3.svg",
    "pdf": "papers/dreamerv3.pdf"
  },
  {
    "id": "ttt",
    "title": "TTT：让记忆变成一个边读边学的小模型（全文翻译与注释）",
    "original": "Learning to (Learn at Test Time): RNNs with Expressive Hidden States",
    "summary": "RNN 的记忆大小固定，读长文容易忘。这篇论文把记忆换成一个小模型，每读几个词就训练它一步，读文章就是训练。最简单的训练方法恰好等于线性注意力。演示：看两种记忆怎样学会“苹果是红的”，又怎样改口；调节攒多少个词学一次，看速度和质量的取舍。",
    "tags": [
      "线性注意力",
      "长上下文",
      "RNN"
    ],
    "date": "2026-12-26",
    "length": "约 1.8 万字",
    "file": "papers/ttt.html",
    "cover": "covers/ttt.svg",
    "pdf": "papers/ttt.pdf"
  },
  {
    "id": "sae",
    "title": "稀疏自编码器：把模型脑子里挤在一起的概念拆开（全文翻译与注释）",
    "original": "Sparse Autoencoders Find Highly Interpretable Features in Language Models",
    "summary": "打开大模型，只看到成千上万个数字，不知道哪个代表什么。这篇论文训练一个小网络，把它们拆成很多“开关”，每次只许亮几个，结果许多开关真的只管一件事。演示：在浏览器里亲手训练一个稀疏自编码器，找出藏起来的方向；看看改几处才能把“Bob”换成“Vanessa”。",
    "tags": [
      "可解释性",
      "安全",
      "叠加"
    ],
    "date": "2026-12-26",
    "length": "约 1.3 万字",
    "file": "papers/sae.html",
    "cover": "covers/sae.svg",
    "pdf": "papers/sae.pdf"
  },
  {
    "id": "graphrag",
    "title": "GraphRAG：先画关系图、写好摘要，再回答“整体讲了什么”（全文翻译与注释）",
    "original": "From Local to Global: A GraphRAG Approach to Query-Focused Summarization",
    "summary": "让 AI 查资料再回答，问细节很灵，问“这批资料主要讲了什么”却总是以偏概全。GraphRAG 先把资料连成关系图，分出一个个圈子，写好摘要，再汇总回答。演示：看新闻怎样自动连成图、分出圈子；同一个问题比较两种查法；任选两种做法对打，看谁赢、谁更费。",
    "tags": [
      "检索",
      "知识图谱",
      "摘要"
    ],
    "date": "2026-12-26",
    "length": "约 1.9 万字",
    "file": "papers/graphrag.html",
    "cover": "covers/graphrag.svg",
    "pdf": "papers/graphrag.pdf"
  },
  {
    "id": "ragas",
    "title": "Ragas：没有标准答案，怎样给“先查资料再回答”打分（全文翻译与注释）",
    "original": "Ragas: Automated Evaluation of Retrieval Augmented Generation",
    "summary": "AI 查资料再回答，答得好不好？请人批改太慢。Ragas 只对照问题、资料、答案三样东西，就能查出编造、跑题和废话。演示：自己拼资料和答案，看三个分数怎样变，还会发现“满分却是错的”；再看看只有 50 道题时，成绩有多大把握。",
    "tags": [
      "检索",
      "评测",
      "AI 裁判"
    ],
    "date": "2026-12-26",
    "length": "约 8000 字",
    "file": "papers/ragas.html",
    "cover": "covers/ragas.svg",
    "pdf": "papers/ragas.pdf"
  },
  {
    "id": "lc-alpacaeval",
    "title": "长度校正的 AlpacaEval：怎样不让“写得长”冒充“写得好”（全文翻译与注释）",
    "original": "Length-Controlled AlpacaEval: A Simple Way to Debias Automatic Evaluators",
    "summary": "AI 裁判偏爱长答案，让模型“说详细点”就能涨分。论文用一次回归算出长度占了多少便宜，再扣掉，与真人排名的相关系数从 0.94 升到 0.98。演示：在浏览器里亲手校正一次，看它何时失灵；再看榜单校正后怎样重新洗牌。",
    "tags": [
      "评测",
      "AI 裁判",
      "统计"
    ],
    "date": "2026-12-26",
    "length": "约 1 万字",
    "file": "papers/lc-alpacaeval.html",
    "cover": "covers/lc-alpacaeval.svg",
    "pdf": "papers/lc-alpacaeval.pdf"
  },
  {
    "id": "sparsegpt",
    "title": "SparseGPT：不重新训练，一次剪掉大模型一半的参数（全文翻译与注释）",
    "original": "SparseGPT: Massive Language Models Can be Accurately Pruned in One-Shot",
    "summary": "每删掉一个权重，就让旁边的权重补上来。靠这一招，1750 亿参数的模型在一张显卡上约 4 小时剪掉一半，几乎没变笨。演示：删掉一个权重看别人怎样顶上；在小矩阵上真的跑一遍算法；算一算剪枝加量化能缩到多小。",
    "tags": [
      "压缩",
      "剪枝",
      "量化"
    ],
    "date": "2026-12-26",
    "length": "约 1.4 万字",
    "file": "papers/sparsegpt.html",
    "cover": "covers/sparsegpt.svg",
    "pdf": "papers/sparsegpt.pdf"
  },
  {
    "id": "contrastive-decoding",
    "title": "对比解码：让大模型减去小模型的坏习惯（全文翻译与注释）",
    "original": "Contrastive Decoding: Open-ended Text Generation as Optimization",
    "summary": "概率最高的文字，往往是翻来覆去的废话。这篇论文请一个小模型当“反面教材”：小模型也爱说的词就扣分，只有大模型想得到的词才加分，不用训练。演示：动手选下一个词；给一段文字算多样性；看真人更喜欢谁。",
    "tags": [
      "解码",
      "文本生成"
    ],
    "date": "2026-12-26",
    "length": "约 1.9 万字",
    "file": "papers/contrastive-decoding.html",
    "cover": "covers/contrastive-decoding.svg",
    "pdf": "papers/contrastive-decoding.pdf"
  },
  {
    "id": "minimax-m4",
    "title": "MiniMax-M4 技术报告：中文全译与注释",
    "original": "MiniMax-M4: Scaling Model Intelligence Under Compute Constraints",
    "summary": "78 页技术报告的中文全译，配约 240 个注释框。先用 15 节预备知识补齐 KV 缓存、MoE、强化学习和蒸馏，再逐章讲 2.74T 参数的模型怎样设计、训练和部署。只懂 Transformer 就能读。附研一视角的读书笔记。",
    "tags": [
      "大模型",
      "模型架构",
      "训练系统",
      "强化学习"
    ],
    "date": "2026-12-24",
    "length": "约 6.6 万字",
    "file": "papers/minimax-m4.html",
    "cover": "covers/minimax-m4.svg",
    "pdf": "papers/minimax-m4.pdf"
  },
  {
    "id": "attention",
    "title": "Attention Is All You Need：中文全译与注释",
    "original": "Attention Is All You Need",
    "summary": "Transformer 的开山之作。先补齐 RNN、编码器与解码器、BLEU 等 2017 年的背景，再逐节翻译和拆解公式，最后对照今天的大模型：哪些设计留了下来，哪些被换掉了。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "模型架构"
    ],
    "date": "2026-12-24",
    "length": "约 1.5 万字",
    "file": "papers/attention.html",
    "cover": "covers/attention.svg",
    "pdf": "papers/attention.pdf"
  },
  {
    "id": "dpo",
    "title": "DPO 直接偏好优化：中文全译与注释",
    "original": "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
    "summary": "不用强化学习，也能让模型学会人类偏好。从对数概率、KL 散度和 Bradley-Terry 模型讲起，一步步推出 DPO 损失，手算一条数据，并附全部证明和后来的改良方法。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "后训练",
      "强化学习"
    ],
    "date": "2026-12-24",
    "length": "约 2.4 万字",
    "file": "papers/dpo.html",
    "cover": "covers/dpo.svg",
    "pdf": "papers/dpo.pdf"
  },
  {
    "id": "gpt3",
    "title": "GPT-3 语言模型是少样本学习者：中文全译与注释",
    "original": "Language Models are Few-Shot Learners",
    "summary": "1750 亿参数的 GPT-3 证明：模型够大，只要在提示里给几个例子就能做新任务，不必再训练。从预备知识讲起，逐表解读全部实验、数据污染、偏见分析和附录，并指出原文多处前后不一的数字。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "预训练",
      "少样本学习"
    ],
    "date": "2026-12-24",
    "length": "约 4.6 万字",
    "file": "papers/gpt3.html",
    "cover": "covers/gpt3.svg",
    "pdf": "papers/gpt3.pdf"
  },
  {
    "id": "chinchilla",
    "title": "Chinchilla 训练算力最优的大语言模型：中文全译与注释",
    "original": "Training Compute-Optimal Large Language Models",
    "summary": "算力固定时，模型该多大、数据该多少？三种方法都指向同一答案：参数和数据同比例增长，约每个参数 20 个 token。逐步推导最优公式，核对全部表格，并说明后来哪些结论被修正。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "预训练",
      "缩放定律"
    ],
    "date": "2026-12-24",
    "length": "约 1.9 万字",
    "file": "papers/chinchilla.html",
    "cover": "covers/chinchilla.svg",
    "pdf": "papers/chinchilla.pdf"
  },
  {
    "id": "instructgpt",
    "title": "InstructGPT 用人类反馈训练语言模型：中文全译与注释",
    "original": "Training language models to follow instructions with human feedback",
    "summary": "ChatGPT 的前身。先学人写的示范，再训练打分员，最后用强化学习反复练习：13 亿参数的小模型，比 1750 亿参数的 GPT-3 更受人喜欢。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "后训练",
      "强化学习"
    ],
    "date": "2026-12-24",
    "length": "约 4.2 万字",
    "file": "papers/instructgpt.html",
    "cover": "covers/instructgpt.svg",
    "pdf": "papers/instructgpt.pdf"
  },
  {
    "id": "ppo",
    "title": "PPO 近端策略优化算法：中文全译与注释",
    "original": "Proximal Policy Optimization Algorithms",
    "summary": "RLHF 用的强化学习算法，从零讲起。核心只有一个公式：方向对了，走够 20% 就停；方向错了，随时纠正。附一份能运行的 PPO 代码。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "强化学习",
      "后训练"
    ],
    "date": "2026-12-24",
    "length": "约 1 万字",
    "file": "papers/ppo.html",
    "cover": "covers/ppo.svg",
    "pdf": "papers/ppo.pdf"
  },
  {
    "id": "deepseekmath",
    "title": "DeepSeekMath 与 GRPO：中文全译与注释",
    "original": "DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models",
    "summary": "DeepSeek-R1 所用的强化学习算法 GRPO 就出自这篇论文：同一道题多答几遍，和自己的平均分比，省掉整个价值模型。附 40 行能运行的 GRPO 代码。附研一视角的读书笔记。",
    "tags": [
      "经典论文",
      "强化学习",
      "后训练",
      "数学推理"
    ],
    "date": "2026-12-24",
    "length": "约 1.9 万字",
    "file": "papers/deepseekmath.html",
    "cover": "covers/deepseekmath.svg",
    "pdf": "papers/deepseekmath.pdf"
  },
  {
    "id": "deepseek-v3",
    "title": "DeepSeek-V3 技术报告：中文全译与注释",
    "original": "DeepSeek-V3 Technical Report",
    "summary": "6710 亿参数，每个词只用 370 亿：DeepSeek-R1 的基座是怎样用 2048 张显卡训练出来的。从 KV 缓存、混合专家和 8 位训练讲起，逐式拆解 MLA、负载均衡和多 token 预测。附研一视角的读书笔记。",
    "tags": [
      "大模型",
      "模型架构",
      "训练系统"
    ],
    "date": "2026-12-24",
    "length": "约 2.8 万字",
    "file": "papers/deepseek-v3.html",
    "cover": "covers/deepseek-v3.svg",
    "pdf": "papers/deepseek-v3.pdf"
  },
  {
    "id": "bert",
    "title": "BERT 双向 Transformer 预训练：中文全译与注释",
    "original": "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding",
    "summary": "挖掉 15% 的词让模型填回去，于是每个词都能同时看左右两边。讲清预训练和微调的分工、[CLS] 和 [MASK] 的用处、四类任务怎样接到同一个模型上，以及它为什么不会聊天。附研一视角的读书笔记和可运行的小实验。",
    "tags": [
      "大模型",
      "经典论文",
      "预训练"
    ],
    "date": "2026-12-24",
    "length": "约 1.7 万字",
    "file": "papers/bert.html",
    "cover": "covers/bert.svg",
    "pdf": "papers/bert.pdf"
  },
  {
    "id": "scaling-laws",
    "title": "神经语言模型的缩放定律：中文全译与注释",
    "original": "Scaling Laws for Neural Language Models",
    "summary": "损失随模型、数据、算力按幂律下降，花大钱之前就能预测结果。附研一视角的读书笔记、哪些结论后来被 Chinchilla 改正，以及两个能运行的小实验。",
    "tags": [
      "大模型",
      "经典论文",
      "预训练",
      "缩放定律"
    ],
    "date": "2026-12-24",
    "length": "约 2.3 万字",
    "file": "papers/scaling-laws.html",
    "cover": "covers/scaling-laws.svg",
    "pdf": "papers/scaling-laws.pdf"
  },
  {
    "id": "cot",
    "title": "思维链提示激发大语言模型的推理能力：中文全译与注释",
    "original": "Chain-of-Thought Prompting Elicits Reasoning in Large Language Models",
    "summary": "只在例题里写上解题过程，大模型的数学题正确率就从 18% 升到 57%。推理模型的起点。附研一视角的读书笔记和一个能运行的小实验。",
    "tags": [
      "大模型",
      "经典论文",
      "推理",
      "提示"
    ],
    "date": "2026-12-24",
    "length": "约 3 万字",
    "file": "papers/cot.html",
    "cover": "covers/cot.svg",
    "pdf": "papers/cot.pdf"
  },
  {
    "id": "react",
    "title": "ReAct：在语言模型中协同推理与行动：中文全译与注释",
    "original": "ReAct: Synergizing Reasoning and Acting in Language Models",
    "summary": "让模型想一步、做一步、看结果，再想下一步。今天各种智能体的骨架就来自这篇论文。含全部提示和轨迹的中文译文，附研一视角的读书笔记和能运行的小实验：会写“搜索”不等于会用搜索结果。",
    "tags": [
      "大模型",
      "经典论文",
      "智能体",
      "提示"
    ],
    "date": "2026-12-24",
    "length": "约 2.8 万字",
    "file": "papers/react.html",
    "cover": "covers/react.svg",
    "pdf": "papers/react.pdf"
  },
  {
    "id": "flashattention",
    "title": "FlashAttention：快速且节省内存的精确注意力：中文全译与注释",
    "original": "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness",
    "summary": "注意力慢，主要不是算得慢，而是搬数据慢。把大矩阵切成小块，在片上存储里一次算完，结果完全相同，速度快几倍，显存从平方变成一次方。附研一视角的读书笔记和可在 8GB 显卡上运行的测速实验。",
    "tags": [
      "大模型",
      "经典论文",
      "注意力",
      "系统"
    ],
    "date": "2026-12-24",
    "length": "约 2.3 万字",
    "file": "papers/flashattention.html",
    "cover": "covers/flashattention.svg",
    "pdf": "papers/flashattention.pdf"
  },
  {
    "id": "llama3",
    "title": "Llama 3 模型家族：中文全译与注释",
    "original": "The Llama 3 Herd of Models",
    "summary": "Meta 公开的 4050 亿参数模型的完整制作过程：15 万亿词元怎么清洗，1.6 万块显卡怎么协同，机器坏了怎么办，后训练怎么循环六轮，以及看图和听语音的实验。附研一视角的读书笔记和三个几秒钟跑完的小实验。",
    "tags": [
      "大模型",
      "技术报告",
      "预训练",
      "后训练"
    ],
    "date": "2026-12-24",
    "length": "约 7 万字",
    "file": "papers/llama3.html",
    "cover": "covers/llama3.svg",
    "pdf": "papers/llama3.pdf"
  },
  {
    "id": "deepseek-v2",
    "title": "DeepSeek-V2：中文全译与注释",
    "original": "DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model",
    "summary": "MLA 的出处：键值先压缩再缓存，缓存减少 93.3%；再配上细粒度专家，2360 亿参数每个词元只用 210 亿。附研一视角的读书笔记和三个约 1 秒的小实验。",
    "tags": [
      "大模型",
      "技术报告",
      "混合专家",
      "注意力"
    ],
    "date": "2026-12-24",
    "length": "约 2.6 万字",
    "file": "papers/deepseek-v2.html",
    "cover": "covers/deepseek-v2.svg",
    "pdf": "papers/deepseek-v2.pdf"
  },
  {
    "id": "deepseek-r1",
    "title": "DeepSeek-R1：中文全译与注释",
    "original": "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning",
    "summary": "不教过程，只判对错，模型自己学会了长时间思考、反思和检查。依据 86 页的第 2 版翻译，含训练数据、超参数、成本、失败经验和全部评测例题。从思维链和 GRPO 讲起，另有一个截断比例的小实验。附研一视角的读书笔记。",
    "tags": [
      "大模型",
      "强化学习",
      "推理",
      "后训练"
    ],
    "date": "2026-12-24",
    "length": "约 4.9 万字",
    "file": "papers/deepseek-r1.html",
    "cover": "covers/deepseek-r1.svg",
    "pdf": "papers/deepseek-r1.pdf"
  },
  {
    "id": "fineweb",
    "title": "FineWeb 从网页到训练数据：正文全译与注释",
    "original": "The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale",
    "summary": "15 万亿 token 的公开预训练数据集，每一步清洗都有对照实验：正文怎样抽取，为什么全局去重反而有害，50 多种规则怎样筛到 3 条，怎样让大模型给网页打教育分。含去重概率的可操作演示。",
    "tags": [
      "大模型",
      "预训练",
      "数据"
    ],
    "date": "2026-12-24",
    "length": "约 1.2 万字",
    "file": "papers/fineweb.html",
    "cover": "covers/fineweb.svg",
    "pdf": "papers/fineweb.pdf"
  },
  {
    "id": "mixtral",
    "title": "Mixtral 8x7B 混合专家模型：中文全译与注释",
    "original": "Mixtral of Experts",
    "summary": "8 个专家，每个词只请 2 个：总参数 467 亿，计算量只相当于 129 亿的模型。逐项核对参数量，讲清路由器怎样工作、专家到底学到了什么。学习混合专家最适合先读的一篇。",
    "tags": [
      "大模型",
      "模型架构",
      "混合专家"
    ],
    "date": "2026-12-24",
    "length": "约 0.6 万字",
    "file": "papers/mixtral.html",
    "cover": "covers/mixtral.svg",
    "pdf": "papers/mixtral.pdf"
  },
  {
    "id": "yarn",
    "title": "YaRN 高效扩展上下文窗口：中文全译与注释",
    "original": "YaRN: Efficient Context Window Extension of Large Language Models",
    "summary": "模型只在短文本上训练过，怎样读懂长文？只放慢转得慢的那些维度，再调一调注意力的温度。从 RoPE 的旋转角度讲起，一步步推到 YaRN 的完整公式。",
    "tags": [
      "大模型",
      "模型架构",
      "注意力",
      "长上下文"
    ],
    "date": "2026-12-24",
    "length": "约 0.9 万字",
    "file": "papers/yarn.html",
    "cover": "covers/yarn.svg",
    "pdf": "papers/yarn.pdf"
  },
  {
    "id": "qlora",
    "title": "QLoRA 量化大模型的高效微调：正文全译与注释",
    "original": "QLoRA: Efficient Finetuning of Quantized LLMs",
    "summary": "把 650 亿参数的模型压成 4 位，在一张 48 GB 的显卡上微调。讲清 NF4 的 16 个取值从哪来、二次量化省了多少显存，附一段可以算出 NF4 全部取值的代码，并标出原文几处算错的数字。",
    "tags": [
      "大模型",
      "后训练",
      "微调"
    ],
    "date": "2026-12-24",
    "length": "约 1.6 万字",
    "file": "papers/qlora.html",
    "cover": "covers/qlora.svg",
    "pdf": "papers/qlora.pdf"
  },
  {
    "id": "llava",
    "title": "LLaVA 视觉指令微调：正文全译与注释",
    "original": "Visual Instruction Tuning",
    "summary": "一个现成的视觉编码器、一个现成的语言模型，中间只接一个线性层，再用 GPT-4 写的约 15.8 万条对话训练，就得到能看图聊天的助手。今天多数开源多模态模型的起点。",
    "tags": [
      "大模型",
      "多模态",
      "后训练"
    ],
    "date": "2026-12-24",
    "length": "约 1.1 万字",
    "file": "papers/llava.html",
    "cover": "covers/llava.svg",
    "pdf": "papers/llava.pdf"
  },
  {
    "id": "swe-agent",
    "title": "SWE-agent 智能体与计算机的界面：正文全译与注释",
    "original": "SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering",
    "summary": "模型一个字没改，只换了工具的设计，修复真实 bug 的成功率就明显提高。逐条翻译界面设计原则和消融实验，是理解智能体 harness 的必读论文。",
    "tags": [
      "大模型",
      "智能体",
      "harness"
    ],
    "date": "2026-12-24",
    "length": "约 1 万字",
    "file": "papers/swe-agent.html",
    "cover": "covers/swe-agent.svg",
    "pdf": "papers/swe-agent.pdf"
  },
  {
    "id": "swe-gym",
    "title": "SWE-Gym 训练软件工程智能体与验证器：正文全译与注释",
    "original": "Training Software Engineering Agents and Verifiers with SWE-Gym",
    "summary": "怎样训练一个会修 bug 的模型？2438 个能运行、能自动判分的真实任务，用成功的轨迹微调，再训练一个验证器从多次尝试里挑最好的，解决率从 7% 提高到 32%。",
    "tags": [
      "大模型",
      "智能体",
      "后训练",
      "harness"
    ],
    "date": "2026-12-24",
    "length": "约 1.2 万字",
    "file": "papers/swe-gym.html",
    "cover": "covers/swe-gym.svg",
    "pdf": "papers/swe-gym.pdf"
  },
  {
    "id": "ijepa",
    "title": "I-JEPA 精读：猜特征，不猜像素",
    "original": "Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture",
    "summary": "遮住图片的几大块，让模型猜它们的“意思”而不是颜色。用自己的话讲清三种自监督方法的区别、掩码为什么决定成败，并附可运行的最小实现。因许可证限制，这是精读，不是译文。",
    "tags": [
      "大模型",
      "多模态",
      "自监督"
    ],
    "date": "2026-12-25",
    "length": "约 3500 字",
    "file": "papers/ijepa.html",
    "cover": "covers/ijepa.svg",
    "pdf": ""
  },
  {
    "id": "vjepa",
    "title": "V-JEPA 从视频中学习视觉表示：正文全译与注释",
    "original": "Revisiting Feature Prediction for Learning Visual Representations from Video",
    "summary": "把视频遮住约九成，只预测缺失部分的特征，不用标签、文字或像素重建。看懂动作的能力比最好的图像模型高 21 个点以上，是 LeCun 世界模型路线的重要一步。",
    "tags": [
      "大模型",
      "多模态",
      "自监督",
      "世界模型"
    ],
    "date": "2026-12-25",
    "length": "约 1.2 万字",
    "file": "papers/vjepa.html",
    "cover": "covers/vjepa.svg",
    "pdf": "papers/vjepa.pdf"
  },
  {
    "id": "sadl",
    "title": "SADL 精读：表示坍缩是一场供需失衡",
    "original": "SADL: On the Demand-Supply Geometry of Representation Collapse",
    "summary": "最后一层看起来很健康，前面的编码器却可能早已坍缩。用演示和代码解释批归一化造成的盲区，以及 SADL 怎样按“供不应求”来修正。因许可证限制，这是精读，不是译文。",
    "tags": [
      "大模型",
      "多模态",
      "自监督",
      "世界模型"
    ],
    "date": "2026-12-25",
    "length": "约 3500 字",
    "file": "papers/sadl.html",
    "cover": "covers/sadl.svg",
    "pdf": ""
  }
];
