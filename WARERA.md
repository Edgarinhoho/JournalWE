# Copier les articles de JournalWE dans WarEra

Après génération, utiliser **Copier l’article complet** ou **Copier l’article mensuel**, puis coller dans le corps du brouillon avec Ctrl+V ou ⌘V. Le bouton hebdomadaire indique **Article Copié** après une copie réussie et retrouve son libellé initial au changement de semaine ou lors d’une nouvelle génération. Si la copie automatique est refusée, les balises sont affichées et sélectionnées : faire Ctrl+C ou ⌘C avant de coller.

## Format de référence — validé sous Firefox le 28 décembre 2026

L’inspection F12 de [l’article S52](https://app.warera.io/article/6b30f0361150bafcc557769b) dans WarEra a donné deux représentations différentes :
- DOM / HTML : `<img class="tiptap-image" src="URL">` (représentation de l’image déjà intégrée).
- `editor.storage.markdown.getMarkdown()` : `![](URL)` (format textuel natif de Tiptap).

**La balise `![](https://i.ibb.co/C3frmdQv/journalwe-2026-12-21.png)` a été collée avec succès par l’utilisateur dans WarEra sous Firefox le 28 décembre.** Les crochets sont vides ; ne pas ajouter de description ou de titre. L’ancien mécanisme HTML + URL en texte brut a échoué et n’est plus la référence.

Plusieurs images sont concaténées dans l’ordre, sans séparateur, comme dans la sortie du sérialiseur de l’article S52 :

```text
![](https://i.ibb.co/C3frmdQv/journalwe-2026-12-21.png)![](https://i.ibb.co/0VBxpb0H/journalwe-2026-12-21.png)
```

Pour une seule rubrique, le bouton **Copier l’URL** conserve le lien brut. Le bouton adjacent **Copier la balise** copie exactement `![](URL)` pour cette seule image, dans l’hebdomadaire comme dans le mensuel. Les copies individuelles et complètes partagent `wareraImageTag` ; les deux boutons d’article partagent `copyArticle`. Le presse-papiers contient uniquement les balises en texte brut, via `navigator.clipboard.writeText`. Les aperçus HTML et liens de téléchargement sont indépendants et ne doivent pas être modifiés.

**Hebdomadaire** — État-major → Population et situation territoriale → Unités militaires → La Relève → Top 20 des combattants. Le titre a son propre bouton. Vérifier les alertes d’archives si une rubrique manque.

**Mensuel** — À partir de décembre 2026, « L’Obus d’Or » (toutes les faces du palmarès dans l’ordre), puis « Les combattants du mois – Top 70 ». Le bouton de copie n’est activé qu’une fois toutes les images hébergées.

## Code de référence (index.html)

```js
  // Format natif Tiptap (getMarkdown), validé dans WarEra sous Firefox le 28/12/2026.
  // Ne pas substituer du HTML, des URL seules ni des crochets contenant du texte.
  function wareraImageTag(url){return '![]('+url+')';}

  async function copyArticle(preview,status){
    const markdown=Array.from(preview.querySelectorAll('img'),img=>wareraImageTag(img.src)).join('');
    preview.querySelector('textarea[data-warera-copy]')?.remove();
    try{
      await navigator.clipboard.writeText(markdown);
      setStatus(status,'Images copiées au format WarEra. Colle-les directement dans l’éditeur (Ctrl+V ou ⌘V).');
      return true;
    }catch{
      const field=document.createElement('textarea');
      field.dataset.wareraCopy='';
      field.readOnly=true;
      field.rows=4;
      field.style.width='100%';
      field.setAttribute('aria-label','Balises Tiptap WarEra à copier');
      field.value=markdown;
      preview.prepend(field);
      field.focus();
      field.select();
      setStatus(status,'Balises WarEra sélectionnées. Copie-les avec Ctrl+C ou ⌘C, puis colle-les dans WarEra.');
      return false;
    }
  }

  $('monthlyCopy').addEventListener('click',()=>copyArticle($('monthlyArticleText'),'monthlyStatus'));
  $('articleCopy').addEventListener('click',async()=>{
    const button=$('articleCopy'),preview=$('articleText'),firstImage=preview.querySelector('img');
    button.textContent='Copier l’article complet';
    if(await copyArticle(preview,'articleStatus')&&!button.disabled&&preview.querySelector('img')===firstImage){
      button.textContent='Article Copié';
    }
  });
```

## Vérification automatique

[Le test](tests/warera.py) utilise Chromium avec des données fictives, sans accès à WarEra, ImgBB ou aux archives. Il vérifie l’aperçu intact, l’ordre des images, le texte exact du presse-papiers, l’absence de format HTML concurrent, le collage du texte et la sélection de secours. Il ne valide pas les futures évolutions de l’éditeur du jeu : la vérification en jeu reste indispensable.

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
python tests/warera.py
```

[GitHub Actions](.github/workflows/warera.yml) exécute ce contrôle à chaque envoi et demande de fusion. En cas d’échec, consulter le journal du test. Le contrôle seul ne bloque pas la publication GitHub Pages.

## Articles hebdomadaires archivés

« Générer l’article hebdomadaire » consulte d’abord l’index de publication par semaine dans le Worker. S’il existe, les liens d’origine sont affichés dans leur ordre, sans rendu ni envoi ImgBB. Les éditions antérieures sans index sont enregistrées lors de leur prochaine génération. « Régénérer l’article » reconstruit les visuels sur confirmation ; l’index précédent n’est remplacé qu’une fois toutes les images obtenues. Les PNG originaux restent conservés ; le téléchargement combiné d’un article archivé les charge à la demande. Les corrections manuelles S50 restent en place, comme auparavant sans téléchargement combiné. Le format de copie et le mensuel ne changent pas.
