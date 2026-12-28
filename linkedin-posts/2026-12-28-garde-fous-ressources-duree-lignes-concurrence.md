# Post LinkedIn

Un client de base de données, c'est un programme qui envoie du travail à un serveur partagé. Une requête mal filtrée ne pénalise pas que celui qui l'a écrite : elle tient une connexion, garde des verrous et ralentit tout le reste.

Dans QoreDB j'ai posé trois plafonds plutôt qu'un interrupteur "mode sûr" : durée maximale d'une requête, nombre maximal de lignes rapatriées, nombre de requêtes simultanées. Trois unités différentes, trois problèmes différents, trois réglages.

Le vrai travail n'était pas de les implémenter mais de les rendre uniformes. La première version ne couvrait que le chemin de l'éditeur SQL. Cliquer sur une table dans l'arbre contournait les plafonds. Tout est passé dans un module partagé, et les points d'entrée de navigation appellent désormais les mêmes helpers.

Deux détails qui comptent :
- à l'expiration du timeout, QoreDB annule réellement la requête côté moteur, libère le créneau de concurrence et écrit l'événement dans le journal d'audit. Un timeout est un signal, pas une erreur à avaler.
- quand le plafond de lignes se déclenche, la réponse porte le nombre de lignes d'avant troncature. Jamais de coupe silencieuse.

Les trois valeurs se règlent dans un fichier par utilisateur, et les variables d'environnement reprennent le dessus au démarrage. Le développeur ajuste son confort, l'équipe fixe la règle.

#QoreDB #OpenSource #Rust #DatabaseTooling #Observability #SRE

---

# Commentaire

Le détail du mécanisme est dans l'article : module partagé, annulation côté moteur, troncature annoncée et contournement tracé.

https://www.qoredb.com/fr/blog/garde-fous-ressources-duree-lignes-concurrence
