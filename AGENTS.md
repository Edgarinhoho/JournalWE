# JournalWE

## Copie des articles WarEra

Avant de toucher à la génération ou à la copie des articles hebdomadaires et mensuels, lire [WARERA.md](WARERA.md). Ne changer le mécanisme de copie que sur demande explicite de l’utilisateur.

- Conserver le format Tiptap du 21 décembre 2026, validé en jeu le 27 décembre avec les images hebdomadaires. Les deux boutons doivent partager `articleImage` et `copyArticle`.
- Copier les images `<img class="tiptap-image">` en `text/html` et leurs URL directes en `text/plain`, une par ligne. Ne jamais remplacer cette copie par du Markdown, du HTML en texte brut ou des URL seules.
- Garder la Relève avant le Top 20, le titre hebdomadaire séparé et le Top 70 dans l’article mensuel.
- Conserver la sélection manuelle de secours si le navigateur refuse la copie.
- Exécuter `python tests/warera.py` avant de publier une modification du générateur. Corriger toute régression sans affaiblir les contrôles.
