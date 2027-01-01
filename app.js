const $=i=>document.getElementById(i), R=Math.round;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let D={p:{alter:'',gew:'',gr:'',sex:'m',akt:1.2},log:[],meals:[],weights:[],ai:{url:'https://openrouter.ai/api/v1',key:'',model:''}};
try{Object.assign(D,JSON.parse(localStorage.nl||'{}'))}catch(e){}
let view='home',draft=[],msg='',ed=null,sel='';
const save=()=>{try{localStorage.nl=JSON.stringify(D)}catch(e){alert('Speichern fehlgeschlagen')}};
const day=()=>new Date().toLocaleDateString('sv');
const go=v=>{if(v!='draft')ed=null;view=v;msg='';render()};
const sum=(a,k)=>R(a.reduce((t,x)=>t+(+x[k]||0)*x.g/100,0));
const item=(n,g,kcal,e,k,f)=>({n,g:+g||0,kcal:+kcal||0,e:+e||0,k:+k||0,f:+f||0});
function goals(){const p=D.p;if(!(p.alter>=18&&p.gew>30&&p.gr>120))return null;
 const b=R(10*p.gew+6.25*p.gr-5*p.alter+(p.sex=='m'?5:-161)),t=R(b*p.akt),low=p.gew/(p.gr/100)**2<18.5;
 const lo=low?t-100:Math.max(b,t-500),hi=low?t+100:Math.max(lo,t-300),z=R((lo+hi)/2);
 return{b,t,low,lo,hi,z,m:[['Eiweiß','e',p.gew*1.2,p.gew*2],['Kohlenhydrate','k',z*.1,z*.1375],['Fett','f',z*.2/9,z*.35/9]]}}
function bar(n,v,a,b,u){const max=b*1.35,p=x=>Math.min(98,x/max*100);
 return `<div class="r"><span>${n} <span class="s">${v} / ${R(a)}–${R(b)} ${u}</span></span><b>${v<a?'noch offen':v<=b?'passt':'zu viel'}</b></div><div class="b"><i style="left:${p(a)}%;width:${p(b)-p(a)}%"></i><u style="left:${p(v)}%"></u></div>`}
const field=(id,label,val,type='number')=>`<label class="s">${label}<input id="${id}" type="${type}" step="any" value="${esc(val)}"></label>`;
const views={
home(){const l=D.log.filter(x=>x.d==day()),g=goals(),kc=sum(l,'kcal');
 return `<h1>Heute</h1>`+(g?`<div class="c"><div style="font-size:44px;font-weight:700">${kc} <span class="s">kcal</span></div>${g.low?'<p>Untergewicht laut BMI: kein Defizit, bitte ärztlich beraten lassen.</p>':''}${bar(g.low?'Bedarf':'Defizitbereich',kc,g.lo,g.hi,'kcal')}${g.m.map(([n,k,a,b])=>bar(n,sum(l,k),a,b,'g')).join('')}</div>`:`<button class="p w" onclick="go('set')">Zuerst Profil ausfüllen (ab 18 Jahren)</button>`)+
 l.map(x=>`<div class="c r"><span style="flex:1" onclick="edit(${D.log.indexOf(x)})">${esc(x.n)}<br><span class="s">${x.g} g, ${R(x.kcal*x.g/100)} kcal</span></span><button onclick="edit(${D.log.indexOf(x)})">Ändern</button><button aria-label="Löschen" onclick="del(${D.log.indexOf(x)})">✕</button></div>`).join('')},
add(){return `<h1>Hinzufügen</h1><label class="btn p w">Foto aufnehmen<input type="file" accept="image/*" capture="environment" hidden onchange="photo(this.files[0])"></label>
 <label class="btn w">Barcode fotografieren<input type="file" accept="image/*" capture="environment" hidden onchange="scan(this.files[0])"></label>
 ${field('ean','Oder Barcode-Nummer eintippen','','text')}<button class="w" onclick="lookup($('ean').value)">Suchen</button>
 <button class="w" onclick="draft=[item('',100)];go('draft')">Manuell eintragen</button>`},
draft(){return `<h1>Prüfen</h1><p class="s">Trage die Nährwerte je 100 g bzw. 100 ml ein, wie auf der Verpackung. Die App rechnet sie auf deine Menge um.</p>`+draft.map((x,i)=>`<div class="c">${[['n','Name','text'],['g','Verzehrte Menge in g oder ml'],['kcal','Energie in kcal je 100 g/ml'],['e','Eiweiß in g je 100 g/ml'],['k','Kohlenhydrate in g je 100 g/ml'],['f','Fett in g je 100 g/ml']].map(([k,l,t])=>`<label class="s">${l}<input type="${t||'number'}" step="any" value="${esc(x[k])}" onchange="draft[${i}].${k}=${t?'this.value':'+this.value'}"></label>`).join('')}<button class="w" onclick="estimate(${i})">Nährwerte zum Namen neu schätzen (KI)</button></div>`).join('')+
 `<button class="p w" onclick="commit(draft)">${ed==null?'Eintragen':'Änderung speichern'}</button>${field('mn','Als Gericht merken unter','','text')}<button class="w" onclick="keep()">Gericht merken</button>`},
meals(){return `<h1>Gerichte</h1>`+(D.meals.map((m,i)=>`<div class="c"><div class="r"><b>${esc(m.n)}</b><span class="s">${sum(m.items,'kcal')} kcal</span></div><div class="r"><button onclick="use(${i},.5)">½</button><button class="p" onclick="use(${i},1)">Eintragen</button><button onclick="rm(${i})">Löschen</button></div></div>`).join('')||'<p>Merke dir beim Eintragen ein Gericht, dann steht es hier.</p>')},
trend(){const days=Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i-1);return d.toLocaleDateString('sv')});
 return `<h1>Verlauf</h1>${field('wg','Gewicht heute (kg)','')}<button class="p w" onclick="weigh()">Gewicht speichern</button><div class="c">${D.weights.slice(-14).reverse().map(w=>`<div class="r"><span>${esc(w.d)}</span><b>${+w.kg} kg</b></div>`).join('')||'Noch kein Gewicht'}</div><h2>Letzte 14 Tage</h2>${days.map(d=>{const l=D.log.filter(x=>x.d==d);return l.length?`<button class="w" onclick="sel='${d}';go('past')">${d}: ${sum(l,'kcal')} kcal ›</button>`:`<p class="s">${d}: keine Einträge</p>`}).join('')}`},
