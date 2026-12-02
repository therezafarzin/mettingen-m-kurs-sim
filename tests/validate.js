// Statische Inhalts- und Strukturprüfung aller Prüfungen (kein Browser nötig).
const path=require('path'),fs=require('fs');global.window={};
const root=path.join(__dirname,'..');['common','exam01','exam02','exam03','exam04','exam05'].forEach(f=>require(path.join(root,'exams',f+'.js')));
let fails=0,warns=0;const bad=(m)=>{console.log('FAIL',m);fails++},warn=m=>{console.log('WARN',m);warns++};
for(const e of Object.values(window.EXAMS)){const err=[];let pts=0;
 const cnt={tf:0,sc:0,mc:0,ct:0};
 e.q.forEach((q,i)=>{if(q.n!==i+1)err.push('num'+q.n);cnt[q.t]++;
  if(!q.e)err.push('noexpl'+q.n);
  if(q.t==='ct'){const b=(q.q.match(/\[/g)||[]).length;pts+=b;if(b!==40)err.push('blanks'+b);if(q.q.split('[').length!==q.q.split(']').length)err.push('brackets')}
  else{pts+=2;if(q.t==='tf'&&!['T','F'].includes(q.a))err.push('tfkey'+q.n);
   if(q.t==='sc'){if(!(q.a>=0&&q.a<q.o.length))err.push('key'+q.n);if(q.o.length!==3)err.push('opts'+q.n);if(new Set(q.o).size!==q.o.length)err.push('dupopt'+q.n)}
   if(q.t==='mc'){if(!q.a.length||!q.a.every(x=>x<q.o.length))err.push('mc'+q.n)}
   if((q.t==='sc'||q.t==='mc')&&q.o.some(o=>!o))err.push('emptyopt'+q.n)}});
 if(e.q.length!==31)err.push('count'+e.q.length);if(pts!==100)err.push('pts'+pts);
 if(cnt.tf!==10||cnt.ct!==1)err.push('structure '+JSON.stringify(cnt));
 // Diagramm
 if(!e.chart||!e.chart.rows||e.chart.rows.some(r=>typeof r[1]!=='number'))err.push('chart');
 // Audiodatei + Skript vorhanden, Pfad passt
 const a=path.join(root,e.audio.src);if(!fs.existsSync(a)||fs.statSync(a).size<100000)err.push('audiofile '+e.audio.src);
 const sc=path.join(root,'audio','scripts',path.basename(e.audio.src,'.m4a')+'.txt');if(!fs.existsSync(sc))err.push('audioscript');
 // C-Test: Halbierungsregel (Standard: ceil(n/2) Buchstaben bleiben)
 const ct=e.q.find(q=>q.t==='ct');const dev=[];ct.q.split(/\s+/).forEach(t=>{const m=t.match(/^([^\[]*)\[([^\]]+)\](.*)$/);if(!m)return;const pre=m[1].replace(/[„“"]/g,''),suf=m[3].replace(/[.,;:!?„“"]/g,'');if(suf)return;const n=pre.length+m[2].length;if(pre.length!==Math.ceil(n/2))dev.push(t)});
 if(['e03','e04','e05'].includes(e.id)){if(dev.length)err.push('ctest-rule '+dev.join(' '))}else if(dev.length)warn(e.id+' C-Test weicht bei '+dev.length+' Lücken von der Standardregel ab (rekonstruierter Text): '+dev.join(' '));
 console.log(e.id,e.q.length,'Fragen',pts,'Punkte',JSON.stringify(cnt),err.join(',')||'OK');if(err.length)fails++}
// Skript-Quellen: Hörfragen dürfen keine leeren Skripte haben
console.log(fails?'VALIDATE FAILS '+fails:'VALIDATE OK',warns?`(${warns} Warnungen)`:'');process.exit(fails?1:0);
