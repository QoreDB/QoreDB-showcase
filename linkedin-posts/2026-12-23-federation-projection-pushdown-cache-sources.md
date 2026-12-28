# Post LinkedIn

Quand on joint une table PostgreSQL et une table MySQL dans une seule requête, le coût n'est pas la jointure. DuckDB avale quelques centaines de milliers de lignes sans sourciller. Le coût, c'est le transport : lire, sérialiser, faire transiter, matérialiser.

J'ai donc travaillé le planificateur de fédération de QoreDB pour qu'il rapatrie le minimum.

Il analyse l'arbre syntaxique, jamais la chaîne SQL. Il ne lit que les colonnes réellement utilisées, en parcourant la projection, les ON, le WHERE, le GROUP BY, le HAVING et l'ORDER BY. Il pousse vers chaque source les prédicats qu'il peut garantir : comparaisons simples, IN, IS NULL. Rien d'autre.

Les deux règles qui comptent le plus sont des règles de prudence. Le WHERE complet reste évalué par DuckDB, donc le pushdown ne peut jamais fausser un résultat. Et un prédicat sur une colonne masquée n'est jamais poussé, parce que la sélectivité d'un filtre suffit à confirmer une valeur même masquée.

Au-dessus, un cache de sources court et borné : TTL 60 s, 64 Mo, 16 entrées, clé qui inclut la requête source et une empreinte de la configuration de masquage. Relancer une jointure dans la minute ne relit rien.

Si la requête contient un CTE, un OR ou une jointure NATURAL, l'analyse abandonne et tout est lu. Rien ne casse, c'est juste plus lent.

#QoreDB #OpenSource #DuckDB #PostgreSQL #Rust #DataEngineering

---

# Commentaire

Le détail du planificateur, des règles de pushdown et du cache est dans l'article :
https://www.qoredb.com/fr/blog/federation-projection-pushdown-cache-sources
