// Bandingkan head hasil build vs live: elemen meta/link/title (tanpa urutan/indentasi) dan teks tampak (strip tag).
const fs=require('fs'),path=require('path');
const R=process.argv[2];
const head=(h)=>h.slice(0,h.indexOf('</head>'));
const tags=(h)=>{const o=[];h=h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,(m)=>{o.push(m.slice(0,m.indexOf('>')+1)+' len='+m.length);return '';});
  return o.concat(h.match(/<(meta|link|title)\b[^>]*>(?:[^<]*<\/title>)?/g)||[]).map(s=>s.replace(/\s+/g,' ').trim()).sort();};
const text=(h)=>h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
let bad=0;
for(const f of process.argv.slice(3)){
  const a=fs.readFileSync(path.join('out',f),'utf8'),b=fs.readFileSync(path.join(R,f),'utf8');
  const ta=tags(head(a)),tb=tags(head(b));
  const miss=tb.filter(x=>!ta.includes(x)),extra=ta.filter(x=>!tb.includes(x));
  const bodyEq=a.slice(a.indexOf('</head>'))===b.slice(b.indexOf('</head>'));
  const txtEq=text(a)===text(b);
  console.log(`${f}: body ${bodyEq?'identik':'BEDA'}, teks tampak ${txtEq?'selisih 0':'BEDA'}, head hilang ${miss.length}, head lebih ${extra.length}`);
  miss.forEach(x=>console.log('   live saja: '+x.slice(0,140)));extra.forEach(x=>console.log('   out saja : '+x.slice(0,140)));
}
