#!/usr/bin/env python3
"""Genera la proiezione web di distribuzioni e Top convenzionali, solo da aggregati pubblici.
Non usa fonti private. Scarta qualsiasi dato privo di forma aggregata prevista.
"""
from __future__ import annotations
import argparse,json,decimal,math
from pathlib import Path

NAME='viste_convenzionali_2012_2026.json'
def check(top,dist):
    if top.get('schema')!='sssup-top-convenzionali-1' or dist.get('schema')!='sssup-distribuzioni-storiche-1':
        raise ValueError('Schema sorgenti inatteso')
    if len(top.get('annate',[]))!=13 or len(dist.get('serie',[]))!=41:
        raise ValueError('Copertura sorgenti inattesa')
    years={a['anno']:a for a in top['annate']}
    if len(years)!=13:raise ValueError('Annate duplicate')
    series={}
    for row in dist['serie']:
        key=(row['anno'],row['problema'])
        if key in series or key[0] not in years:raise ValueError('Problema non previsto o duplicato')
        ann=years[key[0]]
        maxs=ann['massimi_nominali']
        if len(maxs)!=ann['problemi'] or key[1]<1 or key[1]>len(maxs):raise ValueError('Scala mancante')
        if any(not isinstance(m,int) or m<=0 for m in maxs):raise ValueError('Scala illegittima')
        freq=row['frequenze'];vsum=sum(p['candidati'] for p in freq)
        if not freq or vsum!=row['punteggi_documentati'] or row['record_fonte']!=vsum+row['punteggi_mancanti']:
            raise ValueError('Frequenze non coerenti')
        if row['record_fonte']!=ann['record_fonte']:
            raise ValueError('Numerosità annata incoerente')
        values=[decimal.Decimal(str(p['voto'])) for p in freq]
        if any(not v.is_finite() or v<0 or v>maxs[key[1]-1] for v in values):
            raise ValueError('Voto oltre massimo nominale '+str(key))
        if any(v2<=v1 for v1,v2 in zip(values,values[1:])):raise ValueError('Punteggi non strettamente crescenti')
        for k in ('5','10','20'):
            g=ann['top'][k]
            if g['effettivi']<int(k) or g['effettivi']>ann['completi']:
                raise ValueError('Top incoerente')
            if len(g['per_problema'])!=len(maxs):raise ValueError('Mancano problemi nel Top')
            item=g['per_problema'][key[1]-1]
            if item['problema']!=key[1] or item['n']!=g['effettivi']:
                raise ValueError('Top/Problema incoerente')
            last=g['effettivi']
            if any(not isinstance(item[f],int) or item[f]<0 or item[f]>last for f in ('voto_positivo','almeno_meta','almeno_quattro_quinti','punteggio_pieno','anche_top_problema')):
                raise ValueError('Conteggi Top non validi')
            if sum(item['fasce_frazioni'].values())!=last:raise ValueError('Distribuzione Top malformata')
        series[key]=row
    if len(series)!=41:raise ValueError('Mancano serie')
    return years,series

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root',type=Path,default=Path('.'))
    args=ap.parse_args()
    root=args.root.expanduser().resolve()
    src=root/'contenuti/statistiche/aggregati_storici'
    top=json.loads((src/'classifiche_convenzionali_2012_2026.json').read_text(encoding='utf-8'))
    dist=json.loads((src/'distribuzioni_2012_2026.json').read_text(encoding='utf-8'))
    years,series=check(top,dist)
    public=[]
    for (y,n),d in sorted(series.items()):
        ann=years[y]
        public.append({
          'chiave':f'SA_{y}_{n}','anno':y,'problema':n,'record_fonte':d['record_fonte'],
          'con_punteggio':d['punteggi_documentati'],'punteggi_mancanti':d['punteggi_mancanti'],
          'massimo_teorico':ann['massimi_nominali'][n-1],
          'scala_stato':ann['scale_stato'], 'campione_completo_non_certificato':True,
          'frequenze':[[p['voto'],p['candidati']] for p in d['frequenze']],
          'completi_classifica':ann['completi'],'esclusi_classifica':ann['incompleti_esclusi'],
          'top':{k:{'effettivi':g['effettivi'],'soglia_percentuale':g['soglia_percentuale'],
                    **g['per_problema'][n-1]} for k,g in ann['top'].items()}
        })
    output={'schema':1,'criterio':'Top della prova di matematica: media aritmetica delle frazioni p_i/M_i, peso uguale per problema.',
      'copertura':'I record documentati non rappresentano necessariamente tutti i partecipanti ufficiali; i mancanti non sono zeri.',
      'scale':'Massimi nominali dell’esercizio; non massimi osservati o somme teoriche delle sottodomande.',
      'top':'Top 5/10/20 comprensivi di tutti gli ex aequo alla soglia; calcolati soltanto sugli elaborati completi.',
      'non_graduatoria_ufficiale':True,'serie':public}
    target=root/'sito/dati/statistiche';target.mkdir(parents=True,exist_ok=True)
    data=json.dumps(output,ensure_ascii=False,separators=(',',':'))+'\n'
    (target/NAME).write_text(data,encoding='utf-8')
    # Sincrono, prima di site.js: il contatore conosce le 41 schede anche se caricate in rete piu' tardi.
    script='''/* ProblemiSSSUP: indice sincrono per le schede statistiche complete. */\n(function () {\n  var old=Array.isArray(window.SSSUP_STATS_KEYS) ? window.SSSUP_STATS_KEYS.slice() : [];\n  window.SSSUP_LEGACY_STATS_KEYS=old;\n  var newer='''+json.dumps([p['chiave'] for p in public],ensure_ascii=False,separators=(',',':'))+''';\n  window.SSSUP_STATS_KEYS=Array.from(new Set(old.concat(newer)));\n}());\n'''
    (target/'indice_convenzionale.js').write_text(script,encoding='utf-8')
    print('GENERATO: '+NAME+'; serie='+str(len(public))+'; annate='+str(len(years)))
    print('GENERATO: indice_convenzionale.js; '+str(len(public))+' chiavi univoche')
    print('Nessuna fonte individuale letta. Nessun criterio storico annuale pubblicato.')

if __name__=='__main__':main()
