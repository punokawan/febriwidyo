// node tools/chardiff.js a b : tampilkan selisih karakter pertama tiap baris yang beda
const fs=require('fs');const A=fs.readFileSync(process.argv[2],'utf8').split('\n'),B=fs.readFileSync(process.argv[3],'utf8').split('\n');
let shown=0;for(let i=0;i<Math.max(A.length,B.length)&&shown<(+process.argv[4]||6);i++){const a=A[i]||'',b=B[i]||'';if(a===b)continue;let k=0;while(k<a.length&&a[k]===b[k])k++;let ea=a.length,eb=b.length;while(ea>k&&eb>k&&a[ea-1]===b[eb-1]){ea--;eb--;}
console.log('L'+(i+1)+' out: '+JSON.stringify(a.slice(Math.max(0,k-30),ea+10)).slice(0,260));console.log('L'+(i+1)+' live: '+JSON.stringify(b.slice(Math.max(0,k-30),eb+10)).slice(0,260));shown++;}
