"""Contrôle du collage hebdomadaire et mensuel sans publication externe."""
import os
from datetime import datetime, timezone
from pathlib import Path
from local_site import serve_local_site
from playwright.sync_api import expect, sync_playwright

SOURCE = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
WEEK = ["État-major", "Population et situation territoriale", "Les unités militaires",
        "La Relève – Top 9,5", "Le temple des combattants"]
MONTH = ["L’Obus d’Or", "Les combattants du mois – Top 70"]


def fragment(start, end):
    pos = SOURCE.index(start)
    return SOURCE[pos:SOURCE.index(end, pos)]


# Réutiliser la construction des aperçus du site, sans appeler les services distants.
fixtures = """
window.prepareTest = async (monthly, images) => {
  const week = '2026-12-21', releve = [{}];
  const panels = [[document.createElement('canvas'), 'Population et situation territoriale']];
  if (monthly) {
    const originalPost=postToWorker, originalRender=renderMonthlyTop70;
    const month='2026-12', token='test-token', uploads=[];
    monthInput.value=month;monthlyToken.value=token;
    renderMonthlyTop70=async()=>{const c=$('monthlyCanvas');c.width=1440;c.height=2624;c.hidden=false;return '';};
    const run=async(fail=false,missing=false)=>{
      uploads.length=0;obusArchives.clear();
      postToWorker=async body=>{
        if(body.action==='monthlyTop70')return {month,final:true,complete:true};
        if(body.action==='monthlyFinal')return missing?null:{month,day:'2026-12-31',final:true,complete:true,rows:[{rank:1,username:'Champion test'}]};
        if(body.action!=='publishMonthlyBanner'||body.month!==month||body.token!==token||body.rankingSize!==70)throw Error('Requête inattendue');
        const png=atob(body.image),dim=i=>[0,1,2,3].reduce((n,j)=>n*256+png.charCodeAt(i+j),0);
        const index=uploads.length;uploads.push([dim(16),dim(20)]);
        if(fail&&index===1)throw Error('ImgBB indisponible');
        return {url:images[index]};
      };
      await runMonthly(true);
    };
    try{
      await run(false,true);
      if(uploads.length||!$('monthlyCopy').disabled||!$('monthlyStatus').textContent.includes('Obus d’Or indisponible'))throw Error('Obus absent non signalé');
      await run(true);
      if(uploads.length!==2||!$('monthlyCopy').disabled||!$('monthlyArticleText').hidden)throw Error('Article incomplet copiable');
      await run();
      if(JSON.stringify(uploads)!=='[[1122,1402],[1440,2624]]'||$('monthlyCopy').disabled)throw Error('Images mensuelles non hébergées');
    }finally{postToWorker=originalPost;renderMonthlyTop70=originalRender;}
  } else {
""" + fragment("const banners=[[canvas,'État-major']", "for(const [target,label] of banners)") + """
""" + fragment("$('articleText').replaceChildren(...weeklyImages(banners,images));imageLinks('articleText',banners,week", "const missing=[]") + """
  }
};
"""
fixtures += """
window.checkMonthlyEvolution = () => {
  const id = n => String(n).padStart(24,'0');
  const previous = Array.from({length:80},(_,i)=>({user:id(i+1),rank:i+1,playerLevel:i===3?47:i===0?50:i===2?52:i===79?45:49,value:i===3?250000:i===2?2250000:i===79?500000:i===1?null:1000000,approximate:i===3}));
  const archive = {month:'2026-12',day:'2026-12-31',complete:true,final:true,rows:previous};
  const valid = monthlyPreviousRows(archive,'2027-01');
  if(valid.length!==80 || monthlyPreviousRows({...archive,complete:false},'2027-01').length ||
     monthlyPreviousRows({...archive,day:'2026-12-30'},'2027-01').length ||
     monthlyPreviousRows({...archive,rows:[...previous,previous[0]]},'2027-01').length ||
     monthlyPreviousRows(archive,'2026-12').length)throw Error('Archive mensuelle incorrectement validée');
  const ids = [4,1,3,81,80,...Array.from({length:65},(_,i)=>i+100)];
  const rows = ids.map((n,i)=>({user:id(n),rank:i+1,rankFR:i+1,name:'Joueur '+n,value:1000000,playerLevel:50,approximate:i===4,trophies:[0,0,0]}));
  const canvas = $('monthlyCanvas'), context=canvas.getContext('2d'), original=context.fillText;
  const draw = (month,prior) => {
    const calls=[];
    context.fillText=function(t,x,y,...rest){
      calls.push({text:String(t),x,y,color:this.fillStyle,align:this.textAlign,width:Math.min(this.measureText(String(t)).width,rest[0]??Infinity)});
      return original.call(this,t,x,y,...rest);
    };
    try { drawRanking(canvas,rows,prior,false,new Date(month+'-01T00:00:00Z'),null,false,{month,day:month+'-31',final:true}); }
    finally { context.fillText=original; }
    return calls;
  };
  const jan=draw('2027-01',valid), missing=draw('2027-01',[]), dec=draw('2026-12',valid);
  const marker=(calls,text,color,x,y)=>calls.some(c=>c.text===text&&c.color===color&&c.x===x&&c.y===y);
  if(!marker(jan,'+3','#70dc9c',51,103) || !marker(jan,'-1','#ff858d',51,135) ||
     !marker(jan,'=','#aab7c7',51,167) || !marker(jan,'N','#aab7c7',33,209) ||
     !marker(jan,'+75','#70dc9c',33,241))throw Error('Évolutions incorrectes');
  for(const [rank,delta,y,anchor,limit] of [['1','+3',103,45,85],['2','-1',135,45,85],['3','=',167,45,85],['4','N',209,30,58.5],['5','+75',241,30,58.5]]){
    const r=jan.find(c=>c.text===rank&&c.y===y&&c.x===anchor), d=jan.find(c=>c.text===delta&&c.y===y&&c.x>anchor);
    if(!r||!d||r.align!=='right'||d.align!=='left'||d.x+d.width>limit)throw Error('Évolution non alignée ou chevauchement');
  }
  for(const [delta,color,x,y] of [['+3','#70dc9c',312,103],['=','#aab7c7',312,135],['-2','#ff858d',312,167],['—','#aab7c7',207,209],['+5','#70dc9c',207,241]]){
    const d=jan.find(c=>c.text===delta&&c.color===color&&c.x===x&&c.y===y);
    const top=x===312, r=jan.find(c=>c.text==='50'&&c.x===(top?307:204)&&c.y===y);
    if(!d||!r||d.align!=='left'||r.align!=='right'||d.x+d.width>(top?338:225))throw Error('Évolutions de niveau incorrectes ou chevauchées');
    if(dec.some(c=>c.x===x&&c.y===y&&c.text===delta)||missing.some(c=>c.x===x&&c.y===y&&c.text===delta))throw Error('Évolution de niveau sans archive');
  }
  for(const [delta,color,x,y] of [['+0,75M*','#70dc9c',537,111],['=','#aab7c7',537,143],['-1,25M','#ff858d',537,175],['—','#aab7c7',255,217],['+0,50M*','#70dc9c',255,249]]){
    const d=jan.find(c=>c.text===delta&&c.color===color&&c.x===x&&c.y===y);
    const v=jan.find(c=>c.text.startsWith('1,00M')&&c.x===x&&c.y===y-14);
    if(!d||!v||d.align!=='center'||v.align!=='center'||d.width>(x===537?100:60))throw Error('Évolutions de dégâts incorrectes ou chevauchées');
    if(dec.some(c=>c.x===x&&c.y===y&&c.text===delta)||missing.some(c=>c.x===x&&c.y===y&&c.text===delta))throw Error('Évolution de dégâts sans archive');
  }
  if(!jan.some(c=>c.text.includes('Dégâts ou évolution estimés'))||!jan.some(c=>c.text.includes('rang, niveau et dégâts')))throw Error('Légende dégâts manquante');
  if(dec.some(c=>['+3','-1','+75','N'].includes(c.text)) ||
     missing.some(c=>['+3','-1','+75','N'].includes(c.text)) ||
     !missing.some(c=>c.text.includes('Évolution indisponible')) ||
     !jan.some(c=>c.text.includes('N : nouveau')) ||
     !jan.some(c=>c.text.includes('joueurs naturalisés')))throw Error('Légendes ou absence de comparaison incorrectes');
  if(canvas.width!==1440||canvas.height!==2624)throw Error('Dimensions mensuelles modifiées');
  return true;
};
"""
fixtures += """
window.checkWeeklyArchive = async () => {
  const post=postToWorker, draw=drawArchivedRankings, national=drawNational, confirmBefore=window.confirm, originalLoader=loadWeeklyOriginals;
  const week='2026-12-21', token='test-token', calls=[];
  let stored=null, uploads=0, generation=0, fail=false;
  const banners=['État-major','Les unités militaires','La Relève – Top 9,5','Le temple des combattants'];
  async function checkDownloadName(){
    const anchorClick=HTMLAnchorElement.prototype.click;
    let filename=null;
    HTMLAnchorElement.prototype.click=function(){filename=this.download;};
    try{
      const save=Array.from($('articleTextLinks').querySelectorAll('button')).find(b=>b.textContent==='Télécharger l’article en un seul PNG');
      if(!save)throw Error('Téléchargement absent');
      await save.onclick();
      if(filename!=='JournalWE-S52-2026.png')throw Error('Nom PNG incorrect : '+filename);
    }finally{HTMLAnchorElement.prototype.click=anchorClick;}
  }
  if(weeklyArticleFilename('2026-12-28')!=='JournalWE-S53-2026.png'||
     weeklyArticleFilename('2027-01-04')!=='JournalWE-S01-2027.png'||
     weeklyArticleFilename('2024-12-30')!=='JournalWE-S01-2025.png')throw Error('Numéro de semaine ISO incorrect');
  try{
    window.confirm=()=>true;
    $('publishToken').value=token;
    selectEdition(week,false,false);
    drawArchivedRankings=async()=>{
      ++generation;
      for(const id of ['unitsCanvas','playersCanvas','releveCanvas']){
        const c=$(id);c.width=800;c.height=200;c.hidden=false;
      }
      return [{league:{},name:'Test'}];
    };
    drawNational=async()=>{canvas.width=800;canvas.height=200;};
    postToWorker=async body=>{
      calls.push(body.action);
      if(body.action==='archiveStatus')return {week,checks:[{label:'Test',state:'ok'}],preparedAt:'2026-12-28T00:00:00Z'};
      if(body.weekStart!==week)throw Error('Mauvaise semaine');
      if(body.action==='weeklyArticleArchive')return {article:stored};
      if(body.action==='articleWeek')return {players:[],units:[],previousNational:{},national:{},citizens:null};
      if(body.action==='publishBanner'){
        ++uploads;
        if(fail&&uploads%4===2)throw Error('ImgBB en panne');
        return {url:'https://i.ibb.co/test/image-'+uploads+'.png',hash:String(uploads).padStart(64,'0')};
      }
      if(body.action==='weeklyArticleSave'){
        if(body.banners.length!==4||body.banners.some((b,i)=>b.label!==banners[i]))throw Error('Rubriques incorrectes');
        if(stored&&!body.regenerate)throw Error('Remplacement non demandé');
        stored={week,banners:body.banners,status:body.status};
        return {article:stored};
      }
      throw Error('Action inattendue '+body.action);
    };
    await runWeeklyArticle(false);
    if(!stored||generation!==1||uploads!==4||$('articleCopy').disabled)throw Error('Première génération non archivée');
    await checkDownloadName();
    const first=stored;
    calls.length=0;
    await runWeeklyArticle(false);
    if(JSON.stringify(calls)!=='["weeklyArticleArchive"]'||generation!==1||uploads!==4||$('articleCopy').disabled||!$('articleStatus').textContent.includes('sans nouvel hébergement'))throw Error('Archive non réutilisée directement');
    if(JSON.stringify(Array.from($('articleText').querySelectorAll('img'),img=>img.src))!==JSON.stringify(first.banners.map(b=>b.url)))throw Error('Liens historiques modifiés');
    if(!$('articleTextLinks').querySelector('button[data-warera-tag-copy]')||!$('articleTextLinks').textContent.includes('Télécharger l’article en un seul PNG'))throw Error('Liens et téléchargement absents');
    loadWeeklyOriginals=async archive=>archive.banners.map(()=>{const c=document.createElement('canvas');c.width=800;c.height=200;return c;});
    await checkDownloadName();
    fail=true;
    await runWeeklyArticle(true);
    if(stored!==first||!$('articleCopy').disabled)throw Error('Une régénération échouée a remplacé l’archive');
    fail=false;
    await runWeeklyArticle(true);
    if(stored===first||generation!==3||$('articleCopy').disabled)throw Error('Régénération réussie non enregistrée');
    selectEdition(currentEdition(),true,false);
    if(!$('articleRegenerate').disabled||!$('articleRun').disabled||!$('articleCopy').disabled)throw Error('Article de semaine courante activé');
  }finally{postToWorker=post;drawArchivedRankings=draw;drawNational=national;window.confirm=confirmBefore;loadWeeklyOriginals=originalLoader;}
  return true;
};
"""
fixtures += """
window.checkLevelHistogram = async () => {
  const values = Array.from({length:14},(_,i)=>i);
  const total=values.reduce((a,b)=>a+b,0);
  const data={total,delta:0,histogram:values.map((count,i)=>({min:i*5+1,max:i*5+5,count,percent:100*count/total,delta:i-6}))};
  const c=$('pyramidCanvas'),calls=[],proto=CanvasRenderingContext2D.prototype,original=proto.fillText;
  proto.fillText=function(text,x,y,...rest){if(this.canvas===c)calls.push({text:String(text),x,y,font:this.font,align:this.textAlign,color:this.fillStyle});return original.call(this,text,x,y,...rest);};
  try{
    drawPyramid(data);
    if(c.width!==1920||c.height!==800||c.hidden||c.dataset.layout!=='histogram')throw Error('Histogramme non rendu');
    if(!calls.some(v=>v.text==='RÉPARTITION DES NIVEAUX'&&v.x===22&&v.y===25&&v.align==='left'&&v.font.includes('24px')&&!v.font.includes('italic'))||!calls.some(v=>v.text===total+' citoyens français'&&v.x>800&&v.y===25&&v.align==='right'&&v.font.includes('24px')))throw Error('En-tête de répartition mal aligné');
    if(calls.some(v=>v.text.includes('Évolution des effectifs par rapport à la semaine précédente')))throw Error('Ancienne légende non supprimée');
    const labelsOf=()=>calls.filter(v=>v.y===301.5);
    const checkRange=(labels,i,min,max,separator='-')=>{
      const [a,d,b]=labels.slice(i*3,i*3+3);
      if(!a||!d||!b||a.text!==String(min)||d.text!==separator||b.text!==String(max)||!a.font.includes('bold')||d.font.includes('bold')||!b.font.includes('bold')||!(a.x<d.x&&d.x<b.x))throw Error('Tranche ou graisse du tiret incorrecte');
    };
    for(let i=0;i<14;i++){
      checkRange(labelsOf(),i,i*5+1,i*5+5);
      if(!calls.some(v=>v.text===(100*values[i]/total).toFixed(1).replace('.',',')+'%'&&v.y===320))throw Error('Pourcentage manquant');
    }
    const detailedRanges=[...Array.from({length:11},(_,i)=>[i*5+1,i*5+5]),...Array.from({length:7},(_,i)=>[56+i*2,57+i*2]),[70,70]];
    calls.length=0;
    drawPyramid({total:19,delta:0,histogramDetailed:detailedRanges.map(([min,max])=>({min,max,count:1,percent:100/19,delta:0}))});
    const labels=labelsOf();
    if(labels.length!==55||labels.at(-1).text!=='★70')throw Error('Tranches fines incorrectes');
    for(let i=0;i<18;i++)checkRange(labels,i,...detailedRanges[i]);
    const dashAt=i=>labels[i*3+1].x;
    if(dashAt(13)-dashAt(12)>=dashAt(3)-dashAt(2))throw Error('Tranches supérieures pas assez fines');
    calls.length=0;
    drawPyramid({total:19,delta:0,levelStats:{mean:42.34,median:45.5,meanDelta:0.8,medianDelta:-0.5},histogramDetailed:detailedRanges.map(([min,max],i)=>({min,max,count:1,percent:100/19,delta:0,progressed:i===0?2:0,inactive:i===1?1:0})),movements:{arrivals:[{username:'Arrivant',origin:'si'}],departures:[{username:'Partant',country:'ie'}],inactive:[{username:'Inactif'}],unresolved:0}});
    if(!calls.some(v=>v.text==='NIVEAU MOYEN'&&v.x===22&&v.y===45)||!calls.some(v=>v.text==='42,3'&&v.y===45)||!calls.some(v=>v.text==='+0,8'&&v.y===45)||!calls.some(v=>v.text==='NIVEAU MÉDIAN'&&v.x===22&&v.y===62)||!calls.some(v=>v.text==='45,5'&&v.y===62)||!calls.some(v=>v.text==='-0,5'&&v.y===62))throw Error('Statistiques de niveau ou évolutions incorrectes');
    if(!calls.some(v=>v.text==='★70'&&v.y===291.5)||!calls.some(v=>v.text==='Arrivant'&&v.y<82&&v.x>800)||!calls.some(v=>v.text==='Partant')||!calls.some(v=>v.text==='Inactif')||!calls.some(v=>v.text==='Devenu inactif (7j)')||!calls.some(v=>v.text==='2'&&v.y===346))throw Error('Mouvements ou position des libellés incorrects');
    calls.length=0;
    const tallAt=i=>({total:80,delta:0,levelStats:{mean:42.3,median:45,meanDelta:0.8,medianDelta:1},histogramDetailed:detailedRanges.map(([min,max],j)=>({min,max,count:i===j?80:0,percent:i===j?100:0,delta:0}))});
    drawPyramid(tallAt(9));
    if(!calls.some(v=>v.text==='80'&&v.y<=75))throw Error('Histogramme trop bas dans la zone libre');
    calls.length=0;drawPyramid(tallAt(0));
    if(!calls.some(v=>v.text==='80'&&v.y>=78))throw Error('Barre ou effectif en conflit avec les statistiques');
    const overlayMoves={arrivals:[{username:'Arrivant',origin:'si'}],departures:[{username:'Partant A',country:'ie'},{username:'Partant B',country:'ie'}],inactive:[{username:'Inactif'}],unresolved:0};
    calls.length=0;drawPyramid({...tallAt(9),movements:overlayMoves});
    if(!calls.some(v=>v.text==='80'&&v.y<=75)||calls.findIndex(v=>v.text==='Inactif')<=calls.findIndex(v=>v.text==='80'))throw Error('La liste des mouvements abaisse les barres hors de sa zone ou reste sous le graphique');
    calls.length=0;drawPyramid({...tallAt(18),movements:overlayMoves});
    if(!calls.some(v=>v.text==='80'&&v.y>=102))throw Error('Une barre haute masque les mouvements');
    calls.length=0;
    drawPyramid({...tallAt(9),previewMovements:true});
    if(calls.filter(v=>v.y===346&&v.text==='—').length!==38||calls.filter(v=>v.y===346&&v.text!=='—').length!==0||!calls.some(v=>v.text==='★70'&&v.y===291.5)||!calls.some(v=>v.text==='Passage à la tranche supérieure')||!calls.some(v=>v.text==='Devenu inactif (7j)')||!calls.some(v=>v.text==='Naturalisation')||!calls.some(v=>v.text==='Départ'))throw Error('Aperçu incomplet ou chiffres de mouvements fictifs');
    const expandedRanges=[...Array.from({length:10},(_,i)=>[i*5+1,i*5+5]),...Array.from({length:9},(_,i)=>[51+i*2,52+i*2]),[69,69],[70,70]];
    calls.length=0;
    await drawPyramidWithMovements({total:21,delta:0,levelStats:{mean:40.3,median:48,meanDelta:0.1,medianDelta:-1},histogramDetailed:expandedRanges.map(([min,max])=>({min,max,count:1,percent:100/21,delta:0})),previewMovements:true});
    const title=calls.find(v=>v.text==='RÉPARTITION DES NIVEAUX'),mean=calls.find(v=>v.text==='NIVEAU MOYEN'),median=calls.find(v=>v.text==='NIVEAU MÉDIAN');
    if(!title?.font.includes('JournalWE Header')||!title.font.includes('italic')||!mean||!median||mean.y!==median.y||median.x<=mean.x||!calls.some(v=>v.text==='21'&&v.y===23&&v.color==='#70d6ff'))throw Error('En-tête stylisé incorrect');
    if([...document.fonts].filter(f=>f.family.includes('JournalWE Header')&&f.status==='loaded').length!==2)throw Error('Police JournalWE non chargée');
    const expandedLabels=calls.filter(v=>v.y===291.5);
    if(expandedLabels.length!==59||expandedLabels.at(-2).text!=='69'||expandedLabels.at(-1).text!=='★70')throw Error('Nouvelles tranches fines ou niveaux 69 et 70 incorrects');
    for(let i=0;i<19;i++)checkRange(expandedLabels,i,...expandedRanges[i],i<10?'-':'·');
    if(calls.filter(v=>v.y===346&&v.text==='—').length!==42)throw Error('Mouvements des 21 tranches incorrects');
    const percentages=calls.filter(v=>v.y===310);
    if(percentages.length!==42)throw Error('Pourcentages des 21 tranches incomplets');
    for(let i=0;i<42;i+=2){
      const [number,symbol]=percentages.slice(i,i+2);
      const size=v=>Number(v.font.match(/(\\d+)px/)[1]);
      if(number.text!=='4,8'||symbol.text!=='%'||symbol.x<=number.x||size(number)-size(symbol)!==1)throw Error('Symbole % mal dimensionné');
    }
    const ranges=[[1,9],[10,19],[20,29],[30,39],[40,49],[50,59],[60,69],[70,70]];
    drawPyramid({total:8,delta:null,bands:ranges.map(([min,max])=>({min,max,count:1,percent:12.5,delta:null}))});
    if(c.width!==1440||c.height!==1200||c.dataset.layout!=='legacy')throw Error('Ancienne pyramide incompatible');
  }finally{proto.fillText=original;c.hidden=true;}
  return true;
};
"""

