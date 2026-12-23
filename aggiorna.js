// Aggiornamento automatico dell'app (versione 33).
// versione.json contiene il numero dell'ultima versione pubblicata: va aumentato insieme a quello in fondo alla pagina.
// Si controlla all'apertura, ogni volta che l'app torna in primo piano, ogni 10 minuti e trascinando verso il basso.
// La pagina si ricarica solo se nessuno sta facendo qualcosa; altrimenti si riprova più tardi.
(()=>{
'use strict';
const mia=+($('ver').textContent.match(/\d+/)||[0])[0],DOVE='grimorio_dove',PROVA='grimorio_agg';
const leggi=k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch(e){return null}},scrivi=(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let tocco=0,ultimo=0,inCorso=null,pronta=0;
const occupato=()=>!!(document.querySelector('dialog[open]')||sel||micAttivo||ti!==null||['cerca','lista','nome'].some(i=>$(i)?.value)||document.activeElement?.matches?.('input,textarea,select'));
// lavori in corso senza la persona: sincronizzazione, importazioni, prezzi. Si aspetta un momento che finiscano
const lavora=()=>Date.now()-(api.t||0)<5000||window.ON?.occupato();
const libera=async()=>{for(let i=0;i<20&&lavora();i++)await new Promise(f=>setTimeout(f,500));return !lavora()&&!occupato()};
async function nuova(){
  const r=await fetch('versione.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('versione');
  return +(await r.json()).v||0;
}
// scarica la pagina nuova e ricarica solo quando è davvero arrivata: evita di ricaricare a vuoto
async function applica(v,subito){
  const p=leggi(PROVA);if(!subito&&p?.v===v&&Date.now()-p.t<120000)return false;
  const testo=await(await fetch(location.pathname,{cache:'reload'})).text();
  if(+(testo.match(/versione (\d+)<\/p>/)||[0,0])[1]<v||!await libera())return false;
  scrivi(PROVA,{v,t:Date.now()});scrivi(DOVE,{p:cur,m:mtab,y:scrollY,v});location.reload();return true;
}
// restituisce: 'ricarica', 'attesa' (c'è ma non ora), 'ultima', 'errore'
function controlla(subito){
  return inCorso??=(async()=>{
    try{ultimo=Date.now();const v=pronta=Math.max(pronta,await nuova());if(v<=mia)return'ultima';if(occupato())return'attesa';return await applica(v,subito)?'ricarica':'attesa'}
    catch(e){return'errore'}finally{inCorso=null}
  })();
}
addEventListener('visibilitychange',()=>{if(!document.hidden)controlla()});
addEventListener('pageshow',e=>{if(e.persisted)controlla()});
addEventListener('pointerdown',()=>{tocco=Date.now()},{capture:true,passive:true});
setInterval(()=>{if(document.hidden||Date.now()-tocco<30000)return;if(pronta>mia?!occupato()&&!lavora():Date.now()-ultimo>600000)controlla()},20000);

// dopo l'aggiornamento si torna dov'eravamo
const d=leggi(DOVE);
if(d){sessionStorage.removeItem(DOVE);if(d.p){if(d.m)mtab=d.m;menu(d.p,true);scrollTo(0,d.y||0)}if(d.v<=mia)window.ON?.avviso(L(`App aggiornata alla versione ${mia}.`,`App updated to version ${mia}.`))}

// ---------- trascina verso il basso ----------
const SOGLIA=80,g=document.createElement('div');g.id='tira';g.setAttribute('aria-hidden','true');g.innerHTML=ico.aggiorna;document.body.append(g);
let x0=0,y0=null,dy=0;
const via=()=>{y0=null;dy=0;g.className='';g.style.transform='';g.style.opacity=''};
addEventListener('touchstart',e=>{via();if(e.touches.length===1&&scrollY<=0&&!sel&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches?.('input,textarea')){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
addEventListener('touchmove',e=>{
  if(y0===null)return;if(e.touches.length>1||scrollY>0)return via();
  dy=e.touches[0].clientY-y0;const dx=Math.abs(e.touches[0].clientX-x0);
  if(dy<-8||dx>20&&dx>dy)return via();
  if(dy>12){const s=Math.min(dy,130);g.style.opacity=Math.min(1,s/SOGLIA);g.style.transform=`translate(-50%,${s*.7}px) rotate(${s*2.5}deg)`;g.classList.toggle('ok',dy>=SOGLIA)}
},{passive:true});
addEventListener('touchcancel',via,{passive:true});
addEventListener('touchend',async()=>{
  if(y0===null||dy<SOGLIA)return via();
  via();g.classList.add('gira');
  const [r]=await Promise.all([controlla(true),window.ON?.aggiorna(),new Promise(f=>setTimeout(f,500))]);
  if(r==='ricarica')return;
  g.classList.remove('gira');
  window.ON?.avviso(r==='ultima'?L(`Tutto aggiornato. Versione ${mia}.`,`Up to date. Version ${mia}.`):r==='attesa'?L('C\'è una versione nuova: arriva da sola tra poco.','A new version is out: it will load by itself shortly.'):L('Nessuna connessione. Riprova tra poco.','No connection. Try again shortly.'));
},{passive:true});
controlla();
})();
