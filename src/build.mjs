// 把 src/notes/*.md（学习笔记）和 src/papers/*.md（论文译文）生成为 papers/*.html
// 用法：node build.mjs            全部
//       node build.mjs 03 mixtral 只生成编号或文件名匹配的
import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';
import container from 'markdown-it-container';
import katex from 'katex';

const HERE = import.meta.dirname, ROOT = path.dirname(HERE), OUT = path.join(ROOT, 'papers');
const read = f => fs.readFileSync(f, 'utf8');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BOX = { concept: '概念', intuition: '直觉', math: '公式拆解', example: '算一算', figure: '读图', warn: '注意', summary: '小结', quiz: '自测', note: '学习笔记', try: '动手玩' };
const problems = [];

// 样式和脚本直接取自已有译文页，保证外观一致
const base = read(path.join(OUT, 'ppo.html'));
const [katexCss, pageCss] = [...base.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]);
const pageJs = base.slice(base.lastIndexOf('<script>') + 8, base.lastIndexOf('</script>'));
const extraCss = read(path.join(HERE, 'demos', 'style.css'));

function mathPlugin(md, file) {
  const tex = (s, display) => {
    try { return katex.renderToString(s, { displayMode: display, output: 'html', throwOnError: true, strict: false }); }
    catch (e) { problems.push(`${file()}: 公式错误 ${s.slice(0, 70)} → ${e.message.slice(0, 90)}`); return `<code>${esc(s)}</code>`; }
  };
  md.inline.ruler.before('escape', 'math', (st, silent) => {
    if (st.src[st.pos] !== '$') return false;
    const dbl = st.src[st.pos + 1] === '$', d = dbl ? '$$' : '$';
    let i = st.pos + d.length;
    for (;;) { i = st.src.indexOf(d, i); if (i < 0) return false; if (st.src[i - 1] !== '\\') break; i++; }
    const body = st.src.slice(st.pos + d.length, i);
    if (!body.trim() || (!dbl && (/^\s|\s$/.test(body) || /\n\n/.test(body)))) return false;
    if (!silent) st.push('math', '', 0).content = tex(body, dbl);
    st.pos = i + d.length;
    return true;
  });
  md.block.ruler.before('fence', 'mathblock', (st, a, b, silent) => {
    const line = n => st.src.slice(st.bMarks[n] + st.tShift[n], st.eMarks[n]);
    if (!line(a).startsWith('$$')) return false;
    let n = a, buf = line(a).slice(2);
    if (buf.trimEnd().endsWith('$$') && buf.trim() !== '$$') buf = buf.trimEnd().slice(0, -2);
    else { for (n = a + 1; n < b; n++) { const l = line(n); if (l.trimEnd().endsWith('$$')) { buf += '\n' + l.trimEnd().slice(0, -2); break; } buf += '\n' + l; } if (n >= b) return false; }
    if (silent) return true;
    const t = st.push('mathblock', '', 0); t.content = tex(buf.trim(), true); t.block = true; st.line = n + 1;
    return true;
  }, { alt: ['paragraph', 'list', 'blockquote'] });
  md.renderer.rules.math = (t, i) => t[i].content;
  md.renderer.rules.mathblock = (t, i) => `<p>${t[i].content}</p>\n`;
}

const slug = s => 's-' + s.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

