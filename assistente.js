// Comandi dall'assistente vocale (versione 36). L'assistente apre l'app con un link:
//   #nova=add&to=collection|wish|binder&card=NOME   propone la carta, la persona conferma con "Aggiungi"
//   #nova=find&card=NOME                            cerca la carta in tutte le liste
//   #nova=open&to=collection|decks|wish|binder|trades|market
// Il contenuto di un link non è fidato: qui si apre, si cerca e si propone, ma non si aggiunge né si toglie nulla da soli.
(()=>{
'use strict';
const DOVE={collection:'Collezione',decks:'Mazzi',wish:'Wish List',binder:'Trade binder',trades:'#',market:'%'};
async function comando(){
  if(!location.hash.startsWith('#nova='))return;
  const q=new URLSearchParams(location.hash.slice(1)),cosa=q.get('nova'),dove=Object.hasOwn(DOVE,q.get('to'))?DOVE[q.get('to')]:'',nome=(q.get('card')||'').trim().slice(0,120);
  history.replaceState(history.state,'',location.pathname);
  // non si chiude una finestra in cui la persona sta lavorando
  if(document.querySelector('dialog[open]'))return $('msg').textContent=L('Chiudi la finestra aperta e ripeti il comando.','Close the open window and say it again.');
  if(cosa==='open')return menu(dove);
  if(!nome)return;
  if(cosa==='find'){menu('');$('cerca').value=nome;$('cerca').dispatchEvent(new Event('input',{bubbles:true}));return}
  if(cosa!=='add'||!['Collezione','Wish List','Trade binder'].includes(dove))return;
  menu(dove);
  apri(`<p>${L('Cerco la carta…','Looking up the card…')}</p>`);
  const attesa=add.lastElementChild;
  try{const c=await named(nome);if(add.open&&attesa.isConnected&&cur===dove)proponi(c,inFolder,()=>add.close())}
  catch(e){if(attesa.isConnected)attesa.textContent=L('Carta non trovata: ','Card not found: ')+nome}
}
addEventListener('hashchange',comando);
comando();
})();
