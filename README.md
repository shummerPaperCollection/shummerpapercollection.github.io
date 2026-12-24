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

## 删一篇文章

删掉 `papers/` 里对应的文件，再删掉 `articles.js` 里对应的那一段，提交并推送。

## 说明

译文与注释由 Claude 生成，是非官方翻译，仅供学习，请以原文为准。论文及图片版权归原作者所有，如有异议请提 issue。
