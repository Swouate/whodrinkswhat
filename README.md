# La Tournée (WhoDrinksWhat)

Petite PWA pour noter la tournée de boissons en soirée et montrer la commande au barman.

- **Touche** une boisson : +1 (le chiffre apparaît dans le coin).
- **Double-touche rapide** : -1 (la première touche est annulée, donc le résultat net est bien -1).
- **Résumé** : la commande en très gros texte, l'écran reste allumé (si l'iPhone le permet).
- **Vider** : remet tous les compteurs à zéro (avec « Annuler » pendant 5 s).
- **✎** : mode édition. Toucher une boisson pour la modifier ou la supprimer, ◀ ▶ pour changer l'ordre, « ＋ » pour en créer une (nom, verre, couleur de la boisson, fond, mousse).

Tout est enregistré sur le téléphone (localStorage) et l'app marche hors-ligne (service worker).

## Mise en ligne sur GitHub Pages

1. Mettre ces fichiers à la racine d'un dépôt GitHub (branche `main`).
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. L'app est ensuite disponible sur `https://<utilisateur>.github.io/<dépôt>/`.

## Installer sur l'iPhone

Ouvrir l'adresse dans **Safari**, bouton **Partager** → **Sur l'écran d'accueil**.

## Mettre à jour

Après une modification, changer `CACHE = 'tournee-v1'` dans `sw.js` (v2, v3…) pour que les téléphones récupèrent la nouvelle version.
