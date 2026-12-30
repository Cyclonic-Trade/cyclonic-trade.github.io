// Buste e box sigillati, con le proposte di chaos draft (versione 36).
// db.buste = [{id,s,n,y,t,b,q,k}]: sigla del set, nome, anno, tipo di busta (TIPIB), b = buste in ogni box (0 = busta singola), q = quanti, k = da tenere chiusa.
// db.btemi = temi scelti a mano per un set (sigla -> lettere); db.bset = ultime scelte del tavolo; db.drafts = draft fatti, con i movimenti per rimettere le buste.
// Tutto resta privato: niente di questo va nella vetrina degli amici.
(()=>{
'use strict';
// ---------- le serie: sigla|nome|anno|mondo|temi|carte per busta (se non sono 14-15)|meccanica che funziona solo insieme alla sua serie ----------
const TAV=`3ed|Revised Edition|1994||kv
4ed|Fourth Edition|1995||kv
5ed|Fifth Edition|1997||kv
6ed|Classic Sixth Edition|1999||kv
7ed|Seventh Edition|2001||kv
8ed|Eighth Edition|2003||k
9ed|Ninth Edition|2005||k
10e|Tenth Edition|2007||k
m10|Magic 2010|2009||k
m11|Magic 2011|2010||k
m12|Magic 2012|2011||kw
m13|Magic 2013|2012||k
m14|Magic 2014|2013||kt
m15|Magic 2015|2014||ka
ori|Magic Origins|2015||kdh
m19|Core Set 2019|2018||kb
m20|Core Set 2020|2019||kt
m21|Core Set 2021|2020||ks
fdn|Foundations|2024||kt
arn|Arabian Nights|1993||vy|8
atq|Antiquities|1994|Dominaria|va|8
leg|Legends|1994|Dominaria|vh
drk|The Dark|1994|Dominaria|vo|8
p02|Portal Second Age|1998|Dominaria|vk
ptk|Portal Three Kingdoms|1999||vhk|10
dbl|Innistrad: Double Feature|2022|Innistrad|odct
fem|Fallen Empires|1994|Dominaria|vt|8
ice|Ice Age|1995|Dominaria|v
hml|Homelands|1995||v|8
all|Alliances|1996|Dominaria|v|12
mir|Mirage|1996|Dominaria|v
vis|Visions|1997|Dominaria|v
wth|Weatherlight|1997|Dominaria|vc
por|Portal|1997||vk
tmp|Tempest|1997|Rath|v
sth|Stronghold|1998|Rath|vt
exo|Exodus|1998|Rath|v
usg|Urza's Saga|1998|Dominaria|vea
ulg|Urza's Legacy|1999|Dominaria|va
uds|Urza's Destiny|1999|Dominaria|vae
s99|Starter 1999|1999||vk
mmq|Mercadian Masques|1999|Mercadia|vt
nem|Nemesis|2000|Rath|vt
pcy|Prophecy|2000|Dominaria|v
inv|Invasion|2000|Dominaria|vm
pls|Planeshift|2001|Dominaria|vm
apc|Apocalypse|2001|Dominaria|vm
ody|Odyssey|2001|Dominaria|vc
tor|Torment|2002|Dominaria|vco
jud|Judgment|2002|Dominaria|vc
ons|Onslaught|2002|Dominaria|vt
lgn|Legions|2003|Dominaria|vtb
scg|Scourge|2003|Dominaria|vbs
mrd|Mirrodin|2003|Mirrodin|a
dst|Darksteel|2004|Mirrodin|a
5dn|Fifth Dawn|2004|Mirrodin|a
chk|Champions of Kamigawa|2004|Kamigawa|hyt||Arcane
bok|Betrayers of Kamigawa|2005|Kamigawa|hyt||Arcane
sok|Saviors of Kamigawa|2005|Kamigawa|hyt||Arcane
rav|Ravnica: City of Guilds|2005|Ravnica|m
gpt|Guildpact|2006|Ravnica|m
dis|Dissension|2006|Ravnica|m
csp|Coldsnap|2006|Dominaria|l
tsp|Time Spiral|2006|Dominaria|vt
plc|Planar Chaos|2007|Dominaria|v
fut|Future Sight|2007|Dominaria|v
lrw|Lorwyn|2007|Lorwyn|tf
mor|Morningtide|2008|Lorwyn|tf
shm|Shadowmoor|2008|Lorwyn|fmo
eve|Eventide|2008|Lorwyn|fm
ala|Shards of Alara|2008|Alara|mb
con|Conflux|2009|Alara|m
arb|Alara Reborn|2009|Alara|m
zen|Zendikar|2009|Zendikar|lp
wwk|Worldwake|2010|Zendikar|lp
roe|Rise of the Eldrazi|2010|Zendikar|bg
som|Scars of Mirrodin|2010|Mirrodin|a||infect
mbs|Mirrodin Besieged|2011|Mirrodin|aw||infect
nph|New Phyrexia|2011|Mirrodin|ao||infect
isd|Innistrad|2011|Innistrad|odct
dka|Dark Ascension|2012|Innistrad|odct
avr|Avacyn Restored|2012|Innistrad|ob
rtr|Return to Ravnica|2012|Ravnica|m
gtc|Gatecrash|2013|Ravnica|mw
dgm|Dragon's Maze|2013|Ravnica|m
ths|Theros|2013|Theros|yeh
bng|Born of the Gods|2014|Theros|yeg
jou|Journey into Nyx|2014|Theros|ye
ktk|Khans of Tarkir|2014|Tarkir|mw
frf|Fate Reforged|2015|Tarkir|bw
dtk|Dragons of Tarkir|2015|Tarkir|bmt
bfz|Battle for Zendikar|2015|Zendikar|lb
ogw|Oath of the Gatewatch|2016|Zendikar|b||{C}
soi|Shadows over Innistrad|2016|Innistrad|odc
emn|Eldritch Moon|2016|Innistrad|odcb
kld|Kaladesh|2016|Avishkar|ag||energy
aer|Aether Revolt|2017|Avishkar|ag||energy
akh|Amonkhet|2017|Amonkhet|cy
hou|Hour of Devastation|2017|Amonkhet|cy
xln|Ixalan|2017|Ixalan|tpd
rix|Rivals of Ixalan|2018|Ixalan|tpd
dom|Dominaria|2018|Dominaria|ha
grn|Guilds of Ravnica|2018|Ravnica|m
rna|Ravnica Allegiance|2019|Ravnica|m
war|War of the Spark|2019|Ravnica|whg
eld|Throne of Eldraine|2019|Eldraine|fa
thb|Theros Beyond Death|2020|Theros|yec
iko|Ikoria: Lair of Behemoths|2020|Ikoria|bg
znr|Zendikar Rising|2020|Zendikar|ldtp
khm|Kaldheim|2021|Kaldheim|yhdt
stx|Strixhaven: School of Mages|2021|Strixhaven|sm
afr|Adventures in the Forgotten Realms|2021|Dungeons & Dragons|pfu
mid|Innistrad: Midnight Hunt|2021|Innistrad|odct
vow|Innistrad: Crimson Vow|2021|Innistrad|odt
neo|Kamigawa: Neon Dynasty|2022|Kamigawa|anedh
snc|Streets of New Capenna|2022|New Capenna|mg
clb|Commander Legends: Battle for Baldur's Gate|2022|Dungeons & Dragons|hpfu|20
dmu|Dominaria United|2022|Dominaria|hm
bro|The Brothers' War|2022|Dominaria|aw
one|Phyrexia: All Will Be One|2023|Mirrodin|aog||toxic
mom|March of the Machine|2023||dwmh
mat|March of the Machine: The Aftermath|2023||h|5
ltr|The Lord of the Rings: Tales of Middle-earth|2023|Middle-earth|uhfp
woe|Wilds of Eldraine|2023|Eldraine|fe
lci|The Lost Caverns of Ixalan|2023|Ixalan|pcdt
mkm|Murders at Karlov Manor|2024|Ravnica|mo
otj|Outlaws of Thunder Junction|2024|Thunder Junction|ph
blb|Bloomburrow|2024|Bloomburrow|tf
dsk|Duskmourn: House of Horror|2024|Duskmourn|oec
acr|Assassin's Creed|2024|Assassin's Creed|uh|7
dft|Aetherdrift|2025|Avishkar|apn
tdm|Tarkir: Dragonstorm|2025|Tarkir|bm
fin|Final Fantasy|2025|Final Fantasy|uhdf
eoe|Edge of Eternities|2025|Edge of Eternities|nal
spm|Marvel's Spider-Man|2025|Marvel|uh
tla|Avatar: The Last Airbender|2025|Avatar|uhp
ecl|Lorwyn Eclipsed|2026|Lorwyn|tf
tmt|Teenage Mutant Ninja Turtles|2026|Ninja Turtles|uh
sos|Secrets of Strixhaven|2026|Strixhaven|sm
msh|Marvel Super Heroes|2026|Marvel|uh
hob|The Hobbit|2026|Middle-earth|ufp
fra|Reality Fracture|2026||
trk|Star Trek|2026|Star Trek|un
chr|Chronicles|1995||vr|12
mma|Modern Masters|2013||r
mm2|Modern Masters 2015|2015||r
mm3|Modern Masters 2017|2017||rm
ema|Eternal Masters|2016||r
ima|Iconic Masters|2017||rb
a25|Masters 25|2018||r
uma|Ultimate Masters|2018||rc
2xm|Double Masters|2020||ra
2x2|Double Masters 2022|2022||rm
cmm|Commander Masters|2023||rh|20
tsr|Time Spiral Remastered|2021|Dominaria|rv
dmr|Dominaria Remastered|2023|Dominaria|rv
rvr|Ravnica Remastered|2024|Ravnica|rm
inr|Innistrad Remastered|2025|Innistrad|rodc
mb1|Mystery Booster|2019||r
mb2|Mystery Booster 2|2024||rx
mh1|Modern Horizons|2019||tg
mh2|Modern Horizons 2|2021||agc
mh3|Modern Horizons 3|2024||gd||energy
cns|Conspiracy|2014|Fiora|w
cn2|Conspiracy: Take the Crown|2016|Fiora|w
bbd|Battlebond|2018||w
cmr|Commander Legends|2020||h|20
ugl|Unglued|1998||xv|10
unh|Unhinged|2004||x
ust|Unstable|2017||xa
unf|Unfinity|2022||xn`;
const LIB={};
for(const r of TAV.split('\n')){const [s,n,y,w,g,c,p]=r.split('|');LIB[s]={s,n,y:+y,w:w||'',g:g||'',c:+c||0,p:p||''}}
// lettera: [nome italiano, nome inglese, cosa aspettarsi al tavolo (it), (en)]
const TEMI={
  o:['Notte dell\'orrore','Horror night','Vampiri, licantropi, zombie e case infestate.','Vampires, werewolves, zombies and haunted houses.'],
  c:['Il cimitero è vivo','The graveyard is alive','Riempi il cimitero e gioca le carte da lì: partite lunghe e piene di ritorni.','Fill your graveyard and play cards from it: long games full of comebacks.'],
  a:['Officina degli artefatti','Artifact workshop','Macchine, equipaggiamenti e marchingegni che si aiutano tra loro.','Machines, equipment and contraptions that help each other.'],
  t:['Raduno delle tribù','Gathering of the tribes','Conta il tipo delle creature: scegli una tribù e seguila tra le serie.','Creature types matter: pick a tribe and follow it across sets.'],
  m:['Festa multicolore','Multicolor party','Gilde, clan e famiglie: mazzi a due o tre colori e carte potenti.','Guilds, clans and families: two or three colors and strong cards.'],
  y:['Miti e dei','Myths and gods','Eroi, dei e mostri ispirati alle mitologie del mondo.','Heroes, gods and monsters inspired by world mythologies.'],
  f:['C\'era una volta','Once upon a time','Fate, cavalieri, animali parlanti e boschi incantati.','Faeries, knights, talking animals and enchanted woods.'],
  b:['Scontro tra giganti','Clash of giants','Draghi, Eldrazi e bestioni: si arriva vivi al finale e si cala il mostro.','Dragons, Eldrazi and huge beasts: survive, then drop the monster.'],
  p:['Grande avventura','Great adventure','Esploratori, tesori, dungeon e viaggi.','Explorers, treasure, dungeons and journeys.'],
  v:['Nostalgia','Nostalgia','Le serie di una volta: carte più semplici, meno potenti e tanto fascino.','Old-school sets: simpler, less powerful cards with lots of charm.'],
  h:['Tavolo delle leggende','Table of legends','Personaggi famosi e creature leggendarie in quasi ogni busta.','Famous characters and legendary creatures in almost every pack.'],
  s:['Accademia di magia','Academy of magic','Istantanei e stregonerie al centro: turni pieni di magie.','Instants and sorceries take the lead: turns packed with spells.'],
  e:['Trama di incantesimi','Woven enchantments','Aure, creature incantesimo e poteri che restano sul tavolo.','Auras, enchantment creatures and lasting powers.'],
  l:['La forza della terra','Power of the land','Le terre fanno succedere cose: ogni terra calata vale di più.','Lands make things happen: every land drop counts more.'],
  g:['Crescita continua','Ever growing','Segnalini +1/+1 e creature che diventano sempre più grandi.','+1/+1 counters and creatures that keep growing.'],
  d:['Due facce','Two faces','Carte che si trasformano o si giocano da tutti e due i lati.','Cards that transform or can be played from either side.'],
  w:['Campo di battaglia','Battlefield','Tanti attacchi e combattimenti, partite veloci.','Lots of attacks and combat, fast games.'],
  n:['Futuro e spazio','Future and space','Astronavi, neon e tecnologia.','Spaceships, neon and technology.'],
  u:['Altri universi','Other universes','Film, fumetti, libri e videogiochi dentro Magic.','Movies, comics, books and video games inside Magic.'],
  r:['Il meglio di Magic','Best of Magic','Serie di ristampe: carte forti e sinergie curate.','Reprint sets: strong cards and polished synergies.'],
  k:['Ritorno alle basi','Back to basics','Serie base, regole semplici: ideale con chi è alle prime armi.','Core sets with simple rules: ideal with newer players.'],
  x:['Serata assurda','Silly night','Serie umoristiche: regole folli e tante risate.','Joke sets: wild rules and plenty of laughs.']
};
const TIPIB={d:['Draft Booster','Draft Booster'],p:['Play Booster','Play Booster'],s:['Set Booster','Set Booster'],c:['Collector Booster','Collector Booster'],j:['Jumpstart o altro','Jumpstart or other']};
const DABOX={d:36,p:30,s:30,c:12,j:24};
const ZITTE=['j']; // buste che non si possono draftare
const nb=n=>n+' '+(n===1?L('busta','pack'):L('buste','packs'));
const nbx=n=>n+' box';
const IB=svg('<path d="M6 4h12v16H6z"/><path d="M6 7h12M6 17h12"/><path d="M12 9.5l1 1.9 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 11.7l2-.3z"/>');
const icona=s=>`<img class="bsi" src="https://svgs.scryfall.io/sets/${encodeURIComponent(s)}.svg" alt="" onerror="this.remove()">`;
const lista=()=>Array.isArray(db.buste)?db.buste:db.buste=[];
const intero=(v,a,b,d)=>{v=parseInt(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const opzioni=()=>{const o=db.bset||{};return{n:intero(o.n,2,16,8),per:intero(o.per,1,6,3),box:o.box!==false,nomi:String(o.nomi||'')}};
const imposta=(k,v)=>{db.bset={...opzioni(),[k]:v};save()};
const temiDi=s=>db.btemi?.[s]??LIB[s]?.g??'';
const mescola=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const buste=x=>x.q*(x.b||1);

// ---------- elenco delle serie: tabella qui sopra più quelle di Scryfall (serie nuove o rare) ----------
let caricate=null;
function serie(){
  return caricate??=(async()=>{
    try{
      for(const x of (await api('https://api.scryfall.com/sets')).data){
        if(x.digital||LIB[x.code]||!['expansion','core','masters','draft_innovation','funny','starter'].includes(x.set_type)||x.parent_set_code||x.card_count<60&&Date.parse(x.released_at)<Date.now())continue;
        LIB[x.code]={s:x.code,n:x.name,y:+(x.released_at||'').slice(0,4)||0,w:'',g:'',c:0,p:''};
      }
    }catch(e){caricate=null}
  })();
}
function cercaSet(q,quanti=6){
  const a=norm(q);if(!a)return[];
  return Object.values(LIB).map(x=>({x,v:x.s===a?9:punti(a,x.n)+(a.length>3&&a.split(' ').every(w=>norm(x.n).includes(w))?1:0)})).filter(o=>o.v>=(a.length<3?2:.8)||o.v>.3).sort((p,q)=>q.v-p.v||q.x.y-p.x.y).slice(0,quanti).map(o=>({...o.x,v:o.v}));
}
// "3 Innistrad, 1 box Zendikar" -> righe da controllare
const NUM={...numeri,a:1,an:1,una:1,un:1,twelve:12,twenty:20};
function leggiLista(t){
  return t.split(/[\n,;·]+|\bnext\b/i).map(r=>r.trim()).filter(Boolean).map(r=>{
    let q=1,b=0,tp='',s=r;
    const m=s.match(/^(\d+|[a-z]+)\s*x?\s+(.+)$/i),n=m&&(/^\d+$/.test(m[1])?+m[1]:NUM[m[1].toLowerCase()]);
    if(n){q=n;s=m[2]}
    if(/\b(box(es)?|display|scatol[ae])\b/i.test(s)){b=1;s=s.replace(/\b(booster )?(box(es)?|display|scatol[ae])\b/ig,' ')}
    for(const [k,re] of [['c',/\bcollector'?s?\b/i],['p',/\bplay\b/i],['s',/\bset booster(s)?\b/i],['d',/\bdraft\b/i],['j',/\bjumpstart\b/i]])if(re.test(s)){tp=k;s=s.replace(re,' ');break}
    s=s.replace(/\b(boosters?|packs?|bust[ae]|bustin[ae]|of|di)\b/ig,m=>/^(of|di)$/i.test(m)&&!/^\s*(of|di)\b/i.test(s)?m:' ').replace(/\s+/g,' ').trim().replace(/^(of|di)\s+/i,'');
    const l=cercaSet(s);
    return{r,q:Math.min(q,999),b,t:tp,l,s:l[0]&&l[0].v>=1?l[0].s:''};
  });
}
const tipoDi=x=>x.y>=2024?'p':'d';
function metti_(s,t,b,q,tieni){
  const x=LIB[s],l=lista(),k=tieni??t==='c';
  const u=l.find(i=>i.s===s&&i.t===t&&(i.b||0)===b&&!!i.k===k);
  u?u.q+=q:l.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),s,n:x.n,y:x.y,t,b,q,k});
}

// ---------- pagina ----------
let vista='scorta',tav=null;
function pagina(si){
  const p=$('bsp');p.hidden=!si;if(!si){p.innerHTML='';return}
  p.innerHTML=`<div class="tabs">${[['scorta',L('Le mie buste','My packs')],['draft','Chaos draft'],['fatti',L('Draft fatti','Past drafts')]].map(([k,n])=>`<button class="chip ${k===vista?'on':''}" data-bt="${k}">${n}</button>`).join('')}</div>`+
    (vista==='draft'?tav?tavoloHtml():propHtml():vista==='fatti'?fattiHtml():scortaHtml());
  for(const [id,k,a,b] of [['bn','n',2,16],['bper','per',1,6]])if($(id))$(id).onchange=e=>{imposta(k,intero(e.target.value,a,b,opzioni()[k]));pagina(true)};
  if($('bbox'))$('bbox').onchange=e=>{imposta('box',e.target.checked);pagina(true)};
  if($('bnomi'))$('bnomi').onchange=e=>imposta('nomi',e.target.value.slice(0,400));
}
const rif=()=>{if(cur==='§')pagina(true)};
function scortaHtml(){
  const l=lista();
  if(!l.length)return vuotoM(IB,L('Metti qui le tue buste e i box ancora chiusi. Poi l\'app guarda cosa hai e ti propone i chaos draft che puoi fare.','Put your sealed packs and boxes here. The app then looks at what you own and suggests the chaos drafts you can run.'))+`<button class="oro" data-ba="agg">${L('Aggiungi buste o box','Add packs or boxes')}</button>`;
  const sing=l.filter(x=>!x.b).reduce((t,x)=>t+x.q,0),box=l.filter(x=>x.b).reduce((t,x)=>t+x.q,0),tot=l.reduce((t,x)=>t+buste(x),0);
  const g={};for(const x of l)(g[x.s]??=[]).push(x);
  return `<section class="blocco"><div class="tre bstat"><div><b>${sing}</b>${L('buste sciolte','loose packs')}</div><div><b>${box}</b>box</div><div><b>${Object.keys(g).length}</b>${L('serie diverse','different sets')}</div></div><p class="mute">${L('In tutto','In total')}: ${nb(tot)}${L(', contando quelle nei box',', counting those inside boxes')}.</p><button class="oro" data-ba="agg">${L('Aggiungi buste o box','Add packs or boxes')}</button></section>`+
    Object.entries(g).sort((a,b)=>b[1][0].y-a[1][0].y||a[1][0].n.localeCompare(b[1][0].n)).map(([s,r])=>`<section class="blocco bser"><div class="bst"><span class="bspk">${icona(s)}</span><div><b data-nt>${esc(r[0].n)}</b><span class="mute">${+r[0].y||''}${[...temiDi(s)].slice(0,3).map(k=>TEMI[k]?' · '+L(TEMI[k][0],TEMI[k][1]):'').join('')}</span></div></div>`+
      r.map(x=>`<div class="brg"><button class="bnm" data-bi="${esc(x.id)}"><b>${x.b?L(`Box da ${+x.b}`,`Box of ${+x.b}`):L('Buste','Packs')}</b><span class="mute">${L(...(TIPIB[x.t]||TIPIB.j))}${x.k?' · '+L('da tenere','keeping'):''}</span></button><button data-bq="-1" data-id="${esc(x.id)}" aria-label="${L('Una in meno','One less')}">−</button><b class="bq">${+x.q}</b><button data-bq="1" data-id="${esc(x.id)}" aria-label="${L('Una in più','One more')}">+</button></div>`).join('')+`</section>`).join('');
}

// ---------- proposte ----------
const chiaveB=x=>x.s+'|'+x.t;
// tutte le buste che si possono aprire, una voce per busta
function riserva(){
  const o=opzioni(),l=[];
  for(const x of lista()){
    if(x.k||ZITTE.includes(x.t)||x.b&&!o.box)continue;
    for(let i=0;i<Math.min(buste(x),400);i++)l.push({s:x.s,n:x.n,y:x.y,t:x.t,k:chiaveB(x)});
  }
  return l;
}
const mondo=s=>LIB[s]?.w||'';
const vicine=(a,b)=>a===b?6:(mondo(a)&&mondo(a)===mondo(b)?3:0)+[...temiDi(a)].filter(t=>temiDi(b).includes(t)).length+(Math.abs((LIB[a]?.y||0)-(LIB[b]?.y||0))<=2?.5:0);
// prende buste un po' da ogni serie, così nessuna fa la parte del leone
function pesca(l,quante,max=1e9,presi={}){
  const g={};for(const x of mescola([...l]))(g[x.s]??=[]).push(x);
  const out=[];
  while(out.length<quante){
    const c=mescola(Object.keys(g).filter(s=>g[s].length&&(presi[s]||0)<max)).sort((a,b)=>(presi[a]||0)-(presi[b]||0));if(!c.length)break;
    out.push(g[c[0]].pop());presi[c[0]]=(presi[c[0]]||0)+1;
  }
  return out;
}
// quante buste adatte ci sono, senza contarne più di max per serie: un box intero da solo non fa un tema
const contate=(l,max)=>{const n={};for(const x of l)n[x.s]=(n[x.s]||0)+1;return Object.values(n).reduce((t,v)=>t+Math.min(v,max),0)};
const serieIn=l=>new Set(l.map(x=>x.s));
function filo(m,l){ // buste adatte a un tema ('t:o') o a un mondo ('w:Ravnica')
  const v=m.slice(2);return m[0]==='w'?l.filter(x=>mondo(x.s)===v):l.filter(x=>temiDi(x.s).includes(v));
}
const nomeM=m=>m==='caos'?L('Chaos totale','Total chaos'):m==='misto'?L('Un po\' di tutto','A bit of everything'):m==='tempo'?L('Viaggio nel tempo','Journey through time'):m[0]==='w'?L('Viaggio a ','Journey to ')+m.slice(2):L(...TEMI[m.slice(2)]);
const testoM=m=>m==='caos'?L('Buste pescate completamente a caso: la vera essenza del chaos draft.','Packs drawn completely at random: the true spirit of a chaos draft.'):m==='misto'?L('Il maggior numero possibile di serie diverse, distribuite in modo equilibrato.','As many different sets as possible, spread evenly.'):m==='tempo'?L('Al primo giro si aprono le buste più vecchie, all\'ultimo le più recenti.','The oldest packs open in the first round, the newest in the last.'):m[0]==='w'?L('Serie ambientate nello stesso mondo, o vicine per stile: luoghi e personaggi che si ritrovano.','Sets from the same world, or close in style: places and characters that come back.'):TEMI[m.slice(2)][L(2,3)];
function analizza(){
  const o=opzioni(),serve=o.n*o.per,l=riserva(),S=serieIn(l),pronti=[],quasi=[];
  const mondi=[...new Set([...S].map(mondo).filter(Boolean))];
  for(const m of [...Object.keys(TEMI).map(t=>'t:'+t),...mondi.map(w=>'w:'+w)]){
    const c=filo(m,l),s=serieIn(c);if(s.size<2)continue;
    const q=contate(c,Math.ceil(serve/3))/serve,vere=Math.min(serve,contate(c,Math.ceil(serve/2)));
    const v={m,c:vere,s:[...s],voto:Math.min(1,q)*60+Math.min(1,s.size/Math.min(6,serve))*25+(1-s.size/S.size)*15+(m[0]==='w'?4:0)};
    if(l.length>=serve&&q>=.5)pronti.push(v);else if(q>=.35&&vere<serve)quasi.push({...v,manca:serve-vere});
  }
  const scelti=[];
  for(const v of pronti.sort((a,b)=>b.voto-a.voto)){
    // due fili con quasi le stesse serie sarebbero lo stesso draft
    if(scelti.some(x=>{const c=v.s.filter(s=>x.s.includes(s)).length;return c/new Set([...v.s,...x.s]).size>.8}))continue;
    scelti.push(v);if(scelti.length===6)break;
  }
  return{o,serve,l,S,scelti,quasi:quasi.sort((a,b)=>a.manca-b.manca||b.voto-a.voto).slice(0,3)};
}
const nomiSerie=(s,k=4)=>s.slice(0,k).map(x=>esc(LIB[x]?.n||lista().find(i=>i.s===x)?.n||x)).join(', ')+(s.length>k?L(` e altre ${s.length-k}`,` and ${s.length-k} more`):'');
function propHtml(){
  const a=analizza(),{o,serve,l,S}=a;
  let h=`<section class="blocco"><div class="f2"><label>${L('Giocatori','Players')}<input id="bn" type="number" inputmode="numeric" min="2" max="16" value="${o.n}"></label><label>${L('Buste a testa','Packs each')}<input id="bper" type="number" inputmode="numeric" min="1" max="6" value="${o.per}"></label></div><div class="ck" style="margin:12px 0"><label><input type="checkbox" id="bbox" ${o.box?'checked':''}> ${L('Posso aprire anche i box','Boxes can be opened too')}</label></div><p class="mute">${L('Servono','You need')} <b>${nb(serve)}</b>. ${L('Ne hai','You have')} <b>${l.length}</b> ${L(`da giocare, di ${S.size} serie`,`to play with, from ${S.size} sets`)}.</p></section>`;
  if(!l.length)return h+vuotoM(IB,L('Prima aggiungi qualche busta da giocare.','Add some packs to play with first.'))+`<button class="oro" data-ba="agg">${L('Aggiungi buste o box','Add packs or boxes')}</button>`;
  if(l.length<serve){
    const g=Math.floor(l.length/o.per);
    h+=`<section class="blocco"><b>${L(`Mancano ${nb(serve-l.length)} per questo tavolo.`,`You are ${nb(serve-l.length)} short for this table.`)}</b><p class="mute">${g>=2?L(`Con quelle che hai puoi giocare in ${Math.min(g,16)}.`,`With what you have, ${Math.min(g,16)} can play.`):L('Prova con meno giocatori o meno buste a testa.','Try fewer players or fewer packs each.')}</p>${g>=2?`<button data-bn="${Math.min(g,16)}">${L(`Prova con ${Math.min(g,16)} giocatori`,`Try ${Math.min(g,16)} players`)}</button>`:''}</section>`;
  }else{
    const r=(m,s)=>`<button class="row bpr" data-bm="${esc(m)}"><i>${IB}</i><span><b>${esc(nomeM(m))}</b><span class="mute">${testoM(m)}</span>${s?`<small data-nt>${s}</small>`:''}</span>›</button>`;
    h+=`<div class="sez"><h2>${L('Con un filo conduttore','With a common thread')}</h2></div>`+(a.scelti.length?a.scelti.map(v=>r(v.m,nomiSerie(v.s)+` · ${v.c>=serve?L('tutto a tema','fully on theme'):L(`${v.c} su ${serve} a tema, il resto completa il tavolo`,`${v.c} of ${serve} on theme, the rest fills the table`)}`)).join(''):`<p class="mute">${L('Per ora le tue serie sono poche o troppo diverse tra loro. Puoi comunque giocare a caso, qui sotto.','Your sets are too few or too different for now. You can still play at random, below.')}</p>`)+
      `<div class="sez"><h2>${L('Alla cieca','Going in blind')}</h2></div>`+r('caos')+(S.size>2?r('misto'):'')+(o.per>1&&new Set(l.map(x=>x.y)).size>=o.per?r('tempo'):'');
  }
  if(a.quasi.length)h+=`<div class="sez"><h2>${L('Ci sei quasi','Almost there')}</h2></div>`+a.quasi.map(v=>`<div class="pos"><span><b>${esc(nomeM(v.m))}</b><small>${L(`Con altre ${nb(v.manca)} è tutto a tema. Hai già: `,`Add ${nb(v.manca)} and it is fully on theme. You have: `)}<span data-nt>${nomiSerie(v.s)}</span></small></span></div>`).join('');
  return h;
}
// ---------- il tavolo: chi apre cosa ----------
function prepara(m){
  const o=opzioni(),serve=o.n*o.per,l=riserva();if(l.length<serve)return null;
  let p,tema=serve;
  if(m==='caos'){ // ogni volta si tira a sorte la serie, poi la busta: anche chi ha un box intero vede uscire le altre
    const g={};for(const x of l)(g[x.s]??=[]).push(x);p=[];
    while(p.length<serve){const k=Object.keys(g),s=k[Math.floor(Math.random()*k.length)];p.push(g[s].pop());if(!g[s].length)delete g[s]}
  }else if(m==='misto'||m==='tempo')p=pesca(l,serve);
  else{
    const c=filo(m,l),dentro=[...serieIn(c)],presi={},usa=(da,max)=>{const q=pesca(da,serve-p.length,max,presi);p=p.concat(q);const n=new Set(q);return da.filter(x=>!n.has(x))};
    p=[];let core=usa(c,Math.ceil(serve/3));core=usa(core,Math.ceil(serve/2));
    // completa con le serie più vicine a quelle del tema, poi con quello che resta
    let resto=l.filter(x=>!dentro.includes(x.s));
    const ord=[...serieIn(resto)].map(s=>[s,dentro.reduce((t,d)=>t+vicine(s,d),0)/dentro.length]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    for(let k=Math.min(3,ord.length);p.length<serve&&k<=ord.length;k++)resto=usa(resto.filter(x=>ord.slice(0,k).includes(x.s)),Math.ceil(serve/3)).concat(resto.filter(x=>!ord.slice(0,k).includes(x.s)));
    usa(core.concat(resto));
    tema=p.filter(x=>dentro.includes(x.s)).length;
  }
  let posti=Array.from({length:o.n},()=>[]);
  if(m==='tempo'){
    p.sort((a,b)=>a.y-b.y);for(let g=0;g<o.per;g++)mescola(p.slice(g*o.n,(g+1)*o.n)).forEach((x,i)=>posti[i].push(x));
  }else if(m==='caos')p.forEach((x,i)=>posti[i%o.n].push(x));
  else{ // le copie della stessa serie vanno a giocatori diversi
    const g={};for(const x of p)(g[x.s]??=[]).push(x);
    mescola(Object.values(g)).sort((a,b)=>b.length-a.length).flat().forEach((x,i)=>posti[i%o.n].push(x));
    posti=mescola(posti.map(mescola));
  }
  return{m,tema,posti};
}
const nomeG=(i,nomi)=>nomi[i]||L('Giocatore ','Player ')+(i+1);
const nomi_=()=>opzioni().nomi.split(',').map(x=>x.trim()).filter(Boolean);
function note(t){
  const p=t.posti.flat(),n=t.posti.length,out=[];
  const mec={};for(const x of p){const k=LIB[x.s]?.p;if(k)(mec[k]??=[]).push(x)}
  for(const [k,l] of Object.entries(mec))if(l.length<n)out.push(L(`${k} (${[...new Set(l.map(x=>x.n))].join(', ')}) rende poco: è solo in ${nb(l.length)}.`,`${k} (${[...new Set(l.map(x=>x.n))].join(', ')}) will be weak: it is only in ${nb(l.length)}.`));
  const carte=x=>LIB[x.s]?.c||(x.t==='s'?12:x.t==='p'?13:14),min=Math.min(...t.posti.map(q=>q.reduce((a,x)=>a+carte(x),0)));
  const corte=[...new Set(p.filter(x=>carte(x)<11).map(x=>x.n))];
  if(corte.length)out.push(L(`Buste con meno carte del solito: ${corte.join(', ')}.`,`Packs with fewer cards than usual: ${corte.join(', ')}.`));
  if(min<36)out.push(L(`Qualcuno apre solo ${min} carte circa: per un mazzo da 40 ne servono almeno 23 buone. Meglio una busta in più a testa.`,`Someone opens only about ${min} cards, and a 40-card deck needs at least 23 good ones. Consider one more pack each.`));
  if(p.some(x=>x.t==='c'||x.t==='s'))out.push(L('Ci sono Collector o Set Booster: si possono draftare, ma non sono pensate per farlo.','There are Collector or Set Boosters: you can draft them, but they are not made for it.'));
  if(new Set(p.map(x=>LIB[x.s]?.c||0)).size>1)out.push(L('Le buste hanno un numero diverso di carte: verso la fine di un giro qualcuno potrebbe restare senza carte da prendere.','Packs have different card counts: late in a round someone may have nothing left to pick.'));
  return out;
}
function tavoloHtml(){
  const o=opzioni(),t=tav,nomi=nomi_(),p=t.posti.flat(),conta={};for(const x of p)conta[x.s]=(conta[x.s]||0)+1;
  const nt=note(t),box=daBox(p);
  return `<button class="bback" data-ba="prop">${ico.indietro} ${L('Altre proposte','Other ideas')}</button><section class="blocco btit"><h2>${esc(nomeM(t.m))}</h2><p>${testoM(t.m)}</p><p class="mute">${o.n} ${L('giocatori','players')} · ${nb(p.length)} · ${Object.keys(conta).length} ${L('serie','sets')}${/^[tw]:/.test(t.m)?' · '+(t.tema===p.length?L('tutto a tema','fully on theme'):t.tema+' '+L('a tema','on theme')):''}</p><div class="bcon" data-nt>${Object.entries(conta).sort((a,b)=>b[1]-a[1]).map(([s,n])=>`<span>${icona(s)}${n}× ${esc(p.find(x=>x.s===s).n)}</span>`).join('')}</div>${box.length?`<p class="mute">${L('Da aprire','To open')}: ${box.map(b=>`${nbx(b.n)} <span data-nt>${esc(b.x.n)}</span>`).join(', ')}.</p>`:''}<div class="duebtn"><button data-ba="ancora">${L('Rimescola','Shuffle again')}</button><button data-ba="manda">${L('Condividi','Share')}</button></div></section>`+
    (nt.length?`<section class="blocco bnote"><b>${L('Da sapere prima di iniziare','Good to know')}</b><ul data-nt>${nt.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:'')+
    `<label class="f1n">${L('Nomi dei giocatori, separati da virgola (facoltativo)','Player names, separated by commas (optional)')}<input id="bnomi" value="${esc(o.nomi)}" autocomplete="off"></label><div class="btav">`+
    t.posti.map((q,i)=>`<section class="blocco"><b class="bgi" data-nt>${esc(nomeG(i,nomi))}</b>${q.map((x,g)=>`<div class="bpk"><span class="bspk">${icona(x.s)}</span><span><small>${L('Giro','Round')} ${g+1}</small><b data-nt>${esc(x.n)}</b></span></div>`).join('')}</section>`).join('')+
    `</div><button class="oro" data-ba="fatto">${L('Draft fatto: togli queste buste','Draft done: remove these packs')}</button><p class="mute">${L('Le buste restano nel tuo elenco finché non tocchi questo pulsante.','Packs stay in your list until you tap this button.')}</p>`;
}
// quanti box vanno aperti: prima si usano le buste sciolte
function daBox(p){
  const out=[],n={};for(const x of p)n[x.k]=(n[x.k]||0)+1;
  for(const [k,v] of Object.entries(n)){
    const l=lista().filter(x=>!x.k&&chiaveB(x)===k);let r=v-l.filter(x=>!x.b).reduce((t,x)=>t+x.q,0);
    for(const x of l.filter(x=>x.b)){if(r<=0)break;const a=Math.min(x.q,Math.ceil(r/x.b));out.push({x,n:a});r-=a*x.b}
  }
  return out;
}
const cambia=(mov,x,d)=>{ // cambia la quantità e ricorda il movimento
  if(!d)return;
  const {s,n,y,t,b,k}=x;mov.push({s,n,y,t,b:b||0,k:!!k,d});applica({s,n,y,t,b:b||0,k:!!k,d});
};
function applica(m){
  const l=lista(),u=l.find(i=>i.s===m.s&&i.t===m.t&&(i.b||0)===m.b&&!!i.k===m.k);
  if(u){u.q+=m.d;if(u.q<=0)l.splice(l.indexOf(u),1)}
  else if(m.d>0)l.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),s:m.s,n:m.n,y:m.y,t:m.t,b:m.b,k:m.k,q:m.d});
}
function fatto(){
  const p=tav.posti.flat(),n={};for(const x of p)n[x.k]=(n[x.k]||0)+1;
  // l'elenco può essere cambiato da un altro dispositivo mentre il tavolo era aperto
  const ora={};for(const x of riserva())ora[x.k]=(ora[x.k]||0)+1;
  if(Object.entries(n).some(([k,v])=>(ora[k]||0)<v))return alert(L('Il tuo elenco è cambiato e alcune di queste buste non ci sono più. Tocca Rimescola.','Your list has changed and some of these packs are gone. Tap Shuffle again.'));
  const box=daBox(p);
  if(!confirm(L(`Tolgo ${nb(p.length)} dal tuo elenco?`,`Remove ${nb(p.length)} from your list?`)+(box.length?' '+L('Le buste avanzate dai box aperti diventano buste sciolte.','Packs left over from opened boxes become loose packs.'):'')))return;
  copia();const mov=[];
  for(const [k,v] of Object.entries(n)){
    let r=v;const l=lista().filter(x=>!x.k&&chiaveB(x)===k);
    for(const x of l.filter(x=>!x.b)){const a=Math.min(r,x.q);r-=a;cambia(mov,x,-a)}
    for(const x of l.filter(x=>x.b)){if(r<=0)break;const a=Math.min(x.q,Math.ceil(r/x.b)),avanzo=Math.max(0,a*x.b-r);r-=a*x.b;const c={...x};cambia(mov,x,-a);cambia(mov,{...c,b:0},avanzo)}
  }
  const nomi=nomi_();
  (db.drafts??=[]).unshift({d:Date.now(),m:tav.m,mov,posti:tav.posti.map((q,i)=>({g:nomeG(i,nomi),b:q.map(x=>x.n)}))});
  tav=null;vista='fatti';save();pagina(true);scrollTo(0,0);
}
function fattiHtml(){
  const l=db.drafts||[];
  if(!l.length)return vuotoM(ico.storico,L('Qui restano i draft che hai giocato, con le buste di ognuno.','The drafts you played stay here, with everyone\'s packs.'));
  return l.map((x,i)=>`<section class="blocco"><div class="bst"><div><b>${esc(nomeM_(x.m))}</b><span class="mute">${new Date(x.d).toLocaleDateString(EN?'en-GB':'it-IT')} · ${x.posti.length} ${L('giocatori','players')} · ${nb(x.posti.reduce((t,p)=>t+p.b.length,0))}</span></div></div><div data-nt>${x.posti.map(p=>`<p class="bfa"><b>${esc(p.g)}</b> ${esc(p.b.join(', '))}</p>`).join('')}</div><button data-bu="${i}">${L('Annulla: rimetti le buste','Undo: put the packs back')}</button></section>`).join('');
}
const nomeM_=m=>{try{return nomeM(m)}catch(e){return 'Chaos draft'}};
async function manda(){
  const nomi=nomi_(),t=nomeM(tav.m)+'\n'+testoM(tav.m)+'\n\n'+tav.posti.map((q,i)=>nomeG(i,nomi)+': '+q.map(x=>x.n).join(' / ')).join('\n');
  if(navigator.share)try{return await navigator.share({title:'Chaos draft',text:t})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);dillo(L('Tavolo copiato: incollalo dove vuoi.','Table copied: paste it anywhere.'))}
  catch(e){apri(`<h2>Chaos draft</h2><textarea rows="12" readonly style="width:100%" data-nt>${esc(t)}</textarea>`)}
}
const dillo=t=>window.ON?.avviso?ON.avviso(t):alert(t);

// ---------- aggiunta ----------
function aggiungi(){
  serie();
  apri(`<h2>${L('Aggiungi buste o box','Add packs or boxes')}</h2><p class="mute">${L('Scrivi o detta in inglese i nomi delle serie, anche tanti insieme. Per esempio: 3 Innistrad, 2 Zendikar, 1 box Dominaria United. A voce separa con "next".','Type or say the set names, many at once if you like. For example: 3 Innistrad, 2 Zendikar, 1 box Dominaria United. When speaking, separate them with "next".')}</p><input id="baq" class="svm en" placeholder="${L('Es. 3 Innistrad, 1 box Zendikar','E.g. 3 Innistrad, 1 box Zendikar')}" autocomplete="off"><div id="bas"></div><button class="oro" id="bac">${L('Continua','Continue')}</button>`);
  const q=$('baq');q.multi=l=>rivediB(leggiLista(l.join('\n')));
  q.oninput=()=>{
    const v=q.value.split(/[,;]/),u=v.pop(),m=u.trim().replace(/^\d+\s*x?\s+/,'').replace(/\bbox\b/i,'').trim();
    $('bas').innerHTML=m.length<2?'':cercaSet(m,5).map(x=>`<button class="row" data-s="${esc(x.s)}"><i>${icona(x.s)}</i><span><b data-nt>${esc(x.n)}</b><span class="mute">${x.s.toUpperCase()} · ${x.y||''}</span></span></button>`).join('');
    $('bas').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
      const n=u.trim().match(/^(\d+)/),bx=/\bbox\b/i.test(u),x=LIB[b.dataset.s];
      const prima=leggiLista(v.join('\n'));
      rivediB([...prima,{r:x.n,q:n?Math.min(+n[1]||1,999):1,b:bx?1:0,t:'',l:[x],s:x.s}]);
    });
  };
  q.onkeydown=e=>{if(e.key==='Enter')$('bac').click()};
  $('bac').onclick=async()=>{if(!q.value.trim())return q.focus();const v=q.value;$('bac').disabled=true;await serie();if($('baq')===q)rivediB(leggiLista(v))};
  q.focus();
}
const selTipo=t=>Object.entries(TIPIB).map(([k,n])=>`<option value="${k}" ${k===t?'selected':''}>${L(...n)}</option>`).join('');
const daBoxStd=(s,t)=>temiDi(s).includes('r')&&t!=='c'?24:DABOX[t];
function rivediB(l){
  apri(`<h2>${L('Controlla e conferma','Check and confirm')}</h2><div id="brv">${l.map((x,i)=>{
    const s=LIB[x.s],t=x.t||(s?tipoDi(s):'d');
    return `<div class="blocco brv" data-i="${i}"><select class="vs" aria-label="${L('Serie','Set')}" data-nt>${x.s?'':`<option value="">${esc(x.r)}: ${L('non trovata','not found')}</option>`}${x.l.map(o=>`<option value="${esc(o.s)}" ${o.s===x.s?'selected':''}>${esc(o.n)}${o.y?' ('+o.y+')':''}</option>`).join('')}</select><div class="f2"><label>${L('Quanti','How many')}<input class="vq" type="number" inputmode="numeric" min="0" max="999" value="${x.q}"></label><label>${L('Che cosa','What')}<select class="vb"><option value="0">${L('Buste singole','Single packs')}</option><option value="1" ${x.b?'selected':''}>${L('Box chiusi','Sealed boxes')}</option></select></label><label>${L('Tipo','Kind')}<select class="vt">${selTipo(t)}</select></label><label class="vnl" ${x.b?'':'hidden'}>${L('Buste nel box','Packs in the box')}<input class="vn" type="number" inputmode="numeric" min="1" max="100" value="${daBoxStd(x.s,t)}"></label></div></div>`}).join('')}</div><p class="mute">${L('Metti 0 per saltare una riga. Le Collector Booster entrano come "da tenere": lo cambi toccandole nell\'elenco.','Set 0 to skip a line. Collector Boosters are added as "keeping": tap them in the list to change it.')}</p><button class="oro" id="bok">${L('Aggiungi','Add')}</button>`);
  add.dataset.chiedi=1;add.dataset.testo=L('Chiudere senza aggiungere le buste?','Close without adding the packs?');
  add.querySelectorAll('.brv').forEach(d=>{
    const g=c=>d.querySelector(c),std=()=>{g('.vn').value=daBoxStd(g('.vs').value,g('.vt').value)};
    g('.vb').onchange=()=>{g('.vnl').hidden=g('.vb').value==='0'};
    g('.vt').onchange=std;g('.vs').onchange=()=>{const x=LIB[g('.vs').value];if(x){g('.vt').value=tipoDi(x);std()}};
  });
  $('bok').onclick=()=>{
    let n=0,no=0;
    add.querySelectorAll('.brv').forEach(d=>{
      const g=c=>d.querySelector(c).value,q=intero(g('.vq'),0,999,0);if(!q)return;
      if(!LIB[g('.vs')]){no++;return}
      metti_(g('.vs'),g('.vt'),g('.vb')==='1'?intero(g('.vn'),1,100,36):0,q);n+=q;
    });
    if(!n)return alert(L('Nessuna riga da aggiungere: controlla i nomi delle serie.','Nothing to add: check the set names.'));
    save();add.close();tav=null;vista='scorta';menu('§');
    if(no)dillo(L(`Aggiunte. Righe saltate perché la serie non è stata trovata: ${no}.`,`Added. Lines skipped because the set was not found: ${no}.`));
  };
}
function schedaB(id){
  const x=lista().find(i=>i.id===id);if(!x)return;
  let tm=temiDi(x.s);
  apri(`<h2 data-nt>${esc(x.n)}</h2><p class="mute">${x.b?L(`Box da ${+x.b} buste`,`Box of ${+x.b} packs`):L('Buste singole','Single packs')} · ${L(...(TIPIB[x.t]||TIPIB.j))}</p><div class="ck"><label><input type="checkbox" id="bk" ${x.k?'checked':''}> ${L('Da tenere chiuse: non usarle nei draft','Keep sealed: do not use in drafts')}</label></div><h3>${L('Temi di questa serie','Themes of this set')}</h3><p class="mute">${L('Servono per trovare le serie che stanno bene insieme. Toccali per cambiarli.','Used to find sets that go well together. Tap to change them.')}</p><div class="chips">${Object.entries(TEMI).map(([k,t])=>`<button class="chip ${tm.includes(k)?'on':''}" data-t="${k}">${L(t[0],t[1])}</button>`).join('')}</div><button class="no" id="bel" style="margin-top:14px">${L('Togli dall\'elenco','Remove from the list')}</button>`);
  $('bk').onchange=e=>{
    const k=e.target.checked,u=lista().find(i=>i!==x&&i.s===x.s&&i.t===x.t&&(i.b||0)===(x.b||0)&&!!i.k===k);
    if(u){u.q+=x.q;lista().splice(lista().indexOf(x),1);save();rif();return add.close()}
    x.k=k;save();rif();
  };
  add.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;tm=tm.includes(k)?tm.replace(k,''):tm+k;(db.btemi??={})[x.s]=tm;b.classList.toggle('on',tm.includes(k));save();rif()});
  $('bel').onclick=()=>{if(confirm(L(`Togliere "${x.n}" dall'elenco?`,`Remove "${x.n}" from the list?`))&&confirm(L('Confermi? Puoi tornare indietro solo con "Annulla ultima rimozione".','Are you sure? You can only go back with "Undo last removal".'))){copia();lista().splice(lista().indexOf(x),1);save();add.close();rif()}};
}
$('bsp').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.bt){vista=d.bt;return pagina(true)}
  if(d.bi)return schedaB(d.bi);
  if(d.bq){
    const x=lista().find(i=>i.id===d.id);if(!x)return;
    if(x.q+ +d.bq<1)return schedaB(x.id);
    x.q=Math.min(999,x.q+ +d.bq);save();return pagina(true);
  }
  if(d.bn){imposta('n',+d.bn);return pagina(true)}
  if(d.bm){tav=prepara(d.bm);pagina(true);return scrollTo(0,0)}
  if(d.bu!==undefined){
    const x=db.drafts[+d.bu];if(!x||!confirm(L('Rimetto le buste di questo draft nel tuo elenco?','Put this draft\'s packs back in your list?')))return;
    copia();for(const m of [...x.mov].reverse())applica({...m,d:-m.d});
    db.drafts.splice(+d.bu,1);save();return pagina(true);
  }
  ({agg:aggiungi,prop:()=>{tav=null;pagina(true)},ancora:()=>{tav=prepara(tav.m);pagina(true)},manda,fatto})[d.ba]?.();
};
window.BUSTE={pagina,aggiungi,riga:()=>{const l=lista(),n=l.reduce((t,x)=>t+buste(x),0);return `<button class="row" data-p="§"><i>${IB}</i><span><b>${L('Buste e chaos draft','Packs and chaos draft')}</b><span class="mute">${n?L(`${nb(n)} chiuse, box compresi`,`${nb(n)} sealed, boxes included`):L('Segna buste e box chiusi e scopri che draft puoi fare','List sealed packs and boxes and see which drafts you can run')}</span></span>›</button>`},
  _:{LIB,TEMI,leggiLista,analizza,prepara,riserva,note,cercaSet}};
if(cur==='Collezione'||cur==='§')menu(cur,true);
})();
