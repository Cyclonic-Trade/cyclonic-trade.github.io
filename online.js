'use strict';
// Cyclonic Trade: account, amici, Smart Match e proposte di scambio (versione 27).
// Si carica dopo lo script di index.html e ne usa le funzioni (db, save, apri, L, fv...).
// Parla solo con le funzioni del server definite in supabase/schema.sql. La chiave qui sotto è quella pubblica: può stare nell'app.
const SB={url:'https://aosmumkkglvnyxqticye.supabase.co',key:'sb_publishable_-PMpNN_hF-jSGGN8CU3wlQ_KXIPKaBW'};
const BASE=location.origin+location.pathname;

// ---------- installazione sul telefono ----------
let installa_=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installa_=e});
const giaInstallata=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
window.installaApp=async()=>{
  if(installa_){installa_.prompt();const r=await installa_.userChoice.catch(()=>0);installa_=null;if(r?.outcome==='accepted')add.close();return}
  apri(`<h2>${L('Installa l\'app','Install the app')}</h2>`+(giaInstallata()?`<p>${L('La stai già usando come app installata.','You are already using it as an installed app.')}</p>`:
    iOS?`<p>${L('Su iPhone, in Safari: tocca <b>Condividi</b> (il quadrato con la freccia), poi <b>Aggiungi alla schermata Home</b>.','On iPhone, in Safari: tap <b>Share</b> (the square with the arrow), then <b>Add to Home Screen</b>.')}</p><p class="mute">${L('L\'app installata parte vuota: accedi con la stessa email e ritrovi le tue carte.','The installed app starts empty: sign in with the same email and your cards come back.')}</p>`:
    `<p>${L('In Chrome: tocca i <b>tre puntini</b> in alto a destra, poi <b>Aggiungi a schermata Home</b> o <b>Installa app</b>.','In Chrome: tap the <b>three dots</b> at the top right, then <b>Add to Home screen</b> or <b>Install app</b>.')}</p>`));
};

if(SB.url){
const KM='grimorio_on',KI='grimorio_invito',KG='grimorio_gruppo'; // KG = invito a un playgroup in attesa: codice del gruppo.codice dell'amico
const meta=()=>{try{return JSON.parse(localStorage.getItem(KM))||{}}catch(e){return{}}};
const setMeta=o=>{const m={...meta(),...o};try{localStorage.setItem(KM,JSON.stringify(m))}catch(e){}return m};
const dentro=()=>!!meta().sess;
let st=null,fermo=null,inCorso=false,ancora=false,errore='',carico=null;
const amici_=new Map();
const uid=()=>st?.io.id||meta().uid;

// ---------- collegamento al server ----------
class Errore extends Error{constructor(c,s){super(c);this.codice=c;this.stato=s}}
async function http(strada,corpo,token){
  let r;
  try{r=await fetch(SB.url+strada,{method:'POST',headers:{'Content-Type':'application/json',apikey:SB.key,...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(corpo||{})})}
  catch(e){throw new Errore('RETE',0)}
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
  if(!r.ok)throw new Errore(j?.errore||j?.error_code||j?.message||j?.msg||'SERVER',r.status);
  return j;
}
const sessione=j=>({a:j.access_token,r:j.refresh_token,s:Date.now()+(j.expires_in||3600)*1000});
// più schede aperte insieme non devono rinnovare lo stesso accesso due volte
const soloUno=f=>navigator.locks?navigator.locks.request('grimorio_on',f):f();
async function token(vecchio){
  const s=meta().sess;if(!s)throw new Errore('FUORI',401);
  if(s.a!==vecchio&&s.s-Date.now()>60000)return s.a;
  return soloUno(async()=>{
    const q=meta().sess;if(!q)throw new Errore('FUORI',401);
    if(q.a!==s.a)return q.a;
    try{const n=sessione(await http('/auth/v1/token?grant_type=refresh_token',{refresh_token:q.r}));setMeta({sess:n});return n.a}
    catch(e){if(e.stato>=400&&e.stato<500&&e.stato!==429){setMeta({sess:null});st=null;ridisegna();avviso_(L('Accesso scaduto: entra di nuovo.','Your session expired: sign in again.'))}throw e}
  });
}
async function rpc(f,arg){
  let t=await token();
  try{return await http('/rest/v1/rpc/'+f,arg,t)}
  catch(e){if(e.stato!==401)throw e;t=await token(t);return http('/rest/v1/rpc/'+f,arg,t)}
}
const MESS={RETE:['Nessuna connessione. Riprova tra poco.','No connection. Try again shortly.'],INVITO:['Codice invito non valido. Chiedilo di nuovo al tuo amico.','Invalid invite code. Ask your friend for it again.'],
  EMAIL:['Controlla l\'email.','Check the email address.'],EMAIL_PRESA:['Questa email ha già un account: usa "Accedi".','This email already has an account: use "Sign in".'],
  PASSWORD:['La password deve avere almeno 8 caratteri e non essere troppo semplice.','The password needs at least 8 characters and must not be too simple.'],
  NICK:['Il nickname deve avere da 2 a 30 caratteri.','The nickname must be 2 to 30 characters.'],NICK_PRESO:['Questo nickname è già usato.','This nickname is taken.'],
  invalid_credentials:['Email o password sbagliata.','Wrong email or password.'],CODICE:['Nessun giocatore con questo codice.','No player has this code.'],TU_STESSO:['Questo è il tuo codice.','This is your own code.'],
  NON_AMICI:['Non siete più amici nell\'app.','You are no longer friends in the app.'],CAMBIATO:['La proposta è cambiata nel frattempo: riaprila.','The offer changed in the meantime: open it again.'],
  GRUPPO:['Il playgroup è cambiato: riaprilo.','The playgroup changed: open it again.'],NOME_GRUPPO:['Il nome deve avere da 2 a 40 caratteri.','The name must be 2 to 40 characters.'],
  INVITO_GRUPPO:['L\'invito al playgroup non è più valido. Chiedine uno nuovo.','This playgroup invite is no longer valid. Ask for a new one.'],GRUPPO_PIENO:['Il playgroup è pieno (200 persone).','The playgroup is full (200 people).'],
  TROPPI_GRUPPI:['Sei già in 50 playgroup.','You are already in 50 playgroups.'],TOLTO:['È stato tolto da questo playgroup: può invitarlo di nuovo solo il responsabile.','They were removed from this playgroup: only its owner can invite them again.'],
  LISTA:['Aggiungi almeno una carta (al massimo 300 per parte).','Add at least one card (300 per side at most).'],over_request_rate_limit:['Troppi tentativi: aspetta un minuto.','Too many attempts: wait a minute.']};
const spiega=e=>L(...(MESS[e.codice]||['Qualcosa non ha funzionato. Riprova.','Something went wrong. Try again.']));

// ---------- avviso in basso ----------
let tAvv;
function avviso_(t){
  let d=$('onm');if(!d){d=document.createElement('div');d.id='onm';d.setAttribute('role','status');if(d.showPopover)d.popover='manual';document.body.append(d)}
  d.textContent=t;try{d.hidePopover?.()}catch(e){}try{d.showPopover?.()}catch(e){}d.classList.add('su');
  clearTimeout(tAvv);tAvv=setTimeout(()=>{d.classList.remove('su');try{d.hidePopover?.()}catch(e){}},Math.max(4000,t.length*70));
}

// ---------- collezione salvata online ----------
const LOCALI=['cards','rate','rates','view','lang','lastBackup'];
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)}
// firma di ciò che l'utente ha cambiato; chiavi ordinate, senza prezzi, cambi e preferenze del dispositivo
const firma=o=>hash(JSON.stringify(Object.keys(o).filter(k=>!LOCALI.includes(k)).sort().map(k=>[k,o[k]])));
const quante=o=>Object.entries(o.places||{}).filter(([p])=>!isWL(p)).flatMap(([,l])=>l).reduce((t,r)=>t+(r.m?0:r.q),0);
const righe=o=>Object.values(o.places||{}).flat().length+(o.buste||[]).length+(o.drafts||[]).length;
const b64=b=>new Promise((ok,ko)=>{const f=new FileReader();f.onload=()=>ok(f.result.slice(f.result.indexOf(',')+1));f.onerror=ko;f.readAsDataURL(b)});
async function comprimi(o){
  const t=JSON.stringify(o);if(!window.CompressionStream)return'j:'+t;
  return'g:'+await b64(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).blob());
}
async function espandi(s){
  if(s.startsWith('j:'))return JSON.parse(s.slice(2));
  const b=Uint8Array.from(atob(s.slice(2)),c=>c.charCodeAt(0));
  return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}
async function carica(rev){
  const f=firma(db),r=await rpc('salva',{p_dati:await comprimi(db),p_rev:rev,p_n:quante(db)});
  if(r.conflitto){ancora=true;return}
  setMeta({rev:r.rev,sig:f});st.dati={rev:r.rev,n:quante(db),quando:new Date().toISOString()};
}
function adotta(o,rev){
  copia();
  const resta={};for(const k of ['rate','rates','view','lang'])if(db[k]!==undefined)resta[k]=db[k];
  o.cards={...db.cards,...o.cards};o.places??={};
  if(db.lang===undefined)delete o.lang;
  db=Object.assign(o,resta);setMeta({rev,sig:firma(db)});
  if(add.open&&!add.dataset.chiedi)add.close();ti=null;save();menu(cur==='#'||cur==='%'||cur==='§'||folders().includes(cur)?cur:'',true);
}
async function sincronizza(){
  if(fermo)return;
  const m=meta(),f=firma(db),vuoto=!righe(db);
  if(!st.dati){
    if(!vuoto&&m.ultimo&&m.ultimo!==st.io.id&&!m.scelto){fermo={altro:true};return scegli_()}
    return carica(0);
  }
  if(m.rev===st.dati.rev&&!(vuoto&&st.dati.n>0&&m.sig!==f)){if(m.sig!==f)await carica(m.rev);return}
  const d=await rpc('scarica'),o=await espandi(d.dati);
  if(m.rev!==undefined&&m.sig===f||vuoto&&m.rev===undefined)return adotta(o,d.rev);
  if(firma(o)===f)return void setMeta({rev:d.rev,sig:f});
  fermo={o,rev:d.rev,quando:d.quando};scegli_();
}
// due versioni diverse: decide sempre la persona
function scegli_(){
  if(!fermo)return;
  const n=x=>x.toLocaleString(EN?'en-GB':'it-IT')+' '+L('carte','cards');
  if(fermo.altro)apri(`<h2>${L('Di chi sono queste carte?','Whose cards are these?')}</h2><p>${L(`Su questo dispositivo ci sono ${n(quante(db))} usate con un altro account.`,`This device has ${n(quante(db))} used with another account.`)}</p><button class="row" data-on="tengo"><span><b>${L('Sono anche mie: caricale nel mio account','They are mine too: add them to my account')}</b></span>›</button><button class="row" data-on="vuoto"><span><b>${L('Inizio con una collezione vuota','Start with an empty collection')}</b></span>›</button>`);
  else apri(`<h2>${L('Quale collezione tengo?','Which collection should I keep?')}</h2><p>${L('Quella su questo dispositivo e quella salvata nel tuo account sono diverse.','The one on this device and the one saved in your account are different.')}</p><button class="row" data-on="online"><span><b>${L('Quella del mio account','The one in my account')}</b><span class="mute">${n(quante(fermo.o))} · ${new Date(fermo.quando).toLocaleString(EN?'en-GB':'it-IT')}</span></span>›</button><button class="row" data-on="tengo"><span><b>${L('Quella di questo dispositivo','The one on this device')}</b><span class="mute">${n(quante(db))} · ${L('sostituisce quella online','replaces the online one')}</span></span>›</button>`);
}