function render(src, file, dir) {
  const md = new MarkdownIt({ html: true, linkify: false, typographer: false });
  // 中文标点紧贴文字时，标准规则会认不出加粗的边界；把中文标点当作普通文字处理
  const S = md.inline.State.prototype, cjk = c => /[\u3000-\u303f\uff00-\uffef\u2014\u2018-\u201d\u2026]/.test(c);
  if (!S.cjkFixed) {
    const old = S.scanDelims; S.cjkFixed = true;
    S.scanDelims = function (start, split) {
      const r = old.call(this, start, split), a = this.src[start - 1] || ' ', b = this.src[start + r.length] || ' ';
      if (this.src[start] !== '*' || !(cjk(a) || cjk(b))) return r;
      return { ...r, can_open: !/\s/.test(b), can_close: !/\s/.test(a) };
    };
  }
  mathPlugin(md, () => file);
  for (const [k, tag] of Object.entries(BOX)) md.use(container, k, {
    render(tokens, i) {
      if (tokens[i].nesting < 0) return '</div>\n';
      const title = tokens[i].info.trim().slice(k.length).trim();
      return `<div class="admonition ${k === 'try' ? 'figure try' : k}">\n<p class="admonition-title"><span class="tag">${tag}</span>${md.renderInline(title)}</p>\n`;
    }
  });
  md.use(container, 'answer', { render: (t, i) => t[i].nesting > 0 ? `<details><summary>${esc(t[i].info.trim().slice(6).trim() || '参考答案（先自己想一遍）')}</summary>\n` : '</details>\n' });
  md.use(container, 'refs', { render: (t, i) => t[i].nesting > 0 ? '<div class="refs">\n' : '</div>\n' });
  const R = md.renderer.rules, heads = [], used = new Set();
  R.table_open = () => '<div class="tw"><table>\n'; R.table_close = () => '</table></div>\n';
  R.heading_open = (t, i) => {
    const html = md.renderer.renderInline(t[i + 1].children, md.options, {}), text = t[i + 1].children.filter(c => c.type !== 'math').map(c => c.content).join('');
    let id = slug(text); for (let n = 2; used.has(id); n++) id = slug(text) + '-' + n;
    used.add(id); heads.push({ level: +t[i].tag[1], id, html });
    return `<${t[i].tag} id="${id}">`;
  };
  R.image = (t, i) => {
    const s = t[i].attrGet('src'), f = path.join(dir, s), ext = path.extname(f).slice(1).replace('jpg', 'jpeg').replace('svg', 'svg+xml');
    if (!fs.existsSync(f)) { problems.push(`${file}: 缺图 ${s}`); return ''; }
    return `<img alt="${esc(t[i].content)}" src="data:image/${ext};base64,${fs.readFileSync(f).toString('base64')}">`;
  };
  src = src.replace(/\[\[p\.(\d+)\]\]/g, '<span class="pg">原文 p.$1</span>');
  let html = md.render(src);
  // 单独成段的图片变成 figure；其后以“图注：”开头的段落变成 figcaption
  html = html.replace(/<p>(<img [^>]+>)<\/p>\s*(?:<p>图注：([\s\S]*?)<\/p>)?/g, (_, img, cap) => `<figure>${img}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`);
  const plain = html.replace(/<(pre|code|svg)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '');
  for (const m of plain.matchAll(/.{0,14}(?:\*\*|:::).{0,14}/g)) problems.push(`${file}: 残留的标记 ${m[0]}`);
  return { html, heads };
}

function toc(heads) {
  let out = '', depth = 0;
  for (const h of heads.filter(h => h.level <= 3)) {
    while (depth < h.level) { out += '<ul>'; depth++; }
    while (depth > h.level) { out += '</ul>'; depth--; }
    out += `<li class="l${h.level}"><a href="#${h.id}">${h.html}</a></li>`;
  }
  while (depth-- > 0) out += '</ul>';
  return out;
}

