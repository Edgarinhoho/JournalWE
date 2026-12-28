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
