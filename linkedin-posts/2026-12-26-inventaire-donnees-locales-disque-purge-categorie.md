# Post LinkedIn

Quand un client de base de données est local-first, tout son état finit sur le disque de l'utilisateur : historique des mutations, snapshots de résultats, journal d'audit, modèles d'IA locale.

J'ai ajouté à QoreDB un panneau qui en fait l'inventaire. Cinq catégories, mesurées en parcourant réellement le disque au moment de l'appel, pas un compteur tenu par l'application.

Deux détails qui comptent. Le parcours s'appuie sur symlink_metadata pour reconnaître un lien symbolique et ne jamais le suivre, sinon la mesure compte une arborescence qui n'est pas la nôtre et la purge, elle, efface au bout du lien.

Et la purge traverse l'état en mémoire avant le disque : vider un changelog que le store tient encore en RAM ne sert à rien, il le réécrit au prochain flush. Même logique pour l'intercepteur et pour le runtime d'IA locale, arrêté avant que son dossier ne soit nettoyé.

Le vault, lui, reste à part : autre dossier, chiffré au repos en AES-256-GCM. Récupérer deux gigaoctets de modèles GGUF ne devrait pas coûter ses connexions.

#QoreDB #OpenSource #Rust #LocalFirst #Tauri

---

# Commentaire

Le détail de l'implémentation est dans l'article : la centralisation du dossier racine après en avoir eu trois, les cinq catégories mesurées, et pourquoi une purge de Replay est refusée pendant un enregistrement.

https://www.qoredb.com/fr/blog/inventaire-donnees-locales-disque-purge-categorie