// ---------- cosa vedono gli amici ----------
const visDi=p=>{for(let k=p;k;k=k.includes('/')?k.slice(0,k.lastIndexOf('/')):'')if(db.vis?.[k])return db.vis[k]==='Community'?'Amici':db.vis[k];return db.visBase||'Amici'};
const vetrina_=ok=>{const p=mioProfilo(ok);return{binder:p.binder,wish:p.wish,mazzi:p.mazzi.map(({nome,av,pz,n})=>({nome,av,pz,n}))}};
// "Pubblica" si può scegliere solo quando il server ha l'aggiornamento supabase/03-pubblico.sql; se manca, tutto il resto funziona lo stesso
const pubOk=()=>meta().pub===true;let tPubOk=0;
async function controllaPub(){
  if(pubOk()||Date.now()-tPubOk<300000)return;
  try{await rpc('giocatori_pubblici');setMeta({pub:true})}catch(e){if(e.stato!==404)throw e}
  tPubOk=Date.now();
}
async function pubblica(){
  await controllaPub();
  const v=vetrina_(p=>visDi(p)!=='Privata'),x=vetrina_(p=>visDi(p)==='Pubblica'),pub=x.binder.length||x.wish.length||x.mazzi.length?x:null,h=hash(JSON.stringify([v,pub,pubOk()]));if(meta().vsig===h)return;
  await rpc('pubblica',pubOk()?{p_vetrina:v,p_pub:pub}:{p_vetrina:v});setMeta({vsig:h});
}
// i dati degli altri non sono fidati: si tengono solo i campi noti, del tipo giusto
const UU=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const str=(x,n=200)=>String(x??'').slice(0,n),num=x=>Number.isFinite(+x)?+x:0,arr=x=>Array.isArray(x)?x:[];
const buono=x=>x&&UU.test(x.id);
const lingua_=x=>/^[a-z]{2,3}$/.test(x)?x:'en',cond_=x=>['NM','LP','MP','HP','DMG'].includes(x)?x:'NM';
const carta=x=>({oid:UU.test(x.oid)?x.oid:'',id:x.id,name:str(x.name),set:str(x.set,8),num:str(x.num,12),q:Math.min(9999,Math.max(1,Math.floor(num(x.q))||1)),f:!!x.f,l:lingua_(x.l),cond:cond_(x.cond),av:['trade','sell','both'].includes(x.av)?x.av:'trade',eur:Math.max(0,num(x.eur))});
const voceScambio=x=>({n:str(x.n),p:Math.max(0,num(x.p)),id:x.id,f:!!x.f,l:lingua_(x.l),cond:cond_(x.cond)});
const leggiV=(a,r,amico)=>({id:a.id,nick:a.nick,v:a.v,amico,binder:arr(r?.binder).filter(buono).map(carta),wish:arr(r?.wish).filter(buono).map(x=>({oid:UU.test(x.oid)?x.oid:'',id:x.id,any:x.any!==false,name:str(x.name),pri:!!x.pri,q:Math.max(1,num(x.q)||1),eur:Math.max(0,num(x.eur)),...(x.any===false?{f:typeof x.f==='boolean'?x.f:undefined,l:/^[a-z]{2,3}$/.test(x.l)?x.l:'',cmin:GRADI.includes(x.cmin)?x.cmin:'',set:str(x.set,8),num:str(x.num,12)}:{})})),
      mazzi:arr(r?.mazzi).map(m=>({nome:str(m?.nome,80),av:Object.hasOwn(MKT,m?.av)?m.av:'trade',pz:Math.max(0,num(m?.pz)),n:num(m?.n)}))});
// giocatori che hanno scelto "Pubblica": si leggono solo nella pagina Market, al massimo una volta al minuto
const pubblici_=new Map();let tPub=0;
async function pubblici(){
  if(!pubOk()||cur!=='%'||Date.now()-tPub<60000)return false;tPub=Date.now();
  const l=await rpc('giocatori_pubblici');let nuovi=false;
  for(const id of [...pubblici_.keys()])if(!l.some(a=>a.id===id)){pubblici_.delete(id);nuovi=true}
  for(const a of l){if(!UU.test(a.id)||pubblici_.get(a.id)?.v===a.v)continue;
    try{pubblici_.set(a.id,leggiV(a,await rpc('vetrina',{p_id:a.id}),false));nuovi=true}catch(e){if(e.codice!=='NON_AMICI')throw e}}
  return nuovi;
}
const chi=id=>amici_.get(id)||pubblici_.get(id);
async function vetrine(){
  let nuove=false;
  for(const id of [...amici_.keys()])if(!st.amici.some(a=>a.id===id&&a.stato==='amici')){amici_.delete(id);nuove=true}
  for(const a of st.amici.filter(a=>a.stato==='amici')){
    const x=amici_.get(a.id);if(x&&x.v===a.v){x.nick=a.nick;continue}
    const r=a.v?await rpc('vetrina',{p_id:a.id}):null;
    amici_.set(a.id,leggiV(a,r,true));pubblici_.delete(a.id);nuove=true;
  }
  return nuove;
}

// ---------- scambi conclusi: aggiornano la mia collezione una volta sola ----------
const mio=s=>s.da===uid();
const lista_=l=>arr(l).filter(buono).map(voceScambio);
const lati=s=>mio(s)?{io:lista_(s.l_da),tu:lista_(s.l_a),soldi:num(s.soldi),conf:s.conf_da,confTu:s.conf_a}:{io:lista_(s.l_a),tu:lista_(s.l_da),soldi:-num(s.soldi),conf:s.conf_a,confTu:s.conf_da};
async function applica(){
  for(const s of st.scambi.filter(s=>s.stato==='conclusa'&&!db.onf?.includes(s.id)).reverse()){
    const {io,tu,soldi}=lati(s),manca=[...new Set([...io,...tu].map(c=>c.id).filter(id=>!db.cards[id]))];
    for(let i=0;i<manca.length;i+=75)(await api('https://api.scryfall.com/cards/collection',{identifiers:manca.slice(i,i+75).map(id=>({id}))})).data.forEach(slim);
    if(db.onf?.includes(s.id))continue;
    const pronte=l=>l.filter(c=>db.cards[c.id]).map(c=>({...c,n:db.cards[c.id].name+(c.f?' (foil)':'')}));
    const t={name:s.nick,on:s.id,l:[pronte(io),pronte(tu)],...(soldi?{soldi}:{})},dest=db.ondest?.[s.id]||'Collezione';
    const testo=applicaScambio(t,dest);
    (db.trades??=[]).push(t);(db.onf??=[]).push(s.id);if(db.ondest)delete db.ondest[s.id];
    save();ridisegna(true);avviso_(L(`Scambio con ${s.nick} concluso. `,`Trade with ${s.nick} completed. `)+testo);
  }
}

// ---------- giro di aggiornamento ----------
const daFare=()=>st?{scambi:st.scambi.filter(s=>s.stato==='proposta'&&s.turno===uid()||s.stato==='accettata'&&!lati(s).conf).length,amici:st.amici.filter(a=>a.stato==='attesa'&&!a.mia).length,gruppi:inviti().length}:{scambi:0,amici:0,gruppi:0};
function novita(prima){
  if(!prima)return;
  const v=new Map(prima.scambi.map(s=>[s.id,s]));
  for(const s of st.scambi){const p=v.get(s.id);if(p&&p.stato===s.stato&&p.turno===s.turno)continue;
    if(s.stato==='proposta'&&s.turno===uid())return avviso_(L(`${s.nick} ti ha mandato ${p?'una controproposta':'una proposta di scambio'}.`,`${s.nick} sent you ${p?'a counter-offer':'a trade offer'}.`));
    if(p&&s.stato==='accettata'&&p.turno!==uid())return avviso_(L(`${s.nick} ha accettato lo scambio.`,`${s.nick} accepted the trade.`));
    if(p&&s.stato==='rifiutata'&&p.turno!==uid())return avviso_(L(`${s.nick} ha rifiutato lo scambio.`,`${s.nick} declined the trade.`));
  }
  for(const a of st.amici){const p=prima.amici.find(x=>x.id===a.id);
    if(!p&&a.stato==='attesa'&&!a.mia)return avviso_(L(`${a.nick} vuole essere tuo amico.`,`${a.nick} wants to be your friend.`));
    if(p?.stato==='attesa'&&p.mia&&a.stato==='amici')return avviso_(L(`${a.nick} ha accettato la tua amicizia.`,`${a.nick} accepted your friend request.`))}
}
// elenchi di buste lasciati per me sul server (supabase/05-consegne.sql): entrano una volta sola. Si segnano come presi quando la collezione è salvata online
let conVisto='';
async function consegne(){
  if(conVisto===st.io.id||!window.BUSTE)return;
  let l;try{l=await rpc('consegne')}catch(e){if(e.codice==='RETE')throw e;conVisto=st.io.id;return}
  let nuove=0,resta=false;
  for(const x of l||[]){
    if(!db.cons?.includes(x.id)){nuove+=BUSTE.ricevi(x.id,x.cosa);resta=true}
    else if(meta().sig===firma(db))await rpc('consegna_presa',{p_id:x.id});
    else resta=true;
  }
  if(!resta)conVisto=st.io.id;
  if(nuove)avviso_(L(`Ho aggiunto ${nuove} buste al tuo elenco: le trovi in Collezione, Sigillato.`,`Added ${nuove} packs to your list: find them in Collection, Sealed.`));
}
function giro(){
  if(inCorso){ancora=true;return carico}
  if(!dentro()||document.hidden)return Promise.resolve();
  inCorso=true;
  return carico=(async()=>{
    let cambia=false;
    try{
      const chi=meta().uid,prima=st,s=await rpc('stato');if(meta().uid!==chi)return;
      cambia=JSON.stringify(s)!==JSON.stringify(prima)||!!errore;st=s;errore='';novita(prima);controllaCapo().then(controllaNumeri).catch(()=>{});
      if(await leggiGruppi())cambia=true;
      await sincronizza();
      if(await vetrine())cambia=true;
      if(!fermo){await applica();await pubblica();await consegne()}
      if(await pubblici())cambia=true;
    }catch(e){if(e instanceof Errore){if(errore!==e.codice)cambia=true;errore=e.codice}else{console.error(e);errore='SERVER'}}
    finally{inCorso=false}
    if(cambia)ridisegna();
    chiediGruppo();
    if(ancora){ancora=false;setTimeout(giro,300)}
  })();
}
let tSalva;
const salvato=()=>{if(!dentro())return;clearTimeout(tSalva);tSalva=setTimeout(giro,2500)};
setInterval(giro,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)giro()});
addEventListener('online',giro);
// app installata e scheda del browser condividono i dati: se una li cambia, l'altra li rilegge
addEventListener('storage',e=>{
  if(e.key==='grimorio'&&e.newValue){try{db=JSON.parse(e.newValue)}catch(x){return}if(!add.open&&!$('dlg').open)menu(cur,true)}
  if(e.key===KM){if(meta().uid!==st?.io.id)st=null;giro()}
});
function ridisegna(tutto){
  barra();
  if(add.open&&add.querySelector('[data-vivo]'))({amici:mostraAmici,account,gruppo:()=>paginaG(gAperto)}[add.querySelector('[data-vivo]').dataset.vivo])?.();
  if(document.activeElement?.matches?.('input,textarea')||typeof sel!=='undefined'&&sel)return;
  if(tutto||cur==='#'&&ti===null||cur==='%'||!cur&&!$('cerca').value||cur.startsWith('Wish List')){const y=scrollY;menu(cur,true);scrollTo(0,y)}
}

