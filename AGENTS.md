# JournalWE

## Copie des articles WarEra

Avant de toucher à la génération ou à la copie des articles hebdomadaires et mensuels, lire [WARERA.md](WARERA.md). Ne changer le mécanisme de copie que sur demande explicite de l’utilisateur.

- Conserver le format Markdown natif de Tiptap `![](URL_DIRECTE_HTTPS)` extrait de `editor.storage.markdown.getMarkdown()` dans WarEra et testé avec succès par l’utilisateur sous Firefox le 28 décembre 2026. Les deux boutons doivent partager `articleImage` et `copyArticle`.
- Copier exclusivement le texte `![](URL)` pour chaque image, dans l’ordre et sans séparateur (comme la sérialisation constatée dans WarEra), via `navigator.clipboard.writeText`. Les crochets restent vides. Ne pas remplacer par du HTML, des URL seules, du BBCode ou du texte alternatif. Les aperçus HTML restent inchangés.
- Conserver à côté de chaque bouton « Copier l’URL » un bouton « Copier la balise » qui utilise la même fonction `wareraImageTag` que la copie de l’article complet. Le bouton URL reste en texte brut.
- Afficher « Article Copié » sur le bouton hebdomadaire uniquement après une copie automatique réussie ; rétablir le libellé initial en cas d’échec, de nouvelle génération ou de changement de semaine.
- Garder visible à côté du bouton « Copier l’article complet » le rappel `![](URL)`, même avant la génération.
- Garder la Relève avant le Top 20, le titre hebdomadaire séparé et le Top 70 dans l’article mensuel.
- Conserver la sélection manuelle de secours des balises exactes si le navigateur refuse la copie.
- Exécuter `python tests/warera.py` avant de publier une modification du générateur. Corriger toute régression sans affaiblir les contrôles.

## Organisation du code et des illustrations

- `index.html` : interface, orchestration, API et autres rubriques; conserver la copie des articles ici tant que ses tests y injectent les fixtures.
- `js/level-histogram.js` : rendu de la répartition des niveaux et des mouvements; modifier ce fichier seul pour ses retouches visuelles, sans recharger les illustrations.
- `assets/national-art.js`, `assets/ranking-art.js`, `assets/obus-art.js` : grandes illustrations en data URI; ne pas lire ou réécrire ces fichiers pour une modification de code sans rapport avec le visuel correspondant.
- Les scripts sont locaux, chargés avant le script principal. Garder les données d'illustration et les formats d'image intacts; les tests utilisent les mêmes scripts en local.
- Pour une retouche de l'histogramme, privilégier la lecture du module et les tests ciblés, puis vérifier la suite de tests existante avant fusion.
