// 把 posts/ 資料夾裡的 Markdown 文章轉成網站讀的 posts.js
// GitHub 每次收到新的 commit 都會自動跑這支程式，平常不用手動執行
// 想在自己電腦預覽：npm install 之後執行 npm run build
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { Marked, Renderer } from 'marked';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const POSTS_DIR = path.join(ROOT, 'posts');
const OUT = path.join(ROOT, 'posts.js');
const EN_SPLIT = /^[ \t]*<!--\s*(en|english)\s*-->[ \t]*$/im;

function walk(dir) {
  let out = [];
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith('_') || name.startsWith('.')) continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) out = out.concat(walk(p));
    else if (/\.(md|markdown)$/i.test(name) && !/^readme\.md$/i.test(name)) out.push(p);
  }
  return out;
}

function ymd(d) {
  if (d instanceof Date && !isNaN(d)) return d.toISOString().slice(0, 10);
  const m = String(d || '').match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
}

function gitDate(file) {
  try {
    const out = execFileSync('git', ['log', '--diff-filter=A', '--follow', '--format=%as', '--', file], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n');
    return out[out.length - 1] || '';
  } catch { return ''; }
}

function splitFrontMatter(src, file) {
  const m = src.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  if (!m) return [{}, src];
  try { return [yaml.load(m[1]) || {}, src.slice(m[0].length)]; }
  catch (e) { console.warn(`⚠ ${file} 開頭的設定格式有誤，先略過設定：${e.message}`); return [{}, src.slice(m[0].length)]; }
}

function takeTitle(md) {
  const m = md.match(/^\s*#[ \t]+(.+?)[ \t]*#*[ \t]*(\r?\n|$)/);
  return m ? [m[1].trim(), md.slice(m[0].length)] : ['', md];
}

// HackMD 特有語法轉成一般 HTML
function hackmd(md) {
  const fence = [];
  md = md.replace(/^(```|~~~)[\s\S]*?^\1[ \t]*$/gm, b => { fence.push(b); return `\u0000F${fence.length - 1}\u0000`; });
  md = md.replace(/^[ \t]*\[(toc|\[toc\])\][ \t]*$/gim, '');
  md = md.replace(/^:::[ \t]*(info|success|warning|danger|spoiler)([^\n]*)\n([\s\S]*?)^:::[ \t]*$/gm, (m, type, rest, inner) => {
    if (type === 'spoiler') return `<details>\n<summary>${rest.trim() || '展開'}</summary>\n\n${inner}\n</details>`;
    return `<div class="callout ${type}">\n\n${inner}\n</div>`;
  });
  md = md.replace(/\{%\s*youtube\s+([\w-]{6,})\s*%\}/gi, (m, id) =>
    `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube" loading="lazy" allowfullscreen></iframe></div>`);
  md = md.replace(/\{%[^%]*%\}/g, '');
  return md.replace(/\u0000F(\d+)\u0000/g, (m, i) => fence[+i]);
}

function slugify(s) {
  return String(s).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function plain(html) {
  return html.replace(/<pre[\s\S]*?<\/pre>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
}

function excerpt(html) {
  const first = (html.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || html;
  const t = plain(first);
  return t.length > 90 ? t.slice(0, 88) + '…' : t;
}

function renderer(fileDir) {
  const rel = href => {
    if (!href || /^([a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) return href;
    const abs = path.resolve(fileDir, decodeURI(href));
    return path.relative(ROOT, abs).split(path.sep).map(encodeURIComponent).join('/');
  };
  const marked = new Marked({ gfm: true, breaks: true });
  marked.use({
    walkTokens(t) {
      if (t.type === 'heading') t.depth = Math.min(6, t.depth + 1);
      if (t.type === 'image' || t.type === 'link') t.href = rel(t.href);
    },
    renderer: {
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const ext = /^https?:/i.test(href);
        return `<a href="${href}"${title ? ` title="${title}"` : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      },
      image({ href, title, text }) {
        return `<img src="${href}" alt="${text || ''}"${title ? ` title="${title}"` : ''} loading="lazy">`;
      },
      table(token) {
        return '<div class="table-wrap">' + Renderer.prototype.table.call(this, token) + '</div>';
      }
    }
  });
  return md => marked.parse(hackmd(md));
}

const files = walk(POSTS_DIR);
const seen = new Set();
const posts = [];
for (const file of files) {
  const relFile = path.relative(ROOT, file);
  const [fm, rest] = splitFrontMatter(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), relFile);
  if (fm.draft === true || fm.published === false) { console.log(`· 草稿，略過：${relFile}`); continue; }

  const parts = rest.split(EN_SPLIT);
  let zhMd = parts[0], enMd = parts.length > 1 ? parts.slice(2).join('\n') : '';
  let zhTitle, enTitle;
  [zhTitle, zhMd] = takeTitle(zhMd);
  if (enMd) [enTitle, enMd] = takeTitle(enMd);

  const stem = path.basename(file).replace(/\.(md|markdown)$/i, '');
  const date = ymd(fm.date) || ymd(stem.match(/^\d{4}-\d{1,2}-\d{1,2}/)?.[0]) || gitDate(file) || ymd(fs.statSync(file).mtime);
  const bare = stem.replace(/^\d{4}-\d{1,2}-\d{1,2}[-_ ]*/, '').replace(/\s+[0-9a-f]{32}$/i, '');
  let id = slugify(fm.id || fm.slug || bare);
  if (!id || (!fm.id && !fm.slug && /[^\x00-\x7f]/.test(bare) && id.length < 4)) id = 'p-' + crypto.createHash('sha1').update(relFile).digest('hex').slice(0, 8);
  while (seen.has(id)) id += '-2';
  seen.add(id);

  const render = renderer(path.dirname(file));
  const zhHtml = render(zhMd);
  const enHtml = enMd.trim() ? render(enMd) : '';
  const title = fm.title || zhTitle || bare;
  const titleEn = fm.title_en || enTitle || '';
  const sum = fm.description || fm.summary || excerpt(zhHtml);
  const sumEn = fm.description_en || fm.summary_en || (enHtml ? excerpt(enHtml) : '');
  let tags = fm.tags || [];
  if (typeof tags === 'string') tags = tags.split(/[,，]/);
  tags = tags.map(t => String(t).trim()).filter(Boolean);

  const both = (zh, en) => (en ? { zh: String(zh), en: String(en) } : String(zh));
  const post = { id, date, tags, title: both(title, titleEn), summary: both(sum, sumEn), html: both(zhHtml, enHtml) };
  if (fm.cover || fm.image) post.cover = renderer(path.dirname(file))(`![](${fm.cover || fm.image})`).match(/src="([^"]*)"/)?.[1];
  posts.push(post);
  console.log(`✓ ${date}  ${id}  ${typeof post.title === 'string' ? post.title : post.title.zh}`);
}

posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
const json = JSON.stringify(posts, null, 1).replace(/<\//g, '<\\/');
fs.writeFileSync(OUT, `/* 這個檔案是自動產生的，請不要直接修改\n   要新增或修改文章，請改 posts/ 資料夾裡的 .md 檔 */\nwindow.POSTS = ${json};\n`);
console.log(`\n共 ${posts.length} 篇文章，已寫入 posts.js`);