// ---------- account ----------
const campo=(id,et,x='')=>`<label>${et}<input id="${id}" ${x} style="width:100%"></label>`;
const invito=()=>localStorage.getItem(KI)||'';
function account(nuovo){
  if(dentro())return mioAccount();
  const c=invito();nuovo=nuovo===true||nuovo===undefined&&!!c;
  apri(`<h2>${nuovo?L('Crea il tuo account','Create your account'):L('Accedi','Sign in')}</h2>${nuovo&&c?`<p>${localStorage.getItem(KG)?L('C\'è anche l\'invito a un playgroup: decidi appena entri. ','There is also a playgroup invite: you decide once you are in. '):''}${L('Sei stato invitato. Crea l\'account e chi ti ha invitato riceve la tua richiesta di amicizia.','You have been invited. Create your account and the person who invited you gets your friend request.')}</p>`:''}<form id="onf" class="f1">`+
    (nuovo?campo('on_c',L('Codice invito (di un amico)','Invite code (from a friend)'),`value="${esc(c)}" maxlength="8" autocapitalize="characters" autocomplete="off" required`)+campo('on_n','Nickname',`value="${esc(db.nick||'')}" minlength="2" maxlength="30" autocomplete="nickname" required`):'')+
    campo('on_e','Email','type="email" autocomplete="email" required')+campo('on_p','Password',`type="password" minlength="8" maxlength="72" autocomplete="${nuovo?'new':'current'}-password" required`)+
    (nuovo?`<label style="flex-direction:row;align-items:flex-start;gap:10px;margin:10px 0"><input type="checkbox" id="on_ok" required style="width:22px;height:22px;flex:none"><span>${L('Ho almeno 16 anni. Email, nickname e collezione vengono salvati online; all\'inizio solo i miei amici vedono nickname, carte che offro e Wish List. Posso cancellare tutto quando voglio.','I am at least 16. Email, nickname and collection are saved online; at first only my friends see my nickname, the cards I offer and my Wish List. I can delete everything at any time.')}</span></label>`:'')+
    `<p id="on_m" class="err" role="alert"></p><button class="oro">${nuovo?L('Crea account','Create account'):L('Accedi','Sign in')}</button></form><p><button data-on="${nuovo?'accedi':'crea'}">${nuovo?L('Ho già un account','I already have an account'):L('Non ho un account','I don\'t have an account')}</button></p>${nuovo?'':`<p class="mute">${L('Password dimenticata? In questa prova chiedi a chi ti ha invitato.','Forgot your password? During this trial, ask the person who invited you.')}</p>`}`);
  $('onf').onsubmit=async e=>{
    e.preventDefault();const b=$('onf').querySelector('.oro'),email=$('on_e').value.trim(),password=$('on_p').value,m=$('on_m');b.disabled=true;m.textContent='';
    try{
      if(nuovo)await http('/functions/v1/registra',{email,password,nick:$('on_n').value.trim(),codice:$('on_c').value.trim().toUpperCase()});
      const j=await http('/auth/v1/token?grant_type=password',{email,password}),v=meta();
      setMeta(v.uid===j.user.id?{sess:sessione(j)}:{sess:sessione(j),uid:j.user.id,ultimo:v.uid,rev:undefined,sig:undefined,vsig:undefined,scelto:undefined,gvisti:undefined});
      if(nuovo)localStorage.removeItem(KI);
      fermo=null;st=null;gr=null;amici_.clear();pubblici_.clear();tPub=0;add.close();await giro();
      if(st){db.nick=st.io.nick;save()}
      if(!nuovo&&invito())await chiedi_(invito());
      menu(cur,true);if(nuovo&&!fermo){if(add.open&&add.querySelector('[data-inv]'))dopoInvito=benvenuto;else benvenuto()}else if(!fermo)avviso_(L('Accesso fatto.','Signed in.'));
    }catch(x){if(m.isConnected){m.textContent=spiega(x);b.disabled=false}else avviso_(spiega(x))}
  };
}
function benvenuto(){
  apri(`<h2>${L('Benvenuto','Welcome')}, ${esc(st?.io.nick||'')}</h2><p>${L('Tre passi e gli scambi con i tuoi amici compaiono da soli:','Three steps and trades with your friends show up on their own:')}</p>`+
    voceOn('mb',L('1 · Porta qui le tue carte','1 · Bring in your cards'),ico.scatola,L('Da ManaBox, oppure con il pulsante + dorato','From ManaBox, or with the golden + button'))+
    voceOn('vtb',L('2 · Metti nel Trade binder ciò che scambi','2 · Put what you trade in the Trade binder'),ico.binder)+
    voceOn('vwl',L('3 · Metti nella Wish List ciò che cerchi','3 · Put what you want in the Wish List'),ico.stella)+
    (giaInstallata()?'':voceOn('inst',L('Installa l\'app sul telefono','Install the app on your phone'),ico.scatola)));
}
const voceOn=(id,n,i,s='',x='')=>`<button class="row" data-on="${id}" ${x}><i>${i}</i><span><b>${n}</b>${s?`<span class="mute">${s}</span>`:''}</span>›</button>`;
const statoSync=()=>fermo?L('Scegli quale collezione tenere','Choose which collection to keep'):errore==='RETE'?L('Senza connessione: le modifiche partono appena torna','Offline: changes will be sent when you are back'):errore?L('Il server non risponde, riprovo da solo','The server is not responding, retrying'):st?.dati?L('Collezione salvata online','Collection saved online'):L('Collegamento in corso…','Connecting…');
function mioAccount(){
  apri(`<div data-vivo="account"></div><h2>${esc(st?.io.nick||db.nick||'Account')}</h2><p class="mute">${statoSync()}</p>`+
    (capo?voceOn('numeri',L('Numeri dell\'app','App numbers'),ico.griglia,L('Quanti account, quanti attivi, quanto spazio. Li vedi solo tu.','Accounts, active players, space used. Only you see this.')):'')+
    (fermo?voceOn('scegli',L('Scegli la collezione da tenere','Choose the collection to keep'),ico.scatola):'')+
    voceOn('qr',L('Il mio QR','My QR code'),ico.qr,L('Fallo inquadrare a un amico','Let a friend scan it'))+voceOn('amici',L('Amici','Friends'),ico.persone,contaAmici())+
    voceOn('imp',L('Impostazioni e privacy','Settings and privacy'),ico.ingranaggio)+voceOn('nick',L('Cambia nickname','Change nickname'),ico.stella)+
    voceOn('esci',L('Esci dall\'account','Sign out'),ico.annulla,L('Le carte restano su questo dispositivo','Your cards stay on this device'))+
    `<p><button data-on="elimina" class="no">${L('Elimina account','Delete account')}</button></p>`);
}
const contaAmici=()=>{const n=amici_.size,r=daFare().amici;return `${n} ${n===1?L('amico','friend'):L('amici','friends')}${r?' · '+r+' '+(r===1?L('richiesta da accettare','request to accept'):L('richieste da accettare','requests to accept')):''}`};

// ---------- numeri per il creatore dell'app (il server risponde solo a lui) ----------
let capo=false,capoDi='';
async function controllaCapo(){if(capoDi===uid())return;const u=uid();capo=await rpc('sono_admin')===true;capoDi=u}
// avviso al creatore: a 300, 400 e poi ogni 100 account, oppure quando lo spazio passa il 70%. Controllo ogni ora ad app aperta
const SOGLIA=300;let tNum=0,quanti=null;
const sogliaDi=n=>n>=SOGLIA?Math.floor(n/100)*100:0;
const allarme=()=>{if(!capo||!quanti)return null;const s=sogliaDi(num(quanti.account)),pieno=num(quanti.byte)>=LIMITI.byte*.7,v=meta().visti||{};return s>num(v.s)?{s}:pieno&&!v.pieno?{pieno}:null};
async function controllaNumeri(){
  if(!capo||Date.now()-tNum<3600000)return;tNum=Date.now();
  const prima=JSON.stringify(allarme());quanti=await rpc('numeri');
  const a=allarme();if(a&&JSON.stringify(a)!==prima){ridisegna();avviso_(testoAllarme(a))}
}
const testoAllarme=a=>a.s?L(`Hai superato ${a.s} account: sono ${num(quanti.account)}.`,`You passed ${a.s} accounts: now ${num(quanti.account)}.`):L('Lo spazio gratuito del server è oltre il 70%.','The free server space is over 70% full.');
// limiti del piano gratuito di Supabase (supabase.com/pricing, controllati a dicembre 2026)
const LIMITI={account:50000,byte:500*1024*1024};
async function numeri(){
  let n;try{n=await rpc('numeri')}catch(e){return avviso_(spiega(e))}
  quanti=n;const al=allarme();if(al){setMeta({visti:{s:sogliaDi(num(n.account)),pieno:num(n.byte)>=LIMITI.byte*.7}});ridisegna()}
  const c=x=>num(x).toLocaleString(EN?'en-GB':'it-IT'),mb=x=>(num(x)/1048576).toLocaleString(EN?'en-GB':'it-IT',{maximumFractionDigits:0}),
    q=(v,t)=>`<div><b>${c(v)}</b>${t}</div>`,
    uso=(t,v,max,testo)=>{const pc=Math.min(100,num(v)/max*100);return `<p style="margin:14px 0 4px;display:flex;justify-content:space-between;gap:8px"><span>${t}</span><b>${testo}</b></p><div class="usoL" role="img" aria-label="${pc.toFixed(1)}%"><i style="width:${Math.max(1,pc)}%${pc>=70?';background:#F0A84B':''}"></i></div>`},
    peggio=Math.max(num(n.attivi30)/LIMITI.account,num(n.byte)/LIMITI.byte)*100;
  apri(`<h2>${L('Numeri dell\'app','App numbers')}</h2><h3>Account</h3><div class="stat4 tre3">${q(n.account,L('in totale','in total'))}${q(n.nuovi7,L('nuovi in 7 giorni','new in 7 days'))}${q(n.nuovi30,L('nuovi in 30 giorni','new in 30 days'))}${q(n.attivi1,L('attivi oggi','active today'))}${q(n.attivi7,L('attivi in 7 giorni','active in 7 days'))}${q(n.attivi30,L('attivi in 30 giorni','active in 30 days'))}</div>`+
    `<p class="${num(n.account)>=SOGLIA?'err':'mute'}">${num(n.account)>=SOGLIA?L('È il momento di decidere insieme cosa cambiare prima di crescere ancora.','Time to decide together what to change before growing further.'):L(`Ti avviso a ${SOGLIA} account, a ${SOGLIA+100} e poi ogni 100.`,`You get a warning at ${SOGLIA} accounts, at ${SOGLIA+100}, then every 100.`)}</p><h3>${L('Uso','Usage')}</h3><div class="stat4">${q(n.amicizie,L('amicizie','friendships'))}${q(n.aperti,L('scambi aperti','open trades'))}${q(n.conclusi,L('scambi conclusi','trades done'))}${q(n.carte,L('carte','cards'))}</div>`+
    `<h3>${L('Piano gratuito del server','Free server plan')}</h3>${uso(L('Spazio','Space'),n.byte,LIMITI.byte,mb(n.byte)+' / 500 MB')}${uso(L('Account attivi in 30 giorni','Accounts active in 30 days'),n.attivi30,LIMITI.account,c(n.attivi30)+' / '+c(LIMITI.account))}`+
    `<p class="${peggio>=70?'err':'mute'}">${peggio>=70?L('Ti stai avvicinando al limite: è il momento di passare al piano Pro (da 25 dollari al mese).','You are getting close to the limit: time to move to the Pro plan (from 25 dollars a month).'):L('Spazio e account sono ben sotto i limiti. Dal 70% qui compare un avviso.','Space and accounts are well below the limits. A warning shows here from 70%.')}</p><p class="mute">${L('Il traffico (5 GB al mese) si vede solo su','Traffic (5 GB a month) is only shown on')} <a href="https://supabase.com/dashboard/org/_/usage" target="_blank" rel="noopener" style="color:#e5b85c">Supabase</a>.</p>`);
}

