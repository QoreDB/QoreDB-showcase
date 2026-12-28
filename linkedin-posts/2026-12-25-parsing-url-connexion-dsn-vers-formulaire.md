# Post LinkedIn

Personne n'ouvre un client de base de données avec six champs en tête. On a une ligne : le DATABASE_URL du projet, ou une chaîne copiée depuis le tableau de bord d'un fournisseur managé.

Dans QoreDB, cette ligne remplit le formulaire. Le parsing se fait en Rust, et j'ai fixé trois règles.

Le scheme désigne une famille, pas un moteur. Une URL mysql:// ne contredit ni TiDB, ni PlanetScale, ni StarRocks : si l'utilisateur avait déjà choisi l'un d'eux, son choix est conservé. À l'inverse, le nom d'hôte complète le scheme, parce qu'un endpoint *.motherduck.com parle le protocole PostgreSQL mais a DuckDB derrière, et introspecter avec le mauvais catalogue laisse l'explorateur de schéma vide.

Le DSN propose, le formulaire dispose. Le parser renvoie une structure dont chaque champ est une Option, et la fusion est un simple "valeur du DSN sinon valeur actuelle". Rien de ce qui a été lu n'écrase une saisie volontaire, rien de ce qui manque n'est deviné.

Le mot de passe ne descend jamais dans les logs. La commande Tauri est instrumentée avec skip(url) : seuls le scheme, l'hôte, le port et un booléen has_password sont tracés. Assez pour diagnostiquer un parsing raté, pas assez pour reconstituer un accès.

Trente-huit tests unitaires tiennent tout ça : ports par défaut, sslmode dans les deux sens, SRV MongoDB, index de base Redis.

#QoreDB #OpenSource #Rust #PostgreSQL #DevTools #Security

---

# Commentaire

Le détail du registre de parsers, de la normalisation TLS et de la détection par nom d'hôte est dans l'article :
https://www.qoredb.com/fr/blog/parsing-url-connexion-dsn-vers-formulaire