function meta(f) {
  const t = read(f), m = t.match(/^---\n([\s\S]*?)\n---\n/);
  const o = Object.fromEntries((m?.[1] || '').split('\n').filter(Boolean).map(l => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
  return { ...o, body: t.slice(m?.[0].length || 0), file: f };
}

const list = d => fs.existsSync(path.join(HERE, d)) ? fs.readdirSync(path.join(HERE, d)).filter(f => f.endsWith('.md')).sort().map(f => path.join(HERE, d, f)) : [];
const notes = list('notes').map(meta), papers = list('papers').map(meta);
const noteFile = n => n.id + '.html';
const btn = 'color:#fff;text-decoration:none;padding:9px 14px;display:inline-block';

function page(m, isNote) {
  const plain = isNote || m.kind === 'read', name = path.basename(m.file), { html, heads } = render(m.body, name, path.dirname(m.file));
  const demos = [...new Set([...html.matchAll(/data-demo="([\w-]+)"/g)].map(x => x[1]))];
  let js = pageJs.replace("p?'显示注释':'只看译文'", plain ? "p?'显示方框':'只看正文'" : "p?'显示注释':'只看译文'");
  // 屏幕窄、公式长时，编号会压在公式上：把编号移到公式下面一行
  if (html.includes('class="tag"') && html.includes('katex-display')) js += `\n;(()=>{const D=[...document.querySelectorAll('.katex-display')].map(d=>[d,d.querySelector('.katex-html>.tag')]).filter(x=>x[1]),fit=()=>{for(const[d]of D)d.classList.remove('low');const L=D.map(([d,t])=>d.offsetWidth&&Math.max(...[...t.parentNode.children].filter(b=>b!==t).map(b=>b.getBoundingClientRect().right))>t.getBoundingClientRect().left-4);D.forEach(([d],i)=>d.classList.toggle('low',!!L[i]))};let w=innerWidth;fit();document.fonts&&document.fonts.ready.then(fit);addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;fit()}});document.addEventListener('toggle',fit,true)})();`;
  if (demos.length) {
    const all = fs.readdirSync(path.join(HERE, 'demos')).filter(f => f.endsWith('.js') && f !== 'core.js').map(f => read(path.join(HERE, 'demos', f)));
    const need = all.filter(s => demos.some(d => s.includes(`DEMO['${d}']`)));
    for (const d of demos) if (!all.some(s => s.includes(`DEMO['${d}']`))) problems.push(`${name}: 没有演示 ${d}`);
    js += `\n;(()=>{${read(path.join(HERE, 'demos', 'core.js'))}\n${need.join('\n')}\nrunDemos();})();`;
  }
  let partNav = '', foot = '';
  if (isNote) {
    const i = notes.indexOf(m), cell = (n, l) => n ? `<a href="${noteFile(n)}"><small>${l}</small>${esc(n.short)}</a>` : '<span></span>';
    partNav = `<details class="parts"${i ? '' : ' open'}><summary>全部章节</summary><ul>${notes.map(n => `<li class="l2"><a${n === m ? ' class="here"' : ''} href="${noteFile(n)}">${esc(n.short)}</a></li>`).join('')}</ul></details>`;
    foot = `<div class="pager">${cell(notes[i - 1], '上一章')}${cell(notes[i + 1], '下一章')}</div>`;
  }
  const bar = `<a href="../index.html" style="${btn}">← 全部文章</a>` + (isNote && m !== notes[0] ? `<a href="${noteFile(notes[0])}" style="${btn};border-left:1px solid #5b6a73">笔记目录</a>` : '') + (m.pdf ? `<a href="${m.id}.pdf" style="${btn};border-left:1px solid #5b6a73">PDF</a>` : '');
  const out = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(m.title)}</title>
<style>${katexCss}</style>
<style>${pageCss}${extraCss}</style>
</head>
<body>
<button id="menu">目录</button>
<nav>
<div class="ctl"><button id="tn">${plain ? '只看正文' : '只看译文'}</button><button id="th">深色</button></div>
${partNav}${toc(heads)}
</nav>
<main><article>
${html}${foot}
</article></main>
<div id="zoom"><img alt=""></div>
<script>${js}</script>
<style>@media print{#portal-links{display:none}}</style><div id="portal-links" style="position:fixed;right:16px;bottom:16px;z-index:8;background:#1b2930;border-radius:6px;font:14px/1.5 sans-serif;box-shadow:0 2px 8px #0005">${bar}</div>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, m.id + '.html'), out);
  const zh = (m.body.replace(/<script[\s\S]*?<\/script>/g, '').match(/[\u4e00-\u9fff]/g) || []).length;
  console.log(`${m.id}.html  ${(out.length / 1024).toFixed(0)} KB  汉字 ${zh}  演示 ${demos.length}`);
  return zh;
}

const pick = process.argv.slice(2), want = m => !pick.length || pick.some(p => path.basename(m.file).includes(p));
let total = 0;
for (const n of notes) if (want(n)) total += page(n, true);
for (const p of papers) if (want(p)) page(p, false);
if (!pick.length) console.log('笔记合计汉字', total);

// 检查站内链接
const ids = new Map(), idsOf = f => { if (!ids.has(f)) ids.set(f, fs.existsSync(path.join(OUT, f)) ? new Set([...read(path.join(OUT, f)).matchAll(/ id="([^"]+)"/g)].map(x => x[1])) : null); return ids.get(f); };
for (const m of [...notes, ...papers].filter(want)) {
  const f = m.id + '.html';
  for (const [, href] of read(path.join(OUT, f)).matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|\.\.\/)/.test(href) || href.endsWith('.pdf')) continue;
    const [p, h] = href.split('#'), set = idsOf(p || f);
    if (!set) problems.push(`${f}: 链接的页面不存在 ${p}`);
    else if (h && !set.has(decodeURIComponent(h))) problems.push(`${f}: 链接的位置不存在 ${href}`);
  }
}
if (problems.length) { console.log(`\n${problems.length} 个问题：`); for (const p of [...new Set(problems)].slice(0, 60)) console.log(' -', p); process.exitCode = 1; }