past(){const l=D.log.filter(x=>x.d==sel);return `<button onclick="go('trend')">‹ Zurück</button><h1>${esc(sel)}</h1><p class="s">Schreibgeschützt</p><div class="c"><b>${sum(l,'kcal')} kcal</b><br>Eiweiß ${sum(l,'e')} g, Kohlenhydrate ${sum(l,'k')} g, Fett ${sum(l,'f')} g</div>${l.map(x=>`<div class="c">${esc(x.n)}<br><span class="s">${+x.g} g, ${R(x.kcal*x.g/100)} kcal</span></div>`).join('')}`},
set(){const p=D.p,a=D.ai,o=(v,l,c)=>`<option value="${v}" ${v==c?'selected':''}>${l}</option>`;
 return `<h1>Profil und KI</h1>${field('alter','Alter',p.alter)}${field('gew','Gewicht (kg)',p.gew)}${field('gr','Größe (cm)',p.gr)}<select id="sex">${o('m','Mann',p.sex)}${o('w','Frau',p.sex)}</select><select id="akt">${[[1.2,'wenig aktiv'],[1.375,'leicht aktiv'],[1.55,'mittel aktiv'],[1.725,'sehr aktiv']].map(x=>o(...x,p.akt)).join('')}</select>
 ${field('url','Basis-URL (OpenAI-Format)',a.url,'url')}${field('key','API-Key',a.key,'password')}${field('model','Modell (muss Bilder verstehen)',a.model,'text')}<button class="p w" onclick="settings()">Speichern</button>
 <button class="w" onclick="backup()">Backup exportieren</button><label class="btn w">Backup laden<input type="file" accept=".json" hidden onchange="restore(this.files[0])"></label>`}};
function render(){$('m').innerHTML=(msg?`<div class="c">${esc(msg)}</div>`:'')+views[view]();
 $('n').innerHTML=[['home','Heute'],['meals','Gerichte'],['add','＋'],['trend','Verlauf'],['set','Profil']].map(([v,l])=>`<button class="${v==view?'p':''}" onclick="go('${v}')">${l}</button>`).join('')}
const say=t=>{msg=t;render()};
function commit(items){const n=items.filter(x=>x.g>0).map(x=>({...x,d:day()}));if(!n.length)return alert('Bitte eine Menge angeben');
 if(ed==null)D.log.push(...n);else if(D.log[ed]?.d==day())D.log[ed]=n[0];else return alert('Ältere Einträge sind schreibgeschützt');save();go('home')}
