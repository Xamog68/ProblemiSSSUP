/* ProblemiSSSUP · Viste uniformi + Top convenzionali (add-on, non sostituisce le sottodomande). */
(() => {
  'use strict';
  const SOURCE='dati/statistiche/viste_convenzionali_2012_2026.json';
  const SVG='http://www.w3.org/2000/svg';
  const query=new URLSearchParams(location.search);
  const year=Number(query.get('anno'));
  if (!Number.isInteger(year)||year<2012||year>2026) return;

  function el(tag,cls='',str) {
    const e=document.createElement(tag);if(cls)e.className=cls;
    if(str!==undefined)e.textContent=String(str);return e;
  }
  function sv(tag,attr={},str) {
    const e=document.createElementNS(SVG,tag);
    Object.entries(attr).forEach(([k,v])=>e.setAttribute(k,String(v)));
    if(str!==undefined)e.textContent=String(str);return e;
  }
  const fmt=(n,d=0)=>Number(n).toLocaleString('it-IT',{maximumFractionDigits:d});
  const pct=(n,total)=>total?fmt(n/total*100,1)+'%':'–';
  const valueLabel=v=>String(Number(v)).replace('.',',');
  const bins=[
    ['0%',v=>v===0],
    ['(0,25%)',v=>v>0&&v<.25],
    ['[25,50%)',v=>v>=.25&&v<.5],
    ['[50,75%)',v=>v>=.5&&v<.75],
    ['[75,100%)',v=>v>=.75&&v<1],
    ['100%',v=>v>=1]
  ];
  function countsAt(series,rule) {
    return series.frequenze.reduce((n,[v,count])=>n+(rule(Number(v)/series.massimo_teorico)?count:0),0);
  }
  function graphBars(data,caption,maxWidth=750) {
    const block=el('div','sssup-u-plot');
    const outer=el('div','sssup-u-scroll');
    const w=Math.max(maxWidth,55+data.length*32);const height=285;
    const x0=42,yTop=17,yBottom=216,span=yBottom-yTop;
    const max=Math.max(1,...data.map(a=>a.n));const svg=sv('svg',{viewBox:`0 0 ${w} ${height}`,width:w,height,'aria-label':caption,role:'img'});
    for(let i=0;i<5;i++) {
      const val=max*i/4;const y=yBottom-span*i/4;
      svg.append(sv('line',{x1:x0,y1:y,x2:w-12,y2:y,class:'sssup-u-grid'}));
      svg.append(sv('text',{x:x0-8,y:y+4,'text-anchor':'end',class:'sssup-u-axis'},fmt(val,0)));
    }
    const dx=(w-x0-22)/data.length;
    data.forEach((v,i)=>{
      const cx=x0+(i+.5)*dx;const bh=v.n/max*span;
      const bar=sv('rect',{x:cx-Math.min(dx*.7,24)/2,y:yBottom-bh,width:Math.min(dx*.7,24),height:bh,rx:2,class:'sssup-u-bar'});
      bar.append(sv('title',{},v.label+': '+v.n+' elaborati'));
      svg.append(bar);
      const tick=sv('text',{x:cx,y:yBottom+10,transform:`rotate(-42 ${cx} ${yBottom+10})`,class:'sssup-u-axis','text-anchor':'end'},v.label);
      svg.append(tick);
    });
    outer.append(svg);block.append(outer);
    const note=el('p','sssup-u-note',caption);block.append(note);
    return block;
  }
  function graphCumulative(series) {
    const box=el('div','sssup-u-plot');
    const n=series.con_punteggio, left=48,right=700,top=16,bottom=202;
    const svg=sv('svg',{viewBox:'0 0 730 250',class:'sssup-u-cumulative',role:'img','aria-label':'Candidati con voto almeno pari alla soglia percentuale'});
    for(let i=0;i<=4;i++){
      const v=n*i/4,y=bottom-i*(bottom-top)/4;
      svg.append(sv('line',{x1:left,y1:y,x2:right,y2:y,class:'sssup-u-grid'}));
      svg.append(sv('text',{x:left-9,y:y+4,class:'sssup-u-axis','text-anchor':'end'},fmt(v,0)));
    }
    const pairs=[];
    for(let i=0;i<=10;i++) {
      const x=left+(right-left)*i/10;
      const yCount=countsAt(series,v=>v+1e-10>=i/10);
      const y=bottom-(yCount/n)*(bottom-top);
      pairs.push([x,y,yCount,i*10]);
      if(i%2===0)svg.append(sv('text',{x,y:bottom+21,class:'sssup-u-axis','text-anchor':'middle'},i*10+'%'));
    }
    let path=`M${pairs[0][0]},${pairs[0][1]}`;
    for(let i=1;i<pairs.length;i++)path+=` H${pairs[i][0]} V${pairs[i][1]}`;
    svg.append(sv('path',{d:path,class:'sssup-u-line'}));
    pairs.forEach(([x,y,count,threshold])=>{
      const circ=sv('circle',{cx:x,cy:y,r:3.5,class:'sssup-u-dot'});
      circ.append(sv('title',{},`Almeno ${threshold}%: ${count} elaborati`));svg.append(circ);
    });
    box.append(svg);
    const controls=el('div','sssup-u-threshold');
    const label=el('label','','Soglia di punteggio: ');
    const input=el('input');input.type='range';input.min='0';input.max='100';input.step='5';input.value='50';
    const out=el('output');
    const show=()=>{const t=Number(input.value);out.textContent=`≥ ${t}%: ${countsAt(series,v=>v+1e-10>=t/100)} su ${n}`};
    input.addEventListener('input',show);show();
    label.append(input);controls.append(label,out);box.append(controls);
    box.append(el('p','sssup-u-note','Soglie espresse come frazione del massimo nominale. Segmenti a gradini: non implicano voti intermedi osservati.'));
    return box;
  }
  function topComparison(series) {
    const section=el('section','sssup-u-top');
    section.append(el('h4','','Che cosa hanno fatto i migliori della prova?'));
    section.append(el('p','sssup-u-note','Classifica convenzionale della sola matematica: media delle frazioni di punteggio, tutti gli esercizi con uguale peso. Non è la graduatoria ufficiale di ammissione.'));
    const buttons=el('div','sssup-u-switch');
    const content=el('div','sssup-u-top-content');
    const btns=[];
    function draw(key) {
      btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===key)));
      const t=series.top[key], n=t.effettivi,all=series.con_punteggio;
      content.replaceChildren();
      const lead=el('p','sssup-u-kicker',`Top ${key}: ${n} elaborati${n>Number(key)?' (ex aequo inclusi)':''} · soglia convenzionale ${fmt(t.soglia_percentuale,2)}%.`);
      content.append(lead);
      const table=el('table','sssup-u-table');
      const head=el('thead'),hr=el('tr');
      ['Risultato nel problema','Tutti i voti','Top '+key].forEach(t=>{const h=el('th','',t);h.scope='col';hr.append(h)});
      head.append(hr);table.append(head);
      const body=el('tbody');
      for(const [label,allCount,topCount] of [
          ['Punteggio positivo',countsAt(series,v=>v>0),t.voto_positivo],
          ['Almeno metà dei punti',countsAt(series,v=>v>=.5),t.almeno_meta],
          ['Almeno l’80% dei punti',countsAt(series,v=>v>=.8),t.almeno_quattro_quinti],
          ['Punteggio pieno',countsAt(series,v=>v>=1),t.punteggio_pieno]
        ]) {
        const tr=el('tr');[label,`${allCount}/${all} (${pct(allCount,all)})`,`${topCount}/${n} (${pct(topCount,n)})`].forEach(t=>tr.append(el('td','',t)));body.append(tr);
      }
      table.append(body);content.append(table);
      content.append(el('p','sssup-u-note',`Nel Top ${key}, voto medio del problema: ${pct(t.media_frazione,1)} del massimo. Sono anche nel Top ${key} di questo singolo problema ${t.anche_top_problema} elaborati (confronto limitato agli elaborati completi).`));
    }
    ['5','10','20'].forEach(key=>{
      const b=el('button','','Top '+key);b.type='button';b.dataset.key=key;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>draw(key));btns.push(b);buttons.append(b);
    });
    section.append(buttons,content);draw('10');return section;
  }
  function makeUniform(series) {
    const outer=el('div','sssup-uniform');outer.dataset.problem=series.chiave;
    const lead=el('div','sssup-u-heading');lead.append(el('h3','','Distribuzione completa dei punteggi'));
    lead.append(el('p','sssup-u-kicker',`${series.con_punteggio} voti documentati · ${series.punteggi_mancanti} mancanti · scala nominale su ${series.massimo_teorico} · ${series.completi_classifica} elaborati nella classifica convenzionale`));
    outer.append(lead);
    const ordered=series.frequenze;
    function orderStatistic(k) {let seen=0;for(const [v,n] of ordered){seen+=n;if(seen>k)return Number(v)}return NaN;}
    const mean=ordered.reduce((t,[v,n])=>t+Number(v)*n,0)/series.con_punteggio;
    const median=(orderStatistic(Math.floor((series.con_punteggio-1)/2))+orderStatistic(Math.floor(series.con_punteggio/2)))/2;
    const observed=Number(ordered[ordered.length-1][0]);
    const metrics=el('div','sssup-u-metrics');
    for(const [name,value] of [
      ['Media',`${fmt(mean,2)} / ${series.massimo_teorico}`],
      ['Mediana',`${fmt(median,2)} / ${series.massimo_teorico}`],
      ['Massimo osservato',`${valueLabel(observed)} / ${series.massimo_teorico}`]
    ]) {const c=el('div','sssup-u-metric');c.append(el('span','',name),el('strong','',value));metrics.append(c)}
    outer.append(metrics);
    if(series.scala_stato!=='verificato_tabellone'){
      outer.append(el('p','sssup-u-warning','Scala nominale proposta: da confermare sui fogli storici. Anche i Top convenzionali restano provvisori per questa annata.'));
    }
    if(series.anno===2014&&series.problema===2)outer.append(el('p','sssup-u-warning','Campione da verificare: 34 valutazioni documentate, di cui 29 con punteggio 10; non è accertato che rappresentino tutti i concorrenti.'));
    const nums=series.frequenze.map(([v,n])=>({label:valueLabel(v),n}));
    outer.append(el('h4','','A · Frequenze esatte'));
    outer.append(graphBars(nums,'Ogni colonna rappresenta un voto originale distinto, senza arrotondarlo o unirlo agli altri.'));
    outer.append(el('h4','','B · Fasce comparabili fra annate'));
    const groups=bins.map(([label,rule])=>({label,n:countsAt(series,rule)}));
    outer.append(graphBars(groups,'Fasce espresse in percentuale del massimo nominale: zero e punteggio pieno hanno categorie separate.',750));
    outer.append(el('h4','','C · Quanti raggiungono almeno…?'));
    outer.append(graphCumulative(series));
    outer.append(topComparison(series));
    const more=el('details','sssup-u-method');
    more.append(el('summary','','Metodologia e qualità del campione'));
    more.append(el('p','',`Punteggi originali preservati. La normalizzazione è p/M, con M=${series.massimo_teorico}. La graduatoria convenzionale è la media aritmetica delle frazioni di tutti i problemi dell’annata. Per i Top si utilizzano ${series.completi_classifica} elaborati completi; ${series.esclusi_classifica} record esclusi perché incompleti. Il numero di record non è necessariamente quello ufficiale dei partecipanti.`));
    more.append(el('p','', 'I dati pubblicati sono aggregati e anonimi; non sono presenti identificativi, voti individuali o formule storiche riservate. Le classifiche Top includono tutti gli ex aequo alla soglia.'));outer.append(more);
    return outer;
  }
  function removeOldTop(inner) {
    // La precedente tabella Top poteva usare una diversa graduatoria annuale.
    // Non la presentiamo accanto al nuovo criterio convenzionale.
    for(const h of Array.from(inner.children)) {
      if(h.tagName!=='H4'||!(/Che cosa hanno fatto i migliori della prova\?|E i migliori della prova\?/i).test(h.textContent.trim()))continue;
      const next=h.nextElementSibling;
      if(next && (next.querySelector('.sssup-a-switch') || next.classList.contains('sssup-a-note')))next.remove();
      h.remove();
    }
  }
  function attach(article,series,legacy) {
    const old=article.querySelector('details.sssup-analytics:not(.sssup-uniform-generated)');
    const own=article.querySelector('details.sssup-uniform-generated');
    if(old) {
      const body=old.querySelector('.extra-body');if(!body)return;
      if(own)own.remove();
      if(!body.querySelector(`.sssup-uniform[data-problem="${series.chiave}"]`)){
        removeOldTop(body);
        body.prepend(makeUniform(series));
      }
      return;
    }
    if(own)return;
    if(legacy && !article.dataset.sssupUniformTimeout) {
      article.dataset.sssupUniformTimeout='scheduled';
      setTimeout(()=>{article.dataset.sssupUniformTimeout='elapsed';scan();},1600);
      return;
    }
    if(legacy && article.dataset.sssupUniformTimeout==='scheduled') return;
    let zone=article.querySelector('.extra-zone');
    if(!zone){zone=el('div','extra-zone');article.append(zone)}
    const detail=el('details','extra sssup-analytics sssup-uniform-generated');
    detail.dataset.field='Statistiche';detail.append(el('summary','','Come è andata al concorso?'));
    const body=el('div','extra-body');body.append(makeUniform(series));detail.append(body);
    zone.append(detail);
    if(query.get('sezione')==='Statistiche')detail.open=true;
  }
  let main=null,byKey=new Map(),observer=null,scanPending=false;
  function scan() {
    if(!main||!byKey.size)return;
    for(const a of main.querySelectorAll('article.problem')){
      const n=a.id.match(/^problema-(\d+)$/);if(!n)continue;
      const key=`SA_${year}_${Number(n[1])}`;const row=byKey.get(key);
      if(row)attach(a,row,Array.isArray(window.SSSUP_LEGACY_STATS_KEYS)&&window.SSSUP_LEGACY_STATS_KEYS.includes(key));
    }
  }
  function scheduleScan(){if(scanPending)return;scanPending=true;requestAnimationFrame(()=>{scanPending=false;scan()})}
  function start() {
    main=document.getElementById('main');if(!main)return;
    fetch(SOURCE).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(data=>{
      if(data.schema!==1||!Array.isArray(data.serie))throw Error('Schema pubblico inatteso');
      byKey=new Map(data.serie.filter(v=>v.anno===year).map(v=>[v.chiave,v]));
      scheduleScan();observer=new MutationObserver(scheduleScan);observer.observe(main,{childList:true,subtree:true});
    }).catch(e=>console.warn('ProblemiSSSUP statistiche convenzionali:',e.message));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
