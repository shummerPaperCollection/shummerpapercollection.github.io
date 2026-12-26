# 论文精读

大模型论文的中文全译与注释，面向初学者。

**在线阅读：<https://shummerpapercollection.github.io/>**

## 加一篇新文章

需要 Python 3，不用装别的。准备好文章的 HTML（图片和样式都写在文件里），在本目录运行：

```
python add.py 文章.html --id 文章编号 --summary "一两句话简介" --tags 标签1,标签2
```

- `--id` 决定网址，例如 `--id minimax-m4` 对应 `/papers/minimax-m4.html`。
- 可选参数：`--title`、`--original`（原文标题）、`--cover`（首页配图）、`--pdf`、`--date`、`--length`。
- 编号相同就是更新那一篇，没写的参数保持原样。

然后提交并推送，一两分钟后网站自动更新：

```
git add -A
git commit -m "加入新文章"
git push
```

双击 `index.html` 可以在本地预览。

## 大模型学习笔记和新版译文

`papers/llm-notes.html` 是学习笔记的总目录，`llm-notes-01.html` 到 `llm-notes-16.html` 是各章。它们和 FineWeb、Mixtral、YaRN、QLoRA、LLaVA、SWE-agent、SWE-Gym、V-JEPA、V-JEPA 2、Reflexion、CodeAct、τ-bench、《语言模型为什么会产生幻觉》、SWE-bench、RULER、Titans、Terminal-Bench、Absolute Zero、Minitron、思维链可监控性、向量检索的理论上限、PiSSA、GSM1k、METR 时间跨度、DreamerV3、TTT、稀疏自编码器、GraphRAG、Ragas、长度校正 AlpacaEval、SparseGPT、对比解码三十二篇译文，以及 I-JEPA、SADL 两篇精读，都由 `src/` 里的 Markdown 生成，**不要直接改 `papers/` 里的这些网页**，改完源文件重新生成（需要 Node.js）：

```
cd src
npm install          # 只需一次
node build.mjs       # 生成全部；node build.mjs 03 只生成文件名含 03 的
```

- `src/notes/`：笔记各章。`src/papers/`：论文译文和精读（开头写 `kind: read` 的是精读：论文许可证不允许发布译文，所以只用自己的话讲解），图片在 `src/papers/img/`。
- `src/demos/`：交互演示，`cNN.js` 对应第 NN 章，`jepa.js` 供四篇 JEPA 论文使用，`agents.js` 供 Reflexion、CodeAct、τ-bench 和 SWE-bench 使用，`halluc.js`、`ruler.js`、`titans.js`、`tbench.js`、`azr.js`、`prune.js`、`cotwatch.js`、`embedlimit.js`、`pissa.js`、`gsm1k.js`、`metr.js`、`dreamer.js`、`ttt.js`、`sae.js`、`graphrag.js`、`ragas.js`、`lc-alpacaeval.js`、`sparsegpt.js`、`contrastive-decoding.js` 分别供幻觉论文、RULER、Titans、Terminal-Bench、Absolute Zero、Minitron、思维链可监控性、向量检索的理论上限、PiSSA、GSM1k、METR 时间跨度、DreamerV3、TTT、稀疏自编码器、GraphRAG、Ragas、长度校正 AlpacaEval、SparseGPT 和对比解码使用。正文里写 `<div class="demo" data-demo="名字" data-title="标题"></div>` 就能插入。
- 生成时会检查公式、图片、演示和站内链接，有问题会列出来。

首页的标题、简介和标签在 `articles.js` 里改；写了 `"pin": true` 的文章固定在首页最上面（现在是学习笔记）。笔记只登记总目录一条，各章从总目录进入。

## 删一篇文章

删掉 `papers/` 里对应的文件，再删掉 `articles.js` 里对应的那一段，提交并推送。

## 说明

译文、注释与学习笔记由 Claude 生成，译文是非官方翻译，仅供学习，请以原文为准。论文及图片版权归原作者所有，如有异议请提 issue。
