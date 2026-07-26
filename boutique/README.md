# Wôrô•Marché — Boutique en ligne (produits physiques + fichiers PDF)

Site e-commerce complet : catalogue de produits physiques et numeriques,
panier, commande avec adresse de livraison, paiement Mobile Money, et
back-office pour gerer produits et commandes.

## Stack technique

- **Next.js 16** (React, App Router, TypeScript)
- **Base de donnees** : PostgreSQL (hebergee gratuitement sur **Supabase**)
- **Stockage de fichiers** : Supabase Storage (images produits + fichiers PDF)
- **Tailwind CSS 4** pour le style
- **Authentification admin** : JWT (via `jose`, compatible Edge) + cookie securise

## Deployer sur Netlify + Supabase (recommande)

### Etape 1 — Creer le projet Supabase (base de donnees + fichiers)

1. Va sur **supabase.com**, cree un compte gratuit, puis **New project**
2. Choisis un mot de passe pour la base de donnees (note-le, tu en auras besoin)
3. Une fois le projet cree, va dans **Settings > Database**, section
   **Connection string**, onglet **URI** — copie cette adresse (c'est ta
   `DATABASE_URL`). Utilise de preference le mode **Transaction pooler**
   (port 6543) qui convient mieux aux fonctions serverless de Netlify.
4. Va dans **Settings > API** — copie **Project URL** (`SUPABASE_URL`) et la
   cle **service_role** (`SUPABASE_SERVICE_ROLE_KEY`, dans la section
   "Project API keys" — ⚠️ ne jamais rendre cette cle publique)
5. Va dans **Storage** (menu de gauche) et cree deux buckets :
   - `images` → coche **Public bucket**
   - `pdfs` → laisse **Private** (ne coche rien)

### Etape 2 — Deployer sur Netlify

1. Sur **netlify.com**, connecte-toi (ou cree un compte)
2. **Add new site > Import an existing project > Deploy with GitHub**
3. Choisis ton depot `boutique`
4. Si ton code se trouve dans un sous-dossier `boutique/` du depot (verifie
   sur la page GitHub), renseigne **Base directory** : `boutique`
5. Netlify detecte automatiquement Next.js — laisse les commandes de build
   par defaut
6. Avant de cliquer sur "Deploy", va dans **Site settings > Environment
   variables** et ajoute :

   ```
   ADMIN_USERNAME=...
   ADMIN_PASSWORD=...
   JWT_SECRET=...
   DATABASE_URL=...       (copie de l'etape 1)
   SUPABASE_URL=...       (copie de l'etape 1)
   SUPABASE_SERVICE_ROLE_KEY=...   (copie de l'etape 1)
   ```

7. Clique sur **Deploy site**

Au premier chargement du site, les tables de la base de donnees sont creees
automatiquement et le compte admin est genere avec les identifiants fournis.

## Demarrer en local (pour tester avant de deployer)

```bash
npm install
cp .env.example .env.local   # puis remplir avec tes vraies valeurs Supabase
npm run build
npm run start
```

Le site est accessible sur http://localhost:3000
Le back-office est sur http://localhost:3000/admin/login

## Activer les vrais paiements Mobile Money

Actuellement, le paiement Mobile Money est **simule** : la commande est creee
avec le statut "En attente de paiement", et c'est l'administrateur qui la
marque manuellement comme "Payee" depuis le back-office.

Pour automatiser cela :

1. Ouvrir un compte marchand chez Orange Money, MTN MoMo et/ou Wave
2. Renseigner les identifiants obtenus dans les variables d'environnement
3. Modifier `src/lib/payment.ts` : remplacer la simulation par un vrai appel a
   l'API de l'operateur
4. Ajouter une route de webhook qui recoit la confirmation de paiement et
   met a jour automatiquement le statut de la commande a "Payee" — les liens
   de telechargement des PDF s'activeront alors automatiquement

## Utilisation du back-office

- **Produits** (`/admin/produits`) : ajouter un produit physique (avec
  stock) ou un fichier PDF (avec upload). Chaque produit peut avoir une image.
  Les fichiers sont stockes automatiquement sur Supabase Storage.
- **Commandes** (`/admin/commandes`) : voir toutes les commandes, changer le
  statut (Payee -> En preparation -> Expediee -> Livree). Des qu'une commande
  est marquee **Payee**, les fichiers PDF deviennent telechargeables par le
  client.

## Structure du projet

```
src/
  app/
    (shop)/          -> pages publiques (accueil, produit, panier, commande, suivi)
    admin/           -> back-office (protege par mot de passe)
    api/             -> routes API (produits, commandes, upload, telechargement, auth)
  components/        -> composants reutilisables
  context/            -> panier (React Context + localStorage)
  lib/
    db.ts            -> connexion PostgreSQL et schema de la base de donnees
    auth.ts          -> authentification admin (jose)
    storage.ts       -> upload/telechargement via Supabase Storage
    payment.ts       -> integration Mobile Money (a completer)
    types.ts         -> types partages
```

## Prochaines ameliorations possibles

- Emails/SMS de confirmation automatiques au client
- Webhook de paiement automatique
- Statistiques de ventes dans le back-office
- Gestion de plusieurs comptes admin
