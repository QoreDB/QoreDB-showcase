# Post LinkedIn

Un client de base de données ne peut pas connaître toutes les conventions métier. Un JWT rangé dans une colonne texte, une géométrie dans un blob, un statut encodé en entier : le type ne dit rien du sens.

Plutôt que d'ajouter un décodeur par format dans le cœur de QoreDB, j'ai ouvert deux points d'extension au niveau de la cellule. Une action, qui apparaît dans le menu contextuel et part d'un clic explicite. Un renderer, qui produit un aperçu tout seul et doit donc déclarer à quelles colonnes il s'applique.

Les deux tournent dans le bac à sable WASM. Le plugin ne renvoie jamais de HTML : il renvoie du texte, un badge, du JSON ou une table, et QoreDB dessine avec ses propres composants. Entrée plafonnée à 1 Mio, sortie à 256 Kio, cinq secondes par appel, disjoncteur après trois échecs consécutifs.

Le point que je trouve le plus important : un hook de cellule ne reçoit que les capacités log et storage, même si le plugin a obtenu l'accès HTTP à l'installation. Parcourir une grille n'est pas lancer un traitement, et la valeur affichée n'a aucune raison de partir sur le réseau.

Résultat : un décodeur de JWT peut être un plugin de trente lignes plutôt qu'une demande de fonctionnalité au cœur du produit.

#QoreDB #OpenSource #WebAssembly #Rust #Plugins #DevTools

---

# Commentaire

Le détail du manifeste, des quatre formes de sortie autorisées et de la restriction de capacités est dans l'article.

https://www.qoredb.com/fr/blog/points-extension-cellule-cellactions-cellrenderers-wasm
