"""Contrôle du collage hebdomadaire et mensuel sans publication externe."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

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
html = SOURCE.replace("  function articleImage(", fixtures + "  function articleImage(", 1)


def check(page, button, status, labels):
    urls = [f"https://images.invalid/{button}-{i}.png" for i in range(len(labels))]
    page.evaluate("args => window.prepareTest(...args)", [labels == MONTH, urls])
    page.evaluate("id => document.getElementById(id).click()", button)
    page.wait_for_function("id => document.getElementById(id).textContent.includes('Images copiées')",
                           arg=status, timeout=5000)
    assert page.evaluate("navigator.clipboard.readText()") == "\n".join(urls), button
    types = page.evaluate("async () => (await navigator.clipboard.read()).map(i => i.types)")
    assert len(types) == 1 and {'text/html', 'text/plain'} <= set(types[0]), types
    page.evaluate("""() => {
      const area = document.createElement('div');
      area.contentEditable = 'true';
      area.id = 'paste';
      document.body.prepend(area);
      area.focus();
    }""")
    page.keyboard.press("Control+v")
    pasted = page.locator("#paste")
    assert pasted.text_content().strip() == "", "Texte parasite ou Markdown"
    actual = pasted.locator("img").evaluate_all(
        "imgs => imgs.map(i => [i.src, i.alt, i.className, i.style.maxWidth])")
    assert actual == [[u, label, 'tiptap-image', '100%'] for u, label in zip(urls, labels)], actual
    pasted.evaluate("el => el.remove()")
    fallback = page.evaluate("""async id => {
      const clipboard = navigator.clipboard;
      Object.defineProperty(clipboard, 'write', {configurable:true, value:async()=>{throw Error()}});
      try {
        document.getElementById(id).click();
        await new Promise(resolve => setTimeout(resolve, 0));
        const range = getSelection().getRangeAt(0);
        return Array.from(range.cloneContents().querySelectorAll('img'), img => img.src);
      } finally { delete clipboard.write; }
    }""", button)
    assert fallback == urls, fallback
    print(button, "OK", len(labels), "image(s)")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(permissions=["clipboard-read", "clipboard-write"])
    page.route("**/*", lambda route: route.fulfill(content_type="text/html", body=html)
               if route.request.url == "https://localhost/" else route.abort())
    page.goto("https://localhost/", wait_until="domcontentloaded")
    check(page, "articleCopy", "articleStatus", WEEK)
    check(page, "monthlyCopy", "monthlyStatus", MONTH)
    browser.close()
