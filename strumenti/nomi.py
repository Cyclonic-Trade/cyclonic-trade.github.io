#!/usr/bin/env python3
"""Elenchi dei nomi delle carte per lo scan (cartella lettore/nomi).
en.json = [nome, ...]   it.json, fr.json, de.json, es.json = {"n":[nome stampato, ...],"e":[posizione in en.json, ...]}
Usa solo l'API di Scryfall, con una pausa tra le chiamate."""
import json, sys, time, urllib.request, urllib.parse, pathlib
DOVE = pathlib.Path(__file__).resolve().parent.parent / 'lettore' / 'nomi'
def prendi(u):
    for t in range(5):
        try:
            r = urllib.request.Request(u, headers={'User-Agent': 'CyclonicTrade/1.0', 'Accept': 'application/json'})
            with urllib.request.urlopen(r, timeout=60) as f: d = json.load(f)
            time.sleep(.55); return d
        except Exception as e:
            err = e; time.sleep(5 * (t + 1))
    raise SystemExit(f'Scryfall non risponde: {err}')
def scrivi(nome, d):
    DOVE.mkdir(parents=True, exist_ok=True)
    (DOVE / nome).write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
def main(lingue):
    # le voci "A-" sono le versioni digitali di Arena
    en = [n for n in prendi('https://api.scryfall.com/catalog/card-names')['data'] if not n.startswith('A-')]
    if len(en) < 30000: raise SystemExit('elenco inglese troppo corto: non tocco niente')
    pos = {n: i for i, n in enumerate(en)}
    scrivi('en.json', en)
    for lg in lingue:
        u = 'https://api.scryfall.com/cards/search?' + urllib.parse.urlencode({'q': f'lang:{lg} game:paper', 'unique': 'cards'})
        v = {}
        while u:
            d = prendi(u)
            for c in d['data']:
                i = pos.get(c['name'])
                if i is None: continue
                facce = c.get('card_faces') or []
                n = c.get('printed_name') or ' // '.join(f.get('printed_name') or '' for f in facce)
                # il secondo nome di una carta doppia può essere quello di un'altra carta: vince la carta con un nome solo
                intero = ' // ' not in c['name']
                for x in n.split(' // '):
                    if x and x not in c['name'].split(' // ') and (intero or x not in v): v[x] = i
            u = d.get('next_page') if d.get('has_more') else None
        if len(v) < 5000: raise SystemExit(f'elenco {lg} troppo corto: non tocco niente')
        scrivi(lg + '.json', {'n': list(v), 'e': list(v.values())})
        print(lg, len(v), flush=True)
main(sys.argv[1:] or ['it', 'fr', 'de', 'es'])
