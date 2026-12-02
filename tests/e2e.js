// Browser-Test (Playwright/Chromium) gegen den echten Range-fähigen Server tools/serve.py.
const {chromium}=(()=>{try{return require('playwright')}catch(e){return require('/opt/npm-tools/node_modules/playwright')}})();
const {spawn}=require('child_process'),path=require('path'),fs=require('fs');
const ROOT=path.join(__dirname,'..'),PORT=8700+Math.floor(Math.random()*200),BASE=`http://127.0.0.1:${PORT}/index.html`;
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const os=require('os'),{execFileSync}=require('child_process');const WAV=path.join(os.tmpdir(),'mt-e01-test.wav');
try{execFileSync('ffmpeg',['-v','error','-y','-t','40','-i',path.join(ROOT,'audio','exam01.m4a'),WAV])}catch(e){try{fs.unlinkSync(WAV)}catch(_){}}
(async()=>{
 const srv=spawn('python3',[path.join(ROOT,'tools','serve.py'),String(PORT)],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1000));
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|MEDIA_ELEMENT_ERROR|net::ERR/.test(m.text()))errs.push(m.text())});p.on('dialog',d=>d.accept());
 // ---- Pfade / Dateien
 const req=await ctx.request;let allOk=true;
 for(const u of ['index.html','exams/common.js',...[1,2,3,4,5].flatMap(n=>['exams/exam0'+n+'.js','audio/exam0'+n+'.m4a'])]){const r=await req.get(`http://127.0.0.1:${PORT}/${u}`);if(r.status()!==200){allOk=false;console.log('  404?',u,r.status())}}
 ok(allOk,'alle 11 Skripte/Audiodateien per HTTP erreichbar (200)');
 const rr=await req.get(`http://127.0.0.1:${PORT}/audio/exam03.m4a`,{headers:{Range:'bytes=0-99'}});ok(rr.status()===206,'HTTP-Range (206) für Audio funktioniert');
 await p.goto(BASE);ok(await p.locator('.card').count()===5,'Startseite zeigt 5 Prüfungen');
 const codec=await p.evaluate(()=>document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"'));console.log('INFO canPlayType(AAC) in diesem Chromium: "'+codec+'"');
 // ---- alle fünf Prüfungen komplett durchspielen (richtig / falsch / leer)
 async function answerAll(id,mode){ // mode: 'right' | 'wrong'
  const qs=await p.evaluate(id=>window.EXAMS[id].q.map(q=>({n:q.n,t:q.t,a:q.a,len:(q.o||[]).length,blanks:q.t==='ct'?[...q.q.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]):null})),id);
  for(let i=0;i<qs.length;i++){const q=qs[i];await p.click(`.nav button >> nth=${i}`);
   if(q.t==='tf'){const want=(mode==='right')?q.a:(q.a==='T'?'F':'T');await p.click(`.body label >> nth=${want==='T'?0:1}`)}
   else if(q.t==='sc'){const w=mode==='right'?q.a:(q.a+1)%q.len;await p.click(`.body label >> nth=${w}`)}
   else if(q.t==='mc'){const set=mode==='right'?q.a:[...Array(q.len).keys()].filter(x=>!q.a.includes(x));for(const k of set)await p.click(`.body label >> nth=${k}`)}
   else{const ins=p.locator('.ct input');for(let k=0;k<q.blanks.length;k++)await ins.nth(k).fill(mode==='right'?q.blanks[k]:'zzz')}}}
 for(const id of ['e01','e02','e03','e04','e05']){
  for(const mode of ['right','wrong']){
   await p.goto(BASE+'#'+id);await p.evaluate(()=>localStorage.clear());await p.reload();
   await p.click('button:has-text("Prüfungsmodus")');await answerAll(id,mode);
   if(mode==='right')ok((await p.locator('.nav .a').count())===31,`${id}/${mode}: alle 31 Fragen als beantwortet markiert`);
   await p.click('#sb');const t=await p.textContent('#m');const m=t.match(/(\d+\.\d) \/ (\d+)/);
   const expect=mode==='right'?'100.0':'0.0';ok(m&&m[1]===expect&&m[2]==='100',`${id}/${mode}: Ergebnis ${m&&m[1]}/${m&&m[2]} (erwartet ${expect}/100)`);
  }}
 // Leer abgeben
 await p.goto(BASE+'#e03');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Prüfungsmodus")');await p.click('#sb');ok((await p.textContent('#m')).includes('0.0 / 100'),'e03: leere Abgabe = 0.0 / 100');
 // ---- Detailtests auf e02
 await p.goto(BASE+'#e02');await p.evaluate(()=>localStorage.clear());await p.reload();
 ok((await p.textContent('#ti')).includes('Prüfung 2'),'Routing #e02');
 await p.click('button:has-text("Prüfungsmodus")');
 const t1=await p.textContent('#tm');ok(/⏱ \d\d:\d\d/.test(t1),'Timer sichtbar: '+t1);await p.waitForTimeout(2100);const t2=await p.textContent('#tm');ok(t1!==t2,'Timer zählt herunter: '+t2);
 ok(await p.locator('.chart').count()===1,'Diagramm bei Frage 1');await p.click('.chart');ok(await p.locator('#ov').isVisible(),'Zoom öffnet');await p.keyboard.press('Escape');ok(!(await p.locator('#ov').isVisible()),'Zoom schließt per Escape');
 await p.click('.chart button.lk');ok(await p.locator('#ov').isVisible(),'Zoom per Button');await p.click('#ov .cl');ok(!(await p.locator('#ov').isVisible()),'Zoom schließt per Schließen-Button');
 await p.click('label:has-text("True") >> nth=0');ok(await p.locator('.info:has-text("Answered")').count()===1,'Q1 beantwortet');
 await p.click('text=Flag question');ok((await p.textContent('.info')).includes('Remove flag'),'Markieren');ok(await p.locator('.nav .f').count()===1,'Markierung in Navigation');
 await p.click('text=Weiter');ok((await p.textContent('.info')).includes('Question 2'),'Weiter');await p.click('text=Zurück');ok((await p.textContent('.info')).includes('Question 1'),'Zurück');await p.click('text=Weiter');
 await p.reload();ok((await p.textContent('.info')).includes('Question 2'),'Refresh: Position bleibt');
 await p.click('.nav button >> nth=0');ok(await p.locator('input[type=radio]:checked').count()===1,'Refresh: Antwort bleibt');ok(await p.locator('.nav .f').count()===1,'Refresh: Markierung bleibt');
 await p.click('.nav button >> nth=20');ok(await p.locator('.ct input').count()===40,'C-Test: 40 Eingabefelder');
 const ins=p.locator('.ct input');await ins.nth(0).fill('nd');await ins.nth(1).fill('LICHER');await p.reload();ok(await p.locator('.ct input').nth(1).inputValue()==='LICHER','C-Test-Eingabe bleibt nach Refresh');
 // Mehrfachauswahl + Abwahl
 await p.click('.nav button >> nth=25');await p.click('.body label >> nth=0');await p.click('.body label >> nth=1');ok(await p.locator('input[type=checkbox]:checked').count()===2,'Mehrfachauswahl wählt 2');await p.click('.body label >> nth=1');ok(await p.locator('input[type=checkbox]:checked').count()===1,'Abwahl funktioniert');
 // Einzelwahl: Auswahl löschen
 await p.click('.nav button >> nth=10');await p.click('.body label >> nth=0');await p.click('text=Clear my choice');ok(await p.locator('input[type=radio]:checked').count()===0,'„Clear my choice“ funktioniert');
 // ---- Audio: fehlt -> Fehlermeldung
 // ---- Audio fehlt -> Fehlermeldung (frische Prüfung, damit das Audio-Element neu entsteht)
 await p.route('**/audio/exam04.m4a',r=>r.fulfill({status:404,body:'nope'}));await p.goto(BASE+'#e04');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Trainingsmodus")');await p.click('.nav button >> nth=21');await p.waitForTimeout(1000);
 ok((await p.textContent('#am')).includes('⚠'),'Fehlende Audiodatei (404): Fehlermeldung sichtbar: '+(await p.textContent('#am')).slice(0,60));await p.unroute('**/audio/exam04.m4a');
 await p.goto(BASE+'#e02');await p.reload();await p.click('button:has-text("Prüfungsmodus")');
 // ---- Auto-Submit
 await p.evaluate(()=>{const s=JSON.parse(localStorage.mt_e02);s.end=Date.now()-1000;localStorage.mt_e02=JSON.stringify(s)});await p.reload();await p.waitForTimeout(1500);
 ok((await p.textContent('#m')).includes('Ergebnis'),'Auto-Submit nach Zeitablauf');ok(/kein offizielles/i.test(await p.textContent('#m')),'Hinweis „kein offizielles Ergebnis“');
 await p.reload();ok((await p.textContent('#m')).includes('Ergebnis'),'Ergebnis bleibt nach Refresh');
 // Wiederholung + Training
 await p.click('button:has-text("Wiederholungsmodus")');ok((await p.textContent('#ti')).includes('Trainingsmodus'),'Wiederholungsmodus öffnet');
 await p.click('button:has-text("Prüfen")');ok(await p.locator('.ex').count()===1,'Training zeigt Lösung/Erklärung');
 // Neustart-Button
 await p.goto(BASE+'#e02');await p.reload();await p.click('#sb');await p.click('button:has-text("Neu starten")');ok(await p.locator('button:has-text("Prüfungsmodus")').count()===1,'„Neu starten“ setzt zurück');
 // Trainingsmodus e01
 await p.goto(BASE+'#e01');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Trainingsmodus")');await p.click('label:has-text("False") >> nth=0');await p.click('button:has-text("Prüfen")');ok(await p.locator('label.ok').count()>=1,'Training hebt richtige Antwort hervor');
 // ---- Audio-Verhalten (Engine): Antwort-URL wird mit einem aus exam01.m4a erzeugten WAV bedient (braucht ffmpeg)
 if(!fs.existsSync(WAV)){console.log('NOT TESTED Audio-Persistenz: ffmpeg nicht gefunden')}else{
 await p.route('**/audio/exam01.m4a',r=>r.fulfill({status:200,contentType:'audio/wav',body:fs.readFileSync(WAV)}));
 await p.goto(BASE+'#e01');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Trainingsmodus")');await p.click('.nav button >> nth=21');
 ok(await p.locator('#aus audio').count()===1,'Audio-Element im Hörverstehen-Abschnitt');
 await p.evaluate(()=>{window.__a=document.querySelector('#au');window.__a.dataset.mark='x'});await p.evaluate(()=>document.querySelector('#au').play());await p.waitForTimeout(1200);
 const t0=await p.evaluate(()=>document.querySelector('#au').currentTime);
 await p.click('.body label >> nth=0');await p.waitForTimeout(300);await p.click('.nav button >> nth=22');await p.click('.body label >> nth=1');await p.waitForTimeout(1200);
 const st=await p.evaluate(()=>{const a=document.querySelector('#au');return {same:a===window.__a&&a.dataset.mark==='x',paused:a.paused,t:a.currentTime}});
 ok(st.same,'Audio-Element bleibt beim Beantworten/Navigieren dasselbe');ok(!st.paused&&st.t>t0,`Wiedergabe läuft beim Beantworten weiter (${t0.toFixed(1)}s → ${st.t.toFixed(1)}s)`);
 await p.click('.nav button >> nth=0');await p.waitForTimeout(300);ok(await p.evaluate(()=>window.__a.paused),'Audio pausiert beim Verlassen des Hörabschnitts');
 await p.unroute('**/audio/exam01.m4a');
 }
 // Echte M4A: nur prüfen, was das Chromium kann
 if(codec){await p.goto(BASE+'#e03');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Trainingsmodus")');await p.click('.nav button >> nth=21');await p.waitForTimeout(1500);const d=await p.evaluate(()=>{const a=document.querySelector('#au');return {dur:a.duration,err:a.error&&a.error.code}});ok(d.dur>100&&!d.err,'Echte M4A dekodierbar (Dauer '+d.dur+'s)')}else console.log('NOT TESTED echtes M4A-Decoding: dieses Chromium hat keinen AAC-Decoder (in Chrome/Safari/Firefox nicht geprüft)');
 // ---- Layout: Desktop + Mobil über alle Fragen aller Prüfungen
 for(const [w,h] of [[390,844],[320,640],[1280,900]]){await p.setViewportSize({width:w,height:h});let worst=0;
  for(const id of ['e01','e02','e03','e04','e05']){await p.goto(BASE+'#'+id);await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Trainingsmodus")');
   for(let i=0;i<31;i++){await p.click(`.nav button >> nth=${i}`);if(i%3===0||i>=19){await p.click('button:has-text("Prüfen")');}worst=Math.max(worst,await p.evaluate(()=>document.documentElement.scrollWidth))}}
  ok(worst<=w+2,`kein horizontaler Scroll bei ${w}px über alle 155 Fragen (max scrollWidth ${worst})`)}
 await p.setViewportSize({width:390,height:844});await p.goto(BASE+'#e04');await p.evaluate(()=>localStorage.clear());await p.reload();await p.click('button:has-text("Trainingsmodus")');await p.click('.nav button >> nth=20');await p.screenshot({path:'/tmp/mobile-ctest.png'});
 await p.goto(BASE);await p.screenshot({path:'/tmp/mobile-home.png'});
 ok(errs.length===0,'keine JavaScript-Fehler '+errs.join('|'));
 // ---- file:// Smoke-Test (so wie "open index.html" auf dem Mac)
 const p2=await ctx.newPage();const e2=[];p2.on('pageerror',e=>e2.push(e.message));await p2.goto('file://'+path.join(ROOT,'index.html'));ok(await p2.locator('.card').count()===5,'file://: Startseite zeigt 5 Prüfungen');await p2.goto('file://'+path.join(ROOT,'index.html')+'#e05');await p2.click('button:has-text("Trainingsmodus")');ok(await p2.locator('.body').count()>0&&e2.length===0,'file://: Prüfung 5 startet ohne Fehler');
 await b.close();srv.kill();console.log(fails?'FAILS '+fails:'ALL PASS');process.exit(fails?1:0)})().catch(e=>{console.error('E2E CRASH',e);process.exit(2)});
