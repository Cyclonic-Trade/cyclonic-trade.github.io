# Crea prezzi-buste.json: trend in euro delle buste e dei box, dal listino che Cardmarket mette a disposizione da scaricare.
# Le serie sono quelle della tabella TAV in buste.js. Uso: python3 strumenti/prezzi.py (dalla cartella del sito)
import json,re,sys,urllib.request
BASE='https://downloads.s3.cardmarket.com/productCatalog/'
def leggi(p):
    with urllib.request.urlopen(BASE+p,timeout=120) as r:return json.load(r)
# nomi che Cardmarket scrive in modo diverso
ALIAS={'3ed':['Revised'],'4ed':['Fourth Edition'],'5ed':['Fifth Edition'],'6ed':['Sixth Edition'],'7ed':['Seventh Edition'],'8ed':['Eighth Edition'],'9ed':['Ninth Edition'],'10e':['Tenth Edition'],'m19':['Core 2019'],'m20':['Core 2020'],'m21':['Core 2021']}
PRE=['','Magic: The Gathering ','Universes Beyond: ']
TIPI={'d':['Draft Booster','Booster'],'p':['Play Booster'],'s':['Set Booster'],'c':['Collector Booster'],'j':['Jumpstart Booster']}
norm=lambda t:re.sub(r'[^a-z0-9]+',' ',t.lower()).strip()
def main():
    tav=re.search(r'const TAV=`([^`]+)`',open('buste.js',encoding='utf8').read()).group(1).split('\n')
    prodotti,guida=leggi('productList/products_nonsingles_1.json'),leggi('priceGuide/price_guide_1.json')
    prezzo={x['idProduct']:x.get('trend') or x.get('avg30') or 0 for x in guida['priceGuides']}
    nome={}
    for x in prodotti['products']:
        if x['categoryName'] in('Magic Booster','Magic Display'):nome.setdefault((x['categoryName'],norm(x['name'])),x['idProduct'])
    p,senza={},[]
    for r in tav:
        s,n=r.split('|')[:2];trovata=False
        for t,nomi in TIPI.items():
            for cat,coda,k in(('Magic Booster','',f'{s}|{t}'),('Magic Display',' Box',f'{s}|{t}|b')):
                i=next((i for a in[n]+ALIAS.get(s,[]) for z in PRE for y in nomi+(['','Booster'] if s in('mb1','mb2') and t=='d' else []) if(i:=nome.get((cat,norm(f'{z}{a} {y}{coda}'))))),None)
                if i and prezzo.get(i):p[k]=[round(prezzo[i],2),i];trovata=trovata or not coda
        if not trovata:senza.append(f'{s} {n}')
    print(len(p),'prezzi; serie senza busta:',', '.join(senza))
    if len(p)<200:sys.exit('Troppo pochi prezzi: il file non viene cambiato.')
    json.dump({'d':guida['createdAt'][:10],'fonte':'Cardmarket, trend','p':p},open('prezzi-buste.json','w'),separators=(',',':'))
main()