// ---------- QR e amicizie ----------
let qrG=''; // playgroup scelto per il link e il QR ('' = nessuno)
const link=()=>{const g=mieiG().find(g=>g.id===qrG);return BASE+'?amico='+st.io.codice+(g?'&gruppo='+g.codice:'')};
async function mostraQR(){
  if(!dentro())return account();
  if(!st)return avviso_(statoSync());
  if(!window.qrcode)try{await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='qr.js';s.onload=ok;s.onerror=ko;document.head.append(s)})}catch(e){}
  let img='';if(window.qrcode){const q=qrcode(0,'M');q.addData(link());q.make();img=q.createSvgTag({cellSize:4,margin:16,scalable:true})}
  const g=mieiG().find(g=>g.id===qrG),ch=(id,n)=>`<button class="chip ${(g?.id||'')===id?'on':''}" data-on="qrg" data-id="${id}" aria-pressed="${(g?.id||'')===id}">${n}</button>`;
  apri(`<h2>${L('Il mio QR','My QR code')}</h2><p>${L('Il tuo amico lo inquadra con la fotocamera del telefono: si apre l\'app, crea l\'account e ti arriva la sua richiesta.','Your friend points their phone camera at it: the app opens, they create an account and you get their request.')}</p>${grOk()?`<h3>${L('Vuoi invitarlo anche in un playgroup?','Invite them to a playgroup too?')}</h3><div class="chips gch">${ch('',L('No','No'))}${mieiG().map(x=>ch(x.id,nomeG(x))).join('')}<button class="chip" data-on="qrnuovo">+ ${L('Nuovo playgroup','New playgroup')}</button></div>${g?`<p class="mute">${L('Chi apre questo link o inquadra questo QR si vede chiedere se vuole entrare in','Anyone who opens this link or scans this QR is asked if they want to join')} <b>${nomeG(g)}</b>.</p>`:''}`:''}<div class="duebtn"><button class="oro" data-on="manda">${L('Manda il link','Send the link')}</button></div><div class="qrb">${img}</div>${g?'':`<p style="text-align:center">${L('oppure il codice','or the code')} <b class="cod">${esc(st.io.codice)}</b></p>`}`+
    voceOn('leggi',L('Aggiungi un amico','Add a friend'),ico.persone,L('Inquadra il suo QR o scrivi il suo codice','Scan their QR or type their code'))+`<p><button data-on="ncod">${L('Cambia codice','Change code')}</button> <span class="mute">${L('Il vecchio QR smette di funzionare.','The old QR stops working.')}</span></p>`);
}
async function chiedi_(c){
  try{
    const r=await rpc('chiedi_amicizia',{p_codice:c});localStorage.removeItem(KI);
    avviso_(r.stato==='amici'?L(`Tu e ${r.nick} siete amici.`,`You and ${r.nick} are friends.`):L(`Richiesta mandata a ${r.nick}: deve solo accettarla.`,`Request sent to ${r.nick}: they just need to accept it.`));await giro();return true;
  }catch(e){if(e.codice==='CODICE'||e.codice==='TU_STESSO')localStorage.removeItem(KI);avviso_(spiega(e));return false}
}
const codiceDa=t=>{const m=String(t).match(/[?&]amico=([A-Za-z0-9]{8})\b/)||String(t).trim().match(/^([A-Za-z0-9]{8})$/);return m?m[1].toUpperCase():''};
const gruppoDa=t=>{const a=codiceDa(t),m=a&&String(t).match(/[?&]gruppo=([A-Za-z0-9]{8})\b/);return m?m[1].toUpperCase()+'.'+a:''};
const tieniG=t=>{const g=gruppoDa(t);if(g)localStorage.setItem(KG,g)};
function leggiQR(){
  let flusso=null,vivo=true;
  apri(`<h2>${L('Aggiungi un amico','Add a friend')}</h2>${window.BarcodeDetector?`<video id="onv" playsinline muted style="width:100%;border-radius:12px;background:#000;min-height:180px"></video><p class="mute" id="onvm">${L('Inquadra il suo QR','Point at their QR code')}</p>`:`<p>${L('Inquadra il suo QR con la fotocamera del telefono, oppure scrivi il suo codice.','Point your phone camera at their QR code, or type their code.')}</p>`}<form id="onk"><p style="display:flex;gap:8px"><input id="onkc" maxlength="8" placeholder="${L('Codice di 8 caratteri','8-character code')}" autocapitalize="characters" autocomplete="off" style="flex:1;min-width:0"><button class="oro" style="width:auto">OK</button></p></form>`);
  const fine=()=>{vivo=false;flusso?.getTracks().forEach(t=>t.stop())};
  const usa=async c=>{if(await chiedi_(c)){fine();mostraAmici()}};
  $('onk').onsubmit=e=>{e.preventDefault();const c=codiceDa($('onkc').value);c?usa(c):avviso_(spiega({codice:'CODICE'}))};
  const v=$('onv');if(!v)return;
  (async()=>{
    try{
      const det=new BarcodeDetector({formats:['qr_code']});
      flusso=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      if(!v.isConnected||!add.open)return fine();
      v.srcObject=flusso;await v.play();
      while(vivo){
        if(!v.isConnected||!add.open)return fine();
        const t=(await det.detect(v).catch(()=>[]))[0]?.rawValue||'',c=codiceDa(t);
        if(c){fine();tieniG(t);if(await chiedi_(c))mostraAmici();return}
        await wait(250);
      }
    }catch(e){fine();if($('onvm'))$('onvm').textContent=L('Fotocamera non disponibile: scrivi il codice qui sotto.','Camera not available: type the code below.')}
  })();
}
const faccia=n=>`<span class="avatar" style="width:44px;height:44px;font-size:19px">${esc([...(n||'?')][0].toUpperCase())}</span>`;
let cercaAm='';
const rigaAmico=a=>`<button class="row" data-on="amico" data-id="${a.id}">${faccia(a.nick)}<span><b>${esc(a.nick)}</b><span class="mute">${a.binder.reduce((t,x)=>t+x.q,0)} ${L('carte offerte','cards offered')} · ${a.wish.length} ${L('cercate','wanted')}</span></span>›</button>`;
const listaAmici=(q='')=>[...amici_.values()].filter(a=>norm(a.nick).includes(norm(q.trim()))).sort((a,b)=>a.nick.localeCompare(b.nick)).map(rigaAmico).join('')||`<p class="mute">${amici_.size?L('Nessun amico con questo nome.','No friend with this name.'):L('Ancora nessun amico. Fai inquadrare il tuo QR.','No friends yet. Let someone scan your QR code.')}</p>`;
const richiesteHtml=()=>inviti().map(invitoHtml).join('')+st.amici.filter(a=>a.stato==='attesa').map(a=>`<div class="blocco"><div class="prof">${faccia(a.nick)}<div><b>${esc(a.nick)}</b><span class="mute">${a.mia?L('Aspetti che accetti','Waiting for them to accept'):L('Vuole essere tuo amico','Wants to be your friend')}</span></div></div><div class="duebtn">${a.mia?'':`<button class="oro" data-on="si" data-id="${a.id}">${L('Accetta','Accept')}</button>`}<button data-on="togli" data-id="${a.id}">${a.mia?L('Annulla la richiesta','Cancel request'):L('Rifiuta','Decline')}</button></div></div>`).join('');
const duoAmici=()=>`<div class="duebtn"><button class="oro" data-on="qr">${L('Il mio QR','My QR code')}</button><button data-on="leggi">${L('Aggiungi un amico','Add a friend')}</button></div>`;
function amiciHtml(){
  if(!st)return `<p class="mute">${statoSync()}</p>`;
  const r=richiesteHtml();return r+(amici_.size||!r?listaAmici():'')+duoAmici()+voceG();
}
function mostraAmici(){apri(`<div data-vivo="amici"></div><h2>${L('Amici','Friends')}</h2>`+amiciHtml())}

