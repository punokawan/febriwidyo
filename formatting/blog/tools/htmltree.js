'use strict';
// Pembaca HTML kecil untuk alat konversi dan pembanding. Bukan bagian build.
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);

function parse(html) {
  const root = { t: '#root', a: {}, c: [] };
  const stack = [root];
  let i = 0;
  const top = () => stack[stack.length - 1];
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) { top().c.push(html.slice(i)); break; }
    if (lt > i) top().c.push(html.slice(i, lt));
    if (html.startsWith('<!--', lt)) { const e = html.indexOf('-->', lt); i = e < 0 ? html.length : e + 3; continue; }
    if (html[lt + 1] === '!') { const e = html.indexOf('>', lt); i = e + 1; continue; }
    if (html[lt + 1] === '/') {
      const e = html.indexOf('>', lt);
      const name = html.slice(lt + 2, e).trim().toLowerCase();
      for (let k = stack.length - 1; k > 0; k--) if (stack[k].t === name) { stack.length = k; break; }
      i = e + 1; continue;
    }
    const m = /^<([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/.exec(html.slice(lt, lt + 20000));
    if (!m) { top().c.push('<'); i = lt + 1; continue; }
    const name = m[1].toLowerCase();
    const attrs = {};
    const re = /([^\s=\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    let am;
    const as = m[2].replace(/\/\s*$/, '');
    while ((am = re.exec(as))) attrs[am[1].toLowerCase()] = am[2] !== undefined ? am[2] : am[3] !== undefined ? am[3] : am[4] !== undefined ? am[4] : '';
    const node = { t: name, a: attrs, c: [] };
    top().c.push(node);
    i = lt + m[0].length;
    if (VOID.has(name)) continue;
    if (RAW.has(name)) {
      const e = html.toLowerCase().indexOf('</' + name, i);
      node.c.push(html.slice(i, e));
      i = html.indexOf('>', e) + 1; continue;
    }
    stack.push(node);
  }
  return root;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENT[e] !== undefined ? ENT[e] : m;
  });
}
const isEl = (n) => typeof n === 'object';
function walk(n, fn) { if (isEl(n)) { if (fn(n) !== false) n.c.forEach((x) => walk(x, fn)); } }
function find(n, pred, all) {
  const out = [];
  walk(n, (x) => { if (x !== n && pred(x)) out.push(x); });
  return all ? out : out[0];
}
const cls = (n) => (n.a.class || '').split(/\s+/).filter(Boolean);
const hasCls = (n, c) => isEl(n) && cls(n).includes(c);
const byTag = (n, t) => find(n, (x) => x.t === t, true);
const byCls = (n, c) => find(n, (x) => hasCls(x, c), true);
const byId = (n, id) => find(n, (x) => x.a.id === id);
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function escA(s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'); }
function inner(n) { return n.c.map(outer).join(''); }
function outer(n) {
  if (!isEl(n)) return n;
  const at = Object.entries(n.a).map(([k, v]) => ' ' + k + '="' + v + '"').join('');
  return VOID.has(n.t) ? '<' + n.t + at + '>' : '<' + n.t + at + '>' + inner(n) + '</' + n.t + '>';
}
// teks terlihat: tanpa script/style, tanpa elemen hidden, tanpa aria-hidden
function text(n, opt) {
  opt = opt || {};
  if (!isEl(n)) return decode(n);
  if (RAW.has(n.t) || n.t === 'svg' || n.t === 'noscript') return '';
  if (n.a.hidden !== undefined && !opt.keepHidden) return '';
  if (n.a['aria-hidden'] === 'true') return '';
  const blk = /^(p|div|li|h[1-6]|section|article|header|footer|nav|ul|ol|table|tr|pre|details|summary|figure|figcaption|aside|main|blockquote|thead|tbody|br|hr|td|th|label)$/.test(n.t);
  const s = n.c.map((x) => text(x, opt)).join('');
  return blk ? ' \n' + s + ' \n' : s;
}
module.exports = { parse, decode, isEl, walk, find, cls, hasCls, byTag, byCls, byId, esc, escA, inner, outer, text, VOID };