html = SOURCE.replace("  function articleImage(", fixtures + "  function articleImage(", 1)


def check(page, button, status, labels):
    urls = [f"https://images.invalid/{button}-{i}.png" for i in range(len(labels))]
    page.evaluate("args => window.prepareTest(...args)", [labels == MONTH, urls])
    field = "monthlyArticleText" if labels == MONTH else "articleText"
    images = page.locator("#" + field + " img")
    actual = images.evaluate_all(
        "imgs => imgs.map(i => [i.src, i.alt, i.className, i.style.maxWidth])")
    assert actual == [[u, label, 'tiptap-image', '100%'] for u, label in zip(urls, labels)], actual
    # Chaque ligne propose toujours le lien brut et la balise exacte de cette seule image.
    tags = page.locator("#" + field + "Links button[data-warera-tag-copy]")
    assert tags.count() == len(urls)
    for i, url in enumerate(urls):
        tag = tags.nth(i)
        raw = tag.locator("..").locator("button").first
        assert raw.inner_text() == "Copier l’URL"
        expected_tag = f"![]({url})"
        raw.click()
        expect(raw).to_have_text("URL copiée")
        assert page.evaluate("navigator.clipboard.readText()") == url
        tag.click()
        expect(tag).to_have_text("Balise copiée")
        assert page.evaluate("navigator.clipboard.readText()") == expected_tag
    # Sélection manuelle si la copie de la balise individuelle échoue.
    first_tag = tags.first
    page.evaluate("""() => Object.defineProperty(navigator.clipboard, 'writeText',
        {configurable:true, value:async()=>{throw Error('Copie refusée')}})""")
    try:
        first_tag.click()
        expect(first_tag).to_have_text("Copie la balise sélectionnée")
        fallback_tag = first_tag.locator("..").locator("input[data-warera-tag-fallback]")
        expect(fallback_tag).to_be_visible()
        assert fallback_tag.input_value() == f"![]({urls[0]})"
        assert fallback_tag.evaluate("""el => el.readOnly && document.activeElement === el
            && el.selectionStart === 0 && el.selectionEnd === el.value.length""")
        page.keyboard.press("Control+c")
        assert page.evaluate("navigator.clipboard.readText()") == f"![]({urls[0]})"
    finally:
        page.evaluate("delete navigator.clipboard.writeText")
    first_tag.click()
    expect(first_tag).to_have_text("Balise copiée")
    expect(fallback_tag).to_be_hidden()
    # Syntaxe native extraite de WarEra et validée sous Firefox le 28/12/2026.
    expected = "".join(f"![]({url})" for url in urls)
    page.locator("#" + button).click()
    page.wait_for_function("id => document.getElementById(id).textContent.includes('Images copiées')",
                           arg=status, timeout=5000)
    assert page.evaluate("navigator.clipboard.readText()") == expected, button
    assert page.locator("#" + button).inner_text() == ("Article Copié" if button == "articleCopy" else "Copier l’article mensuel")
    types = page.evaluate("async () => (await navigator.clipboard.read()).map(i => i.types)")
    assert len(types) == 1 and set(types[0]) == {'text/plain'}, types
    page.evaluate("""() => {
      const area = document.createElement('textarea');
      area.id = 'paste';
      document.body.prepend(area);
      area.focus();
    }""")
    page.keyboard.press("Control+v")
    pasted = page.locator("#paste")
    assert pasted.input_value() == expected, "Balises manquantes, incorrectes ou désordonnées"
    pasted.evaluate("el => el.remove()")
    page.evaluate("""() => Object.defineProperty(navigator.clipboard, 'writeText',
        {configurable:true, value:async()=>{throw Error('Copie refusée')}})""")
    try:
        page.locator("#" + button).click()
        fallback = page.locator("#" + field + " textarea[data-warera-copy]")
        fallback.wait_for(state="visible")
        assert fallback.input_value() == expected
        assert fallback.evaluate("""el => el.readOnly && document.activeElement === el
            && el.selectionStart === 0 && el.selectionEnd === el.value.length""")
        assert "Balises WarEra sélectionnées" in page.locator("#" + status).inner_text()
        if button == "articleCopy":
            assert page.locator("#" + button).inner_text() == "Copier l’article complet"
        # Vérifier que la copie manuelle de secours transporte les mêmes balises.
        page.keyboard.press("Control+c")
        assert page.evaluate("navigator.clipboard.readText()") == expected
    finally:
        page.evaluate("delete navigator.clipboard.writeText")
    page.locator("#" + button).click()
    page.wait_for_function("id => document.getElementById(id).textContent.includes('Images copiées')",
                           arg=status, timeout=5000)
    assert page.locator("#" + field + " textarea[data-warera-copy]").count() == 0
    assert page.evaluate("navigator.clipboard.readText()") == expected
    if button == "articleCopy":
        assert page.locator("#" + button).inner_text() == "Article Copié"
        page.locator("#weekCurrent").click()
        assert page.locator("#" + button).is_disabled()
        assert page.locator("#" + button).inner_text() == "Copier l’article complet"
    print(button, "OK", len(labels), "image(s), Markdown exact et secours")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(permissions=["clipboard-read", "clipboard-write"])
    page.route("**/*", lambda route: serve_local_site(route, html))
    page.clock.set_fixed_time(datetime(2027, 1, 1, 12, tzinfo=timezone.utc))
    page.goto("https://localhost/", wait_until="domcontentloaded")
    reminder = page.locator("#articleCopy + span #articleCopySyntax")
    assert reminder.is_visible() and reminder.inner_text() == "![](URL)"
    check(page, "articleCopy", "articleStatus", WEEK)
    check(page, "monthlyCopy", "monthlyStatus", MONTH)
    assert page.evaluate("window.checkMonthlyEvolution()")
    print("Évolution mensuelle : rangs, couleurs, archives et légendes OK")
    assert page.evaluate("window.checkWeeklyArchive()")
    print("Archive hebdomadaire : première génération, réutilisation et régénération OK")
    assert page.evaluate("window.checkLevelHistogram()")
    print("Histogramme : 14 tranches et ancien format OK")
    browser.close()