// ---------- playgroup (versione 35, supabase/04-gruppi.sql) ----------
// Si entra solo su invito e solo dicendo di sì. Finché il server non ha l'aggiornamento, l'app non mostra niente di tutto questo.
let gr=null,tGr=0,nGr=0,gAperto='',dopoInvito=null;const annunciati=new Set();
const grOk=()=>meta().gr===true;
const mieiG=()=>(gr||[]).filter(g=>g.stato==='dentro'),inviti=()=>(gr||[]).filter(g=>g.stato==='invitato');
const nomeG=g=>`<bdi data-nt>${esc(g.nome)}</bdi>`; // data-nt: il dizionario inglese non tocca i nomi scritti dalle persone
const personeG=n=>n+' '+(n===1?L('persona','person'):L('persone','people'));
const leggiG=l=>arr(l).filter(buono).map(g=>({id:g.id,nome:str(g.nome,40),stato:g.stato==='dentro'?'dentro':'invitato',da:str(g.da,30),n:num(g.n),codice:/^[A-Z0-9]{8}$/.test(g.codice)?g.codice:'',capo:g.capo,membri:arr(g.membri).filter(buono).map(m=>({id:m.id,nick:str(m.nick,30),stato:m.stato==='dentro'?'dentro':'invitato'}))}));
async function leggiGruppi(){
  if(!grOk()&&Date.now()-tGr<300000)return false;tGr=Date.now();
  const n=nGr;let l;try{l=await rpc('gruppi')}catch(e){if(e.stato!==404)throw e;return false}
  if(!dentro())return false;
  if(!grOk())setMeta({gr:true});
  if(await apriInvitoG())l=await rpc('gruppi');
  if(n!==nGr)return false; // nel frattempo un comando ha già riletto l'elenco
  const prima=gr;gr=leggiG(l);
  for(const g of prima?mieiG():[]){const p=prima.find(x=>x.id===g.id);if(p?.stato!=='dentro')continue;
    const m=g.membri.find(m=>m.stato==='dentro'&&m.id!==uid()&&!p.membri.some(x=>x.id===m.id&&x.stato==='dentro'));
    if(m)avviso_(L(`${m.nick} è entrato in ${g.nome}.`,`${m.nick} joined ${g.nome}.`))}
  return JSON.stringify(prima)!==JSON.stringify(gr);
}
// invito arrivato da un link o da un QR: il server lo registra, poi l'app chiede se si vuole entrare
async function apriInvitoG(){
  const [c,a]=(localStorage.getItem(KG)||'').split('.');if(!c)return false;
  const dopo=x=>setTimeout(()=>avviso_(x),invito()?4500:0); // con un'amicizia in arrivo, prima si legge quell'avviso
  try{
    const r=await rpc('apri_invito_gruppo',{p_codice:c,p_amico:a||null});localStorage.removeItem(KG);
    if(r.stato==='dentro')dopo(L(`Sei già nel gruppo ${r.nome}.`,`You are already in the group ${r.nome}.`));else visto(r.id,false);
    return true;
  }catch(e){if(!['INVITO_GRUPPO','GRUPPO_PIENO'].includes(e.codice))throw e;localStorage.removeItem(KG);dopo(spiega(e));return false}
}
const visto=(id,si)=>{const v=arr(meta().gvisti).filter(x=>x!==id);setMeta({gvisti:si?[...v,id].slice(-100):v})};
// la domanda si apre da sola una volta per invito; poi resta tra le richieste, in Amici e in Groups
function chiediGruppo(){
  const g=dentro()&&!fermo&&inviti().find(g=>!arr(meta().gvisti).includes(g.id));if(!g)return;
  if(document.querySelector('dialog[open]')||document.activeElement?.matches?.('input,textarea,select')||typeof sel!=='undefined'&&sel||micAttivo){
    if(!annunciati.has(g.id)){annunciati.add(g.id);avviso_(testoInvito(g))}return}
  visto(g.id,true);dopoInvito=null;
  apri(`<div data-inv></div><h2>${L('Vuoi entrare nel gruppo','Do you want to join the group')} ${nomeG(g)}?</h2><p>${g.da?L(`Ti ha invitato ${esc(g.da)}.`,`${esc(g.da)} invited you.`)+' ':''}${personeG(g.n)} ${L('nel gruppo.','in the group.')}</p><p class="mute">${L('Chi è nel gruppo vede il tuo nickname. Le tue carte le vede solo chi può già vederle.','Group members see your nickname. Your cards stay visible only to people who can already see them.')}</p><div class="duebtn"><button class="oro" data-on="gsi" data-id="${g.id}">${L('Entra','Join')}</button><button data-on="gno" data-id="${g.id}">${L('Rifiuta','Decline')}</button></div><p><button data-on="gdopo">${L('Decido dopo','Decide later')}</button></p>`);
}
const testoInvito=g=>g.da?L(`${g.da} ti invita nel gruppo ${g.nome}.`,`${g.da} invites you to the group ${g.nome}.`):L(`Sei invitato nel gruppo ${g.nome}.`,`You are invited to the group ${g.nome}.`);
const invitoHtml=g=>`<div class="blocco"><div class="prof">${faccia(g.nome)}<div><b>${nomeG(g)}</b><span class="mute">Playgroup · ${g.da?L(`Ti invita ${esc(g.da)}`,`${esc(g.da)} invites you`)+' · ':''}${personeG(g.n)}</span></div></div><div class="duebtn"><button class="oro" data-on="gsi" data-id="${g.id}">${L('Entra','Join')}</button><button data-on="gno" data-id="${g.id}">${L('Rifiuta','Decline')}</button></div></div>`;
const chiudiInvito=()=>{if(add.querySelector('[data-inv]')){add.close();const f=dopoInvito;dopoInvito=null;f?.();return true}return false};
// dopo ogni comando si rilegge l'elenco dal server
async function comandoG(f,arg){
  nGr++;
  try{const r=await rpc(f,arg);nGr++;gr=leggiG(await rpc('gruppi'));ridisegna();return{r}}
  catch(e){avviso_(spiega(e));try{gr=leggiG(await rpc('gruppi'));ridisegna()}catch(x){}return null}
}
async function rispondiG(id,si){
  const g=inviti().find(g=>g.id===id),o=await comandoG('rispondi_gruppo',{p_gruppo:id,p_si:si});visto(id,false);
  const seguito=!!dopoInvito;
  if(!chiudiInvito()&&!o)return;
  if(o&&si){avviso_(L(`Sei entrato nel gruppo ${g?.nome||''}.`,`You joined the group ${g?.nome||''}.`));if(!seguito)paginaG(id)}
}
function nuovoG(poi,indietro){
  apri(`<h2>${L('Nuovo playgroup','New playgroup')}</h2><form id="ngf"><label>${L('Nome del gruppo','Group name')}<input id="ngn" minlength="2" maxlength="40" required autocomplete="off" placeholder="${L('es. Playgroup Padova','e.g. Playgroup Padova')}" style="width:100%"></label><div class="duebtn"><button class="oro">${L('Crea','Create')}</button></div></form>`);
  $('ngn').focus();
  $('ngf').onsubmit=async e=>{e.preventDefault();const b=$('ngf').querySelector('.oro');b.disabled=true;const o=await comandoG('crea_gruppo',{p_nome:$('ngn').value.trim()});if(o)poi(o.r);else b.disabled=false};
}
const rigaG=g=>`<button class="row" data-on="gapri" data-id="${g.id}">${faccia(g.nome)}<span><b>${nomeG(g)}</b><span class="mute">${personeG(g.n)}</span></span>›</button>`;
const voceG=()=>grOk()?voceOn('gelenco','Playgroup',ico.persone,mieiG().length?L('I tuoi gruppi','Your groups')+': '+mieiG().length:L('Crea un gruppo e invita gli amici','Create a group and invite your friends')):'';
function paginaG(id){
  const g=mieiG().find(g=>g.id===id);if(!g){if(add.open)add.close();return}
  gAperto=id;const capo=g.capo===uid();
  const riga=m=>{
    const a=st?.amici.find(a=>a.id===m.id),io=m.id===uid();
    const nota=[io?L('tu','you'):'',m.id===g.capo?L('responsabile','owner'):'',m.stato==='invitato'?L('non ha ancora risposto','has not answered yet'):''].filter(Boolean).join(' · ');
    const chi_=`${faccia(m.nick)}<span><b><bdi data-nt>${esc(m.nick)}</bdi></b>${nota?`<span class="mute">${nota}</span>`:''}</span>`;
    return `<div class="gm">${amici_.has(m.id)?`<button class="gmc" data-on="amico" data-id="${m.id}">${chi_}</button>`:`<div class="gmc">${chi_}</div>`}${!io&&m.stato==='dentro'&&a?.stato!=='amici'?a?.mia===false?`<button data-on="si" data-id="${m.id}">${L('Accetta l\'amicizia','Accept friend')}</button>`:`<button data-on="gamicizia" data-id="${m.id}" ${a?'disabled':''}>${a?L('Richiesta inviata','Request sent'):L('Aggiungi amico','Add friend')}</button>`:''}${capo&&!io?`<button class="no" data-on="gtogli" data-id="${m.id}">${L('Togli','Remove')}</button>`:''}</div>`};
  const y=add.open&&add.querySelector('[data-vivo=gruppo]')?add.scrollTop:0;
  apri(`<div data-vivo="gruppo"></div><h2>${nomeG(g)}</h2><p class="mute">${personeG(g.n)}</p><div class="duebtn"><button class="oro" data-on="gamici">${L('Invita un amico','Invite a friend')}</button><button data-on="gqr">${L('Link e QR del gruppo','Group link and QR')}</button></div><div style="margin-top:12px">${g.membri.map(riga).join('')}</div><p class="mute">${L('Per vedere le carte e scambiare serve l\'amicizia.','You need to be friends to see cards and trade.')}</p><p class="gfine">${capo?`<button data-on="gnome">${L('Cambia nome','Rename')}</button>`:''}<button data-on="gesci">${L('Esci dal gruppo','Leave group')}</button>${capo?`<button class="no" data-on="gelimina">${L('Elimina il gruppo','Delete group')}</button>`:''}</p>`);
  add.scrollTop=y;
}
const statoIn=(g,id)=>g.membri.find(m=>m.id===id)?.stato;
const rigaInvito=(az,g,id,testo)=>{const s=statoIn(g,id);return `<button class="row" data-on="${az}" data-g="${g.id}" data-id="${id}" ${s?'disabled':''}>${testo}${s?`<span class="mute gst">${s==='dentro'?L('è già nel gruppo','already in the group'):L('invitato','invited')}</span>`:'<b class="gst">+</b>'}</button>`};
// dalla pagina di un amico: in un gruppo nuovo o in uno che c'è già
function invitaIn(id){
  const a=amici_.get(id);if(!a)return;const l=mieiG();
  apri(`<h2>${L(`Invita ${esc(a.nick)} in un playgroup`,`Invite ${esc(a.nick)} to a playgroup`)}</h2>`+voceOn('gnuovoper',L('Crea un nuovo playgroup','Create a new playgroup'),ico.persone,'',`data-id="${id}"`)+
    (l.length?`<h3>${L('Aggiungi a uno esistente','Add to an existing one')}</h3>`+l.map(g=>rigaInvito('ginvita',g,id,`${faccia(g.nome)}<span><b>${nomeG(g)}</b><span class="mute">${personeG(g.n)}</span></span>`)).join(''):''));
}
function amiciPerG(){
  const g=mieiG().find(g=>g.id===gAperto);if(!g)return;const l=[...amici_.values()].sort((a,b)=>a.nick.localeCompare(b.nick));
  apri(`<h2>${L('Invita in','Invite to')} ${nomeG(g)}</h2>`+(l.map(a=>rigaInvito('ginvita2',g,a.id,`${faccia(a.nick)}<span><b><bdi data-nt>${esc(a.nick)}</bdi></b></span>`)).join('')||`<p class="mute">${L('Ancora nessun amico nell\'app: manda il link del gruppo.','No friends in the app yet: send the group link.')}</p>`)+`<div class="duebtn"><button data-on="gapri" data-id="${g.id}">${L('Torna al gruppo','Back to the group')}</button><button data-on="gqr">${L('Link e QR del gruppo','Group link and QR')}</button></div>`);
}
async function invitaG(g,id){
  const n=amici_.get(id)?.nick||'',o=await comandoG('invita_gruppo',{p_gruppo:g,p_id:id});
  if(o)avviso_(o.r==='dentro'?L(`${n} è già nel gruppo.`,`${n} is already in the group.`):L(`Invito mandato a ${n}: deve solo accettare.`,`Invite sent to ${n}: they just need to accept.`));
  return!!o;
}
const gCorr=()=>mieiG().find(g=>g.id===gAperto);

