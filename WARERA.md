# Copier les articles de JournalWE dans WarEra

Après génération, utiliser **Copier l’article complet** ou **Copier l’article mensuel**, puis coller normalement dans le corps du brouillon avec Ctrl+V ou ⌘V. Le collage sans mise en forme donne uniquement les liens. Si la copie est refusée, les images sont sélectionnées. Faire Ctrl+C ou ⌘C avant de coller.

## Format validé le 27 décembre 2026

Le test en jeu portait sur les cinq images de la semaine 51. Les deux boutons utilisent depuis la même fonction de copie. Le navigateur transmet un seul `ClipboardItem` contenant simultanément les deux formats suivants.

- `text/html` contient les images de l’aperçu dans l’ordre, avec leur URL directe HTTPS, le libellé dans `alt`, la classe `tiptap-image` et une largeur maximale de 100 %.
- `text/plain` contient uniquement les URL séparées par un saut de ligne.

**Hebdomadaire** — État-major → Population et situation territoriale → Unités militaires → La Relève → Top 20 des combattants. Le titre a son propre bouton. Vérifier les alertes d’archives si une rubrique manque.

**Mensuel** — Une image « Les combattants du mois – Top 70 ».

## Retrouver la version de référence

- [4dc97e6](https://github.com/Edgarinhoho/JournalWE/commit/4dc97e6) — copie Tiptap originale du 21 décembre.
- [b9eb58a](https://github.com/Edgarinhoho/JournalWE/commit/b9eb58a) — rétablissement hebdomadaire avec la Relève avant le Top 20.
- [b9c45fb](https://github.com/Edgarinhoho/JournalWE/commit/b9c45fb) — les deux boutons réunis. Utiliser cette version pour comparer avec `git diff b9c45fb -- index.html` et restaurer uniquement les fonctions concernées.

## Code exact des deux boutons dans index.html

```js
  function articleImage(url,label){
    const img=document.createElement('img');
    img.src=url;
    img.alt=label;
    img.className='tiptap-image';
    img.style.maxWidth='100%';
    return img;
  }

  async function copyArticle(preview,status){
    const urls=Array.from(preview.querySelectorAll('img'),img=>img.src).join('\n');
    try{
      await navigator.clipboard.write([new ClipboardItem({
        'text/html':new Blob([preview.innerHTML],{type:'text/html'}),
        'text/plain':new Blob([urls],{type:'text/plain'})
      })]);
      setStatus(status,'Images copiées. Colle-les directement dans l’éditeur WarEra (Ctrl+V ou ⌘V).');
    }catch{
      const range=document.createRange();
      range.selectNodeContents(preview);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus(status,'Images sélectionnées. Copie-les avec Ctrl+C ou ⌘C, puis colle-les dans WarEra.');
    }
  }

  $('monthlyCopy').addEventListener('click',()=>copyArticle($('monthlyArticleText'),'monthlyStatus'));
  $('articleCopy').addEventListener('click',()=>copyArticle($('articleText'),'articleStatus'));
```

## Vérification automatique

[Le test](tests/warera.py) utilise Chromium avec des données fictives, sans accès à WarEra, ImgBB ou aux archives. Il vérifie les deux formats du presse-papiers, le collage dans un éditeur HTML, l’ordre des images et la sélection de secours. Il ne valide pas les futures évolutions de l’éditeur du jeu.

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
python tests/warera.py
```

[GitHub Actions](.github/workflows/warera.yml) exécute ce contrôle à chaque envoi et demande de fusion. En cas d’échec, consulter le journal du test. Le contrôle seul ne bloque pas la publication GitHub Pages.
