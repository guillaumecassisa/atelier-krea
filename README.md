# L'Atelier Kréa

Plateforme de réservation et de création pour L'Atelier Kréa : **gravure laser en direct sur le lieu des événements** (prestation principale) et catalogue d'objets gravés à commander.

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · Supabase · Stripe · @react-pdf/renderer · Vitest.

## Démarrer

```bash
npm install
cp .env.example .env.local   # facultatif : sans clés, le site tourne en mode démonstration
npm run dev
npm test
```

Sans variables Supabase, toutes les données affichées viennent de `src/lib/demo-data.ts` et sont signalées « démonstration ». Le paiement, la réservation et l'envoi du formulaire répondent alors « non configuré » : aucun succès n'est jamais simulé.

## Ce qui est en place (lot 1)

| Domaine | Fichiers |
|---|---|
| Schéma complet + RLS + stockage privé | `supabase/migrations/0001_schema.sql` |
| Chiffrage serveur (prestation sur site, options, remises, promo, livraison, TVA, acompte) | `src/lib/pricing.ts` |
| Disponibilités et statuts du calendrier | `src/lib/availability.ts`, `GET /api/availability` |
| Pré-réservation atomique sous verrou, confirmation après acompte | `hold_booking()` / `confirm_booking()` en SQL, `POST /api/bookings/hold` |
| Devis enregistré avec tarif figé | `POST /api/quotes` (trigger `quotes_freeze`) |
| Devis PDF aux couleurs de l'atelier | `GET /api/quotes/[id]/pdf` |
| Stripe Checkout (acompte, solde, totalité ; carte, Apple Pay, Google Pay, virement optionnel) | `POST /api/checkout` |
| Webhook Stripe signé et idempotent (succès, échec, expiration, remboursement) | `POST /api/stripe/webhook` |
| Formulaire de contact enregistré en base | `POST /api/contact` |
| Pages : accueil, gravure en direct + simulateur, calendrier, catalogue, contact, pages légales | `src/app` |

## Règles métier

- **Capacité** : `capacity_defaults.max_events` = nombre de prestations sur site par jour (1 par défaut, une machine). Les commandes catalogue consomment `max_units`. Jours bloqués et congés dans `capacity_days`.
- **Date confirmée** uniquement après encaissement effectif de l'acompte (webhook) ; la pré-réservation expire après `settings.hold_minutes`.
- **Prix** toujours recalculés côté serveur depuis la base ; le tarif accepté est figé dans `quotes.pricing_snapshot`.
- **Aucune donnée inventée** en production : prix, coordonnées, avis et textes légaux se renseignent dans l'administration, puis `settings.validated_for_launch = true`.

## Mise en ligne

1. Créer le projet Supabase, exécuter la migration, passer son compte en `role = 'admin'` dans `profiles`.
2. Stripe : clé secrète, puis un endpoint webhook vers `/api/stripe/webhook` avec les 5 événements listés dans le fichier.
3. Renseigner les variables de `.env.example` sur Vercel.

## Lots suivants

Espace client (projet partagé du couple, compte à rebours, suivi, validation BAT avec versions), configurateur produit avec aperçu et import CSV/Excel, création sur mesure (dépôt d'inspirations), back-office complet, e-mails transactionnels, packs mariage, portfolio, blog SEO.