// ---------- pagina di un amico ----------
const foto=id=>`https://cards.scryfall.io/small/front/${id[0]}/${id[1]}/${id}.jpg`;
const cartaRiga=(x,destra='',nota='')=>`<div class="dk"><img src="${foto(x.id)}" alt="" loading="lazy"><span><b>${esc(x.name??x.n)}${x.f?' (foil)':''}</b><span class="mute">${[x.set&&esc(x.set.toUpperCase()),x.l&&x.l.toUpperCase(),x.cond,nota].filter(Boolean).join(' · ')}</span></span>${destra}</div>`;
const cerco=x=>mioProfilo().wish.some(w=>vuole(w,x));
let filtroA='';
function paginaAmico(id,tab='offre'){
  const a=chi(id);if(!a)return mostraAmici();
  const attesa=st.amici.some(x=>x.id===id);
  const w=mioProfilo().wish,mie=mioProfilo().binder;
  const l=(tab==='offre'?a.binder.map(x=>({...x,ok:w.some(y=>vuole(y,x))})):a.wish.map(x=>({...x,ok:mie.some(y=>vuole(x,y))}))).sort((x,y)=>y.ok-x.ok||y.eur-x.eur);
  apri(`<div class="prof">${faccia(a.nick)}<h2 style="margin:0">${esc(a.nick)}</h2></div><div class="duebtn">${a.amico?`<button class="oro" data-on="nuova" data-id="${id}">${L('Proponi uno scambio','Propose a trade')}</button>`:`<button class="oro" data-on="chiedia" data-id="${id}" ${attesa?'disabled':''}>${attesa?L('Richiesta in attesa','Request pending'):L('Chiedi l\'amicizia per scambiare','Ask to be friends to trade')}</button>`}</div>${a.amico&&grOk()?`<div class="duebtn"><button data-on="ginvitain" data-id="${id}">${L('Invita in un playgroup','Invite to a playgroup')}</button></div>`:''}<div class="tabs" style="margin-top:12px"><button class="chip ${tab==='offre'?'on':''}" data-on="amico" data-id="${id}">${L('Offre','Offers')} (${a.binder.reduce((t,x)=>t+x.q,0)})</button><button class="chip ${tab==='offre'?'':'on'}" data-on="amicow" data-id="${id}">${L('Cerca','Wants')} (${a.wish.length})</button></div>`+
    (tab==='offre'?a.mazzi.map(m=>`<div class="dk"><span><b>${L('Mazzo','Deck')}: ${esc(m.nome)}</b><span class="mute">${m.n} ${L('carte','cards')} · ${L(...MKT[m.av])}</span></span><span class="dkp">${fv(m.pz)}</span></div>`).join(''):'')+
    `<input id="onq" placeholder="${L('Filtra per nome','Filter by name')}" style="width:100%"><div id="onl"></div>${a.amico?`<p><button data-on="togli" data-id="${id}" class="no">${L('Togli dagli amici','Remove friend')}</button></p>`:''}`);
  const disegna_=()=>{const q=norm($('onq').value),v=l.filter(x=>norm(x.name).includes(q));$('onl').innerHTML=v.slice(0,100).map(x=>cartaRiga(x,`<span class="dkp">${x.q>1?x.q+'× ':''}${x.eur?fv(x.eur):''}</span>`,(tab==='offre'?L(...MKT[x.av]):x.any?L('qualsiasi edizione','any printing'):L('solo questa versione','only this version')+(x.f===false?' · '+L('non foil','non-foil'):'')+(x.cmin?' · '+(x.cmin==='NM'?'NM':L('almeno ','at least ')+x.cmin):''))+(x.ok?` · <b class="cer">★ ${tab==='offre'?L('la cerchi','you want it'):L('ce l\'hai','you have it')}</b>`:''))).join('')+(v.length>100?`<p class="mute">${L(`Altre ${v.length-100}: filtra per nome.`,`${v.length-100} more: filter by name.`)}</p>`:'')||`<p class="mute">${L('Nessuna carta.','No cards.')}</p>`};
  $('onq').oninput=disegna_;disegna_();
}

// ---------- preparare una proposta ----------
let bz=null;
const kC=x=>[x.id,x.f?1:0,x.l||'en',x.cond||'NM'].join('|');
const aVoce=x=>({n:x.name,p:x.eur,id:x.id,f:!!x.f,l:x.l||'en',cond:x.cond||'NM'});
function nuova(id,iniziale){
  const a=amici_.get(id);if(!a)return;
  const io=mioProfilo(),una=l=>{const v=new Set();return l.filter(x=>!v.has(x.oid||x.id)&&v.add(x.oid||x.id)).map(aVoce)};
  bz=iniziale||{amico:id,nick:a.nick,io:una(io.binder.filter(x=>scambiabile(x)&&a.wish.some(w=>vuole(w,x)))).slice(0,300),tu:una(a.binder.filter(x=>scambiabile(x)&&io.wish.some(w=>vuole(w,x)))).slice(0,300),soldi:0,msg:''};
  bz.lato='tu';componi();
}
function opzioni(){
  const a=amici_.get(bz.amico),io=mioProfilo(),m=new Map(),su=(x,q,ok)=>{const k=kC(x),y=m.get(k);y?(y.q+=q,y.ok||=ok):m.set(k,{...x,q,ok})};
  if(bz.lato==='tu')for(const x of a?.binder||[])su(x,x.q,io.wish.some(w=>vuole(w,x)));
  else{
    const v=a?.wish||[];
    if(bz.tutte)for(const [p,l] of Object.entries(db.places)){if(!isWL(p))for(const r of l){const c=db.cards[r.id];if(!r.m&&c)su({oid:c.oid,id:c.id,name:c.name,set:c.set,f:!!r.f,l:r.l||'en',cond:r.cond||'NM',eur:price(c,r.f)},r.q,v.some(w=>vuole(w,{oid:c.oid,id:c.id,set:c.set,num:c.num,f:!!r.f,l:r.l||'en',cond:r.cond||'NM'})))}}
    else for(const x of io.binder)su(x,x.q,v.some(w=>vuole(w,x)));
  }
  const presi={};for(const c of bz[bz.lato]){const k=kC(c);presi[k]=(presi[k]||0)+1;if(!m.has(k))m.set(k,{id:c.id,name:c.n,f:c.f,l:c.l,cond:c.cond,eur:c.p,q:0,ok:false});}
  for(const [k,n] of Object.entries(presi)){const x=m.get(k);x.q=Math.max(x.q,n);x.n=n}
  return[...m.entries()].sort(([,x],[,y])=>!!y.n-!!x.n||y.ok-x.ok||y.eur-x.eur);
}
const tot=l=>l.reduce((t,c)=>t+c.p,0);
const pari=(d,s)=>{const x=d+s;return Math.abs(x)<.01?L('Scambio pari','Even trade'):x>0?L('Dai di più tu','You give more')+': '+fv(x):L('Ricevi di più tu','You get more')+': '+fv(-x)};
function componi(){
  const k=vv().main,s=Math.abs(bz.soldi*tasso(k));
  apri(`<h2>${bz.sid?L('Controproposta per','Counter-offer for'):L('Proposta per','Offer for')} ${esc(bz.nick)}</h2><div class="tabs"><button class="chip" data-on="lato" data-l="tu"></button><button class="chip" data-on="lato" data-l="io"></button></div><input id="bzq" placeholder="${L('Cerca una carta','Search a card')}" style="width:100%"><label id="bzt" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" ${bz.tutte?'checked':''} style="width:22px;height:22px">${L('Mostra tutta la mia collezione (la vedi solo tu)','Show my whole collection (only you see it)')}</label><div id="bzl" class="bzl"></div>`+
    `<div class="bzs"><p id="bzr"></p><p style="display:flex;gap:8px"><select id="bzv" style="flex:1;min-width:0"><option value="0">${L('Niente soldi','No money')}</option><option value="1">${L('Aggiungo io','I add')}</option><option value="-1">${L('Chiedo in più','I ask for')}</option></select><input id="bzn" type="number" inputmode="decimal" min="0" step="0.01" value="${s?s.toFixed(2):''}" placeholder="${VALUTE[k].s}" style="width:110px"></p><input id="bzm" maxlength="500" value="${esc(bz.msg)}" placeholder="${L('Messaggio (facoltativo)','Message (optional)')}" style="width:100%"><button class="oro" id="bzok" style="margin-top:8px">${L('Manda la proposta','Send offer')}</button></div>`);
  add.dataset.chiedi=1;add.dataset.testo=L('Chiudere senza mandare la proposta?','Close without sending the offer?');
  $('bzv').value=String(Math.sign(bz.soldi));
  $('bzq').oninput=listaBz;$('bzt').querySelector('input').onchange=e=>{bz.tutte=e.target.checked;listaBz()};
  $('bzv').onchange=$('bzn').oninput=()=>{bz.soldi=+$('bzv').value*(Math.max(0,+$('bzn').value)||0)/tasso(k);bz.soldi=Math.round(bz.soldi*100)/100;$('bzn').hidden=$('bzv').value==='0';riassunto()};
  $('bzn').hidden=!bz.soldi;$('bzm').oninput=()=>bz.msg=$('bzm').value;
  $('bzok').onclick=async()=>{
    if(!bz.io.length&&!bz.tu.length)return avviso_(spiega({codice:'LISTA'}));
    $('bzok').disabled=true;
    try{await rpc('proponi',{p_a:bz.amico,p_io:bz.io,p_tu:bz.tu,p_soldi:bz.soldi,p_msg:bz.msg.trim(),p_id:bz.sid||null});const n=bz.nick;bz=null;add.close();avviso_(L(`Proposta mandata a ${n}.`,`Offer sent to ${n}.`));await giro();if(cur!=='#')menu('#')}
    catch(e){avviso_(spiega(e));if($('bzok'))$('bzok').disabled=false}
  };
  listaBz();
}
function riassunto(){
  const c=add.querySelectorAll('[data-on=lato]');
  c[0].textContent=L('Ricevo','I get')+` (${bz.tu.length})`;c[1].textContent=L('Do','I give')+` (${bz.io.length})`;c.forEach(b=>b.classList.toggle('on',b.dataset.l===bz.lato));
  $('bzr').innerHTML=`${L('Ricevo','I get')} <b>${fv(tot(bz.tu))}</b> · ${L('Do','I give')} <b>${fv(tot(bz.io))}</b><br><span class="mute">${pari(tot(bz.io)-tot(bz.tu),bz.soldi)}</span>`;
}
function listaBz(){
  $('bzt').style.display=bz.lato==='io'?'flex':'none';
  const q=norm($('bzq').value),v=opzioni().filter(([,x])=>norm(x.name).includes(q));
  $('bzl').innerHTML=v.slice(0,80).map(([k,x])=>cartaRiga(x,`<span class="pm"><button data-on="meno" data-k="${esc(k)}" ${x.n?'':'disabled'} aria-label="−">−</button><b>${x.n||0}</b><button data-on="piu" data-k="${esc(k)}" ${(x.n||0)<x.q?'':'disabled'} aria-label="+">+</button></span>`,fv(x.eur)+(x.q>1?` · ${x.q}×`:'')+(x.ok?` · <b class="cer">★ ${bz.lato==='tu'?L('la cerchi','you want it'):L('la cerca','they want it')}</b>`:''))).join('')+(v.length>80?`<p class="mute">${L('Cerca per nome per vedere le altre.','Search by name to see the rest.')}</p>`:'')||
    `<p class="mute">${bz.lato==='tu'?L('Non offre ancora carte.','They are not offering any cards yet.'):L('Non hai carte nel Trade binder: accendi "Mostra tutta la mia collezione".','You have no cards in your Trade binder: turn on "Show my whole collection".')}</p>`;
  riassunto();
}

