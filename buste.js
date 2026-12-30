// Buste e box sigillati, con le proposte di chaos draft (versione 36).
// db.buste = [{id,s,n,y,t,b,q,k}]: sigla del set, nome, anno, tipo di busta (TIPIB), b = buste in ogni box (0 = busta singola), q = quanti, k = da tenere chiusa,
//   p = luogo (paese o casa), c = contenitore (testo o una sigla di CONT), l = lingua se non inglese, nt = nota, v = da verificare.
// db.bposti = luoghi proposti nei menu.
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
clb|Commander Legends: Battle for Baldur's Gate|2022|Dungeons & Dragons|qhpfu|20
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
cmm|Commander Masters|2023||qrh|20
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
cmr|Commander Legends|2020||qh|20
ugl|Unglued|1998||xv|10
unh|Unhinged|2004||x
ust|Unstable|2017||xa
unf|Unfinity|2022||xn`;
const LIB=Object.create(null);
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
  q:['Serata Commander','Commander night','Buste pensate per il Commander, piene di creature leggendarie.','Packs made for Commander, full of legendary creatures.'],
  x:['Serata assurda','Silly night','Serie umoristiche: regole folli e tante risate.','Joke sets: wild rules and plenty of laughs.']
};
const TIPIB={d:['Draft Booster','Draft Booster'],p:['Play Booster','Play Booster'],s:['Set Booster','Set Booster'],c:['Collector Booster','Collector Booster'],j:['Jumpstart o altro','Jumpstart or other']};
const DABOX={d:36,p:30,s:30,c:12,j:24};
const DA24=['mma','mm2','mm3','ema','ima','a25','uma','2xm','2x2','cmm','cmr','clb','mb1','mb2'];
const ZITTE=['j','c']; // buste che non si possono draftare
const nb=n=>n+' '+(n===1?L('busta','pack'):L('buste','packs'));
const nbx=n=>n+' box';
const IB=svg('<path d="M6 4h12v16H6z"/><path d="M6 7h12M6 17h12"/><path d="M12 9.5l1 1.9 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L9 11.7l2-.3z"/>');
const icona=s=>`<img class="bsi" src="https://svgs.scryfall.io/sets/${encodeURIComponent(s)}.svg" alt="" onerror="this.remove()">`;
const lista=()=>Array.isArray(db.buste)?db.buste:db.buste=[];
const intero=(v,a,b,d)=>{v=parseInt(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const sigle=l=>Array.isArray(l)?l.filter(x=>typeof x==='string'&&/^[a-z0-9_]{2,8}$/.test(x)).slice(0,200):[];
// che draft: a sorpresa, buste diverse, a blocchi, un po' e un po', giro per giro
const TIPID={sorp:['Sorprendimi','Surprise me','Decido io tra tutti i draft possibili.','I pick from all the drafts you can run.'],caos:['Chaos','Chaos','Buste diverse per ognuno.','Different packs for everyone.'],blocchi:['A blocchi','Blocks','A ogni giro la stessa busta per tutti.','Each round, the same pack for everyone.'],misto:['Misto','Mixed','Qualche giro uguale per tutti e qualche giro con buste diverse.','Some rounds the same for everyone, some with different packs.'],mio:['Scelgo io','I choose','Decidi tu giro per giro.','You decide round by round.']};
const EPOCHE={v:['Fino al 2014','Up to 2014',0,2014],m:['2015-2019','2015-2019',2015,2019],r:['Dal 2020','From 2020',2020,9999]};
const BASE_={box:true,p:'',c:'',pre:0,min:2,prot:true,abb:true,mx:0,te:'',ep:'',li:'',si:[],no:[]}; // filtri di partenza
const opzioni=()=>{const o=db.bset||{};return{n:intero(o.n,2,16,8),per:intero(o.per,1,6,3),box:o.box!==false,nomi:String(o.nomi||''),p:pulito(o.p),c:pulito(o.c),pre:intero(o.pre,0,48,0),bl:intero(o.bl,4,16,8),min:intero(o.min,0,4,2),prot:o.prot!==false,abb:o.abb!==false,mx:Math.max(0,+o.mx||0),ti:TIPID[o.ti]?o.ti:'caos',te:/^(tempo|w:.{1,40}|t:[a-z])$/.test(o.te)&&(o.te[0]!=='t'||o.te==='tempo'||TEMI[o.te.slice(2)])?o.te:'',ep:EPOCHE[o.ep]?o.ep:'',li:pulito(o.li,8),si:sigle(o.si),no:sigle(o.no)}};
const imposta=(k,v)=>{db.bset={...opzioni(),[k]:v};save()};
const temiDi=s=>db.btemi?.[s]??LIB[s]?.g??'';
const mescola=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const buste=x=>x.q*(x.b||1);
const CONT={sealed_box:['Box sigillati','Sealed boxes'],open_box_full:['Box aperti ma pieni','Opened but full boxes'],open_box:['Box aperti','Opened boxes'],draft_bundle:['Blocchi da draft','Draft bundles'],loose_pile:['Buste sfuse','Loose packs'],mixed_box:['Box misto','Mixed box'],chaos_draft:['Chaos draft pronto','Prepared chaos draft']};
const nomeC=c=>{const m=String(c||'').match(/^([a-z_]+?)(?:_(\d+))?$/),k=m&&CONT[m[1]];return k?L(...k)+(m[2]?' '+m[2]:''):String(c||'')};
const pulito=(v,n=60)=>typeof v==='string'||typeof v==='number'?String(v).replace(/[<>"]/g,'').replace(/\s+/g,' ').trim().slice(0,n):'';
const posti=()=>[...new Set([...(Array.isArray(db.bposti)?db.bposti:[]),...lista().map(x=>x.p)].filter(x=>x&&typeof x==='string'))];
const contenitori=()=>[...new Set(lista().map(x=>x.c).filter(Boolean))];
// ---------- valore: prezzi-buste.json (trend Cardmarket in euro, aggiornato sul sito); quello scritto a mano (x.e, a busta) vince ----------
let PZ={p:{}};
const daListino=(s,t,b)=>+PZ.p?.[s+'|'+t+(b?'|b':'')]?.[0]||0;
const valB=x=>+x.e>0?+x.e:x.b&&daListino(x.s,x.t,1)?daListino(x.s,x.t,1)/x.b:daListino(x.s,x.t)||0; // una busta
const valR=x=>valB(x)*buste(x);
fetch('prezzi-buste.json').then(r=>r.ok?r.json():null).then(d=>{if(d?.p){PZ=d;if(cur==='§'&&!add.open)pagina(true)}}).catch(()=>{});
let ordB='y';
const SENZA='-'; // filtro: buste senza luogo
const nelPosto=(x,p)=>!p||(p===SENZA?!x.p:x.p===p);
const stessa=(a,b)=>a.s===b.s&&a.t===b.t&&(a.b||0)===(b.b||0)&&!!a.k===!!b.k&&['p','c','l','e'].every(f=>(a[f]||'')===(b[f]||''));
const nuovoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const unisciNote=(a,b)=>[...new Set([a,b].filter(Boolean))].join(' · ').slice(0,300);
// righe diventate uguali dopo una modifica: se ne fa una sola
function compatta(){
  const l=lista(),out=[];
  for(const x of l){const u=out.find(i=>stessa(i,x));if(u){u.q+=x.q;const n=unisciNote(u.nt,x.nt);if(n)u.nt=n;if(x.v)u.v=true}else out.push(x)}
  db.buste=out;
}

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
const tipoDi=x=>x.y>=2024&&!['rvr','mb2'].includes(x.s)?'p':'d';
function metti_(s,t,b,q,x={}){
  const y=LIB[s];lista().push({id:nuovoId(),s,n:y.n,y:y.y,t,b,q,k:!!x.k,...Object.fromEntries(['p','c','l','e','nt','v'].filter(f=>x[f]).map(f=>[f,x[f]]))});
}

// ---------- pagina ----------
let vista='scorta',tav=null;
function pagina(si){
  const p=$('bsp');p.hidden=!si;if(!si){p.innerHTML='';document.body.classList.remove('gen');return}
  const sc={};p.querySelectorAll('[data-r]').forEach(e=>sc[e.dataset.r]=e.scrollLeft);document.body.classList.toggle('gen',vista==='draft');
  p.innerHTML=`<div class="tabs">${[['scorta',L('Le mie buste','My packs')],['draft',L('Genera draft','Generate draft')],['fatti',L('Draft fatti','Past drafts')]].map(([k,n])=>`<button class="chip ${k===vista?'on':''}" data-bt="${k}">${n}</button>`).join('')}</div>`+
    (vista==='draft'?tav?tavoloHtml():propHtml():vista==='fatti'?fattiHtml():scortaHtml());
  p.querySelectorAll('[data-r]').forEach(e=>{e.scrollLeft=sc[e.dataset.r]||0});
  if($('bfil'))$('bfil').ontoggle=e=>{filtriAperti=e.target.open};if($('gide'))$('gide').ontoggle=e=>{idee=e.target.open};if($('gman'))$('gman').ontoggle=e=>{manca=e.target.open};
  p.querySelectorAll('.bgr_').forEach(e=>e.onchange=()=>{mieiGiri=giriB();mieiGiri[+e.dataset.g]=e.value;pagina(true)});
  if($('bor'))$('bor').onchange=e=>{ordB=e.target.value;pagina(true)};
  if($('bfc'))$('bfc').onchange=e=>{filtro.c=e.target.value;pagina(true)};
  if($('bnomi'))$('bnomi').onchange=e=>imposta('nomi',e.target.value.slice(0,400));
}
const rif=()=>{if(cur==='§')pagina(true)};
let filtro={p:'',c:'',s:''};
const passaB=x=>nelPosto(x,filtro.p)&&(!filtro.c||x.c===filtro.c)&&(!filtro.s||(filtro.s==='k'?x.k:filtro.s==='a'?!x.k:x.v));
const nomeP=p=>p===SENZA?L('Senza luogo','No place'):p;
const chipP=(sel_,att,da)=>{const n=p=>da.filter(x=>nelPosto(x,p)).reduce((t,x)=>t+buste(x),0),v=[...posti(),...(da.some(x=>!x.p)?[SENZA]:[])];return !posti().length?'':`<div class="chips">${['',...v].map(p=>`<button class="chip ${sel_===p?'on':''}" ${att}="${esc(p)}" data-nt>${p?esc(nomeP(p)):L('Tutti i luoghi','All places')} ${n(p)}</button>`).join('')}</div>`};
const selC=(id,v)=>contenitori().length?`<label class="f1n">${L('Contenitore','Container')}<select id="${id}" data-nt><option value="">${L('Tutti','All')}</option>${contenitori().map(c=>`<option value="${esc(c)}" ${c===v?'selected':''}>${esc(nomeC(c))}</option>`).join('')}</select></label>`:'';
const RIF=svg('<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>');
const LUC=svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),APE=svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>');
function valHtml(l){
  const v=l.reduce((t,x)=>t+valR(x),0),no=l.filter(x=>!valB(x)).reduce((t,x)=>t+buste(x),0);if(!v)return '';
  return `<p>${L('Valore','Value')}: <b class="bvl">${fv(v)}</b>${v2(v)?` <span class="mute">${v2(v)}</span>`:''}${no?` <span class="mute">· ${L(`${no} senza prezzo`,`${no} without price`)}</span>`:''}</p>${PZ.d?`<p class="mute">${L('Trend Cardmarket del','Cardmarket trend of')} ${esc(new Date(PZ.d).toLocaleDateString(EN?'en-GB':'it-IT'))}. ${L('È unico per tutte le lingue: se una busta vale diverso, scrivilo nella sua scheda.','It is the same for all languages: if a pack is worth something else, write it on its page.')}</p>`:''}`;
}
function scortaHtml(){
  const tutte=lista();
  if(!tutte.length)return vuotoM(IB,L('Metti qui le tue buste e i box ancora chiusi. Poi l\'app guarda cosa hai e ti propone i chaos draft che puoi fare.','Put your sealed packs and boxes here. The app then looks at what you own and suggests the chaos drafts you can run.'))+`<button class="oro" data-ba="agg">${L('Aggiungi buste o box','Add packs or boxes')}</button>`;
  if(filtro.p&&!tutte.some(x=>nelPosto(x,filtro.p))&&!posti().includes(filtro.p))filtro.p='';if(filtro.c&&!contenitori().includes(filtro.c))filtro.c='';
  const ver=tutte.filter(x=>x.v).length;if(filtro.s==='v'&&!ver)filtro.s='';
  const l=tutte.filter(passaB),sing=l.filter(x=>!x.b).reduce((t,x)=>t+x.q,0),box=l.filter(x=>x.b).reduce((t,x)=>t+x.q,0),tot=l.reduce((t,x)=>t+buste(x),0),tieni=l.filter(x=>x.k).reduce((t,x)=>t+buste(x),0);
  const g={};for(const x of l)(g[x.s]??=[]).push(x);
  return `<button class="oro" data-ba="agg">${L('Aggiungi buste o box','Add packs or boxes')}</button>`+chipP(filtro.p,'data-fp',tutte)+`<div class="chips">${[['',L('Tutte','All')],['a',L('Da giocare','To play')],['k',L('Da tenere','Keeping')],...(ver?[['v',L('Da verificare','To check')+' '+ver]]:[])].map(([k,n])=>`<button class="chip ${filtro.s===k?'on':''}" data-fs="${k}">${n}</button>`).join('')}</div>`+`<div class="f2">${selC('bfc',filtro.c)}<label class="f1n">${L('Ordina per','Sort by')}<select id="bor">${[['y',L('Anno','Year')],['q',L('Quante ne ho','How many I have')],['e',L('Valore a busta','Value per pack')],['n',L('Nome della serie','Set name')]].map(([k,n])=>`<option value="${k}" ${k===ordB?'selected':''}>${n}</option>`).join('')}</select></label></div>`+
    `<section class="blocco"><div class="tre bstat"><div><b>${sing}</b>${L('buste sciolte','loose packs')}</div><div><b>${box}</b>box</div><div><b>${Object.keys(g).length}</b>${L('serie diverse','different sets')}</div></div><p class="mute">${L('In tutto','In total')}: ${nb(tot)}${L(', contando quelle nei box',', counting those inside boxes')}${tieni?L(`. Da tenere: ${tieni}`,`. Keeping: ${tieni}`):''}.</p>${valHtml(l)}${l.length?`<button data-ba="massa">${L('Cambia tutte quelle mostrate','Change everything shown')}</button>`:''}</section>`+
    (l.length?'':vuotoM(IB,L('Nessuna busta con questi filtri.','No packs match these filters.')))+
    Object.entries(g).sort((a,b)=>(ordB==='q'?b[1].reduce((t,x)=>t+buste(x),0)-a[1].reduce((t,x)=>t+buste(x),0):ordB==='e'?Math.max(...b[1].map(valB))-Math.max(...a[1].map(valB)):ordB==='n'?0:b[1][0].y-a[1][0].y)||a[1][0].n.localeCompare(b[1][0].n)).map(([s,r])=>`<section class="blocco bser"><div class="bst"><span class="bspk">${icona(s)}</span><div><b data-nt>${esc(r[0].n)}</b><span class="mute">${+r[0].y||''} · ${nb(r.reduce((t,x)=>t+buste(x),0))}</span></div></div>`+
      r.map(x=>`<div class="brg"><button class="bnm" data-bi="${esc(x.id)}"><b>${x.b?L(`Box da ${+x.b}`,`Box of ${+x.b}`):L('Buste','Packs')}${x.l?` <em>${esc(x.l.toUpperCase())}</em>`:''}${x.v?` <em class="ver">${L('da verificare','to check')}</em>`:''}</b><span class="mute">${L(...(TIPIB[x.t]||TIPIB.j))}${valB(x)?` · ${fv(x.b?valB(x)*x.b:valB(x))}`:''}</span><span class="mute" data-nt>${[x.p,nomeC(x.c)].filter(Boolean).map(esc).join(' · ')}</span></button><button data-bk="${esc(x.id)}" class="blk ${x.k?'on':''}" aria-pressed="${!!x.k}" aria-label="${L('Da tenere chiusa','Keep sealed')}">${x.k?LUC:APE}</button><button data-bq="-1" data-id="${esc(x.id)}" aria-label="${L('Una in meno','One less')}">−</button><b class="bq">${+x.q}</b><button data-bq="1" data-id="${esc(x.id)}" aria-label="${L('Una in più','One more')}">+</button></div>`).join('')+`</section>`).join('');
}
// menu dei luoghi: quelli già usati più uno nuovo
const selP=(id,v,extra='',altri=[])=>`<select id="${id}" class="bsp_" data-nt>${extra}<option value="" ${v===''?'selected':''}>${L('Senza luogo','No place')}</option>${[...new Set([...posti(),...altri])].map(p=>`<option value="${esc(p)}" ${p===v?'selected':''}>${esc(p)}</option>`).join('')}<option value="+">${L('Nuovo luogo…','New place…')}</option></select>`;
function attivaP(dentro){
  dentro.querySelectorAll('.bsp_').forEach(e=>{let prima=e.value;e.addEventListener('change',()=>{
    if(e.value==='+'){
      const n=pulito(prompt(L('Nome del luogo, per esempio un paese o una casa','Name of the place, for example a country or a house'))||'',40);
      if(!n||['+','=',SENZA].includes(n)){e.value=prima;return}
      if(![...e.options].some(o=>o.value===n)){(db.bposti??=[]).push(n);save();document.querySelectorAll('.bsp_').forEach(o=>o.add(new Option(n,n),o.options.length-1))}
      e.value=n;
    }
    prima=e.value;
  })});
}
function massa(){
  const l=lista().filter(passaB),n=l.reduce((t,x)=>t+buste(x),0),ug=`<option value="=" selected>${L('Lascia com\'è','Leave as is')}</option>`;
  apri(`<h2>${L('Cambia tutte quelle mostrate','Change everything shown')}</h2><p class="mute">${L(`Vale per le ${nb(n)} che vedi adesso con i filtri scelti.`,`Applies to the ${nb(n)} you see now with the chosen filters.`)}</p><div class="f1"><label>${L('Luogo','Place')}${selP('mp','=',ug)}</label><label>${L('Da tenere chiuse','Keep sealed')}<select id="mk">${ug}<option value="1">${L('Sì, non usarle nei draft','Yes, do not use in drafts')}</option><option value="0">${L('No, si possono giocare','No, they can be played')}</option></select></label></div><button class="oro" id="mok" style="margin-top:14px">${L('Cambia','Change')}</button>`);
  attivaP(add);
  $('mok').onclick=()=>{
    const p=$('mp').value,k=$('mk').value;if(p==='='&&k==='=')return add.close();
    const ids=new Set(l.map(x=>x.id));copia();
    for(const x of lista())if(ids.has(x.id)){if(p!=='='){if(p)x.p=p;else delete x.p}if(k!=='=')x.k=k==='1'}
    compatta();tav=null;save();add.close();rif();dillo(L('Fatto.','Done.'));
  };
}

// ---------- draft ----------
// Un tavolo ha tanti giri quante buste a testa. Ogni giro è un blocco (la stessa serie per tutti: 's:clb') oppure libero ('*': buste diverse).
// m = come si scelgono le buste dei giri liberi: 'caos', 'tempo', 't:<tema>', 'w:<mondo>'.
const chiaveB=x=>[x.s,x.t,x.p||'',x.c||'',x.l||''].join('|');
const giocabile=x=>!ZITTE.includes(x.t);
// tutte le buste che si possono aprire con i filtri scelti, una voce per busta, senza protezioni
function libere(o=opzioni()){
  const l=[];
  for(const x of lista()){
    if(x.k||!giocabile(x)||x.b&&!o.box||!nelPosto(x,o.p)||o.c&&x.c!==o.c)continue;
    const v=valB(x),ep=EPOCHE[o.ep];if(o.mx&&v>o.mx||ep&&(x.y<ep[2]||x.y>ep[3])||o.li&&(x.l||'en')!==o.li||o.no.includes(x.s))continue;
    for(let i=0;i<Math.min(buste(x),400);i++)l.push({s:x.s,n:x.n,y:x.y,t:x.t,p:x.p||'',l:x.l||'',b:x.b?1:0,e:v,k:chiaveB(x)});
  }
  return l;
}
const quanteDi=l=>{const n={};for(const x of l)n[x.s]=(n[x.s]||0)+1;return n};
const possedute=()=>{const n={};for(const x of lista())if(giocabile(x))n[x.s]=(n[x.s]||0)+buste(x);return n}; // anche quelle da tenere e in altri luoghi
// quante buste di una serie restano ferme: blocchi completi fino a un draft intero, e comunque un minimo per serie
const ferme=(tot,o)=>Math.max(o.prot?Math.min(o.bl*3,Math.floor(tot/o.bl)*o.bl):0,o.min);
// le buste che avanzano dalle protezioni. Con un contenitore scelto non si protegge niente: lo ha già deciso la persona
function riserva(o=opzioni(),l=libere(o),usate=[]){
  const u=new Set(usate),resto=l.filter(x=>!u.has(x));if(o.c)return resto;
  const tot=possedute(),tolte=quanteDi(usate),g={},out=[];
  for(const x of sciolteUltime(resto))(g[x.s]??=[]).push(x);
  for(const s in g){const n=(tot[s]||0)-(tolte[s]||0);out.push(...g[s].slice(-Math.max(0,n-ferme(n,o)) || g[s].length))}
  return out;
}
const sciolteUltime=l=>mescola([...l]).sort((a,b)=>b.b-a.b); // si prende dal fondo: prima le sciolte, poi i box
const mondo=s=>LIB[s]?.w||'';
const vicine=(a,b)=>a===b?6:(mondo(a)&&mondo(a)===mondo(b)?3:0)+[...temiDi(a)].filter(t=>temiDi(b).includes(t)).length+(Math.abs((LIB[a]?.y||0)-(LIB[b]?.y||0))<=2?.5:0);
// una busta per serie a ogni passata, così sono il più possibile diverse; con "abb" escono più facilmente le serie di cui ce ne sono di più
function pesca(l,quante,{max=1e9,presi={},abb=opzioni().abb}={}){
  const g={},out=[];for(const x of sciolteUltime(l))(g[x.s]??=[]).push(x);
  while(out.length<quante){
    const ok=Object.keys(g).filter(s=>g[s].length&&(presi[s]||0)<max);if(!ok.length)break;
    const minimo=Math.min(...ok.map(s=>presi[s]||0)),c=ok.filter(s=>(presi[s]||0)===minimo);
    let r=Math.random()*c.reduce((t,s)=>t+(abb?g[s].length**2:1),0),s=c[c.length-1];
    for(const k of c){r-=abb?g[k].length**2:1;if(r<0){s=k;break}}
    out.push(g[s].pop());presi[s]=(presi[s]||0)+1;
  }
  return out;
}
// quante buste adatte ci sono, senza contarne più di max per serie: un box intero da solo non fa un tema
const contate=(l,max)=>Object.values(quanteDi(l)).reduce((t,v)=>t+Math.min(v,max),0);
const serieIn=l=>new Set(l.map(x=>x.s));
const adatta=(m,s)=>m[0]==='w'?mondo(s)===m.slice(2):temiDi(s).includes(m.slice(2));
const nomeS=s=>LIB[s]?.n||lista().find(i=>i.s===s)?.n||s;
const nomeM=m=>m==='caos'?L('Chaos totale','Total chaos'):m==='misto'?L('Un po\' di tutto','A bit of everything'):m==='tempo'?L('Viaggio nel tempo','Journey through time'):m[0]==='w'?L('Viaggio a ','Journey to ')+m.slice(2):L(...TEMI[m.slice(2)]);
const testoM=m=>m==='caos'?L('Buste più diverse possibile, a caso per ognuno.','Packs as different as possible, random for everyone.'):m==='tempo'?L('Al primo giro si aprono le buste più vecchie, all\'ultimo le più recenti.','The oldest packs open in the first round, the newest in the last.'):m[0]==='w'?L('Serie ambientate nello stesso mondo: luoghi e personaggi che si ritrovano.','Sets from the same world: places and characters that come back.'):TEMI[m.slice(2)][L(2,3)];
const nomeP_=t=>{const b=t.giri.filter(g=>g!=='*');return !b.length?nomeM(t.m):b.length===t.giri.length?(new Set(b).size===1?L('Draft di ','Draft of ')+nomeS(b[0].slice(2)):t.tit||L('Draft a blocchi','Block draft')):L('Draft misto','Mixed draft')};
const nomiSerie=(s,k=4)=>s.slice(0,k).map(x=>esc(nomeS(x))).join(', ')+(s.length>k?L(` e altre ${s.length-k}`,` and ${s.length-k} more`):'');
const fili=S=>[...Object.keys(TEMI).map(t=>'t:'+t),...[...new Set([...S].map(mondo).filter(Boolean))].map(w=>'w:'+w)];

function analizza(){
  const o=opzioni(),serve=o.n*o.per,tutte=libere(o),l=riserva(o,tutte),S=serieIn(l);
  // blocchi: serie con almeno una busta per giocatore
  const q=quanteDi(tutte),blocchi=Object.keys(q).filter(s=>q[s]>=o.n).sort((a,b)=>q[b]-q[a]),nb_=blocchi.reduce((t,s)=>t+Math.floor(q[s]/o.n),0);
  // buste sciolte da tenere comprese: servono a dire cosa manca per finire un blocco
  const qs={};for(const x of lista())if(giocabile(x)&&nelPosto(x,o.p)&&(!o.c||x.c===o.c)&&!(x.b&&x.k))qs[x.s]=(qs[x.s]||0)+buste(x);
  const interi=[],mancano=[];
  for(const s of blocchi)if(q[s]>=serve)interi.push({giri:Array(o.per).fill('s:'+s),s:[s]});
  if(o.per>1)for(const m of fili(new Set(Object.keys(qs)))){
    const ss=Object.keys(qs).filter(s=>adatta(m,s)),pieni=blocchi.filter(s=>adatta(m,s));
    const giri=[];for(let k=0;giri.length<o.per&&k<o.per;k++)for(const s of pieni)if(giri.length<o.per&&q[s]>=(k+1)*o.n)giri.push('s:'+s);
    if(giri.length===o.per&&new Set(giri).size>1)interi.push({giri,m,s:[...new Set(giri)].map(g=>g.slice(2)),v:new Set(giri).size});
    else if(ss.length>1&&new Set(giri).size<o.per){
      const pz=ss.flatMap(s=>Array.from({length:Math.ceil(qs[s]/o.n)},(_,k)=>({s,ho:Math.min(o.n,qs[s]-k*o.n)}))).sort((a,b)=>b.ho-a.ho).slice(0,o.per),man=pz.length<o.per?1e9:pz.reduce((t,x)=>t+o.n-x.ho,0);
      if(man>0&&man<=o.n&&new Set(pz.map(x=>x.s)).size>1)mancano.push({m,man,pz});
    }
  }
  const visti=[];const intUnici=interi.sort((a,b)=>(b.v||0)-(a.v||0)).filter(x=>{const k=[...x.giri].sort().join();if(visti.includes(k))return false;visti.push(k);return true});
  // chaos con un filo conduttore
  const pronti=[];
  if(l.length>=serve)for(const m of fili(S)){
    const c=l.filter(x=>adatta(m,x.s)),s=serieIn(c);if(s.size<3)continue;
    const p=contate(c,Math.ceil(serve/3))/serve,vere=Math.min(serve,contate(c,Math.ceil(serve/2)));
    if(p>=.5)pronti.push({m,c:vere,s:[...s],voto:Math.min(1,p)*60+Math.min(1,s.size/Math.min(6,serve))*25+(1-s.size/S.size)*15+(m[0]==='w'?4:0)});
  }
  const scelti=[];
  for(const v of pronti.sort((a,b)=>b.voto-a.voto)){
    // due fili con quasi le stesse serie sarebbero lo stesso draft
    if(scelti.some(x=>{const c=v.s.filter(s=>x.s.includes(s)).length;return c/new Set([...v.s,...x.s]).size>.8}))continue;
    scelti.push(v);if(scelti.length===5)break;
  }
  return{o,serve,tutte,l,S,q,blocchi,nb:nb_,interi:[...intUnici.filter(x=>x.m).slice(0,5),...intUnici.filter(x=>!x.m).slice(0,5)],mancano:mancano.sort((a,b)=>a.man-b.man).filter((x,i,a)=>a.findIndex(y=>y.pz.map(z=>z.s).sort().join()===x.pz.map(z=>z.s).sort().join())===i).slice(0,6),scelti};
}
const giriB=()=>{const o=opzioni();return Array.from({length:o.per},(_,i)=>mieiGiri[i]||'*')};
let mieiGiri=[];
const chipG=(k,v,n,on,cl='')=>`<button class="chip ${on?'on':''} ${cl}" data-g="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${n}</button>`;
const rigaG=(k,t,c,extra='')=>`<div class="ggr"><b>${t}</b>${extra}<div class="gfl" data-r="${k}">${c}</div></div>`;
const passo=(k,t,v)=>`<div class="gst_"><span>${t}</span><div><button data-st="${k}" data-v="-1" aria-label="${t}: ${L('uno in meno','one less')}">−</button><b>${v}</b><button data-st="${k}" data-v="1" aria-label="${t}: ${L('uno in più','one more')}">+</button></div></div>`;
function propHtml(){
  const o=opzioni(),giocab=lista().filter(x=>!x.k&&giocabile(x));
  if(!giocab.length)return vuotoM(IB,L('Nessuna busta da giocare: aggiungile, o togli il lucchetto da qualcuna.','No packs to play: add some, or unlock a few.'))+`<button class="oro" data-ba="agg">${L('Aggiungi buste o box','Add packs or boxes')}</button>`;
  const a=analizza(),{serve,tutte,l,q}=a,quante=f=>giocab.filter(f).reduce((t,x)=>t+buste(x),0);
  // solo i temi che si possono fare adesso; quello scelto resta sempre visibile
  const temi=temiB(o).filter(te=>te===o.te||(o.ti==='mio'?te==='tempo'?giriB().filter(g=>g==='*').length>1:[...a.S].filter(x=>adatta(te,x)).length>2:crea({...o,te})));if(o.te&&!temi.includes(o.te))temi.unshift(o.te);
  const luoghi=[...posti().filter(p=>quante(x=>x.p===p)||o.p===p),...(quante(x=>!x.p)?[SENZA]:[])];
  let h=`<section class="blocco ggen"><div class="gdue">${passo('n',L('Giocatori','Players'),o.n)}${passo('per',L('Buste a testa','Packs each'),o.per)}</div>`+
    rigaG('ti',L('Che draft vuoi','What kind of draft'),Object.entries(TIPID).filter(([k])=>k!=='misto'||o.per>1).map(([k,n])=>chipG('ti',k,L(n[0],n[1]),k===o.ti)).join('')).replace('gfl','gwr')+`<p class="mute gsp">${L(...TIPID[o.ti].slice(2))}</p>`;
  if(o.ti==='mio'){const g=giriB();h+=`<div class="f1">${g.map((x,i)=>`<label>${L('Giro','Round')} ${i+1}<select class="bgr_" data-g="${i}" data-nt><option value="*">${L('Buste diverse','Different packs')}</option>${a.blocchi.map(s=>`<option value="s:${esc(s)}" ${x==='s:'+s?'selected':''}>${esc(nomeS(s))} (${q[s]})</option>`).join('')}</select></label>`).join('')}</div>`}
  if(temi.length&&(o.ti!=='mio'||giriB().includes('*')))h+=rigaG('te',L('Tema','Theme'),chipG('te','',L('Tutti','Any'),!o.te)+temi.map(te=>chipG('te',te,esc(nomeM(te)),te===o.te)).join(''))+(o.te?`<p class="mute gsp">${o.ti==='blocchi'&&o.te==='tempo'?L('Si parte dalla serie più vecchia e si arriva alla più recente.','You start with the oldest set and end with the newest.'):testoM(o.te)}</p>`:'');
  if(luoghi.length>1||o.p)h+=rigaG('p',L('Dove sono le buste','Where the packs are'),chipG('p','',L('Ovunque','Anywhere'),!o.p)+luoghi.map(p=>chipG('p',p,`<span data-nt>${esc(nomeP(p))}</span>`,p===o.p)).join(''));
  // altri filtri
  const att=[!o.box,!o.prot,!o.abb,o.min!==2,o.pre,o.mx,o.ep,o.li,o.c].filter(Boolean).length+o.si.length+o.no.length;
  const lin=[...new Set(giocab.map(x=>x.l||'en'))],pre=[...new Set([0,1,3,o.n,o.n*2,o.pre])].filter(x=>x<=48).sort((x,y)=>x-y),mx=[...new Set([5,8,15,...(o.mx?[o.mx]:[])])].sort((x,y)=>x-y);
  const ss=[...new Set([...giocab.map(x=>x.s),...o.si,...o.no])].sort((x,y)=>nomeS(x).localeCompare(nomeS(y)));
  h+=`<details id="bfil" ${filtriAperti?'open':''}><summary>${L('Altri filtri','More filters')}${att?` <em>${att}</em>`:''}</summary>`+
    rigaG('pr',L('Regole','Rules'),chipG('prot','',L(`Blocchi da ${o.bl} interi`,`Keep blocks of ${o.bl}`),o.prot)+chipG('box','',L('Apri anche i box','Open boxes too'),o.box)+chipG('abb','',L('Prima quelle che ho di più','Most owned first'),o.abb),`<small>${L('Accese in oro, spente in nero.','Gold is on, black is off.')}</small>`)+
    rigaG('min',L('Quante lasciarne sempre per serie','How many to always keep per set'),[0,1,2,3,4].map(v=>chipG('min',v,v||L('Nessuna','None'),v===o.min)).join(''))+
    rigaG('pre',L('Buste premio','Prize packs'),pre.map(v=>chipG('pre',v,v||L('Nessuna','None'),v===o.pre)).join(''))+
    rigaG('mx',L('Valore massimo di una busta','Highest value of a pack'),chipG('mx',0,L('Nessun limite','No limit'),!o.mx)+mx.map(v=>chipG('mx',v,fv(v),v===o.mx)).join(''))+
    rigaG('ep',L('Anno delle serie','Year of the sets'),chipG('ep','',L('Tutti','Any'),!o.ep)+Object.entries(EPOCHE).map(([k,n])=>chipG('ep',k,L(n[0],n[1]),k===o.ep)).join(''))+
    (lin.length>1||o.li?rigaG('li',L('Lingua','Language'),chipG('li','',L('Tutte','Any'),!o.li)+[...new Set([...lin,...(o.li?[o.li]:[])])].map(v=>chipG('li',v,esc(v.toUpperCase()),v===o.li)).join('')):'')+
    (contenitori().length?rigaG('c',L('Contenitore','Container'),chipG('c','',L('Tutti','Any'),!o.c)+contenitori().filter(c=>quante(x=>x.c===c)||c===o.c).map(c=>chipG('c',c,`<span data-nt>${esc(nomeC(c))}</span>`,c===o.c)).join('')):'')+
    `<div class="ggr"><b>${L('Serie','Sets')}</b><small>${L('Un tocco: la voglio. Due tocchi: mai. Tre: torna normale.','One tap: I want it. Two taps: never. Three: back to normal.')}</small><div class="gser" data-r="s">${ss.map(s=>`<button class="chip ${o.si.includes(s)?'on':o.no.includes(s)?'mai':''}" data-se="${esc(s)}"><span data-nt>${esc(nomeS(s))}</span>${o.si.includes(s)?' +':o.no.includes(s)?' ×':''}</button>`).join('')}</div></div>`+
    (att||o.te||o.p?`<button data-ba="pulisci">${L('Togli tutti i filtri','Remove all filters')}</button>`:'')+`</details></section>`;
  const puo=crea(o);
  if(puo)h+=`<div class="gvai"><button class="oro" data-ba="genera">${L('Genera il draft','Generate the draft')}</button></div>`;
  else{const r=rimediOra=rimedi(o);h+=`<div class="gvai gno"><b>${L('Con questi filtri le buste non bastano.','There are not enough packs with these filters.')}</b>${r.length?`<span class="mute">${L('Tocca cosa cambiare:','Tap what to change:')}</span><div class="gwr">${r.map(([n],i)=>`<button class="chip" data-ri="${i}">${n}</button>`).join('')}</div>`:`<span class="mute">${L('Servono più buste.','You need more packs.')}</span>`}</div>`}
  const nBl=Math.floor(a.nb/o.per),nCh=Math.floor(l.length/serve);
  h+=`<section class="blocco"><div class="tre bstat due2"><div><b>${nBl}</b>${L('draft a blocchi','block drafts')}</div><div><b>${nCh}</b>${L('chaos draft','chaos drafts')}</div></div><p class="mute">${L(`Quanti ne puoi fare con questi filtri: ${a.nb} blocchi da ${o.n} e ${nb(l.length)} libere.`,`How many you can run with these filters: ${a.nb} blocks of ${o.n} and ${nb(l.length)} free.`)}${tutte.length>l.length?' '+L(`Altre ${tutte.length-l.length} sono protette.`,`Another ${tutte.length-l.length} are protected.`):''}</p></section>`;
  if(a.interi.length)h+=`<details class="gide" id="gide" ${idee?'open':''}><summary>${L('Draft a blocchi già pronti','Block drafts ready to go')} <em>${a.interi.length}</em></summary>${a.interi.map((x,i)=>`<button class="row bpr" data-bb="${i}"><i>${IB}</i><span><b>${esc(x.m?nomeM(x.m):nomeS(x.s[0]))}</b><small data-nt>${x.m?x.giri.map(g=>esc(nomeS(g.slice(2)))).join(' + '):`${q[x.s[0]]} ${L('buste','packs')}`}</small></span>›</button>`).join('')}</details>`;
  if(a.mancano.length)h+=`<details class="gide" id="gman" ${manca?'open':''}><summary>${L('Ti manca poco per questi','You are close to these')} <em>${a.mancano.length}</em></summary>${a.mancano.map(v=>`<div class="pos"><span><b>${esc(nomeM(v.m))}: ${L(v.man===1?'manca 1 busta':`mancano ${v.man} buste`,`${v.man} short`)}</b><small data-nt>${v.pz.map(x=>`${esc(nomeS(x.s))} ${x.ho}/${o.n}`).join(' + ')}</small></span></div>`).join('')}</details>`;
  return h;
}
let rimediOra=[],idee=false,manca=false;
let filtriAperti=false;
// ---------- il tavolo: chi apre cosa ----------
function prepara(m,giri,tit,o=opzioni()){
  const tutte=libere(o);giri??=Array(o.per).fill('*');
  const usate=[],righe=[];
  for(const g of giri){ // prima i blocchi
    if(g==='*'){righe.push(null);continue}
    const u=new Set(usate),d=sciolteUltime(tutte.filter(x=>x.s===g.slice(2)&&!u.has(x))),n={};
    for(const x of d)n[x.k]=(n[x.k]||0)+1;
    d.sort((a,b)=>b.b-a.b||n[a.k]-n[b.k]);const p=d.slice(-o.n); // meglio tutte dallo stesso posto
    if(p.length<o.n)return null;
    usate.push(...p);righe.push(p);
  }
  const lib=giri.filter(g=>g==='*').length,serve=o.n*lib;
  // le serie che la persona vuole per forza: una busta ognuna, anche se protetta
  const vogl=o.si.filter(s=>!giri.includes('s:'+s)).map(s=>tutte.find(x=>x.s===s)).filter(Boolean).slice(0,serve),l=riserva(o,tutte,[...usate,...vogl]);
  if(l.length+vogl.length<serve)return null;
  let p=[...vogl],tema=0;const presi=quanteDi(vogl);
  if(!serve);
  else if(m==='caos'||m==='tempo')p=p.concat(pesca(l,serve-p.length,{presi,abb:o.abb}));
  else{
    const c=l.filter(x=>adatta(m,x.s)),dentro=[...new Set([...serieIn(c),...vogl.map(x=>x.s).filter(s=>adatta(m,s))])],usa=(da,max)=>{const q=pesca(da,serve-p.length,{max,presi,abb:o.abb});p=p.concat(q);const n=new Set(q);return da.filter(x=>!n.has(x))};
    let core=usa(c,Math.ceil(serve/3));core=usa(core,Math.ceil(serve/2));
    // completa con le serie più vicine a quelle del tema, poi con quello che resta
    let resto=l.filter(x=>!dentro.includes(x.s));
    const ord=[...serieIn(resto)].map(s=>[s,dentro.reduce((t,d)=>t+vicine(s,d),0)/(dentro.length||1)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    for(let k=Math.min(3,ord.length);p.length<serve&&k<=ord.length;k++)resto=usa(resto.filter(x=>ord.slice(0,k).includes(x.s)),Math.ceil(serve/3)).concat(resto.filter(x=>!ord.slice(0,k).includes(x.s)));
    usa(core.concat(resto));
    tema=p.filter(x=>dentro.includes(x.s)).length;
  }
  let mani=Array.from({length:o.n},()=>[]);
  if(m==='tempo'){p.sort((a,b)=>a.y-b.y);for(let g=0;g<lib;g++)mescola(p.slice(g*o.n,(g+1)*o.n)).forEach((x,i)=>mani[i].push(x))}
  else{ // le copie della stessa serie vanno a giocatori diversi
    const g={};for(const x of p)(g[x.s]??=[]).push(x);
    mescola(Object.values(g)).sort((a,b)=>b.length-a.length).flat().forEach((x,i)=>mani[i%o.n].push(x));
    mani=mescola(mani.map(mescola));
  }
  const posti=mani.map((q,i)=>{let k=0;return righe.map(r=>r?r[i]:q[k++])});
  // premi: dalle serie di cui restano più buste
  let premi=[];
  if(o.pre){const r=riserva(o,tutte,[...usate,...p]),g={};for(const x of sciolteUltime(r))(g[x.s]??=[]).push(x);while(premi.length<o.pre){const s=Object.keys(g).sort((a,b)=>g[b].length-g[a].length)[0];if(!s||!g[s].length)break;premi.push(g[s].pop())}}
  return{m,giri,tit,tema,serve,posti,premi};
}
// i giri a blocchi: prima le serie volute, poi a caso (più facilmente quelle di cui ce ne sono di più), diverse finché si può
function blocchiPer(o,k,te){
  const q=quanteDi(libere(o)),g={},out=[];for(const s in q){const n=Math.floor(q[s]/o.n);if(n&&(!/^[tw]:/.test(te)||adatta(te,s)))g[s]=n}
  const usa=s=>{out.push('s:'+s);g[s]--};
  for(const s of o.si)if(g[s]&&out.length<k)usa(s);
  while(out.length<k){
    let c=Object.keys(g).filter(s=>g[s]>0);if(!c.length)return null;
    const nuove=c.filter(s=>!out.includes('s:'+s));if(nuove.length)c=nuove;
    let r=Math.random()*c.reduce((t,s)=>t+(o.abb?q[s]:1),0),s=c[c.length-1];for(const x of c){r-=o.abb?q[x]:1;if(r<0){s=x;break}}
    usa(s);
  }
  const anno=x=>LIB[x.slice(2)]?.y||0;return te==='tempo'?out.sort((a,b)=>anno(a)-anno(b)):mescola(out);
}
// un tema regge se almeno metà delle buste è adatta e viene da almeno tre serie
const regge=(o,te,serve)=>{if(!/^[tw]:/.test(te))return true;const c=riserva(o).filter(x=>adatta(te,x.s));return serieIn(c).size>2&&contate(c,Math.ceil(serve/3))>=serve/2};
// un solo tocco: dai filtri al tavolo. null = con questi filtri non si può
function crea(o=opzioni()){
  const m=o.te||'caos',ok=t=>t&&Object.assign(t,{gen:true});
  if(o.ti==='mio')return ok(prepara(m,giriB(),'',o));
  if(o.ti==='caos')return regge(o,o.te,o.n*o.per)?ok(prepara(m,null,'',o)):null;
  if(o.ti==='blocchi'){const g=blocchiPer(o,o.per,o.te);return g&&ok(prepara('caos',g,o.te?nomeM(o.te):'',o))}
  if(o.ti==='misto'){
    for(const k of mescola(Array.from({length:o.per-1},(_,i)=>i+1))){const g=regge(o,o.te,o.n*(o.per-k))&&blocchiPer(o,k,o.te),t=g&&prepara(m,[...g,...Array(o.per-k).fill('*')],'',o);if(t)return ok(t)}
    return null;
  }
  const temi=o.te?[o.te]:[...mescola(temiB(o)).slice(0,6),''];
  for(const te of temi)for(const ti of mescola(['caos','blocchi','misto'])){const t=crea({...o,te,ti});if(t)return t}
  return null;
}
const temiB=o=>['tempo',...fili(serieIn(libere(o)))].filter(te=>te!=='tempo'||o.per>1);
// quando non si può: cosa cambiare, una modifica per volta, solo se poi funziona davvero
function rimedi(o){
  const out=[],ok=(n,x)=>{if(out.length<4&&crea({...o,...x}))out.push([n,x])};
  if(o.te)ok(L('Qualsiasi tema','Any theme'),{te:''});
  if(o.no.length)ok(L('Riammetti le serie tolte','Allow the excluded sets'),{no:[]});
  if(o.ep)ok(L('Tutte le epoche','Any year'),{ep:''});
  if(o.li)ok(L('Tutte le lingue','Any language'),{li:''});
  if(o.mx)ok(L('Nessun limite di valore','No value limit'),{mx:0});
  if(!o.box)ok(L('Apri anche i box','Open boxes too'),{box:true});
  if(o.c)ok(L('Tutti i contenitori','All containers'),{c:''});
  if(o.p)ok(L('Tutti i luoghi','All places'),{p:''});
  if(o.min)ok(L('Usa anche le ultime buste','Use the last packs too'),{min:0});
  if(o.prot)ok(L('Rompi i blocchi','Break up blocks'),{prot:false});
  if(o.min&&o.prot&&!out.length)ok(L('Togli le protezioni','Remove the protections'),{min:0,prot:false});
  for(let n=o.n-1;n>1;n--)if(crea({...o,n})){out.push([L(`Gioca in ${n}`,`Play with ${n}`),{n}]);break}
  if(!out.length)ok(L('Fai un chaos draft','Run a chaos draft'),{ti:'caos'});
  if(!out.length)ok(L('Togli tutti i filtri','Remove all filters'),{...BASE_,ti:'caos'});
  return out;
}
// cambia una sola busta del tavolo con un'altra tra quelle libere
function scambiaB(i,g){
  const o=opzioni(),n={},usate=[],tutte=libere(o),v=tav.posti[i][g];for(const x of dalTavolo(tav))n[x.k]=(n[x.k]||0)+1;
  for(const x of tutte)if(n[x.k]>0){usate.push(x);n[x.k]--}
  const l=riserva(o,tutte,usate).filter(x=>x.s!==v.s),nuove=l.filter(x=>!tav.posti[i].some(y=>y.s===x.s)),t=/^[tw]:/.test(tav.m)?nuove.filter(x=>adatta(tav.m,x.s)):[];
  const x=pesca(t.length?t:nuove.length?nuove:l,1)[0];if(!x)return dillo(L('Non ci sono altre buste libere con questi filtri.','No other free packs with these filters.'));
  if(/^[tw]:/.test(tav.m))tav.tema+=(adatta(tav.m,x.s)?1:0)-(adatta(tav.m,v.s)?1:0);
  tav.posti[i][g]=x;pagina(true);
}
const nomeG=(i,nomi)=>nomi[i]||L('Giocatore ','Player ')+(i+1);
const nomi_=()=>opzioni().nomi.split(',').map(x=>x.trim()).filter(Boolean);
const dalTavolo=t=>[...t.posti.flat(),...t.premi];
function note(t){
  const p=t.posti.flat(),via=dalTavolo(t),n=t.posti.length,o=opzioni(),out=[];
  const dove={};for(const x of via)dove[x.p]=(dove[x.p]||0)+1;
  if(Object.keys(dove).length>1)out.push(L('Le buste sono in luoghi diversi: ','The packs are in different places: ')+Object.entries(dove).map(([k,v])=>`${k||L('senza luogo','no place')} ${v}`).join(', ')+'.');
  const lin=[...new Set(p.filter(x=>x.l).map(x=>`${x.n} (${x.l.toUpperCase()})`))];if(lin.length)out.push(L('Non sono in inglese: ','Not in English: ')+lin.join(', ')+'.');
  const ho=possedute(),usa=quanteDi(via),nm=s=>nomeS(s),el=l=>l.slice(0,8).map(nm).join(', ')+(l.length>8?L(` e altre ${l.length-8} serie`,` and ${l.length-8} more sets`):'');
  const rotti=Object.keys(usa).filter(s=>Math.floor(ho[s]/o.bl)>Math.floor((ho[s]-usa[s])/o.bl)&&usa[s]%o.bl&&(ho[s]-usa[s])%o.bl&&ho[s]-usa[s]<o.bl*3);
  if(rotti.length)out.push(L(`Rompi un blocco da ${o.bl} di: `,`This breaks a block of ${o.bl} of: `)+rotti.map(s=>`${nm(s)} (${L('ne restano','left:')} ${ho[s]-usa[s]})`).join(', ')+'.');
  const fin=Object.keys(usa).filter(s=>usa[s]>=ho[s]);if(fin.length)out.push(L('Dopo questo draft non ne avrai più: ','After this draft you will have none left of: ')+el(fin)+'.');
  if(t.premi.length<o.pre)out.push(L(`Per i premi ci sono solo ${nb(t.premi.length)} su ${o.pre}: le altre sono protette o servono al tavolo.`,`Only ${t.premi.length} of ${o.pre} prize packs available: the others are protected or used at the table.`));
  const fuori=t.gen?o.si.filter(s=>!usa[s]):[];if(fuori.length)out.push(L('Non sono entrate, perché mancano le buste o un blocco intero: ','Left out, because there are not enough packs or no full block: ')+el(fuori)+'.');
  const mec={};for(const x of p){const k=LIB[x.s]?.p;if(k)(mec[k]??=[]).push(x)}
  for(const [k,l] of Object.entries(mec))if(l.length<n)out.push(L(`${k} (${[...new Set(l.map(x=>x.n))].join(', ')}) rende poco: è solo in ${nb(l.length)}.`,`${k} (${[...new Set(l.map(x=>x.n))].join(', ')}) will be weak: it is only in ${nb(l.length)}.`));
  const carte=x=>LIB[x.s]?.c||(x.t==='s'?12:x.t==='p'?13:14),min=Math.min(...t.posti.map(q=>q.reduce((a,x)=>a+carte(x),0)));
  if(min<36)out.push(L(`Qualcuno apre solo ${min} carte circa: per un mazzo da 40 ne servono almeno 23 buone. Meglio una busta in più a testa.`,`Someone opens only about ${min} cards, and a 40-card deck needs at least 23 good ones. Consider one more pack each.`));
  if(p.some(x=>x.t==='s'))out.push(L('Ci sono Set Booster: si possono draftare, ma non sono pensate per farlo.','There are Set Boosters: you can draft them, but they are not made for it.'));
  if(t.posti[0].some((_,g)=>new Set(t.posti.map(q=>LIB[q[g].s]?.c||0)).size>1))out.push(L('In uno stesso giro ci sono buste con un numero diverso di carte: verso la fine qualcuno potrebbe restare senza carte da prendere.','In the same round some packs have different card counts: near the end someone may have nothing left to pick.'));
  return out;
}
function tavoloHtml(){
  const o=opzioni(),t=tav,nomi=nomi_(),p=t.posti.flat(),conta=quanteDi(p),tutte=dalTavolo(t);
  const nt=note(t),box=daBox(tutte),val=tutte.reduce((a,x)=>a+x.e,0),senza=tutte.filter(x=>!x.e).length,lib=t.giri.includes('*');
  return `<button class="bback" data-ba="prop">${ico.indietro} ${L('Cambia filtri','Change filters')}</button><section class="blocco btit"><h2>${esc(nomeP_(t))}</h2><p>${lib?testoM(t.m):L('Ogni giro la stessa busta per tutti.','The same pack for everyone in each round.')}</p><p class="mute">${t.posti.length} ${L('giocatori','players')} · ${nb(p.length)} · ${Object.keys(conta).length} ${L('serie','sets')}${lib&&/^[tw]:/.test(t.m)?' · '+(t.tema===t.serve?L('tutto a tema','fully on theme'):t.tema+' '+L('a tema','on theme')):''}</p>${val?`<p>${L('Valore delle buste','Value of the packs')}: <b class="bvl">${fv(val)}</b>${senza?` <span class="mute">(${L(`${senza} senza prezzo`,`${senza} without price`)})</span>`:''}</p>`:''}<div class="bcon" data-nt>${Object.entries(conta).sort((a,b)=>b[1]-a[1]).map(([s,n])=>t.gen&&o.ti!=='mio'?`<button data-bx="${esc(s)}">${icona(s)}${n}× ${esc(nomeS(s))} <em>×</em></button>`:`<span>${icona(s)}${n}× ${esc(nomeS(s))}</span>`).join('')}</div>${t.gen&&o.ti!=='mio'?`<p class="mute">${L('Una serie non ti va? Toccala: la tolgo e rifaccio il tavolo.','Not in the mood for a set? Tap it: I remove it and redo the table.')}</p>`:''}${box.length?`<p class="mute">${L('Da aprire','To open')}: ${box.map(b=>`${nbx(b.n)} <span data-nt>${esc(b.x.n)}</span>`).join(', ')}.</p>`:''}<button data-ba="manda" style="margin-top:12px">${L('Condividi','Share')}</button></section>`+
    (nt.length?`<section class="blocco bnote"><b>${L('Da sapere prima di iniziare','Good to know')}</b><ul data-nt>${nt.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:'')+
    (t.premi.length?`<section class="blocco"><b class="bgi">${L('Premi','Prizes')}</b><p data-nt>${Object.entries(quanteDi(t.premi)).map(([s,n])=>`${n}× ${esc(nomeS(s))}`).join(', ')}</p></section>`:'')+
    `<label class="f1n">${L('Nomi dei giocatori, separati da virgola (facoltativo)','Player names, separated by commas (optional)')}<input id="bnomi" value="${esc(o.nomi)}" autocomplete="off"></label><div class="btav">`+
    t.posti.map((q,i)=>`<section class="blocco"><b class="bgi" data-nt>${esc(nomeG(i,nomi))}</b>${q.map((x,g)=>`<div class="bpk"><span class="bspk">${icona(x.s)}</span><span><small>${L('Giro','Round')} ${g+1}${x.p?` · <span data-nt>${esc(x.p)}</span>`:''}</small><b data-nt>${esc(x.n)}</b></span>${t.giri[g]==='*'?`<button data-sw="${i}" data-v="${g}" aria-label="${L('Cambia questa busta','Change this pack')}">${RIF}</button>`:''}</div>`).join('')}</section>`).join('')+
    `</div><p class="mute">${L('Quando avete giocato tocca "Draft fatto": solo allora tolgo le buste dal tuo elenco.','After you play, tap "Draft done": only then are the packs removed from your list.')}</p><div class="gvai duebtn"><button data-ba="ancora">${RIF} ${L('Un altro','Another')}</button><button class="oro" data-ba="fatto">${L('Draft fatto','Draft done')}</button></div>`;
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
  const m={d,k:!!x.k,b:x.b||0};for(const f of ['s','n','y','t','p','c','l','e','nt','v'])if(x[f])m[f]=x[f];mov.push(m);applica(m);
};
function applica(m){
  const l=lista(),u=l.find(i=>stessa(i,m)),{d,...x}=m;
  if(u){u.q+=d;if(u.q<=0)l.splice(l.indexOf(u),1)}
  else if(d>0)l.push({id:nuovoId(),...x,q:d});
}
function fatto(){
  const p=dalTavolo(tav),n={};for(const x of p)n[x.k]=(n[x.k]||0)+1;
  // l'elenco può essere cambiato da un altro dispositivo mentre il tavolo era aperto
  const ora={};for(const x of libere({...opzioni(),...BASE_}))ora[x.k]=(ora[x.k]||0)+1;
  if(Object.entries(n).some(([k,v])=>(ora[k]||0)<v))return alert(L('Il tuo elenco è cambiato e alcune di queste buste non ci sono più. Tocca "Un altro".','Your list has changed and some of these packs are gone. Tap "Another".'));
  const box=daBox(p);
  if(!confirm(L(`Tolgo ${nb(p.length)} dal tuo elenco?`,`Remove ${nb(p.length)} from your list?`)+(box.length?' '+L('Le buste avanzate dai box aperti diventano buste sciolte.','Packs left over from opened boxes become loose packs.'):'')))return;
  copia();const mov=[];
  for(const [k,v] of Object.entries(n)){
    let r=v;const l=lista().filter(x=>!x.k&&chiaveB(x)===k);
    for(const x of l.filter(x=>!x.b)){const a=Math.min(r,x.q);r-=a;cambia(mov,x,-a)}
    for(const x of l.filter(x=>x.b)){if(r<=0)break;const a=Math.min(x.q,Math.ceil(r/x.b)),avanzo=Math.max(0,a*x.b-r);r-=a*x.b;const c={...x};cambia(mov,x,-a);cambia(mov,{...c,b:0},avanzo)}
  }
  const nomi=nomi_();
  (db.drafts??=[]).unshift({d:Date.now(),m:tav.m,tit:nomeP_(tav),...(tav.premi.length?{premi:tav.premi.map(x=>x.n)}:{}),mov,posti:tav.posti.map((q,i)=>({g:nomeG(i,nomi),b:q.map(x=>x.n)}))});
  tav=null;vista='fatti';save();pagina(true);scrollTo(0,0);
}
function fattiHtml(){
  const l=db.drafts||[];
  if(!l.length)return vuotoM(ico.storico,L('Qui restano i draft che hai giocato, con le buste di ognuno.','The drafts you played stay here, with everyone\'s packs.'));
  return l.map((x,i)=>`<section class="blocco"><div class="bst"><div><b data-nt>${esc(x.tit||nomeM_(x.m))}</b><span class="mute">${new Date(x.d).toLocaleDateString(EN?'en-GB':'it-IT')} · ${x.posti.length} ${L('giocatori','players')} · ${nb(x.posti.reduce((t,p)=>t+p.b.length,0))}</span></div></div><div data-nt>${x.posti.map(p=>`<p class="bfa"><b>${esc(p.g)}</b> ${esc(p.b.join(', '))}</p>`).join('')}${Array.isArray(x.premi)?`<p class="bfa"><b>${L('Premi','Prizes')}</b> ${esc(x.premi.join(', '))}</p>`:''}</div><button data-bu="${i}">${L('Annulla: rimetti le buste','Undo: put the packs back')}</button></section>`).join('');
}
const nomeM_=m=>{try{return nomeM(m)}catch(e){return 'Chaos draft'}};
async function manda(){
  const nomi=nomi_(),t=nomeP_(tav)+'\n\n'+tav.posti.map((q,i)=>nomeG(i,nomi)+': '+q.map(x=>x.n).join(' / ')).join('\n')+(tav.premi.length?'\n\n'+L('Premi: ','Prizes: ')+tav.premi.map(x=>x.n).join(', '):'');
  if(navigator.share)try{return await navigator.share({title:'Chaos draft',text:t})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(t);dillo(L('Tavolo copiato: incollalo dove vuoi.','Table copied: paste it anywhere.'))}
  catch(e){apri(`<h2>Chaos draft</h2><textarea rows="12" readonly style="width:100%" data-nt>${esc(t)}</textarea>`)}
}
const dillo=t=>window.ON?.avviso?ON.avviso(t):alert(t);

// ---------- aggiunta ----------
function aggiungi(){
  serie();
  apri(`<h2>${L('Aggiungi buste o box','Add packs or boxes')}</h2><p class="mute">${L('Scrivi o detta in inglese i nomi delle serie, anche tanti insieme. Per esempio: 3 Innistrad, 2 Zendikar, 1 box Dominaria United. A voce separa con "next".','Type or say the set names, many at once if you like. For example: 3 Innistrad, 2 Zendikar, 1 box Dominaria United. When speaking, separate them with "next".')}</p><input id="baq" class="svm en" placeholder="${L('Es. 3 Innistrad, 1 box Zendikar','E.g. 3 Innistrad, 1 box Zendikar')}" autocomplete="off"><div id="bas"></div><p class="mute">${L('Hai già un elenco in formato JSON? Incollalo qui sopra, oppure','Already have a JSON list? Paste it above, or')} <label class="bfl">${L('scegli il file','choose the file')}<input type="file" id="baf" accept=".json,.txt" hidden></label></p><button class="oro" id="bac">${L('Continua','Continue')}</button>`);
  const q=$('baq');$('baf').onchange=async e=>{const f=e.target.files[0];if(f)leggiFile(await f.text())};q.multi=l=>rivediB(leggiLista(l.join('\n')));
  q.oninput=()=>{
    if(/^\s*[[{]/.test(q.value))return $('bas').innerHTML='';
    const v=q.value.split(/[,;]/),u=v.pop(),m=u.trim().replace(/^\d+\s*x?\s+/,'').replace(/\bbox\b/i,'').trim();
    $('bas').innerHTML=m.length<2?'':cercaSet(m,5).map(x=>`<button class="row" data-s="${esc(x.s)}"><i>${icona(x.s)}</i><span><b data-nt>${esc(x.n)}</b><span class="mute">${x.s.toUpperCase()} · ${x.y||''}</span></span></button>`).join('');
    $('bas').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
      const n=u.trim().match(/^(\d+)/),bx=/\bbox\b/i.test(u),x=LIB[b.dataset.s];
      const prima=leggiLista(v.join('\n'));
      rivediB([...prima,{r:x.n,q:n?Math.min(+n[1]||1,999):1,b:bx?1:0,t:'',l:[x],s:x.s}]);
    });
  };
  q.onkeydown=e=>{if(e.key==='Enter')$('bac').click()};
  $('bac').onclick=async()=>{if(!q.value.trim())return q.focus();const v=q.value;$('bac').disabled=true;await serie();if($('baq')!==q)return;if(/^\s*[[{]/.test(v)){$('bac').disabled=false;return leggiFile(v)}rivediB(leggiLista(v))};
  q.focus();
}
const selTipo=t=>Object.entries(TIPIB).map(([k,n])=>`<option value="${k}" ${k===t?'selected':''}>${L(...n)}</option>`).join('');
const daBoxStd=(s,t)=>t==='c'?12:DA24.includes(s)?24:t==='p'?((LIB[s]?.y||0)>=2025?30:36):DABOX[t]||36;
function rivediB(l){
  apri(`<h2>${L('Controlla e conferma','Check and confirm')}</h2><div id="brv">${l.map((x,i)=>{
    const s=LIB[x.s],t=x.t||(s?tipoDi(s):'d');
    return `<div class="blocco brv" data-i="${i}"><select class="vs" aria-label="${L('Serie','Set')}" data-nt>${x.s?'':`<option value="">${esc(x.r)}: ${L('non trovata','not found')}</option>`}${x.l.map(o=>`<option value="${esc(o.s)}" ${o.s===x.s?'selected':''}>${esc(o.n)}${o.y?' ('+o.y+')':''}</option>`).join('')}</select><div class="f2"><label>${L('Quanti','How many')}<input class="vq" type="number" inputmode="numeric" min="0" max="999" value="${x.q}"></label><label>${L('Che cosa','What')}<select class="vb"><option value="0">${L('Buste singole','Single packs')}</option><option value="1" ${x.b?'selected':''}>${L('Box chiusi','Sealed boxes')}</option></select></label><label>${L('Tipo','Kind')}<select class="vt">${selTipo(t)}</select></label><label class="vnl" ${x.b?'':'hidden'}>${L('Buste nel box','Packs in the box')}<input class="vn" type="number" inputmode="numeric" min="1" max="100" value="${daBoxStd(x.s,t)}"></label></div></div>`}).join('')}</div><label class="f1n">${L('Dove si trovano?','Where are they?')}${selP('brp',filtro.p&&filtro.p!==SENZA?filtro.p:'')}</label><p class="mute">${L('Metti 0 per saltare una riga. Collector Booster e Jumpstart restano nell\'elenco ma non entrano nei draft.','Set 0 to skip a line. Collector Boosters and Jumpstart stay in the list but never enter drafts.')}</p><button class="oro" id="bok">${L('Aggiungi','Add')}</button>`);
  add.dataset.chiedi=1;add.dataset.testo=L('Chiudere senza aggiungere le buste?','Close without adding the packs?');
  attivaP(add);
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
      metti_(g('.vs'),g('.vt'),g('.vb')==='1'?intero(g('.vn'),1,100,36):0,q,{p:$('brp').value});n+=q;
    });
    if(!n)return alert(L('Nessuna riga da aggiungere: controlla i nomi delle serie.','Nothing to add: check the set names.'));
    compatta();save();add.close();tav=null;vista='scorta';menu('§');
    if(no)dillo(L(`Aggiunte. Righe saltate perché la serie non è stata trovata: ${no}.`,`Added. Lines skipped because the set was not found: ${no}.`));
  };
}
// ---------- elenco in formato JSON: {places:[...], items:[{set,qty,lang,type,container,place,packs,notes,keep,needs_verification}]} ----------
// Può arrivare da un file, incollato o da un link (#buste=): non è fidato, si legge solo quello che serve e lo conferma la persona.
const ALIAS={'modern horizons 1':'mh1'};
function daJson(t){
  let d;try{d=JSON.parse(t)}catch(e){return null}
  const it=Array.isArray(d)?d:d?.items;if(!Array.isArray(it))return null;
  const ok=[],no=[];
  for(const x of it.slice(0,2000)){
    if(!x||typeof x!=='object')continue;
    const nome=pulito(x.set,100),a=norm(nome),s=(Object.hasOwn(ALIAS,a)&&ALIAS[a])||Object.values(LIB).find(o=>norm(o.n)===a)?.s||(LIB[a]?.s===a?a:''),q=intero(x.qty,0,999,0),nt=pulito(x.notes,300);
    if(!s||!q){no.push([nome,pulito(x.lang,12).toUpperCase(),nt].filter(Boolean).join(', '));continue}
    const ty=pulito(x.type,30).toLowerCase(),c=pulito(x.container),box=/box|display/.test(ty);
    const t_=/collector/.test(ty)?'c':/draft/.test(ty)?'d':/play/.test(ty)&&!/display/.test(ty)?'p':/set_/.test(ty)?'s':/jump/.test(ty)?'j':tipoDi(LIB[s]);
    ok.push({s,t:t_,b:box?intero(x.packs,1,100,daBoxStd(s,t_)):0,q,c,p:pulito(x.place,40),l:pulito(x.lang,8).toLowerCase().replace(/^en$/,''),nt,v:!!x.needs_verification||/verificare/i.test(nt),k:x.keep===undefined?c==='sealed_box':!!x.keep});
  }
  return{ok,no,posti:(Array.isArray(d.places)?d.places:[]).slice(0,20).map(p=>pulito(p,40)).filter(p=>p&&!['+','=',SENZA].includes(p))};
}
// elenchi preparati per questo account e lasciati sul server: entrano da soli, una volta sola (db.cons)
function ricevi(id,o){
  const c=db.cons??=[];if(c.includes(id))return 0;
  const d=daJson(JSON.stringify(o));c.push(id);if(!d||!d.ok.length){save();return 0}
  copia();if(d.posti.length)db.bposti=[...new Set([...posti(),...d.posti])];
  for(const x of d.ok)metti_(x.s,x.t,x.b,x.q,x);
  compatta();tav=null;save();rif();return d.ok.reduce((t,x)=>t+buste(x),0);
}
async function leggiFile(t){
  await serie();const d=daJson(t);
  if(!d||!d.ok.length)return alert(L('Non riesco a leggere questo elenco: controlla di averlo copiato tutto.','I cannot read this list: check that you copied all of it.'));
  const g={};for(const x of d.ok)(g[x.c]??=[]).push(x);
  const n=l=>l.reduce((t,x)=>t+buste(x),0),mie=n(lista()),sp=()=>selP('','','',d.posti);
  apri(`<h2>${L('Carica il tuo elenco','Load your list')}</h2><p>${L('Ho letto','I read')} <b>${nb(n(d.ok))}</b>${L(', contando quelle nei box',', counting those inside boxes')}. ${L('Se lo sai, scegli dove si trova ogni gruppo: puoi farlo anche dopo.','If you know it, choose where each group is: you can also do it later.')}</p><div class="f1"><label>${L('Tutto nello stesso luogo','Everything in one place')}${sp()}</label></div>`+
    Object.entries(g).map(([c,l])=>`<div class="blocco bim"><b data-nt>${esc(nomeC(c)||L('Senza contenitore','No container'))}</b><span class="mute"> ${nb(n(l))}</span><p class="mute" data-nt>${l.slice(0,5).map(x=>`${x.b?x.q+' box':x.q+'×'} ${esc(LIB[x.s].n)}`).join(', ')}${l.length>5?L(` e altre ${l.length-5} righe`,` and ${l.length-5} more lines`):''}</p><div class="f1"><label>${L('Dove si trova','Where it is')}${l.some(x=>x.p)?selP('','=',`<option value="=" selected>${L('Come scritto nell\'elenco','As written in the list')}</option>`,d.posti):sp()}</label></div><div class="ck" style="margin-top:8px"><label><input type="checkbox" ${l.every(x=>x.k)?'checked':''}> ${L('Da tenere chiuse','Keep sealed')}</label></div></div>`).join('')+
    (d.no.length?`<p class="mute">${L('Non entrano, perché manca la serie o la quantità','Left out, because the set or quantity is missing')}: <span data-nt>${esc(d.no.join('; '))}</span></p>`:'')+
    (mie?`<p><b>${L(`Nell'elenco hai già ${nb(mie)}.`,`Your list already has ${nb(mie)}.`)}</b></p>`:'')+`<button class="oro" id="iok">${mie?L('Aggiungi a quelle che ho','Add to what I have'):L('Carica l\'elenco','Load the list')}</button>${mie?`<button id="iso" style="width:100%;margin-top:8px">${L('Sostituisci tutto l\'elenco','Replace the whole list')}</button>`:''}`);
  add.dataset.chiedi=1;add.dataset.testo=L('Chiudere senza caricare l\'elenco?','Close without loading the list?');
  attivaP(add);
  const gr=[...add.querySelectorAll('.bim')],tutto=add.querySelector('.bsp_');
  tutto.addEventListener('change',()=>gr.forEach(e=>{const s=e.querySelector('.bsp_');s.value=tutto.value;s.dispatchEvent(new Event('change'))}));
  const vai=via=>{
    if(via&&!confirm(L(`Tolgo ${nb(mie)} e carico questo elenco?`,`Remove ${nb(mie)} and load this list?`)))return;
    copia();if(d.posti.length)db.bposti=[...new Set([...posti(),...d.posti])];if(via)db.buste=[];
    gr.forEach((e,i)=>{const p=e.querySelector('.bsp_').value,cb=e.querySelector('input[type=checkbox]'),l=Object.values(g)[i];
      for(const x of l)metti_(x.s,x.t,x.b,x.q,{...x,p:p==='='?x.p:p,k:cb.checked===cb.defaultChecked?x.k:cb.checked})});
    compatta();tav=null;vista='scorta';filtro={p:'',c:'',s:''};save();add.close();menu('§');scrollTo(0,0);dillo(L('Elenco caricato.','List loaded.'));
  };
  $('iok').onclick=()=>vai(false);if($('iso'))$('iso').onclick=()=>vai(true);
}
// link con l'elenco già dentro: resta nel browser, non passa da nessun server
async function daLink(){
  const m=location.hash.match(/^#buste=(.+)$/);if(!m)return;
  history.replaceState(history.state,'',location.pathname);
  for(let i=0;i<16&&window.ON?.dentro&&!ON.aPosto();i++)await wait(500); // prima finisce la sincronizzazione
  let t;try{t=JSON.stringify(await ON.espandi(decodeURIComponent(m[1]).replace(/-/g,'+').replace(/_/g,'/')))}catch(e){return alert(L('Questo link non è completo.','This link is incomplete.'))}
  menu('§');leggiFile(t);
}
function schedaB(id){
  const x=lista().find(i=>i.id===id);if(!x)return;
  let tm=temiDi(x.s);
  apri(`<h2 data-nt>${esc(x.n)}</h2><p class="mute">${x.b?L(`Box da ${+x.b} buste`,`Box of ${+x.b} packs`):L('Buste singole','Single packs')} · ${L(...(TIPIB[x.t]||TIPIB.j))}</p><div class="ck"><label><input type="checkbox" id="bk" ${x.k?'checked':''}> ${L('Da tenere chiuse: non usarle nei draft','Keep sealed: do not use in drafts')}</label></div>${ZITTE.includes(x.t)?`<p class="mute">${L('Questo tipo di busta non entra mai nei draft.','This kind of pack never enters drafts.')}</p>`:''}<div class="f2"><label>${L('Luogo','Place')}${selP('bpl',x.p||'')}</label><label>${L('Contenitore','Container')}<input id="bco" list="bcl" data-nt value="${esc(nomeC(x.c))}" maxlength="60" autocomplete="off"></label><label>${L('Quante spostare','How many to move')}<input id="bqm" type="number" inputmode="numeric" min="1" max="${+x.q}" value="${+x.q}"></label><label>${L('Lingua','Language')}<input id="bli" maxlength="8" value="${esc((x.l||'en').toUpperCase())}" autocomplete="off"></label></div><datalist id="bcl">${contenitori().map(c=>`<option value="${esc(nomeC(c))}">`).join('')}</datalist><div class="f1" style="margin:8px 0"><label>${x.b?L('Valore di un box','Value of one box'):L('Valore di una busta','Value of one pack')} (${VALUTE[vv().main].s})<input id="bev" inputmode="decimal" value="${+x.e>0?+(x.e*(x.b||1)*tasso(vv().main)).toFixed(2):''}" placeholder="${valB(x)?(valB(x)*(x.b||1)*tasso(vv().main)).toFixed(2)+' Cardmarket':L('non disponibile','not available')}"></label><label>${L('Nota','Note')}<input id="bno" maxlength="300" data-nt value="${esc(x.nt||'')}" autocomplete="off"></label></div><div class="ck"><label><input type="checkbox" id="bve" ${x.v?'checked':''}> ${L('Da verificare','To check')}</label></div><button class="oro" id="bsa" style="margin:12px 0">${L('Salva','Save')}</button><h3>${L('Temi di questa serie','Themes of this set')}</h3><p class="mute">${L('Servono per trovare le serie che stanno bene insieme. Toccali per cambiarli.','Used to find sets that go well together. Tap to change them.')}</p><div class="chips">${Object.entries(TEMI).map(([k,t])=>`<button class="chip ${tm.includes(k)?'on':''}" data-t="${k}">${L(t[0],t[1])}</button>`).join('')}</div><button class="no" id="bel" style="margin-top:14px">${L('Togli dall\'elenco','Remove from the list')}</button>`);
  attivaP(add);
  $('bsa').onclick=()=>{
    const u=lista().find(i=>i.id===id);if(!u)return add.close();
    const q=intero($('bqm').value,1,u.q,u.q),co=pulito($('bco').value),n={...u,q,k:$('bk').checked};
    const v={p:$('bpl').value,c:co===nomeC(u.c)?u.c:contenitori().find(c=>nomeC(c)===co)||co,l:pulito($('bli').value,8).toLowerCase().replace(/^en$/,''),e:Math.max(0,parseFloat($('bev').value.replace(',','.'))||0)/tasso(vv().main)/(u.b||1),nt:pulito($('bno').value,300),v:$('bve').checked};
    for(const f in v)if(v[f])n[f]=v[f];else delete n[f];
    if(q<u.q){u.q-=q;n.id=nuovoId();lista().push(n)}else lista()[lista().indexOf(u)]=n;
    compatta();tav=null;save();add.close();rif();
  };
  add.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;tm=tm.includes(k)?tm.replace(k,''):tm+k;(db.btemi??={})[x.s]=tm;b.classList.toggle('on',tm.includes(k));save();rif()});
  $('bel').onclick=()=>{if(confirm(L(`Togliere "${x.n}" dall'elenco?`,`Remove "${x.n}" from the list?`))&&confirm(L('Confermi? Puoi tornare indietro solo con "Annulla ultima rimozione".','Are you sure? You can only go back with "Undo last removal".'))){copia();lista().splice(lista().indexOf(x),1);save();add.close();rif()}};
}
$('bsp').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.bt){vista=d.bt;return pagina(true)}
  if(d.bi)return schedaB(d.bi);
  if(d.fp!==undefined){filtro.p=d.fp;return pagina(true)}
  if(d.fs!==undefined){filtro.s=d.fs;return pagina(true)}
  if(d.st){const o=opzioni();imposta(d.st,intero(o[d.st]+ +d.v,...(d.st==='n'?[2,16]:[1,6]),o[d.st]));return pagina(true)}
  if(d.g){const o=opzioni(),v=d.v;imposta(d.g,['prot','box','abb'].includes(d.g)?!o[d.g]:['min','pre','mx'].includes(d.g)?+v:v);return pagina(true)}
  if(d.se){const o=opzioni(),s=d.se,si=o.si.filter(x=>x!==s),no=o.no.filter(x=>x!==s);if(o.si.includes(s))no.push(s);else if(!o.no.includes(s))si.push(s);db.bset={...o,si,no};save();return pagina(true)}
  if(d.ri){db.bset={...opzioni(),...rimediOra[+d.ri]?.[1]};save();return pagina(true)}
  if(d.sw)return scambiaB(+d.sw,+d.v);
  if(d.bx){
    const o=opzioni(),n={...o,si:o.si.filter(x=>x!==d.bx),no:[...o.no,d.bx]},t=crea(n);if(!t)return dillo(L('Senza questa serie le buste non bastano: la lascio.','Without this set there are not enough packs: I keep it.'));
    db.bset=n;save();tav=t;return pagina(true);
  }
  if(d.bk){const x=lista().find(i=>i.id===d.bk);if(!x)return;x.k=!x.k;compatta();tav=null;save();return pagina(true)}
  if(d.bq){
    const x=lista().find(i=>i.id===d.id);if(!x)return;
    if(x.q+ +d.bq<1)return schedaB(x.id);
    x.q=Math.min(999,x.q+ +d.bq);save();return pagina(true);
  }
  const vai=t=>{if(!t)return alert(L('Con questi filtri non ci sono abbastanza buste per questo tavolo. Prova a cambiare un giro o a togliere una protezione.','There are not enough packs for this table with these filters. Try changing a round or removing a protection.'));tav=t;pagina(true);scrollTo(0,0)};
  if(d.bb){const x=analizza().interi[+d.bb];return vai(x&&prepara('caos',x.giri,x.m?nomeM(x.m):''))}
  if(d.ba==='genera')return vai(crea()||crea()||crea());
  if(d.ba==='pulisci'){db.bset={...opzioni(),...BASE_};save();return pagina(true)}
  if(d.ba==='ancora')return vai(tav.gen?crea():prepara(tav.m,tav.giri,tav.tit));
  if(d.bu!==undefined){
    const x=db.drafts[+d.bu];if(!x||!confirm(L('Rimetto le buste di questo draft nel tuo elenco?','Put this draft\'s packs back in your list?')))return;
    copia();for(const m of [...x.mov].reverse())applica({...m,d:-m.d});
    db.drafts.splice(+d.bu,1);save();return pagina(true);
  }
  ({agg:aggiungi,massa,prop:()=>{tav=null;pagina(true)},manda,fatto})[d.ba]?.();
};
// interruttore in cima alla Collezione: Carte | Sigillato
const scelta=()=>`<div class="gsw" role="tablist">${[['Collezione',L('Carte','Cards')],['§',L('Sigillato','Sealed')]].map(([p,t])=>`<button role="tab" aria-selected="${cur===p}" class="${cur===p?'on':''}" data-p="${p}">${p==='§'?IB:ico.carte||ico.mazzo}<span>${t}</span></button>`).join('')}</div>`;
window.BUSTE={pagina,aggiungi,ricevi,pronte:serie,scelta,
  _:{crea,opzioni,rimedi,temiB,LIB,TEMI,leggiLista,analizza,prepara,riserva,libere,note,valB,cercaSet,daJson}};
if(cur==='Collezione'||cur==='§')menu(cur,true);
addEventListener('hashchange',daLink);daLink();
})();
