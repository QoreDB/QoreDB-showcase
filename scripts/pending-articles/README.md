# Articles en attente de publication

Ces articles ont été générés automatiquement mais n'ont pas pu être publiés
faute d'accès au SANITY_TOKEN depuis le sandbox.

## Pour publier

```bash
cd ~/dev/perso/QoreDB-showcase

# Charger le token
SANITY_TOKEN=$(cat ~/.config/qoredb-blog/sanity-token)

# Publier l'article du 2026-04-15 (ER Diagram)
SANITY_TOKEN=$SANITY_TOKEN node scripts/pending-articles/2026-04-15-publish.js
```

Le script publie l'article ET upload l'image de couverture en une seule passe.

## Articles en attente

| Date       | Titre                                                        | Catégorie | Script                    |
|------------|--------------------------------------------------------------|-----------|---------------------------|
| 2026-04-15 | Le diagramme ER interactif : visualiser un schéma relationnel | Produit   | 2026-04-15-publish.js     |
| 2026-12-24 | La mémoire sémantique de QoreDB : un fichier versionné plutôt qu'un index côté serveur | Vision | 2026-12-24-publish.js |
| 2026-12-27 | Les points d'extension de cellule : cellActions et cellRenderers en WASM | Open Source | 2026-12-27-publish.js |

## Après publication

Une fois publié avec succès, le script créera `post-id.txt` avec l'ID du post.

Mets à jour manuellement le fichier `articles-tracker.json` :
- Retire le sujet de la `queue`
- Ajoute dans `published` : `{"slug": "diagramme-er-interactif-visualiser-schema-relationnel", "title": "Le diagramme ER interactif : visualiser un schéma relationnel", "category": "Produit", "publishedAt": "2026-04-15"}`

## 2026-12-24 (Vision)

Généré par la tâche planifiée du 2026-12-24. Non publié : le connecteur Sanity MCP
a refusé la connexion (ré-autorisation nécessaire) et le token local
`~/.config/qoredb-blog/sanity-token` n'est pas accessible depuis le sandbox.

Fichiers : `2026-12-24-body.json`, `2026-12-24-cover.png`, `2026-12-24-publish.js`.
Le script publie l'article puis uploade et rattache la couverture.

Après publication, ajouter dans `published` de `articles-tracker.json` :
`{"title": "La mémoire sémantique de QoreDB : un fichier versionné plutôt qu'un index côté serveur", "slug": "memoire-semantique-fichier-versionne-contexte-ia", "category": "Vision", "publishedAt": "2026-12-24", "sanityId": "<contenu de post-id.txt>"}`

Contenu LinkedIn déjà prêt :
`linkedin-posts/2026-12-24-memoire-semantique-fichier-versionne-contexte-ia.md`

## 2026-12-27 (Open Source)

Généré par la tâche planifiée du 2026-12-27. Non publié : le connecteur Sanity MCP
a refusé la connexion (ré-autorisation nécessaire) et le token local
`~/.config/qoredb-blog/sanity-token` n'est pas accessible depuis le sandbox
(seuls les dossiers `QoreDB` et `QoreDB-showcase` y sont montés).

Titre : Les points d'extension de cellule dans QoreDB : cellActions et cellRenderers en WASM

Fichiers : `2026-12-27-body.json`, `2026-12-27-cover.png`, `2026-12-27-publish.js`.
Le script publie l'article puis uploade et rattache la couverture.

```bash
cd ~/dev/perso/QoreDB-showcase
SANITY_TOKEN=$(cat ~/.config/qoredb-blog/sanity-token) node scripts/pending-articles/2026-12-27-publish.js
```

Après publication, ajouter dans `published` de `articles-tracker.json` :
`{"title": "Les points d'extension de cellule dans QoreDB : cellActions et cellRenderers en WASM", "slug": "points-extension-cellule-cellactions-cellrenderers-wasm", "category": "Open Source", "publishedAt": "2026-12-27", "sanityId": "<contenu de post-id.txt>"}`

Contenu LinkedIn déjà prêt :
`linkedin-posts/2026-12-27-points-extension-cellule-cellactions-cellrenderers-wasm.md`