// ---------- proposte ricevute e mandate ----------
const STATI={proposta:['In attesa','Pending'],accettata:['Accettata','Accepted'],rifiutata:['Rifiutata','Declined'],annullata:['Annullata','Cancelled'],conclusa:['Conclusa','Completed']};
const gruppi=()=>{const v=st?.scambi||[];return{ric:v.filter(s=>s.stato==='proposta'&&s.turno===uid()),inv:v.filter(s=>s.stato==='proposta'&&s.turno!==uid()),corso:v.filter(s=>s.stato==='accettata'),fine:v.filter(s=>s.stato==='rifiutata'||s.stato==='annullata').slice(0,10)}};
const rigaS=s=>{const x=lati(s);return `<button class="row" data-on="offerta" data-id="${s.id}">${faccia(s.nick)}<span><b>${esc(s.nick)}</b><span class="mute">${L('Ricevi','You get')} ${x.tu.length} · ${L('Dai','You give')} ${x.io.length} · ${s.stato==='accettata'?(x.conf?L('aspetti la sua conferma','waiting for their confirmation'):L('da confermare dopo lo scambio','confirm after you swap')):s.stato==='proposta'?(s.turno===uid()?L('tocca a te','your turn'):L('aspetti risposta','waiting for a reply')):L(...STATI[s.stato])}</span></span>›</button>`};
function offerte(){
  const g=gruppi();
  return `<section class="blocco"><div class="bt"><i>${ico.posta}</i><div><b>${L('Proposte','Offers')}</b><span class="mute">${L('Scambi con i tuoi amici','Trades with your friends')}</span></div></div><div class="tre"><button data-on="elenco" data-g="ric"><b>${g.ric.length}</b>${L('Ricevute','Received')}</button><button data-on="elenco" data-g="inv"><b>${g.inv.length}</b>${L('Inviate','Sent')}</button><button data-on="elenco" data-g="corso"><b>${g.corso.length}</b>${L('In corso','In progress')}</button></div>${[...g.ric,...g.corso,...g.inv].map(rigaS).join('')}<div class="duebtn"><button class="oro" data-on="conchi">${L('Nuova proposta','New offer')}</button></div></section>`;
}
function elenco(k){const g=gruppi()[k],n={ric:L('Ricevute','Received'),inv:L('Inviate','Sent'),corso:L('In corso','In progress')}[k];apri(`<h2>${n}</h2>`+(g.map(rigaS).join('')||`<p class="mute">${L('Niente qui per ora.','Nothing here for now.')}</p>`)+(k==='inv'&&gruppi().fine.length?`<h3>${L('Rifiutate o annullate','Declined or cancelled')}</h3>`+gruppi().fine.map(rigaS).join(''):''))}
// carte che dovrei dare e che non trovo più nella mia collezione
function nonHo(l){
  const ho={};for(const [p,v] of Object.entries(db.places))if(!isWL(p))for(const r of v)if(!r.m)ho[r.id]=(ho[r.id]||0)+r.q;
  return l.filter(c=>{if(ho[c.id]>0){ho[c.id]--;return false}return true});
}
function offerta(id){
  const s=st?.scambi.find(x=>x.id===id);if(!s)return;
  const x=lati(s),tocca=s.stato==='proposta'&&s.turno===uid(),aperta=s.stato==='proposta'||s.stato==='accettata',m=aperta?nonHo(x.io):[];
  const col=(t,l)=>`<h3>${t} (${l.length}) · ${fv(tot(l))}</h3>${l.map(c=>cartaRiga(c,`<span class="dkp">${c.p?fv(c.p):''}</span>`)).join('')||`<p class="mute">${L('Nessuna carta','No cards')}</p>`}`;
  const b=(a,t,c='')=>`<button class="${c}" data-on="risp" data-r="${a}" data-id="${id}">${t}</button>`;
  apri(`<div class="prof">${faccia(s.nick)}<div><h2 style="margin:0">${esc(s.nick)}</h2><span class="mute">${L(...STATI[s.stato])}</span></div></div>${s.msg?`<p class="blocco">“${esc(s.msg)}”</p>`:''}`+col(L('Ricevi','You get'),x.tu)+col(L('Dai','You give'),x.io)+
    (x.soldi?`<p><b>${x.soldi>0?L('In più paghi tu','You also pay'):L('In più ricevi','You also receive')}: ${v12(Math.abs(x.soldi))}</b></p>`:'')+`<p>${pari(tot(x.io)-tot(x.tu),x.soldi)}</p>`+
    (m.length?`<p class="err">${L('Non trovo più nella tua collezione','No longer found in your collection')}: ${esc(m.map(c=>c.n).join(', '))}</p>`:'')+
    (tocca?`<div class="duebtn">${b('accetta',L('Accetta','Accept'),'oro')}</div><div class="duebtn"><button data-on="contro" data-id="${id}">${L('Modifica e rimanda','Change and send back')}</button>${b('rifiuta',L('Rifiuta','Decline'),'no')}</div>`:
     s.stato==='proposta'?`<div class="duebtn">${b('annulla',L('Ritira la proposta','Withdraw offer'),'no')}</div>`:
     s.stato==='accettata'?`<p>${x.conf?L(`Hai confermato. Quando conferma anche ${esc(s.nick)}, le vostre collezioni si aggiornano da sole.`,`You confirmed. Once ${esc(s.nick)} confirms too, both collections update on their own.`):L('Quando vi siete scambiati le carte di persona, confermate tutti e due: le collezioni si aggiornano da sole.','After you swap the cards in person, both of you confirm: your collections update on their own.')}</p><div class="duebtn">${x.conf?'':b('conferma',L('Scambio fatto','Swap done'),'oro')}${b('annulla',L('Annulla lo scambio','Cancel trade'),'no')}</div>`:''));
}
async function risp(id,a){
  const s=st.scambi.find(x=>x.id===id);if(!s)return;
  const vai=async dest=>{
    if(dest){(db.ondest??={})[id]=dest;db.destScambio=dest;save()}
    try{await rpc('rispondi',{p_id:id,p_azione:a});await giro();const n=st?.scambi.find(x=>x.id===id);n?.stato==='accettata'?offerta(id):add.close()}
    catch(e){avviso_(spiega(e));await giro();offerta(id)}
  };
  if(a==='conferma'&&lati(s).tu.length)return sceltaDest(null,vai);
  if((a==='annulla'||a==='rifiuta')&&!confirm(a==='rifiuta'?L('Rifiutare la proposta?','Decline this offer?'):L('Annullare questo scambio?','Cancel this trade?')))return;
  return vai();
}
function conChi(){
  if(!amici_.size)return mostraAmici();
  if(amici_.size===1)return nuova([...amici_.keys()][0]);
  apri(`<h2>${L('Con chi vuoi scambiare?','Who do you want to trade with?')}</h2>`+[...amici_.values()].map(a=>`<button class="row" data-on="nuova" data-id="${a.id}">${faccia(a.nick)}<span><b>${esc(a.nick)}</b></span>›</button>`).join(''));
}

