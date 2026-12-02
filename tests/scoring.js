// Headless scoring test: loads the engine from index.html with DOM stubs and checks every exam.
const fs=require('fs'),path=require('path');
global.window={};['common','exam01','exam02','exam03','exam04','exam05'].forEach(f=>require(path.join(__dirname,'..','exams',f+'.js')));
const els={};global.document={querySelector:s=>els[s]||(els[s]={style:{}}),activeElement:null,querySelectorAll:()=>[]};
global.localStorage={getItem:()=>null,setItem(){},removeItem(){}};global.addEventListener=()=>{};global.setInterval=()=>{};global.location={hash:''};global.confirm=()=>true;global.scrollTo=()=>{};
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*)<\/script>/)[1].replace(/addEventListener\('hashchange'[\s\S]*$/,'');
let fails=0;
eval(js+`
for(const id of Object.keys(EX)){E=EX[id];Q=E.q;S=fresh();
 Q.forEach(q=>{S.ans[q.n]=q.t==='tf'||q.t==='sc'?q.a:q.t==='mc'?[...q.a]:blanks(q)});
 const full=Q.reduce((s,q)=>s+got(q),0);
 S.ans={};const empty=Q.reduce((s,q)=>s+got(q),0);
 const mc=Q.find(q=>q.t==='mc');S.ans[mc.n]=[mc.a[0]];const half=got(mc);
 const wrong=Q.find(q=>q.t==='mc');S.ans[wrong.n]=[0,1,2];
 const ok=full===100&&empty===0&&Math.abs(half-2/mc.a.length)<1e-9;
 console.log(ok?'PASS':'FAIL',id,'full',full,'empty',empty,'partial mc',half.toFixed(2));if(!ok)fails++}
S.done=true;render();console.log(els['#m'].innerHTML.includes('Ergebnis')?'PASS results render':'FAIL results');
`);process.exit(fails?1:0);
