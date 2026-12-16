'use strict';
// Menyusun isi artikel dari simpul Markdown. Satu fungsi per jenis blok; blok khusus dipanggil dari komponennya.
const { inline } = require('../lib/md.js');
const { inlineFigure, picture } = require('./figure.js');
const command = require('./command.js');
const success = require('./success.js');
const checklist = require('./checklist.js');
const faq = require('./faq.js');

function body(ctx, art, L, blocks, depth) {
  const I = (s) => inline(s, ctx.mdHooks.forLang(L));
  const cell = (tag, c) => '<' + tag + '>' + I(c) + '</' + tag + '>';
  const table = (b, cls, wrap) => {
    const t = '<table class="' + cls + '"><thead><tr>' + b.head.map((c) => cell('th', c)).join('') + '</tr></thead><tbody>' +
      b.rows.map((r) => '<tr>' + r.map((c) => cell('td', c)).join('') + '</tr>').join('') + '</tbody></table>';
    return '<div class="' + wrap + '">' + t + '</div>';
  };
  const list = (b) => '<' + b.type + (b.cls ? ' class="' + b.cls + '"' : '') + '>' + b.items.map((x) => { const m = /^(.*) \{#([\w-]+)\}$/.exec(x); return m ? '<li id="' + L + '-' + m[2] + '">' + I(m[1]) + '</li>' : '<li>' + I(x) + '</li>'; }).join('') + '</' + b.type + '>';
  const one = (b) => {
    switch (b.type) {
      case 'h2': case 'h3': return '<' + b.type + (b.id ? ' id="' + L + '-' + b.id + '"' : '') + '>' + I(b.text) + '</' + b.type + '>';
      case 'p': return '<p' + (b.cls ? ' class="' + b.cls + '"' : '') + '>' + I(b.text) + '</p>';
      case 'ul': case 'ol': return list(b);
      case 'code': return command.codeBlock(b.text, b.mod);
      case 'img': return depth ? '<figure>' + picture(ctx, art, b.src, b.alt, 'inline', '../') + '</figure>' : inlineFigure(ctx, art, b.src, b.alt);
      case 'table': return b.cls === 'snap' ? table(b, 'snap-t', 'snap-wrap') : table(b, 'tbl', 'tbl-wrap');
      case 'box': return box(b);
      default: throw new Error('blok tidak dikenal: ' + b.type);
    }
  };
  const box = (b) => {
    const inner = () => body(ctx, art, L, b.blocks, depth + 1);
    switch (b.name) {
      case 'quick': {
        const ol = b.blocks.find((x) => x.type === 'ol');
        const rest = b.blocks.filter((x) => x !== ol);
        return '<div class="quick">' + body(ctx, art, L, rest, depth + 1) + '<ol>' + ol.items.map((x) => '<li><span>' + I(x) + '</span></li>').join('') + '</ol></div>';
      }
      case 'prereq': return '<div class="prereq">' + inner() + '</div>';
      case 'warn': return '<div class="warn-box">' + inner() + '</div>';
      case 'diagram': return '<div class="diagram-card">' + inner() + '</div>';
      case 'success': return success(ctx.site.ui[L].success, I(b.blocks[0].text));
      case 'command': return command(b.attrs.title, b.blocks[0].text, b.blocks[0].mod);
      case 'checklist': return checklist(ctx, art, L, b.blocks[0].items);
      case 'faq': return faq(b.blocks[0].items, ctx.mdHooks.forLang(L));
      case 'tabs': {
        const tabs = b.blocks.filter((x) => x.name === 'tab');
        return '<div class="pm-toggle" role="group" aria-label="' + ctx.site.ui[L].promptLabel + '" hidden>' +
          tabs.map((t, i) => '<button type="button" class="pm-btn" data-pm="' + t.attrs.key + '" aria-pressed="' + (i === 0) + '">' + t.attrs.label + '</button>').join('') + '</div>\n' +
          tabs.map((t) => '<div data-pm-panel="' + t.attrs.key + '">\n' + body(ctx, art, L, t.blocks, depth + 1) + '\n</div>').join('\n');
      }
      default: throw new Error('kotak tidak dikenal: ' + b.name);
    }
  };
  return blocks.map(one).join('\n');
}
module.exports = body;
