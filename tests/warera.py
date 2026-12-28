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
    browser.close()
