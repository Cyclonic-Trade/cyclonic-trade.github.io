// Cambio di indirizzo dell'app (versione 34). Il nuovo indirizzo è scritto solo qui sotto, in NUOVO.
// I dati del browser appartengono all'indirizzo: qui si portano le carte da quello vecchio a quello nuovo.
// Si carica dopo online.js. Lo stesso file sta in tutti e due gli indirizzi e fa una cosa diversa in ciascuno.
(()=>{
'use strict';
const VECCHIO='https://piromante22.github.io',NUOVO='https://cyclonic-trade.github.io/',KI='grimorio_invito',FATTO='grimorio_trasloco';
const MAX=1900000; // Chrome non apre indirizzi oltre 2 MB
const n=o=>Object.values(o.places||{}).flat().reduce((t,r)=>t+(+r.q||0),0);
const carte=o=>n(o).toLocaleString(EN?'en-GB':'it-IT')+' '+L('carte','cards');

// ---------- vecchio indirizzo: invita a passare al nuovo ----------
function parti(){
  let pronto=false,ultima=0;
  const codice=()=>localStorage.getItem(KI)||'';
  // si parte solo se il nuovo indirizzo risponde davvero con l'app
  const vivo=async()=>{if(pronto)return true;try{const r=await fetch(NUOVO+'versione.json?t='+Date.now(),{cache:'no-store'});pronto=r.ok&&(await r.json()).v>=34}catch(e){}return pronto};
  const vuoto=()=>!Object.values(db.places||{}).flat().length&&!db.trades?.length&&!db.sold?.length;
  const occupato=()=>document.hidden||document.querySelector('dialog[open]')||sel||micAttivo||ti!==null||document.activeElement?.matches?.('input,textarea,select');
  async function mostra(){
    if(Date.now()-ultima<60000||document.hidden||!await vivo())return;
    const c=codice(),ON=window.ON;
    if(vuoto()&&!ON?.dentro){location.replace(NUOVO+(c?'?amico='+c:''));return}
    if(occupato())return;
    // con un account si aspetta che le ultime modifiche siano salvate online
    if(ON?.dentro&&!ON.aPosto()){ON.aggiorna();return}
    let href,testo,nome;
    if(ON?.dentro){
      href=NUOVO+'#entra'+(c?'&invito='+c:'');nome=L('Apri il nuovo indirizzo','Open the new address');
      testo=L('Le tue carte sono già al sicuro nel tuo account. Al nuovo indirizzo accedi con la stessa email e la stessa password e le ritrovi tutte.','Your cards are already safe in your account. At the new address, sign in with the same email and password and they will all be there.');
    }else{
      const p=await ON.comprimi(db);href=NUOVO+'#porta='+p+(c?'&invito='+c:'');nome=L('Porta le mie carte','Bring my cards');
      testo=L(`Tocca il pulsante: le tue ${carte(db)} vengono con te. Qui resta una copia.`,`Tap the button and your ${carte(db)} come with you. A copy stays here.`);
      if(href.length>MAX){href='';testo=L('La tua collezione è troppo grande per spostarla con un tocco. Crea un account gratuito qui, poi accedi al nuovo indirizzo: ritrovi tutte le carte.','Your collection is too large to move with one tap. Create a free account here, then sign in at the new address: all your cards will be there.')}
      if(occupato())return;
    }
    ultima=Date.now();
    apri(`<h2>${L('Cyclonic Trade ha un nuovo indirizzo','Cyclonic Trade has a new address')}</h2><p><b>${new URL(NUOVO).host}</b></p>${localStorage.getItem(FATTO)?`<p>${L('Ti sei già spostato: usa la nuova icona. Se ripeti il passaggio, le carte di qui sostituiscono quelle del nuovo indirizzo.','You have already moved: use the new icon. If you do it again, the cards here replace the ones at the new address.')}</p>`:`<p>${testo}</p>`}<p>${href?`<a id="trv" class="oro" rel="opener" style="display:inline-block;width:auto;max-width:100%;box-sizing:border-box;padding:12px 18px;border-radius:12px;text-decoration:none">${nome}</a>`:`<button class="oro" data-on="crea">${L('Crea account','Create account')}</button>`}</p><p class="mute">${L('Poi aggiungi la nuova icona alla schermata Home e togli quella vecchia.','Then add the new icon to your Home screen and remove the old one.')}</p>`);
    if(href){$('trv').href=href;$('trv').onclick=()=>{try{localStorage.setItem(FATTO,Date.now())}catch(e){}}}
  }
  mostra();setInterval(mostra,4000);
}

// ---------- nuovo indirizzo: riceve le carte ----------
// Il contenuto di un link non è fidato: chiunque può scriverne uno. Si tolgono i caratteri con cui si può inserire codice nella pagina.
const pulisci=x=>typeof x==='string'?(/^\s*(javascript|data|vbscript):/i.test(x)?'':x.replace(/[<>]/g,'').replace(/"/g,'”')):
  Array.isArray(x)?x.map(pulisci):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).filter(([k])=>k!=='__proto__').map(([k,v])=>[pulisci(k),pulisci(v)])):x;
async function arriva(){
  const h=location.hash.slice(1),porta=h.match(/(?:^|&)porta=([^&]+)/)?.[1],inv=h.match(/(?:^|&)invito=([A-Z0-9]{8})(?:&|$)/)?.[1],entra=/^entra(&|$)/.test(h);
  if(!porta&&!entra){
    if(sessionStorage.getItem(FATTO)){sessionStorage.removeItem(FATTO);apri(`<h2>${L('Le tue carte sono qui','Your cards are here')}</h2><p>${L(`Ho portato ${carte(db)}. Da ora usa questo indirizzo.`,`Moved ${carte(db)}. Use this address from now on.`)}</p><button class="oro" onclick="installaApp()">${L('Aggiungi la nuova icona','Add the new icon')}</button><p class="mute">${L('Poi togli la vecchia icona dalla schermata Home.','Then remove the old icon from your Home screen.')}</p>`)}
    return;
  }
  history.replaceState(history.state,'',location.pathname);
  if(inv)localStorage.setItem(KI,inv);
  if(entra){if(!window.ON?.dentro)window.ON?.entra();return}
  let da='';try{da=new URL(document.referrer).origin}catch(e){}
  if(/^https?:/.test(da)&&da!==VECCHIO)return;
  let d;try{d=pulisci(await window.ON.espandi(porta));if(!d||typeof d.places!=='object'||!d.places||typeof d.cards!=='object'||!d.cards||!Object.values(d.places).every(Array.isArray))throw 0}
  catch(e){return window.ON?.avviso(L('Non sono riuscito a leggere le carte. Riprova dal vecchio indirizzo.','Could not read the cards. Try again from the old address.'))}
  const qui=n(db);
  if(!confirm(qui?L(`Qui ci sono già ${carte(db)}. Le sostituisco con le ${carte(d)} del vecchio indirizzo?`,`There are already ${carte(db)} here. Replace them with the ${carte(d)} from the old address?`):L(`Porto qui ${carte(d)} dal vecchio indirizzo? Continua solo se hai appena toccato "Porta le mie carte".`,`Bring ${carte(d)} here from the old address? Continue only if you just tapped "Bring my cards".`)))return;
  if(qui)copia();
  db=d;
  try{localStorage.setItem('grimorio',JSON.stringify(db))}catch(e){return window.ON?.avviso(L('Memoria del browser piena: le carte non sono state salvate.','Browser storage is full: the cards were not saved.'))}
  sessionStorage.setItem(FATTO,1);location.reload();
}
if(location.origin===VECCHIO)parti();
else if(location.origin+'/'===NUOVO)arriva();
})();
