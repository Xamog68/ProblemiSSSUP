#!/usr/bin/env python3
"""Controlla la coerenza interna degli aggregati storici, senza leggere dati privati.

Uso dalla radice di ProblemiSSSUP:
    python3 scripts/verifica_distribuzioni_storiche.py
    python3 scripts/verifica_distribuzioni_storiche.py --root /percorso/repository
"""
from __future__ import annotations
import argparse
import csv
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
import json
import sys

BASE='contenuti/statistiche/aggregati_storici'

def read_csv(p):
    with p.open('r',encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f))

def check(root:Path)->dict:
    d=root/BASE
    prev=json.loads((d/'aggregati_2012_2026.json').read_text(encoding='utf-8'))
    doc=json.loads((d/'distribuzioni_2012_2026.json').read_text(encoding='utf-8'))
    assert doc['schema']=='sssup-distribuzioni-storiche-1', 'schema inatteso'
    assert doc['sha256_fonte']==prev['sha256_fonte'], 'hash fonte divergente'
    assert doc['fonte_originale']==prev['fonte_originale'], 'nome fonte divergente'
    old={(p['anno'],p['problema']):p for y in prev['anni'] for p in y.get('problemi',[])}
    series={(p['anno'],p['problema']):p for p in doc['serie']}
    assert len(series)==len(doc['serie']) and set(old)==set(series), 'problemi mancanti o duplicati'
    cf=defaultdict(list)
    for r in read_csv(d/'frequenze_esatte_per_punteggio_2012_2026.csv'):
        key=(int(r['anno']),int(r['problema']))
        cf[key].append((Decimal(r['punteggio']),int(r['frequenza']),int(r['totale_con_punteggio'])))
    cq={(int(r['anno']),int(r['problema'])):r for r in read_csv(d/'qualita_e_granularita_2012_2026.csv')}
    cc=defaultdict(dict)
    for r in read_csv(d/'soglie_cumulative_2012_2026.csv'):
        key=(int(r['anno']),int(r['problema']))
        assert r['soglia'] not in cc[key],f'{key}: soglia ripetuta'
        cc[key][r['soglia']]=(int(r['n_ge']),int(r['n_con_punteggio']))
    assert set(cf)==set(cq)==set(cc)==set(series),'serie CSV diverse da JSON'
    bucket_count=0;evals=0;cumulative_count=0
    for key,s in series.items():
        base=old[key];rows=cf[key];quality=cq[key]
        scores=[Decimal(x['voto']) for x in s['frequenze']]
        freq=[x['candidati'] for x in s['frequenze']]
        assert scores==sorted(set(scores)),f'{key}: voti non ordinati o doppi'
        assert all(type(n) is int and n>0 for n in freq),f'{key}: frequenza non positiva'
        n=sum(freq)
        assert [(a,b) for a,b,c in rows]==list(zip(scores,freq)),f'{key}: frequenze JSON e CSV diverse'
        assert all(t==n for a,b,t in rows),f'{key}: denominatori CSV'
        assert n==s['punteggi_documentati']==base['con_punteggio']==int(quality['punteggi_numerici']),f'{key}: n non torna'
        assert n+s['punteggi_mancanti']==s['record_fonte']==base['record_annata']==int(quality['record_totali']),f'{key}: copertura errata'
        assert s['punteggi_mancanti']==base['punteggio_mancante']==int(quality['mancanti']),f'{key}: mancanti discordanti'
        assert sum(t for v,t in zip(scores,freq) if v==0)==base['zero']==int(quality['zeri']),f'{key}: zeri discordanti'
        assert sum(t for v,t in zip(scores,freq) if v>0)==base['credito_positivo'],f'{key}: positivi discordanti'
        assert sum(t for v,t in zip(scores,freq) if v>0 and v<1)==int(quality['tra_0_e_1']),f'{key}: valori epsilon discordanti'
        assert s['minimo_osservato']==str(scores[0]) or Decimal(s['minimo_osservato'])==scores[0],f'{key}: minimo errato'
        assert Decimal(s['massimo_osservato'])==scores[-1]==Decimal(str(base['massimo_osservato'])),f'{key}: max errato'
        assert sum(t for v,t in zip(scores,freq) if v==scores[-1])==base['al_massimo_osservato'],f'{key}: al massimo errato'
        assert len(scores)==int(quality['voti_distinti']),f'{key}: n voti distinti errato'
        assert sum(1 for v in scores if v%1)==int(quality['voti_frazionari_distinti']),f'{key}: voti frazionari distinti'
        assert set(cc[key])=={str(k) for k in range(int(scores[-1].to_integral_value(rounding='ROUND_CEILING'))+1)}|{'>0'},f'{key}: soglie incomplete'
        for threshold,(value,denom) in cc[key].items():
            expected=sum(c for v,c in zip(scores,freq) if (v>0 if threshold=='>0' else v>=Decimal(threshold)))
            assert value==expected and denom==n,f'{key}: soglia {threshold}: {value}!={expected}'
        if s['massimo_teorico_documentato'] is not None:
            assert s['massimo_teorico_documentato']>=scores[-1]
        assert s['campione_completo_non_certificato'] is True
        bucket_count+=len(scores);evals+=n;cumulative_count+=len(cc[key])
    assert len(series)==41 and bucket_count==624 and cumulative_count==633, 'inventario inatteso'
    special=series[2014,2]
    assert special['punteggi_documentati']==34 and special['frequenze'][-1]=={'voto':'10','candidati':29}, '2014.2 inatteso'
    return {'serie':len(series),'frequenze':bucket_count,'soglie':cumulative_count,'valutazioni_per_problema':evals}

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root',type=Path,default=Path('.'))
    args=ap.parse_args()
    try:
        res=check(args.root)
    except (AssertionError,ValueError,OSError,KeyError,TypeError,json.JSONDecodeError) as e:
        print(f'ERRORE: {e}',file=sys.stderr)
        return 1
    print('VALIDAZIONE OK:',', '.join(f'{k}={v}' for k,v in res.items()))
    print('Fonte privata NON letta e nessun dato individuale processato.')
    return 0

if __name__=='__main__':raise SystemExit(main())
