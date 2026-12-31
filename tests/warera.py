"""Contrôle du collage hebdomadaire et mensuel sans publication externe."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

SOURCE = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
WEEK = ["État-major", "Population et situation territoriale", "Les unités militaires",
        "La Relève – Top 9,5", "Le temple des combattants"]
MONTH = ["Les combattants du mois – Top 70"]


def fragment(start, end):
    pos = SOURCE.index(start)
    return SOURCE[pos:SOURCE.index(end, pos)]


# Réutiliser la construction des aperçus du site, sans appeler les services distants.
fixtures = """
window.prepareTest = (monthly, images) => {
  const result = {url: images[0]}, week = '2026-12-21', releve = [{}];
  const panels = [[document.createElement('canvas'), 'Population et situation territoriale']];
  if (monthly) {
""" + fragment("$('monthlyArticleText').replaceChildren", "setStatus('monthlyStatus'") + """
  } else {
""" + fragment("const banners=[[canvas,'État-major']", "for(const [target,label] of banners)") + """
""" + fragment("$('articleText').replaceChildren", "const missing=[]") + """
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
  const logo=document.createElement('canvas');logo.width=logo.height=20;logo.close=()=>{};
  Object.assign(rows[3],{muName:'Le Virage',muBitmap:logo});
  Object.assign(rows[4],{muName:'Unité sans logo'});
  Object.assign(rows[37],{muName:'Une unité militaire avec un nom très long',muBitmap:logo});
  const canvas = $('monthlyCanvas'), context=canvas.getContext('2d'), original=context.fillText, originalImage=context.drawImage;
  const draw = (month,prior) => {
    const calls=[];
    context.fillText=function(t,x,y,...rest){
      calls.push({text:String(t),x,y,color:this.fillStyle,align:this.textAlign,width:Math.min(this.measureText(String(t)).width,rest[0]??Infinity)});
      return original.call(this,t,x,y,...rest);
    };
    context.drawImage=function(im,...args){
      const [x,y,w,h]=args;
      if(im===logo)calls.push({text:'UM logo',x,y,width:w,height:h});
      return originalImage.call(this,im,...args);
    };
    try { drawRanking(canvas,rows,prior,false,new Date(month+'-01T00:00:00Z'),null,false,{month,day:month+'-31',final:true}); }
    finally { context.fillText=original; context.drawImage=originalImage; }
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
  for(const [calls,shift,limit] of [[jan,16,169],[dec,0,179],[missing,0,179]]){
    for(const [index,colX] of [[3,10],[37,365]]){
      const p=rows[index], nx=colX+59+shift;
      const name=calls.find(c=>c.text===p.name&&c.x===nx&&c.y===203);
      const um=calls.find(c=>c.text===p.muName&&c.x===nx&&c.y===216);
      const logo=calls.find(c=>c.text==='UM logo'&&c.x>=nx&&c.x<colX+limit&&c.y===210.5);
      if(!name||!um||!logo||Math.abs(logo.x-(um.x+um.width+4))>0.01||logo.x+logo.width>colX+limit)throw Error('Alignement ou position du logo UM incorrects');
    }
    const nx=10+59+shift;
    if(!calls.some(c=>c.text===rows[4].muName&&c.x===nx&&c.y===248))throw Error('Alignement UM sans logo incorrect');
  }
  if(canvas.width!==1440||canvas.height!==2624)throw Error('Dimensions mensuelles modifiées');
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
    page.route("**/*", lambda route: route.fulfill(content_type="text/html", body=html)
               if route.request.url == "https://localhost/" else route.abort())
    page.goto("https://localhost/", wait_until="domcontentloaded")
    reminder = page.locator("#articleCopy + span #articleCopySyntax")
    assert reminder.is_visible() and reminder.inner_text() == "![](URL)"
    check(page, "articleCopy", "articleStatus", WEEK)
    check(page, "monthlyCopy", "monthlyStatus", MONTH)
    assert page.evaluate("window.checkMonthlyEvolution()")
    print("Évolution mensuelle : rangs, couleurs, archives et légendes OK")
    browser.close()