function edit(i){if(D.log[i]?.d!=day())return render();ed=i;draft=[{...D.log[i]}];view='draft';msg='';render()}
function del(i){if(D.log[i]?.d!=day())return render();if(!confirm('Eintrag löschen?'))return;D.log.splice(i,1);save();render()}
function keep(){const n=$('mn').value.trim();if(!n)return alert('Bitte Namen eingeben');D.meals.push({n,items:draft.map(x=>({...x}))});save();alert('Gemerkt')}
function use(i,q){commit(D.meals[i].items.map(x=>({...x,g:R(x.g*q)})))}
function rm(i){if(confirm('Gericht löschen?')){D.meals.splice(i,1);save();render()}}
function weigh(){const kg=+$('wg').value;if(!(kg>30))return;D.weights=D.weights.filter(w=>w.d!=day()).concat({d:day(),kg});D.p.gew=kg;save();say('Gespeichert')}
function settings(){for(const k of ['alter','gew','gr','akt'])D.p[k]=+$(k).value;D.p.sex=$('sex').value;for(const k of ['url','key','model'])D.ai[k]=$(k).value.trim();save();go('home')}
async function lookup(code){if(!/^\d{8,14}$/.test(code))return say('Ungültiger Barcode');say('Suche läuft');
 try{const j=await(await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,nutriments`)).json();
 if(!j.product)return say('Produkt nicht gefunden. Bitte manuell eintragen.');const n=j.product.nutriments||{};
 draft=[item(j.product.product_name||code,100,n['energy-kcal_100g'],n.proteins_100g,n.carbohydrates_100g,n.fat_100g)];go('draft')}catch(e){say('Open Food Facts nicht erreichbar')}}
async function scan(file){if(!file)return;say('Barcode wird gelesen');
 try{const img=await createImageBitmap(file);
 if('BarcodeDetector'in window){try{const r=await new BarcodeDetector().detect(img);if(r.length)return lookup(r[0].rawValue)}catch(e){}}
 const Z=ZXing,reader=new Z.MultiFormatReader(),h=new Map([[Z.DecodeHintType.TRY_HARDER,true],[Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]]]);
 for(const size of [1600,1000,640])for(const turn of [0,1]){const q=Math.min(1,size/Math.max(img.width,img.height)),w=R(img.width*q),ht=R(img.height*q),c=document.createElement('canvas');c.width=turn?ht:w;c.height=turn?w:ht;const g=c.getContext('2d');if(turn){g.translate(ht,0);g.rotate(Math.PI/2)}g.drawImage(img,0,0,w,ht);
 try{return lookup(reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(c))),h).getText())}catch(e){}}
 say('Kein Barcode erkannt. Näher ran, ohne Spiegelung, oder Nummer eintippen.')}catch(e){say('Scan fehlgeschlagen')}}
async function ask(content){const a=D.ai,r=await fetch(a.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+a.key,'Content-Type':'application/json'},body:JSON.stringify({model:a.model,messages:[{role:'user',content}]})});
 if(!r.ok)throw new Error(r.status);return(await r.json()).choices[0].message.content}
async function estimate(i){const x=draft[i];if(!D.ai.key||!D.ai.model)return alert('Bitte unter Profil API-Key und Modell eintragen.');if(!x.n)return alert('Bitte Namen eingeben');say('Schätzung läuft');
 try{const t=await ask('Nährwerte je 100 g für: '+x.n+'. Antworte nur mit JSON: {"kcal":0,"e":0,"k":0,"f":0}'),v=JSON.parse(t.match(/\{[\s\S]*\}/)[0]);for(const k of ['kcal','e','k','f'])x[k]=+v[k]||0;say('Neu geschätzt, bitte prüfen.')}catch(e){say('Schätzung fehlgeschlagen')}}
async function photo(file){if(!file)return;const a=D.ai;if(!a.key||!a.model)return say('Bitte unter Profil API-Key und Modell eintragen.');say('Analyse läuft');
 try{const img=await createImageBitmap(file),s=Math.min(1,1024/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 const r=await fetch(a.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+a.key,'Content-Type':'application/json'},body:JSON.stringify({model:a.model,messages:[{role:'user',content:[{type:'text',text:'Erkenne die Lebensmittel. Antworte nur mit einem JSON-Array: [{"n":Name,"g":geschätzte Gramm,"kcal":je 100g,"e":Eiweiß je 100g,"k":Kohlenhydrate je 100g,"f":Fett je 100g}]'},{type:'image_url',image_url:{url:c.toDataURL('image/jpeg',.8)}}]}]})});
 if(!r.ok)return say('KI-Fehler '+r.status);const t=(await r.json()).choices[0].message.content;
 draft=JSON.parse(t.match(/\[[\s\S]*\]/)[0]).map(x=>item(x.n,x.g,x.kcal,x.e,x.k,x.f));go('draft')}catch(e){say('Analyse fehlgeschlagen. Anderes Modell testen oder manuell eintragen.')}}
function backup(){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({...D,ai:{...D.ai,key:''}})],{type:'application/json'}));l.download='naehrwertlog-'+day()+'.json';l.click()}
async function restore(f){try{const j=JSON.parse(await f.text());if(!Array.isArray(j.log))throw 0;j.ai={...j.ai,key:D.ai.key};Object.assign(D,j);save();go('home')}catch(e){say('Keine gültige Backup-Datei')}}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
render();
