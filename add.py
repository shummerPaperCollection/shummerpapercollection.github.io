"""把一篇 HTML 加进门户（编号相同则更新那一篇）。

python add.py 文章.html --id minimax-m4 --summary "一两句话简介" --tags 大模型,强化学习
可选：--title（默认取网页自己的标题） --original 原文标题 --cover 配图 --pdf 文章.pdf
      --date 2026-12-24 --length "约 6 万字"
"""
import argparse, datetime, html, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
INDEX = ROOT / 'articles.js'
HEAD = 'window.ARTICLES = '

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument('html', type=pathlib.Path)
p.add_argument('--id', required=True)
for name in ('title', 'original', 'summary', 'tags', 'date', 'length'):
    p.add_argument('--' + name)
p.add_argument('--cover', type=pathlib.Path)
p.add_argument('--pdf', type=pathlib.Path)
a = p.parse_args()

if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', a.id) or a.id == 'home':
    sys.exit('--id 只能用小写字母、数字和连字符，例如 minimax-m4，且不能是 home')

if '<meta name="publish" content="no">' in a.html.read_text('utf8'):
    sys.exit('这篇标记为“只留本地”，不能发布')

items = json.loads(INDEX.read_text('utf8')[len(HEAD):].rstrip().rstrip(';')) if INDEX.exists() else []
old = next((x for x in items if x['id'] == a.id), {})
found = re.search(r'<title>(.*?)</title>', a.html.read_text('utf8'), re.S)
new = {
    'id': a.id,
    'title': a.title or old.get('title') or (html.unescape(found[1]).strip() if found else a.id),
    'original': a.original or old.get('original', ''),
    'summary': a.summary or old.get('summary', ''),
    'tags': [t.strip() for t in re.split('[,，]', a.tags) if t.strip()] if a.tags else old.get('tags', []),
    'date': a.date or old.get('date') or datetime.date.today().isoformat(),
    'length': a.length or old.get('length', ''),
    'file': f'papers/{a.id}.html',
    'cover': old.get('cover', ''),
    'pdf': old.get('pdf', ''),
}
datetime.date.fromisoformat(new['date'])


def put(src, rel):
    dst = ROOT / rel
    dst.parent.mkdir(exist_ok=True)
    if src.resolve() != dst:
        shutil.copyfile(src, dst)


if a.pdf:
    new['pdf'] = f'papers/{a.id}.pdf'
    put(a.pdf, new['pdf'])

# 复制网页，并在右下角加上“全部文章 / PDF”按钮
page = re.sub(r'<div id="portal-links".*?</div>\n?', '', a.html.read_text('utf8'), flags=re.S)
style = 'color:#fff;text-decoration:none;padding:9px 14px;display:inline-block'
links = f'<a href="../index.html" style="{style}">← 全部文章</a>'
if new['pdf']:
    links += f'<a href="{a.id}.pdf" style="{style};border-left:1px solid #5b6a73">PDF</a>'
bar = ('<style>@media print{#portal-links{display:none}}</style>'
       '<div id="portal-links" style="position:fixed;right:16px;bottom:16px;z-index:8;background:#1b2930;'
       f'border-radius:6px;font:14px/1.5 sans-serif;box-shadow:0 2px 8px #0005">{links}</div>\n')
page = page.replace('<style>@media print{#portal-links{display:none}}</style>', '')
end = page.lower().rfind('</body>')
page = page[:end] + bar + page[end:] if end >= 0 else page + bar
(ROOT / 'papers').mkdir(exist_ok=True)
(ROOT / new['file']).write_text(page, 'utf8', newline='\n')
if a.cover:
    new['cover'] = f'covers/{a.id}{a.cover.suffix.lower()}'
    put(a.cover, new['cover'])

items = [x for x in items if x['id'] != a.id] + [new]
items.sort(key=lambda x: x['date'], reverse=True)
INDEX.write_text(HEAD + json.dumps(items, ensure_ascii=False, indent=2) + ';\n', 'utf8', newline='\n')
print(('已更新：' if old else '已加入：') + new['title'], f'（共 {len(items)} 篇）')
