"""Contrôle du bandeau État-major (pourcentages, couleurs, alignement)."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

SOURCE = (Path(__file__).resolve().parents[1] / "index.html").read_text(encoding="utf-8")
html = SOURCE.replace("  async function drawNational(data, prior, date) {", """
  window.drawNationalFixture=async(data,prior)=>{
    await drawNational(data,prior,new Date('2026-12-21T00:00:00Z'));
    canvas.hidden=false;
  };
  async function drawNational(data, prior, date) {""", 1)
territory = {"coreControlled": 11, "coreTotal": 11, "conquered": 0}
def stats(damage, citizens, per_citizen):
    return {"metrics": {
        "weeklyCountryDamages": {"value": damage, "rank": 4},
        "countryActivePopulation": {"value": citizens, "rank": 5},
        "weeklyCountryDamagesPerCitizen": {"value": per_citizen, "rank": 6}},
        "territory": territory}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 1500, "height": 1000})
    page.add_init_script("""(() => {
      window.nationalText=[];
      const original=CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText=function(t,x,y,...rest){
        if(this.canvas.id==='nationalCanvas')window.nationalText.push({t,x,y,color:this.fillStyle,width:rest[0]??null});
        return original.call(this,t,x,y,...rest);
      };
    })();""")
    page.route("**/*", lambda route: route.fulfill(content_type="text/html", body=html)
               if route.request.url == "https://localhost/" else route.abort())
    page.goto("https://localhost/", wait_until="domcontentloaded")
    def deltas(current, prior):
        page.evaluate("async ([current,prior])=>{window.nationalText=[];await window.drawNationalFixture(current,prior)}",[current,prior])
        return page.evaluate("window.nationalText.filter(t=>t.y===209)")
    result=deltas(stats(1250000000,120,6000000),stats(1000000000,100,8000000))
    assert [(r["t"],r["color"],r["width"]) for r in result] == [
        ("+250 M (+25,0 %)", "#6cdb9b",164),
        ("+20","#6cdb9b",None),
        ("−2 M (−25,0 %)","#ff8088",164),
        ("=","#a2afc3",None)], result
    assert [r["x"] for r in result] == [215,416,616,810]
    if os.getenv("NATIONAL_PREVIEW"):
        page.locator("#nationalCanvas").screenshot(path=os.environ["NATIONAL_PREVIEW"])
    result=deltas(stats(100,100,100),stats(100,100,100))
    assert result[0]["t"]=="= (0,0 %)" and result[2]["t"]=="= (0,0 %)"
    assert result[1]["t"]=="=" and result[3]["t"]=="="
    result=deltas(stats(100,100,100),stats(0,0,0))
    assert result[0]["t"]=="+100" and result[2]["t"]=="+0 M",result
    result=deltas(stats(100,100,100),None)
    assert all(r["t"]=="—" for r in result),result
    browser.close()
    print("État-major : variations positives, négatives, nulles et données manquantes OK")
