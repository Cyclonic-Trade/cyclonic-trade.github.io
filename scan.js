// Scan delle carte (versione 40). Legge il nome in alto, lo confronta con l'elenco dei nomi (inglese, italiano, francese, tedesco, spagnolo)
// che sta in lettore/nomi, poi cerca l'edizione con sigla e numero in basso. Il lettore (Tesseract) sta in lettore/, non su siti esterni.
'use strict';
const SCAN=(()=>{
const BASE=new URL('lettore/',document.baseURI).href,LINGUE=['it','de','fr','es'];
// ---------- elenco dei nomi ----------
// lettere che il lettore scambia spesso diventano la stessa lettera, sia nell'elenco sia nel testo letto
const piatto=t=>t.replace(/[Ææ]/g,'ae').replace(/[Œœ]/g,'oe').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’`"“”.,:!?()]/g,'').replace(/[^a-z0-9|]+/g,' ').replace(/[1i|]/g,'l').replace(/0/g,'o').replace(/5/g,'s').replace(/8/g,'b').replace(/ +/g,' ').trim();
const cod=c=>c===32?0:c>=97?c-96:c-21;// spazio, a-z, 0-9
function blocco(nomi,rif,lg){
  const n=nomi.length,t=nomi.map(piatto),NB=37*37*37,inizio=new Int32Array(NB+1);
  const giri=f=>{for(let i=0;i<n;i++){const s=' '+t[i]+' ';for(let j=0;j+2<s.length;j++)f((cod(s.charCodeAt(j))*37+cod(s.charCodeAt(j+1)))*37+cod(s.charCodeAt(j+2)),i)}};
  giri(k=>inizio[k+1]++);for(let k=0;k<NB;k++)inizio[k+1]+=inizio[k];
  const voci=new Int32Array(inizio[NB]),pos=inizio.slice();giri((k,i)=>{voci[pos[k]++]=i});
  return{t,rif,lg,inizio,voci,conta:new Uint8Array(n)};
}
// quanto il nome sta dentro la riga letta: errori di lettura, e lettere in più attorno (simboli di mana, bordo)
function accordo(nome,riga){
  const a=nome.length,b=riga.length;let p=new Int16Array(b+1),c=new Int16Array(b+1),da=new Int16Array(b+1),dc=new Int16Array(b+1);
  for(let j=0;j<=b;j++)da[j]=j;
  for(let i=1;i<=a;i++){
    c[0]=i;dc[0]=0;
    for(let j=1;j<=b;j++){
      let v=p[j-1]+(nome[i-1]!==riga[j-1]),d=da[j-1];
      if(p[j]+1<v){v=p[j]+1;d=da[j]}
      if(c[j-1]+1<v){v=c[j-1]+1;d=dc[j-1]}
      c[j]=v;dc[j]=d;
    }
    [p,c]=[c,p];[da,dc]=[dc,da];
  }
  let m=a,x=0;for(let j=0;j<=b;j++){const e=j-da[j];if(p[j]<m||p[j]===m&&e>x){m=p[j];x=e}}
  const s=1-m/a,cop=x/b;
  return{s,cop,p:s-.3*(1-cop)};
}
let blocchi=[],nomiEn=null,carN;
function caricaNomi(){
  return carN??=(async()=>{
    const pre=f=>fetch(BASE+'nomi/'+f+'.json').then(r=>{if(!r.ok)throw new Error('nomi');return r.json()});
    nomiEn=await pre('en');
    // il secondo nome di una carta doppia può essere quello di un'altra carta (es. Lightning Bolt): vince la carta intera
    const n=[],e=[],visti=new Set(nomiEn);nomiEn.forEach((x,i)=>x.split(' // ').forEach((f,k,l)=>{if(l.length>1){if(visti.has(f))return;visti.add(f)}n.push(f);e.push(i)}));
    blocchi=[blocco(n,e,'en')];
    (async()=>{for(const lg of LINGUE)try{const d=await pre(lg);await wait(30);blocchi.push(blocco(d.n,d.e,lg))}catch(e){}SCAN.lingue=true})();
  })().catch(e=>{carN=null;throw e});
}
// dalle righe lette alle carte possibili, la migliore per prima: {nome,lg,s,cop,p,len}
function cercaNome(righe){
  const ris=new Map();righe=righe.concat(righe.slice(1).map((r,i)=>righe[i]+' '+r));
  for(const r0 of righe){
    const r=piatto(r0).slice(0,70);if(r.length<3)continue;
    const s=' '+r+' ',chi=new Set();for(let j=0;j+2<s.length;j++)chi.add((cod(s.charCodeAt(j))*37+cod(s.charCodeAt(j+1)))*37+cod(s.charCodeAt(j+2)));
    for(const b of blocchi){
      const {conta,inizio,voci,t}=b,visti=[];
      for(const k of chi)for(let x=inizio[k];x<inizio[k+1];x++){const i=voci[x];if(!conta[i]++)visti.push(i)}
      const top=visti.map(i=>[i,conta[i]/(Math.max(t[i].length,3)+.35*r.length)]).sort((x,y)=>y[1]-x[1]).slice(0,40);
      for(const i of visti)conta[i]=0;
      for(const [i] of top){
        const a=accordo(t[i],r);if(a.p<.5)continue;
        const nome=nomiEn[b.rif[i]],v=ris.get(nome);
        if(!v||a.p>v.p+(b.lg==='en'?-.001:.001))ris.set(nome,{nome,lg:b.lg,len:t[i].length,riga:r0,...a});
      }
    }
  }
  return[...ris.values()].sort((a,b)=>b.p-a.p).slice(0,6);
}
// 2 = sicura subito, 1 = sicura se letta due volte, 0 = solo un suggerimento
function fiducia(l){
  const [a,b]=l;if(!a)return 0;
  const stacco=a.p-(b?.p||0);
  if(a.len<=4)return a.s===1&&a.cop>=.7?1:0;
  if(a.s>=.9&&a.cop>=.6&&a.len>=7&&stacco>.04)return 2;
  // i nomi corti si trovano per caso anche nel disegno: lì si perdona un solo errore e poco testo attorno
  if(a.s>=.78&&a.cop>=(a.len<8?.7:.5)&&(1-a.s)*a.len<=(a.len<8?1.01:9)&&stacco>.03)return 1;
  return 0;
}
// ---------- lettore ----------
let ocr,carO,perc=0;const ascoltano=new Set();
function caricaLettore(){
  return carO??=(async()=>{
    if(!window.Tesseract)await new Promise((ok,ko)=>{const t=document.createElement('script');t.src=BASE+'tesseract.min.js';t.onload=ok;t.onerror=()=>{t.remove();ko(new Error('lettore'))};document.head.append(t)});
    ocr=await Tesseract.createWorker('eng',1,{workerPath:BASE+'worker.min.js',corePath:BASE.replace(/\/$/,''),langPath:BASE.replace(/\/$/,''),
      logger:m=>{const q={'loading tesseract core':[0,50],'loading language traineddata':[50,40],'initializing api':[90,10]}[m.status];if(q){perc=Math.round(q[0]+q[1]*(m.progress||0));ascoltano.forEach(f=>f(perc))}}});
    await ocr.setParameters({tessedit_pageseg_mode:'6'});
  })().catch(e=>{carO=null;throw e});
}
const prepara=()=>Promise.all([caricaLettore(),caricaNomi()]);
// tela: solo la carta (o quasi). Ritaglia una parte, in grigio e con il contrasto regolato a mano (Safari non conosce ctx.filter)
// chiaro: per le scritte bianche delle carte vecchie, tiene solo ciò che è più luminoso di quello che ha attorno e lo fa nero su bianco
function ritaglio(tela,a,b,cw,ch,largo,chiaro){
  const W=tela.width,H=tela.height,x=Math.max(0,W*a),y=Math.max(0,H*b),w=Math.min(W-x,W*cw),h=Math.min(H-y,H*ch),z=largo/w;
  const k=document.createElement('canvas');k.width=Math.round(w*z);k.height=Math.round(h*z);
  const g=k.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(tela,x,y,w,h,0,0,k.width,k.height);
  const d=g.getImageData(0,0,k.width,k.height),p=d.data,ist=new Uint32Array(256);
  for(let i=0;i<p.length;i+=4){const v=(p[i]*77+p[i+1]*150+p[i+2]*29)>>8;p[i]=v;ist[v]++}
  const tot=p.length/4;let lo=0,hi=255,s=0;while(lo<255&&(s+=ist[lo])<tot*.02)lo++;s=0;while(hi>0&&(s+=ist[hi])<tot*.02)hi--;
  const f=255/Math.max(30,hi-lo);
  if(chiaro){
    const w=k.width,h=k.height,S=new Float64Array((w+1)*(h+1)),R=Math.round(w/40),o=new Uint8ClampedArray(w*h);
    for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=p[(y*w+x)*4];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+r}}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=Math.max(0,x-R),b=Math.min(w,x+R+1),c=Math.max(0,y-R),e=Math.min(h,y+R+1),m=(S[e*(w+1)+b]-S[c*(w+1)+b]-S[e*(w+1)+a]+S[c*(w+1)+a])/((b-a)*(e-c));
      o[y*w+x]=255-Math.max(0,(p[(y*w+x)*4]-m)*f-22)*3.2;
    }
    for(let i=0;i<o.length;i++)p[i*4]=p[i*4+1]=p[i*4+2]=o[i];
  }else for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=(p[i]-lo)*f;
  g.putImageData(d,0,0);return k;
}
let coda=Promise.resolve();
// immagine in grigio nel formato più semplice (PGM): convertire la tela in PNG può far perdere anche un secondo a ogni lettura
function pgm(k){
  const w=k.width,h=k.height,p=k.getContext('2d').getImageData(0,0,w,h).data,t=new TextEncoder().encode(`P5\n${w} ${h}\n255\n`),o=new Uint8Array(t.length+w*h);
  o.set(t);for(let i=0,j=t.length;i<p.length;i+=4)o[j++]=p[i];return o;
}
const leggi=(k,modo)=>coda=coda.catch(()=>{}).then(async()=>{
  await ocr.setParameters({tessedit_pageseg_mode:modo});
  const d=(await ocr.recognize(pgm(k),{},{text:true,blocks:false})).data;
  return SCAN.ultime=d.text.split('\n').map(x=>x.trim()).filter(x=>x.length>2);
});
// ---------- trova la carta ----------
// Cerca i quattro bordi della carta nell'immagine e la raddrizza. Dà null se non li trova.
const MARG=.07;
function raddrizza(tela){
  const w=150,h=Math.round(w*tela.height/tela.width),k=document.createElement('canvas');k.width=w;k.height=h;
  const g=k.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(tela,0,0,w,h);
  const p=g.getImageData(0,0,w,h).data,gx=new Float32Array(w*h),gy=new Float32Array(w*h);
  // fuori dal video l'immagine è trasparente: lì non ci sono bordi veri
  const dif=(a,b)=>p[a+3]<250||p[b+3]<250?0:Math.min(60,Math.max(Math.abs(p[a]-p[b]),Math.abs(p[a+1]-p[b+1]),Math.abs(p[a+2]-p[b+2])));
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;gx[i]=dif((i+1)*4,(i-1)*4);gy[i]=dif((i+w)*4,(i-w)*4)}
  // le rette migliori di un lato: posizione al centro e pendenza
  const rette=(ver,da,a)=>{
    const n=ver?h:w,m=ver?w:h,G=ver?gx:gy,r=[];
    for(let c=da;c<a;c++)for(let s=-7;s<=7;s++){
      const t=Math.tan(s*Math.PI/180);let v=0,q=0;
      for(let j=Math.round(n*.14);j<n*.86;j+=1){const u=Math.round(c+t*(j-n/2));if(u<1||u>=m-1)continue;const e=G[ver?j*w+u:u*w+j];v+=Math.min(e,35);q++}
      if(q>n*.5)r.push({c,s,v:v/q});
    }
    r.sort((a,b)=>b.v-a.v);const o=[];for(const x of r){if(o.length>=7)break;if(!o.some(y=>Math.abs(y.c-x.c)<3))o.push(x)}return o;
  };
  const S=rette(true,2,w*.38|0),D=rette(true,w*.62|0,w-2),A=rette(false,2,h*.38|0),B=rette(false,h*.62|0,h-2);let top=null;
  for(const a of S)for(const b of D){if(Math.abs(a.s-b.s)>3)continue;
    for(const c of A)for(const d of B){
      if(Math.abs(c.s-d.s)>3)continue;
      const ang=(-a.s-b.s+c.s+d.s)/4;if(Math.abs(c.s+a.s)>3||Math.abs(d.s+b.s)>3)continue;
      const cos=Math.cos(ang*Math.PI/180),L=(b.c-a.c)*cos,H=(d.c-c.c)*cos,f=L/H;if(Math.abs(f-.716)>.035||L<w*.5)continue;
      const v=a.v+b.v+c.v+d.v+L/w*15-Math.abs(f-.716)*250;
      if(!top||v>top.v)top={v,ang,L,H,x:(a.c+b.c)/2,y:(c.c+d.c)/2,min:Math.min(a.v,b.v,c.v,d.v)};
    }}
  if(!top||top.min<6)return null;
  const z=tela.width/w;tela.quad={ang:top.ang,x:top.x*z,y:top.y*z,L:top.L*z,H:top.H*z};
  return stira(tela,tela.quad);
}
function stira(tela,{ang,x,y,L,H}){
  const o=document.createElement('canvas');o.width=Math.min(1100,Math.round(L));o.height=Math.round(o.width*88/63);
  const q=o.getContext('2d');q.imageSmoothingQuality='high';q.translate(o.width/2,o.height/2);q.rotate(-ang*Math.PI/180);q.scale(o.width/L,o.height/H);q.translate(-x,-y);q.drawImage(tela,0,0);
  return o;
}
// su un tavolo nero il bordo nero della carta non si vede e si trova la cornice interna: qui si torna alla carta intera
const allarga=q=>{const a=q.ang*Math.PI/180,d=q.H*.016;return{ang:q.ang,x:q.x-Math.sin(a)*d,y:q.y+Math.cos(a)*d,L:q.L*1.105,H:q.H*1.107}};
// toglie il margine preso attorno al riquadro: serve quando i bordi della carta non si trovano
function centro(tela){
  const m=MARG/(1+2*MARG),k=document.createElement('canvas');k.width=Math.round(tela.width*(1-2*m));k.height=Math.round(tela.height*(1-2*m));
  k.getContext('2d').drawImage(tela,-tela.width*m,-tela.height*m);return k;
}
// Ogni tentativo guarda una parte diversa: [carta raddrizzata?, x, y, larghezza, altezza, pixel, modo di lettura, scritte bianche?].
const ZONE=[[1,.03,.03,.94,.09,720,'6'],[1,.05,.03,.72,.08,800,'6',1],[0,0,0,1,.16,760,'11'],[1,0,0,.8,.14,800,'6',1],[1,0,0,1,.14,760,'11'],[1,.03,.03,.94,.09,1100,'6'],[0,0,0,1,.3,900,'11']];
async function titolo_(tela,z){
  const q=ZONE[z%ZONE.length];
  const t=q[0]?(tela.dritta===undefined?tela.dritta=raddrizza(tela):tela.dritta)||(tela.centro??=centro(tela)):tela.centro??=centro(tela);
  return cercaNome(await leggi(ritaglio(t,...q.slice(1,6),q[7]),q[6]));
}
// sigla, numero e anno scritti in basso. giro 0: carte dal 2015 (a sinistra); 1: carte di prima (numero in fondo alla riga); 2: bordo nero non trovato
async function piede(tela,giro=0){
  const d=tela.dritta===undefined?tela.dritta=raddrizza(tela):tela.dritta;
  if(giro===2&&!tela.quad)return null;
  const t=giro===2?stira(tela,allarga(tela.quad)):d||(tela.centro??=centro(tela));
  const r=(await leggi(ritaglio(t,...(giro===1?[.03,.905,.94,.075,1300]:[.02,.915,.5,.07,900])),'6')).join('\n').toUpperCase().replace(/\bO(?=\d)/g,'0');
  return{testo:r,num:[...r.matchAll(/\b0*([1-9]\d{0,3})\b/g)].map(x=>x[1]).concat([...r.matchAll(/\b0*(\d{1,3})[\/1IL](\d{3})\b/g)].map(x=>x[1])),sig:new Set(r.match(/[A-Z0-9]{3,5}/g)||[]),anno:r.match(/(?:19|20)\d\d\D{1,3}((?:19|20)\d\d)/)?.[1]||r.match(/\b(199\d|20[0-3]\d)\b/)?.[1],lg:r.match(/\b(EN|IT|DE|FR|ES|PT|SP)\b/)?.[1]?.toLowerCase().replace('sp','es')};
}
// prova i tre modi finché l'edizione è sicura
async function trovaEdizione(l,tela){
  let m=null;
  for(let g=0;g<3;g++){
    const p=tela&&await piede(tela,g).catch(()=>null);if(!p){if(tela&&g<2)continue;break}
    const e={...edizione(l,p),lg:p.lg,testo:p.testo};if(e.sicura)return e;if(!m||e.v>m.v)m=e;
  }
  return m||edizione(l,{num:[],sig:new Set()});
}
const memo=new Map();
function stampe_(nome){
  if(!memo.has(nome))memo.set(nome,api('https://api.scryfall.com/cards/search?order=released&unique=prints&q='+encodeURIComponent(`!"${nome.replace(/"/g,'')}" game:paper`)).then(r=>r.data).catch(async()=>[await named(nome)]).catch(e=>{memo.delete(nome);throw e}));
  return memo.get(nome);
}
// tra le stampe della carta trova quella letta in basso; sicura=false se l'edizione è solo la più probabile
function edizione(l,p){
  // le ristampe di The List hanno la sigla e il numero dell'originale: si scelgono solo a mano
  const n=l.filter(c=>c.set!=='plst'),u=(n.length?n:l).map(c=>{const num=c.collector_number.replace(/\D/g,''),ss=p.sig.has(c.set.toUpperCase()),nn=p.num.includes(num);return{c,v:(ss?2:0)+(nn?(+num>9?1:.3):0)+(p.anno&&c.released_at?.startsWith(p.anno)?.75:0)}}).sort((a,b)=>b.v-a.v);
  if(u[0].v>=1.5&&(!u[1]||u[0].v>u[1].v))return{c:u[0].c,v:u[0].v,sicura:true};
  const stessa=u.filter(x=>x.v===u[0].v).map(x=>x.c);
  return{c:stessa.find(c=>!c.promo&&c.booster&&c.prices.eur&&/^(core|expansion|masters|draft_innovation|commander)$/.test(c.set_type))||stessa.find(c=>!c.promo&&c.booster&&c.prices.eur)||stessa.find(c=>!c.promo&&c.prices.eur)||stessa[0],v:u[0].v,sicura:l.length===1};
}
// ---------- fotocamera ----------
async function apriCamera(){
  if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(new Error('camera'),{name:'NotSupportedError'});
  const q=v=>navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:1920},height:{ideal:1080},...v}});
  let s=await q({facingMode:{ideal:'environment'}});
  // alcuni telefoni con più fotocamere danno quella che non mette a fuoco da vicino: se succede si prova un'altra
  const fuoco=x=>{const c=x.getVideoTracks()[0].getCapabilities?.();return !c?.focusMode||c.focusMode.includes('continuous')};
  try{
    if(!fuoco(s)){
      const mia=s.getVideoTracks()[0].getSettings().deviceId;
      for(const d of (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&d.deviceId!==mia&&/back|rear|environment|posteriore/i.test(d.label))){
        s.getTracks().forEach(t=>t.stop());s=null;
        s=await q({deviceId:{exact:d.deviceId}}).catch(()=>null);if(s&&fuoco(s))break;
      }
      s??=await q({facingMode:{ideal:'environment'}});
    }
  }catch(e){s??=await q({facingMode:{ideal:'environment'}})}
  const t=s.getVideoTracks()[0];if(t.getCapabilities?.().focusMode?.includes('continuous'))await t.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
  return s;
}
const motivo=e=>({NotAllowedError:L('La fotocamera è bloccata. Tocca il lucchetto accanto all\'indirizzo (o le impostazioni del telefono per questa app), consenti la fotocamera e riapri lo scan.','The camera is blocked. Tap the padlock next to the address (or the phone settings for this app), allow the camera and open the scan again.'),
  NotReadableError:L('La fotocamera è usata da un\'altra app. Chiudila e riprova.','Another app is using the camera. Close it and try again.'),
  NotFoundError:L('Non trovo una fotocamera su questo dispositivo.','No camera found on this device.')})[e.name]||L('La fotocamera non si apre in questo browser. Prova con Chrome o Safari.','The camera does not open in this browser. Try Chrome or Safari.');