// ---------- pulsanti ----------
const AZ={
  account:()=>account(),accedi:()=>account(false),crea:()=>account(true),qr:()=>{qrG='';return mostraQR()},amici:mostraAmici,leggi:leggiQR,inst:()=>installaApp(),scegli:scegli_,vis:()=>market(),conchi:conChi,
  mb:()=>{add.close();menu('Collezione');azione('mb')},vtb:()=>{add.close();menu('Trade binder')},vwl:()=>{add.close();menu('Wish List')},
  online:()=>{const f=fermo;fermo=null;add.close();adotta(f.o,f.rev);giro()},
  tengo:()=>{const f=fermo;fermo=null;add.close();f.altro?setMeta({scelto:1}):setMeta({rev:f.rev,sig:''});giro()},
  vuoto:()=>{fermo=null;copia();db={places:{},cards:{},rate:db.rate,rates:db.rates,lang:db.lang,val:db.val,nick:st.io.nick};setMeta({scelto:1});add.close();save();menu('');giro()},
  numeri,
  vb:d=>{db.visBase=d.v;save();const y=add.scrollTop;menuHome();add.scrollTop=y;avviso_(d.v==='Pubblica'?L('Ora le vede chiunque abbia un account.','Now anyone with an account can see them.'):d.v==='Amici'?L('Ora le vedono solo gli amici.','Now only friends can see them.'):L('Ora le vedi solo tu.','Now only you can see them.'))},
  imp:()=>menuHome(),
  amicim:()=>{if(!dentro())return account();mtab='friends';menu('%')},
  chiedia:async d=>{try{const r=await rpc('chiedi_amicizia_a',{p_id:d.id});avviso_(r.stato==='amici'?L(`Tu e ${r.nick} siete amici.`,`You and ${r.nick} are friends.`):L(`Richiesta mandata a ${r.nick}.`,`Request sent to ${r.nick}.`));await giro();paginaAmico(d.id)}catch(e){avviso_(spiega(e))}},
  nick:async()=>{const n=prompt(L('Il tuo nickname','Your nickname'),st?.io.nick||'')?.trim();if(!n)return;try{await rpc('cambia_nick',{p_nick:n});db.nick=n;save();await giro();if(add.open)mioAccount()}catch(e){avviso_(e.codice in MESS?spiega(e):spiega({codice:'NICK'}))}},
  esci:async()=>{if(!confirm(L('Uscire dall\'account?','Sign out?')))return;await giro();const s=meta().sess;setMeta({sess:null});st=null;fermo=null;gr=null;amici_.clear();pubblici_.clear();tPub=0;if(s)http('/auth/v1/logout?scope=local',{},s.a).catch(()=>{});add.close();menu(cur,true)},
  elimina:async()=>{if(!confirm(L('Eliminare l\'account? Spariscono dal server la collezione, gli amici e le proposte. Le carte restano su questo dispositivo.','Delete your account? Your collection, friends and offers are removed from the server. Your cards stay on this device.'))||!confirm(L('Sei sicuro? Non si può annullare.','Are you sure? This cannot be undone.')))return;try{await rpc('elimina_account');localStorage.removeItem(KM);st=null;fermo=null;gr=null;amici_.clear();pubblici_.clear();tPub=0;add.close();menu('')}catch(e){avviso_(spiega(e))}},
  manda:async()=>{const t=L('Scambiamo le carte su Cyclonic Trade:','Let\'s trade cards on Cyclonic Trade:');try{if(navigator.share)await navigator.share({title:'Cyclonic Trade',text:t,url:link()});else{await navigator.clipboard.writeText(link());avviso_(L('Link copiato.','Link copied.'))}}catch(e){if(e.name!=='AbortError')prompt('Link',link())}},
  ncod:async()=>{if(!confirm(L('Cambiare codice? Il vecchio QR non funzionerà più.','Change your code? The old QR will stop working.')))return;try{st.io.codice=await rpc('cambia_codice');mostraQR()}catch(e){avviso_(spiega(e))}},
  si:async d=>{try{await rpc('accetta_amico',{p_id:d.id});await giro()}catch(e){avviso_(spiega(e));giro()}},
  togli:async d=>{const a=st.amici.find(x=>x.id===d.id);if(a?.stato==='amici'&&!confirm(L(`Togliere ${a.nick} dagli amici? Le proposte aperte tra voi si annullano.`,`Remove ${a.nick} from your friends? Open offers between you are cancelled.`)))return;try{await rpc('togli_amico',{p_id:d.id});await giro();if(add.open&&!add.querySelector('[data-vivo=gruppo]'))mostraAmici()}catch(e){avviso_(spiega(e))}},
  qrg:d=>{qrG=d.id;return mostraQR()},qrnuovo:()=>nuovoG(id=>{qrG=id;mostraQR()}),
  gsi:(d,b)=>{b.disabled=true;return rispondiG(d.id,true)},gno:(d,b)=>{b.disabled=true;return rispondiG(d.id,false)},gdopo:chiudiInvito,
  gelenco:()=>{add.close();mtab='groups';menu('%')},gapri:d=>paginaG(d.id),gnuovo:()=>nuovoG(paginaG),gamici:amiciPerG,gqr:()=>{qrG=gAperto;return mostraQR()},
  ginvitain:d=>invitaIn(d.id),gnuovoper:d=>nuovoG(async g=>{await invitaG(g,d.id);paginaG(g)}),
  ginvita:async(d,b)=>{b.disabled=true;await invitaG(d.g,d.id);invitaIn(d.id)},ginvita2:async(d,b)=>{b.disabled=true;await invitaG(d.g,d.id);amiciPerG()},
  gamicizia:async(d,b)=>{b.disabled=true;try{const r=await rpc('chiedi_amicizia_gruppo',{p_id:d.id});avviso_(r.stato==='amici'?L(`Tu e ${r.nick} siete amici.`,`You and ${r.nick} are friends.`):L(`Richiesta mandata a ${r.nick}.`,`Request sent to ${r.nick}.`));await giro();paginaG(gAperto)}catch(e){b.disabled=false;avviso_(spiega(e))}},
  gtogli:d=>{const n=gCorr()?.membri.find(m=>m.id===d.id)?.nick;if(n&&confirm(L(`Togliere ${n} dal gruppo?`,`Remove ${n} from the group?`)))return comandoG('togli_dal_gruppo',{p_gruppo:gAperto,p_id:d.id})},
  gnome:()=>{const n=prompt(L('Nome del gruppo','Group name'),gCorr()?.nome||'')?.trim();if(n)return comandoG('rinomina_gruppo',{p_gruppo:gAperto,p_nome:n})},
  gesci:async()=>{const g=gCorr();if(g&&confirm(g.n===1?L(`Sei l'ultima persona: se esci, ${g.nome} viene eliminato. Uscire?`,`You are the last person: if you leave, ${g.nome} is deleted. Leave?`):L(`Uscire da ${g.nome}?`,`Leave ${g.nome}?`))&&await comandoG('togli_dal_gruppo',{p_gruppo:g.id,p_id:uid()}))add.close()},
  gelimina:async()=>{const g=gCorr();if(g&&confirm(L(`Eliminare ${g.nome} per tutti?`,`Delete ${g.nome} for everyone?`))&&confirm(L('Sei sicuro? Non si può annullare.','Are you sure? This cannot be undone.'))&&await comandoG('elimina_gruppo',{p_gruppo:g.id}))add.close()},
  amico:d=>paginaAmico(d.id),amicow:d=>paginaAmico(d.id,'cerca'),nuova:d=>nuova(d.id),
  lato:d=>{bz.lato=d.l;$('bzq').value='';listaBz()},
  piu:d=>{const x=opzioni().find(([k])=>k===d.k)?.[1];if(x&&(x.n||0)<x.q&&bz[bz.lato].length<300)bz[bz.lato].push(aVoce(x));listaBz()},
  meno:d=>{const l=bz[bz.lato],i=l.findIndex(c=>kC(c)===d.k);if(i>=0)l.splice(i,1);listaBz()},
  elenco:d=>elenco(d.g),offerta:d=>offerta(d.id),risp:(d,b)=>{b.disabled=true;return risp(d.id,d.r).finally?.(()=>b.disabled=false)},
  contro:d=>{const s=st.scambi.find(x=>x.id===d.id),x=lati(s);if(!amici_.has(mio(s)?s.a:s.da))return avviso_(spiega({codice:'NON_AMICI'}));nuova(mio(s)?s.a:s.da,{sid:s.id,amico:mio(s)?s.a:s.da,nick:s.nick,io:x.io,tu:x.tu,soldi:x.soldi,msg:''})},
};
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-on]');if(!b||b.disabled)return;
  e.stopPropagation();e.preventDefault();AZ[b.dataset.on]?.(b.dataset,b);
},true);

// ---------- pezzi usati da index.html ----------
window.ON={
  entraMarket(){if(st&&!inCorso&&Date.now()-tPub>60000)setTimeout(giro)},
  pubbliciHtml:()=>pubblici_.size?`<div class="sez"><h2>${L('Giocatori pubblici','Public players')}</h2></div>`+[...pubblici_.values()].map(rigaAmico).join(''):'',
  // sezione "I miei amici" del Market
  sezAmici(){
    if(!dentro())return this.striscia();if(!st)return `<p class="mute">${statoSync()}</p>`;
    const r=richiesteHtml();if(!amici_.size)cercaAm='';
    return r+(amici_.size?`<input class="svm" id="amq" value="${esc(cercaAm)}" placeholder="${L('Cerca un amico per nome','Search a friend by name')}" autocomplete="off">`:'')+`<div id="aml">${amici_.size||!r?listaAmici(cercaAm):''}</div>`+duoAmici()+voceG();
  },
  // scheda Groups del Market
  get conGruppi(){return dentro()&&grOk()},
  sezGruppi:()=>!dentro()?window.ON.striscia():!grOk()?'':inviti().map(invitoHtml).join('')+`<section class="blocco"><div class="bt"><i>${ico.persone}</i><div><b>Playgroup</b><span class="mute">${L('Gruppi privati con i tuoi amici: si entra solo su invito','Private groups with your friends: invite only')}</span></div></div>${mieiG().map(rigaG).join('')||`<p class="mute">${L('Non sei ancora in nessun playgroup.','You are not in any playgroup yet.')}</p>`}<div class="duebtn"><button class="oro" data-on="gnuovo">${L('Nuovo playgroup','New playgroup')}</button></div></section>`,
  cercaAmico(q){cercaAm=q;return listaAmici(q)},
  get pubblico(){return pubOk()},
  privacyHtml(){
    if(!dentro())return'';const v=db.visBase||'Amici';
    const o=(k,n,t)=>`<button class="row" data-on="vb" data-v="${k}" aria-pressed="${v===k}"><i>${v===k?ico.spunta:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>'}</i><span><b>${n}</b><span class="mute">${t}</span></span></button>`;
    return `<h3>${L('Chi vede le carte che offro e la Wish List','Who sees the cards I offer and my Wish List')}</h3>`+(pubOk()?o('Pubblica',L('Pubblica','Public'),L('Chiunque abbia un account','Anyone with an account')):`<button class="row" disabled><i>${ico.persone}</i><span><b>${L('Pubblica','Public')}</b><span class="mute">${L('In arrivo','Coming soon')}</span></span></button>`)+o('Amici',L('Solo amici','Friends only'),L('Solo chi hai accettato','Only people you accepted'))+o('Privata',L('Privata','Private'),L('Solo tu. Gli Smart Match degli amici non ti trovano','Only you. Friends\' Smart Matches will not find you'))+
      `<p class="mute">${L('Il resto della collezione non lo vede mai nessuno.','Nobody ever sees the rest of your collection.')}</p>`+voceOn('vis',L('Scegli cartella per cartella','Choose folder by folder'),ico.cartella);
  },
  salvato,daFare,offerte,visDi,avviso:avviso_,occupato:()=>inCorso,aggiorna:()=>giro(),
  // usati da trasloco.js: tutto salvato online, collezione compressa, finestra di accesso
  aPosto:()=>!!st&&!inCorso&&!fermo&&!errore&&meta().sig===firma(db),comprimi,espandi,entra:()=>account(false),
  get dentro(){return dentro()},
  giocatori:()=>[...amici_.values()],
  chiHa:c=>[...amici_.values()].filter(a=>a.binder.some(x=>vuole(c,x))).map(a=>a.nick),
  esplora(q){const w=mioProfilo().wish;return[...amici_.values(),...pubblici_.values()].flatMap(a=>a.binder.map(x=>({...x,a,ok:w.some(y=>vuole(y,x))}))).filter(x=>norm(x.name).includes(norm(q))).sort((x,y)=>y.ok-x.ok||y.eur-x.eur).slice(0,100).map(x=>`<button class="esp" data-on="amico" data-id="${x.a.id}">${cartaRiga(x,`<span class="dkp">${x.q>1?x.q+'× ':''}${x.eur?fv(x.eur):''}</span>`,`<b>${esc(x.a.nick)}</b>${x.a.amico?'':' ('+L('pubblico','public')+')'} · ${L(...MKT[x.av])}`+(x.ok?` · <b class="cer">★ ${L('la cerchi','you want it')}</b>`:''))}</button>`).join('')||`<p class="mute">${L('Nessuna carta trovata.','No cards found.')}</p>`},
  // Home, sotto il titolo
  pulsantiHome(){const f=daFare(),r=f.amici+f.gruppi;return `<div class="hbt"><button data-on="qr">${ico.qr}${L('Il mio QR','My QR code')}</button><button data-on="amicim">${ico.persone}${L('Amici','Friends')}${r?`<em aria-label="${r} ${L('richieste da accettare','requests to accept')}">${r}</em>`:''}</button></div>`},
  striscia(){
    if(!dentro())return `<button class="row" data-on="account"><i>${ico.persone}</i><span><b>${invito()?L('Accetta l\'invito','Accept the invite'):L('Scambia con gli amici','Trade with friends')}</b><span class="mute">${L('Crea l\'account o accedi','Create an account or sign in')}</span></span>›</button>`;
    const al=allarme();
    return (al?`<button class="row allarme" data-on="numeri"><i>${ico.griglia}</i><span><b>${testoAllarme(al)}</b><span class="mute">${L('Tocca per vedere i numeri','Tap to see the numbers')}</span></span>›</button>`:'')+(fermo||errore?`<button class="row" data-on="account"><i>${ico.aggiorna}</i><span><b>Account</b><span class="mute">${statoSync()}</span></span>›</button>`:'');
  },
  voceMenu:()=>`<h3>Account</h3>`+voceOn('account',dentro()?esc(st?.io.nick||db.nick||'Account'):L('Crea l\'account o accedi','Create an account or sign in'),ico.persone,dentro()?statoSync():L('Per scambiare con gli amici e avere le carte su più dispositivi','To trade with friends and keep your cards on several devices')),
};

// ---------- avvio ----------
const arrivo=codiceDa(location.search);
if(arrivo){localStorage.setItem(KI,arrivo);tieniG(location.search);history.replaceState(history.state,'',location.pathname)}
menu(cur,true);
if(dentro())giro().then(()=>{if(invito()&&st)chiedi_(invito())});
else if(arrivo)account(true);
}
