# Post LinkedIn

Les Data Contracts et les jeux de replay de QoreDB sont des fichiers versionnés dans le dépôt. Tant qu'ils ne tournaient que dans l'app desktop, ils restaient une vérification manuelle.

La 0.1.42 ajoute quatre commandes au binaire qore : contract list/run et replay list/run. Pas de nouveau moteur, le cœur d'exécution vit dans qore-service et la CLI ne fait que parser les arguments et sérialiser le résultat. Une CLI qui réinterprète les règles finit toujours par diverger de l'app.

Sortie JSON pour les scripts, JUnit XML pour l'onglet de tests du runner. Et trois codes de retour qui ne mélangent pas deux choses : 1 quand la commande a échoué, 2 quand la vérification a tourné et que le résultat est mauvais.

Le détail auquel je tenais le plus : un run qui n'a rien vérifié renvoie faux. Zéro contrat trouvé, toutes les entrées de replay ignorées, c'est rouge. Le pire mode de défaillance d'une CI de qualité de données, c'est celui qui passe au vert en silence.

Les garde-fous voyagent avec la connexion : opt-in expose_to_agents, lecture seule forcée, masquage des colonnes appliqué avant exécution.

#QoreDB #OpenSource #CICD #DataQuality #Rust #DevOps

---

# Commentaire

Le détail du module ci_runner, des formats de sortie et des garde-fous de connexion est dans l'article :
https://www.qoredb.com/fr/blog/cli-qore-ci-contracts-replay-junit
