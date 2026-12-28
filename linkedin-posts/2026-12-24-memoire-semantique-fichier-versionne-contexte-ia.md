# Post LinkedIn

Un modèle de langage à qui on demande du SQL voit le schéma, pas le métier.

Il ne sait pas qu'un abonnement actif, chez vous, c'est status = 'active' AND deleted_at IS NULL. Ni que total_cents stocke des centimes. Et une requête qui oublie le soft delete ne lève aucune erreur, elle renvoie juste des chiffres faux.

Dans QoreDB, j'ai mis ce savoir dans un fichier : .qoredb/context.json, versionné avec le dépôt. Annotations par table, règles de calcul, relations implicites que la base ne déclare pas.

Trois décisions derrière ce choix :

Les conventions de schéma (snake_case, suffixes *_at et *_id, montants en *_cents, colonnes deleted_at) sont détectées à chaud depuis le schéma réel, jamais écrites dans le fichier. Rien ne peut diverger.

L'injection est bornée à 2 400 caractères, en constante de code et pas en réglage. C'est la partie du prompt que l'utilisateur contrôle entièrement, donc celle qui pourrait grossir sans fin.

Les colonnes sensibles sortent en <redacted>, via la même fonction de détection que Time Travel et la rédaction des logs. Un seul détecteur pour tous les points de sortie.

J'aurais pu faire un index vectoriel alimenté en arrière-plan. Plus confortable à écrire, nettement plus difficile à vérifier. Un fichier JSON, ça se relit en pull request.

#QoreDB #OpenSource #Rust #DataEngineering #SQL #LLM

---

# Commentaire

Le détail du format, des seuils de détection de conventions et de la borne d'injection est dans l'article :
https://www.qoredb.com/fr/blog/memoire-semantique-fichier-versionne-contexte-ia
