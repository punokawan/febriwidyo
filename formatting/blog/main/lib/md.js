'use strict';
// Parser Markdown kecil: hanya subset yang dipakai blog ini. Tanpa dependensi.
// Hasil: { front: {kunci: nilai}, blocks: [simpul] }

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escAttr(s) { return esc(s).replace(/"/g, '&quot;'); }

// teks sebaris: `kode`, **tebal**, *miring*, [teks](tautan), pelepas \
function inline(src, hooks) {
  const link = (hooks && hooks.link) || ((u) => u);
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '\\' && i + 1 < src.length) { out += esc(src[i + 1]); i += 2; continue; }
    if (c === '^' && src[i + 1] === '[') {
      const e = src.indexOf(']', i + 2);
      if (e > 0) { const r = src.slice(i + 2, e); const bar = r.indexOf('|'); const txt = bar < 0 ? r : r.slice(0, bar); const ref = bar < 0 ? r : r.slice(bar + 1); out += '<sup class="cite"><a href="' + link('#' + ref) + '">' + esc(txt) + '</a></sup>'; i = e + 1; continue; }
    }
    if (c === '~' && src[i + 1] === '[') {
      const e = src.indexOf(']', i + 2);
      if (e > 0) { const t = src.slice(i + 2, e); out += '<a class="src-ref" href="' + link('#src-' + t) + '">[' + esc(t) + ']</a>'; i = e + 1; continue; }
    }
    if (c === '`') {
      const e = src.indexOf('`', i + 1);
      if (e > 0) { out += '<code>' + esc(src.slice(i + 1, e)) + '</code>'; i = e + 1; continue; }
    }
    if (c === '*' && src[i + 1] === '*') {
      const e = closeAt(src, '**', i + 2);
      if (e > 0) { out += '<strong>' + inline(src.slice(i + 2, e), hooks) + '</strong>'; i = e + 2; continue; }
    }
    if (c === '*') {
      const e = closeAt(src, '*', i + 1);
      if (e > 0) { out += '<em>' + inline(src.slice(i + 1, e), hooks) + '</em>'; i = e + 1; continue; }
    }
    if (c === '[') {
      const m = /^\[((?:\\.|[^\]\\])*)\]\(([^)\s]+)\)/.exec(src.slice(i));
      if (m) {
        const u = link(m[2]);
        const ext = /^https?:/.test(u) ? ' rel="noopener"' : '';
        out += '<a href="' + escAttr(u) + '"' + ext + '>' + inline(m[1], hooks) + '</a>';
        i += m[0].length; continue;
      }
    }
    out += esc(c);
    i++;
  }
  return out;
}
// cari penutup yang tidak terlepas dan tidak di dalam `kode`
function closeAt(s, mark, from) {
  for (let i = from; i < s.length; i++) {
    if (s[i] === '\\') { i++; continue; }
    if (s[i] === '`') { const e = s.indexOf('`', i + 1); if (e > 0) { i = e; continue; } }
    if (s.startsWith(mark, i) && i > from) return i;
  }
  return -1;
}
// teks polos dari penanda sebaris (untuk JSON-LD)
function plain(src) {
  return src.replace(/\\(.)/g, '$1').replace(/`([^`]*)`/g, '$1').replace(/\*\*/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
}

function splitFront(text) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!m) return { front: {}, rest: text };
  const front = {};
  for (const line of m[1].split('\n')) {
    const k = /^([A-Za-z][\w]*):\s?(.*)$/.exec(line);
    if (k) front[k[1]] = k[2];
  }
  return { front, rest: text.slice(m[0].length) };
}

function parseAttrs(s) {
  const a = {};
  const re = /(\w+)(?:="([^"]*)")?/g;
  let m;
  while ((m = re.exec(s))) a[m[1]] = m[2] === undefined ? true : m[2];
  return a;
}

function parseBlocks(lines) {
  const out = [];
  let i = 0;
  let attr = null;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = /^\{\.([\w-]+)\}$/.exec(line))) { attr = m[1]; i++; continue; }
    const take = (node) => { if (attr) { node.cls = attr; attr = null; } out.push(node); };
    if ((m = /^:::(\w+)\s*(.*)$/.exec(line))) {
      let depth = 1;
      let j = i + 1;
      for (; j < lines.length; j++) {
        if (/^:::\w/.test(lines[j])) depth++;
        else if (lines[j] === ':::' && --depth === 0) break;
      }
      if (j >= lines.length) throw new Error('blok ::: tanpa penutup: ' + line);
      take({ type: 'box', name: m[1], attrs: parseAttrs(m[2]), rest: m[2], blocks: parseBlocks(lines.slice(i + 1, j)) });
      i = j + 1; continue;
    }
    if ((m = /^```(\w*)$/.exec(line))) {
      let j = i + 1;
      while (j < lines.length && lines[j] !== '```') j++;
      take({ type: 'code', mod: m[1], text: lines.slice(i + 1, j).join('\n') });
      i = j + 1; continue;
    }
    if ((m = /^(#{2,4}) (.*?)(?: \{#([\w-]+)( notoc)?\})?$/.exec(line))) {
      take({ type: 'h' + m[1].length, text: m[2], id: m[3] || '', notoc: !!m[4] });
      i++; continue;
    }
    if ((m = /^!\[(.*)\]\(([^)]+)\)$/.exec(line))) {
      take({ type: 'img', alt: m[1], src: m[2] });
      i++; continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) { rows.push(splitRow(lines[i])); i++; }
      take({ type: 'table', head: rows[0], rows: rows.slice(2) });
      continue;
    }
    if (/^- /.test(line) || /^\d+\. /.test(line)) {
      const ordered = /^\d/.test(line);
      const items = [];
      const re = ordered ? /^\d+\. (.*)$/ : /^- (.*)$/;
      while (i < lines.length && (m = re.exec(lines[i]))) { items.push(m[1]); i++; }
      take({ type: ordered ? 'ol' : 'ul', items });
      continue;
    }
    if (line.startsWith('? ')) {
      const qa = [];
      while (i < lines.length && lines[i].startsWith('? ')) {
        const q = lines[i].slice(2);
        i++;
        const buf = [];
        while (i < lines.length && !lines[i].startsWith('? ')) { buf.push(lines[i]); i++; }
        qa.push({ q, a: buf.join('\n').trim() });
      }
      take({ type: 'qa', items: qa });
      continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(:::|```|#{2,4} |!\[|\||- |\d+\. |\? |\{\.)/.test(lines[i])) { buf.push(lines[i]); i++; }
    if (!buf.length) throw new Error('baris tidak dikenali: ' + line);
    take({ type: 'p', text: buf.join(' ') });
  }
  return out;
}
function splitRow(line) {
  const cells = [];
  let cur = '';
  const body = line.replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < body.length; i++) {
    if (body[i] === '\\' && body[i + 1] === '|') { cur += '|'; i++; continue; }
    if (body[i] === '\\') { cur += body[i] + (body[i + 1] || ''); i++; continue; }
    if (body[i] === '|') { cells.push(cur.trim()); cur = ''; continue; }
    cur += body[i];
  }
  cells.push(cur.trim());
  return cells;
}

function parse(text) {
  const { front, rest } = splitFront(text.replace(/\r/g, ''));
  return { front, blocks: parseBlocks(rest.split('\n')) };
}

module.exports = { parse, inline, plain, esc, escAttr };