// ---------- finestra ----------
// done(carta,foil,lingua): aggiunge, una carta dopo l'altra. uno(carta): prende la prima carta e chiude.
async function scan(done,uno){
  suono();
  apri(`<div class="scv" id="scv"><video id="v" autoplay playsinline muted></video><div class="scf" id="scf"></div><div class="sct" id="st">${L('Avvio la fotocamera…','Starting the camera…')}</div></div>
<div id="sfor"></div>
<div class="scbar"><button id="sora" class="oro" disabled>${ICAM} ${L('Leggi ora','Read now')}</button>${uno?'':`<button id="sfoil">Foil: ${L('no','off')}</button>`}<button id="sluce" hidden>${L('Luce','Light')}</button></div>
<div class="scbar"><button id="sfoto">${ICAM} ${L('Da una foto','From a photo')}</button><button id="snome">${ico.cerca} ${L('Scrivi il nome','Type the name')}</button><input type="file" id="sff" accept="image/*" hidden></div>
${uno?'':`<h3 id="sh" hidden>${L('Aggiunte','Added')} <span id="sn"></span></h3><div id="slist"></div>`}`);
  const st=$('st'),v=$('v'),path=cur,annullabile=done===inFolder,vivo=()=>st.isConnected&&add.open;
  let foil=false,n=0,pausa=false,forza=false,ultima='',vuoti=0,occupata=false,da=Date.now();
  const dico=t=>{if(st.textContent!==t)st.textContent=t};
  const invito=uno?L('Metti la carta nel riquadro dorato, col nome in alto.','Put the card in the gold box, name at the top.'):L('Metti una carta alla volta nel riquadro dorato, col nome in alto: si aggiunge da sola.','Put one card at a time in the gold box, name at the top: it is added by itself.');
  const forse=l=>{
    $('sfor').innerHTML=l.length?`<small>${L('È una di queste? Toccala.','Is it one of these? Tap it.')}</small>`+l.slice(0,3).map((x,i)=>`<button class="chip" data-i="${i}">${esc(x.nome)}</button>`).join(''):'';
    $('sfor').querySelectorAll('button').forEach(b=>b.onclick=()=>{ping();prendi(l[b.dataset.i],null,true)});
  };
  if(!uno)$('sfoil').onclick=()=>{foil=!foil;$('sfoil').classList.toggle('on',foil);$('sfoil').textContent='Foil: '+(foil?L('sì','on'):L('no','off'))};
  $('snome').onclick=()=>{if(!uno)return scrivi(done);add.close();$('cerca')?.focus()};
  const metti=(e,l,ff,lg)=>{
    const k='s'+Date.now()+(++n);let c=e.c,sicura=e.sicura;
    done(slim(c),ff,lg);
    const riga=document.createElement('div');riga.className='r g';riga.id=k;$('slist').prepend(riga);$('sh').hidden=false;
    const conta=()=>{const q=$('slist').children.length;$('sn').textContent='('+q+')';$('sh').hidden=!q};conta();
    const disegna=()=>{
      const pr=c.prices?.[ff?'eur_foil':'eur'];
      riga.innerHTML=`<img src="${img(c)}" alt=""><div><b>${esc(c.name)}</b>${ff?' <span class="fo" style="display:inline-block">F</span>':''}<div class="mute">${esc(c.set_name||'')} #${esc(c.collector_number||'')}${lg?', '+esc(lg.toUpperCase()):''}, ${pr?fv(+pr):'n/d'}</div>`+
        (annullabile&&l.length>1?`${sicura?'':`<small>${L('Controlla l\'edizione:','Check the edition:')}</small>`}<select>${l.map((x,i)=>`<option value="${i}" ${x.id===c.id?'selected':''}>${esc(x.set_name)} #${esc(x.collector_number)}</option>`).join('')}</select>`:'')+
        `</div>${annullabile?`<button class="no">${L('Annulla','Undo')}</button>`:''}`;
      const s=riga.querySelector('select'),b=riga.querySelector('button');
      if(s)s.onchange=()=>{togliUna(path,c.id,ff,lg);c=l[s.value];sicura=true;done(slim(c),ff,lg);disegna()};
      if(b)b.onclick=()=>{togliUna(path,c.id,ff,lg);riga.remove();conta()};
    };
    disegna();
  };
  async function prendi(x,tela,scelta){
    occupata=true;
    try{
      const ff=foil;ultima=x.nome;vuoti=0;forse([]);
      $('scf')?.classList.add('ok');setTimeout(()=>$('scf')?.classList.remove('ok'),600);
      dico(x.nome+'…');
      const l=await stampe_(x.nome),e=await trovaEdizione(l,tela);
      if(!vivo())return true;
      if(uno){add.close();uno(e.c);return true}
      const lg=x.lg!=='en'?x.lg:e.sicura&&e.lg&&e.lg!=='en'&&!scelta?e.lg:undefined;
      metti(e,l,ff,lg);
      dico(L('Aggiunta: ','Added: ')+x.nome+L('. Passa alla prossima.','. Next card.'));
      return true;
    }catch(e){ultima='';dico(L('Ho letto ','I read ')+x.nome+L(', ma Scryfall non risponde. Controlla la connessione.',', but Scryfall does not answer. Check the connection.'));await wait(1500);return false}
    finally{occupata=false;da=Date.now()}
  }
  // legge a fondo un'immagine ferma: prova tutte le zone e se non è sicura propone
  async function fondo(tela){
    let tutti=[];
    for(let z=0;z<ZONE.length;z++){
      const l=await titolo_(tela,z);if(fiducia(l)===2)return{x:l[0]};
      tutti.push(...l);
    }
    // un'immagine sola: un nome non perfetto vale solo se lo leggono almeno due zone
    const m=new Map();tutti.sort((a,b)=>b.p-a.p).forEach(x=>{const y=m.get(x.nome);y?y.volte+=x.s>=.78:m.set(x.nome,{...x,volte:+(x.s>=.78)})});tutti=[...m.values()];
    return fiducia(tutti)&&tutti[0].volte>1?{x:tutti[0]}:{l:tutti.filter(x=>x.p>.6&&x.s>.7)};
  }
  const attesa=p=>vivo()&&dico(L('Preparo il lettore, solo la prima volta: ','Getting the reader ready, first time only: ')+p+'%');
  $('sfoto').onclick=()=>$('sff').click();
  $('sff').onchange=async()=>{
    const f=$('sff').files[0];$('sff').value='';if(!f)return;
    pausa=true;dico(L('Leggo la foto…','Reading the photo…'));
    try{
      const r=await foto(f);if(!vivo())return;
      if(r.x){ping();await prendi(r.x,r.tela,true)}else{forse(r.l);dico(r.l.length?L('Non sono sicuro del nome.','I am not sure about the name.'):L('Nome non letto. Fai la foto dall\'alto, con la carta che riempie l\'immagine.','Name not read. Take the photo from above, with the card filling the picture.'))}
    }catch(e){dico(L('Foto non leggibile: controlla la connessione.','Photo not readable: check the connection.'))}
    finally{pausa=false}
  };
  // un'intera foto: la carta può riempirla o stare al centro
  async function foto(f){
    await prepara();
    const im=await createImageBitmap(f,{imageOrientation:'from-image'}).catch(()=>createImageBitmap(f)),W=im.width,H=im.height;let l=[],prima;
    for(const q of [1,.8,.62]){
      const h=Math.min(H,W*88/63)*q*(1+2*MARG),w=h*63/88,k=document.createElement('canvas');k.width=Math.min(1100,Math.round(w));k.height=Math.round(k.width*88/63);
      k.getContext('2d').drawImage(im,(W-w)/2,(H-h)/2,w,h,0,0,k.width,k.height);prima??=k;
      const r=await fondo(k);if(r.x)return{...r,tela:k};l.push(...r.l);
    }
    const righe=cercaNome(await leggi(ritaglio(prima,0,0,1,1,1100),'11'));
    return fiducia(righe)===2?{x:righe[0],tela:prima}:{l:[...new Map(l.concat(righe).sort((a,b)=>b.p-a.p).map(x=>[x.nome,x])).values()]};
  }
  const pronto=prepara();pronto.catch(()=>{});
  ascoltano.clear();
  try{
    const s=await apriCamera();
    if(!vivo())return s.getTracks().forEach(t=>t.stop());
    stream=s;v.srcObject=s;await v.play();
  }catch(e){if(vivo()){$('scv').classList.add('spenta');dico(motivo(e))}return}
  const traccia=stream.getVideoTracks()[0];
  if(traccia.getCapabilities?.().torch){let on=false;$('sluce').hidden=false;$('sluce').onclick=()=>{on=!on;$('sluce').classList.toggle('on',on);traccia.applyConstraints({advanced:[{torch:on}]}).catch(()=>{})}}
  if(!SCAN.pronto){ascoltano.add(attesa);attesa(perc)}
  try{await pronto;SCAN.pronto=true}catch(e){if(vivo())dico(L('Il lettore non si è caricato. Controlla la connessione e riapri lo scan.','The reader did not load. Check the connection and open the scan again.'));return}
  finally{ascoltano.delete(attesa)}
  if(!vivo()||!stream)return;
  // la parte di video dentro il riquadro dorato, con un piccolo margine
  const scatta=()=>{
    const a=v.getBoundingClientRect(),b=$('scf').getBoundingClientRect(),W=v.videoWidth,H=v.videoHeight;if(!W||!a.width)return null;
    const z=Math.max(a.width/W,a.height/H),ox=(W*z-a.width)/2,oy=(H*z-a.height)/2,m=MARG;
    const x=(b.left-a.left+ox-b.width*m)/z,y=(b.top-a.top+oy-b.height*m)/z,w=b.width*(1+2*m)/z,h=b.height*(1+2*m)/z;
    const k=document.createElement('canvas');k.width=Math.min(1200,Math.round(w));k.height=Math.round(k.width*h/w);
    k.getContext('2d').drawImage(v,x,y,w,h,0,0,k.width,k.height);return k;
  };
  const ora=$('sora');ora.disabled=false;ora.onclick=()=>{forza=true;dico(L('Leggo…','Reading…'))};
  dico(invito);da=Date.now();
  let z=0,recenti=[];
  while(vivo()&&stream){
    if(pausa||occupata||document.hidden){await wait(250);continue}
    const tela=scatta();if(!tela){await wait(200);continue}
    SCAN.spia?.(tela);
    try{
      if(forza){
        forza=false;ora.disabled=true;const r=await fondo(tela).finally(()=>{ora.disabled=false});
        if(!vivo())return;if(occupata||pausa)continue;
        if(r.x){ping();await prendi(r.x,tela)}
        else{forse(r.l);da=Date.now();dico(r.l.length?L('Non sono sicuro del nome.','I am not sure about the name.'):L('Non riesco a leggere il nome. Più luce, carta dritta e ferma, senza riflessi.','I cannot read the name. More light, card straight and still, no glare.'));await wait(1800)}
        if(uno&&!vivo())return;
        continue;
      }
      const l=await titolo_(tela,z++);
      if(!vivo()||!stream)return;if(occupata||pausa||forza)continue;
      const f=fiducia(l),x=l[0];
      if(!x||x.p<.6){
        if(++vuoti>=3){ultima='';recenti=[]}
        if(vuoti>6)forse([]);
        if(Date.now()-da>9000)dico(Math.floor(Date.now()/5000)%2?L('Non leggo ancora il nome: avvicina la carta finché riempie il riquadro.','No name read yet: move closer until the card fills the box.'):L('Evita i riflessi e tieni ferma la carta. Oppure tocca "Leggi ora".','Avoid glare and hold the card still. Or tap "Read now".'));
        await wait(60);continue;
      }
      vuoti=0;recenti=[...recenti.slice(-3),x.nome];
      if(x.nome===ultima){forse([]);dico(L('Già aggiunta. Togli la carta per aggiungerne un\'altra copia.','Already added. Remove the card to add another copy.'));await wait(200);continue}
      if(f===2||f===1&&recenti.filter(y=>y===x.nome).length>=2){recenti=[];ping();await prendi(x,tela);if(uno&&!vivo())return;await wait(300)}
      else if(x.s>=.75&&x.p>=.68&&x.len>=6&&x.cop>=.6)forse(l.filter(y=>y.p>.68&&y.len>=5));
    }catch(e){await wait(400)}
  }
}
return{ritaglio,leggi,MARG,raddrizza,stampe_,trovaEdizione,scan,prepara,cercaNome,caricaNomi,fiducia,edizione,titolo_,piede,ZONE,get blocchi(){return blocchi}};
})();
const scan=SCAN.scan;
