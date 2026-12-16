-- L'Atelier Kréa — schéma initial
-- Montants en centimes (integer). Tous les calculs de prix sont refaits côté serveur.
-- Les données de démonstration sont marquées is_demo = true et doivent être purgées avant la mise en ligne.

create extension if not exists "pgcrypto";

-- ───────────── Rôles et profils ─────────────
create type user_role as enum ('client', 'admin');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role user_role not null default 'client',
  first_name text, last_name text, phone text,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- ───────────── Paramètres de l'entreprise (configurables, validés avant mise en ligne) ─────────────
create table settings (
  id boolean primary key default true check (id),
  company_name text not null default 'L''Atelier Kréa',
  legal_info jsonb not null default '{}',          -- SIRET, adresse, TVA intracom… à renseigner
  contact jsonb not null default '{}',             -- email, téléphone, WhatsApp, Instagram, Facebook
  vat_rate_bp integer not null default 0,          -- micro-entreprise : 0 (TVA non applicable, art. 293 B du CGI)
  deposit_mode text not null default 'percent' check (deposit_mode in ('percent','fixed')),
  deposit_value integer not null default 3000,     -- 30 % (bp) ou montant fixe (centimes)
  hold_minutes integer not null default 30,        -- durée de la pré-réservation pendant le paiement
  design_fee_cents integer not null default 0,
  min_lead_days integer not null default 14,       -- préparation des objets et du design avant l'événement
  quote_validity_days integer not null default 30,
  bank_transfer_enabled boolean not null default false,
  terms jsonb not null default '{}',               -- CGV, réservation, annulation… (textes)
  validated_for_launch boolean not null default false
);
insert into settings default values;

-- ───────────── Catalogue ─────────────
create table universes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, description text,
  position int not null default 0, active boolean not null default true
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, position int not null default 0
);

create table materials (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, description text,
  surcharge_bp integer not null default 0,         -- supplément en % du prix de base
  photo_path text, active boolean not null default false  -- n'activer que les matières réellement proposées
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null,
  category_id uuid references categories, description text,
  base_price_cents integer not null check (base_price_cents >= 0),  -- prix net
  price_is_final boolean not null default false,   -- false = devis personnalisé obligatoire
  min_quantity integer not null default 1,
  lead_days integer not null default 14,
  workload_units integer not null default 1,       -- charge atelier consommée par unité de commande
  supports_name_list boolean not null default false,
  supports_preview boolean not null default true,
  weight_grams integer, active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create table product_universes (product_id uuid references products on delete cascade, universe_id uuid references universes on delete cascade, primary key (product_id, universe_id));
create table product_images (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, path text not null, alt text, position int default 0);
create table product_sizes (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, label text not null, surcharge_cents integer not null default 0, position int default 0);
create table product_materials (product_id uuid references products on delete cascade, material_id uuid references materials on delete cascade, primary key (product_id, material_id));
create table product_finishes (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, label text not null, surcharge_cents integer not null default 0);
create table quantity_tiers (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, min_quantity integer not null, discount_bp integer not null);
create table product_related (product_id uuid references products on delete cascade, related_id uuid references products on delete cascade, primary key (product_id, related_id));

create table designs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, style text not null,  -- Minimaliste, Bohème, Art déco…
  preview_path text, config jsonb not null default '{}', active boolean not null default true
);

create table packs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, description text,
  discount_bp integer not null default 0, active boolean not null default true
);
create table pack_items (
  pack_id uuid references packs on delete cascade, product_id uuid references products,
  qty_mode text not null default 'fixed' check (qty_mode in ('fixed','per_guest','per_table')),
  quantity integer not null default 1, primary key (pack_id, product_id)
);

create table promo_codes (
  code text primary key, discount_bp integer, discount_cents integer,
  valid_until date, max_uses integer, uses integer not null default 0, active boolean not null default true
);

-- Prestation principale : gravure en direct sur le lieu de l'événement
create table onsite_services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, description text,
  forfait_cents integer not null,            -- présence + machine, prix net
  included_hours numeric(4,1) not null default 3,
  extra_hour_cents integer not null default 0,
  min_guests integer not null default 1,
  free_km integer not null default 30,       -- zone incluse autour de l'atelier (aller)
  per_km_cents integer not null default 0,   -- facturé aller-retour au-delà
  price_is_final boolean not null default false,
  active boolean not null default true, is_demo boolean not null default false
);
create table onsite_items (  -- objets gravés en direct pour chaque convive
  id uuid primary key default gen_random_uuid(),
  service_id uuid references onsite_services on delete cascade,
  product_id uuid references products,      -- fiche catalogue de l'objet (photos, matières)
  name text not null, unit_cents integer not null, active boolean not null default true
);

create table delivery_options (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('pickup','shipping','venue','installation')),
  label text not null, base_cents integer not null default 0,
  per_kg_cents integer not null default 0, per_km_cents integer not null default 0, active boolean not null default true
);

-- ───────────── Projets / événements ─────────────
create table projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users,
  event_type text not null default 'mariage',
  partner1 text, partner2 text, event_date date, venue text,
  guests integer, tables integer, theme text, colors text,
  budget_cents integer, wished_delivery date, design_id uuid references designs,
  created_at timestamptz not null default now()
);
create table project_members (  -- accès partagé du couple
  project_id uuid references projects on delete cascade, user_id uuid references auth.users on delete cascade,
  primary key (project_id, user_id)
);
create or replace function can_access_project(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select is_admin() or exists (select 1 from projects where id = p and owner_id = auth.uid())
    or exists (select 1 from project_members where project_id = p and user_id = auth.uid());
$$;

create table guest_lists (id uuid primary key default gen_random_uuid(), project_id uuid references projects on delete cascade, name text not null, entries jsonb not null default '[]');
create table saved_designs (id uuid primary key default gen_random_uuid(), project_id uuid references projects on delete cascade, design_id uuid references designs, config jsonb not null, created_at timestamptz default now());

-- ───────────── Création sur mesure et validation (BAT) ─────────────
create type design_status as enum ('inspirations_recues','en_preparation','proposition_disponible','modifications_demandees','design_valide','bat_accepte');
create table design_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects on delete cascade,
  description text, colors text, mood text, font text, budget_cents integer,
  status design_status not null default 'inspirations_recues',
  approved_version_id uuid, approved_at timestamptz,
  created_at timestamptz default now()
);
create table design_files (id uuid primary key default gen_random_uuid(), request_id uuid references design_requests on delete cascade, path text not null, kind text, uploaded_by uuid references auth.users, created_at timestamptz default now());  -- bucket privé « client-files »
create table design_versions (id uuid primary key default gen_random_uuid(), request_id uuid references design_requests on delete cascade, version int not null, path text not null, note text, created_at timestamptz default now(), unique (request_id, version));
create table design_comments (id uuid primary key default gen_random_uuid(), version_id uuid references design_versions on delete cascade, author_id uuid references auth.users, body text not null, created_at timestamptz default now());

-- ───────────── Devis ─────────────
create type quote_status as enum ('brouillon','envoye','a_chiffrer','accepte','expire','annule');
create sequence quote_number_seq;
create table quotes (
  id uuid primary key default gen_random_uuid(),
  number text unique not null default ('KREA-' || to_char(now(),'YYYY') || '-' || lpad(nextval('quote_number_seq')::text, 4, '0')),
  project_id uuid not null references projects on delete cascade,
  status quote_status not null default 'brouillon',
  needs_custom_pricing boolean not null default false,
  pricing_snapshot jsonb not null,   -- tarif figé : conservé tel quel une fois accepté
  subtotal_ht_cents integer not null, vat_cents integer not null, total_ttc_cents integer not null,
  deposit_cents integer not null, balance_cents integer not null,
  delivery_option_id uuid references delivery_options, promo_code text references promo_codes,
  valid_until date not null, accepted_at timestamptz, terms_accepted_at timestamptz,
  created_at timestamptz default now()
);
create table quote_lines (
  id uuid primary key default gen_random_uuid(), quote_id uuid references quotes on delete cascade,
  product_id uuid references products, label text not null, options jsonb not null default '{}',
  quantity integer not null, unit_ht_cents integer not null, discount_bp integer not null default 0, total_ht_cents integer not null
);
create or replace function freeze_accepted_quote() returns trigger language plpgsql as $$
begin
  if old.status = 'accepte' and (new.pricing_snapshot is distinct from old.pricing_snapshot or new.total_ttc_cents <> old.total_ttc_cents) then
    raise exception 'Un devis accepté ne peut plus être modifié';
  end if;
  return new;
end $$;
create trigger quotes_freeze before update on quotes for each row execute function freeze_accepted_quote();

-- ───────────── Capacité et réservations ─────────────
create table capacity_days (
  day date primary key,
  max_events integer,                 -- prestations sur site possibles ce jour-là (machine + présence)
  max_units integer,                  -- capacité de production des commandes ce jour-là
  blocked boolean not null default false, note text   -- congés, fermeture
);
create table capacity_defaults (weekday int primary key check (weekday between 0 and 6), max_events integer not null, max_units integer not null);  -- 0 = dimanche
-- Par défaut : une prestation sur site par jour (une machine), y compris le week-end
insert into capacity_defaults values (0,1,0),(1,1,10),(2,1,10),(3,1,10),(4,1,10),(5,1,10),(6,1,0);

create type booking_status as enum ('pre_reservation','confirmee','expiree','annulee');
create type booking_kind as enum ('sur_site','commande');
create table bookings (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects on delete cascade,
  quote_id uuid references quotes,
  kind booking_kind not null default 'sur_site',
  event_date date not null,
  start_time time, end_time time, venue_address text, distance_km numeric(6,1),
  units integer not null check (units > 0),   -- 1 pour une prestation sur site, charge atelier pour une commande
  status booking_status not null default 'pre_reservation',
  hold_expires_at timestamptz,
  confirmed_at timestamptz, created_at timestamptz default now()
);
create index on bookings (event_date) where status in ('pre_reservation','confirmee');

-- Charge engagée sur une date (réservations confirmées + pré-réservations non expirées)
create or replace function used_units(d date, k booking_kind) returns integer language sql stable as $$
  select coalesce(sum(units),0)::int from bookings
  where event_date = d and kind = k and (status = 'confirmee' or (status = 'pre_reservation' and hold_expires_at > now()));
$$;

create or replace function day_capacity(d date, k booking_kind) returns integer language sql stable as $$
  select case when c.blocked then 0
    when k = 'sur_site' then coalesce(c.max_events, df.max_events, 0)
    else coalesce(c.max_units, df.max_units, 0) end
  from capacity_defaults df left join capacity_days c on c.day = d
  where df.weekday = extract(dow from d)::int;
$$;

-- Pré-réservation atomique : verrou par date pour éviter le surbooking concurrent
create or replace function hold_booking(p_project uuid, p_quote uuid, p_kind booking_kind, p_date date, p_units int)
returns uuid language plpgsql security definer set search_path = public as $$
declare s settings; new_id uuid;
begin
  if not can_access_project(p_project) then raise exception 'Accès refusé'; end if;
  select * into s from settings;
  if p_date < current_date + s.min_lead_days then raise exception 'Délai de préparation insuffisant'; end if;
  perform pg_advisory_xact_lock(hashtext('booking:' || p_kind::text || ':' || p_date::text));
  if used_units(p_date, p_kind) + p_units > day_capacity(p_date, p_kind) then raise exception 'Date complète'; end if;
  insert into bookings (project_id, quote_id, kind, event_date, units, hold_expires_at)
  values (p_project, p_quote, p_kind, p_date, p_units, now() + make_interval(mins => s.hold_minutes))
  returning id into new_id;
  return new_id;
end $$;

-- Disponibilités publiques (aucune donnée client exposée)
create or replace function availability(p_from date, p_to date, p_kind booking_kind default 'sur_site')
returns table(day date, capacity int, used int, pending int) language sql stable security definer set search_path = public as $$
  select g::date, day_capacity(g::date, p_kind), used_units(g::date, p_kind),
    (select count(*)::int from bookings b where b.event_date = g::date and b.kind = p_kind and b.status = 'pre_reservation' and b.hold_expires_at > now())
  from generate_series(p_from, p_to, interval '1 day') g;
$$;

-- ───────────── Paiements ─────────────
create type payment_kind as enum ('acompte','solde','total','supplement');
create type payment_status as enum ('en_attente','reussi','echoue','rembourse','partiellement_rembourse','annule');
create table payments (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references quotes, booking_id uuid references bookings,
  kind payment_kind not null, amount_cents integer not null check (amount_cents > 0),
  status payment_status not null default 'en_attente',
  stripe_checkout_id text unique, stripe_payment_intent text unique,
  due_date date, receipt_url text,
  created_at timestamptz default now(), paid_at timestamptz
);
create table stripe_events (id text primary key, type text not null, received_at timestamptz default now());  -- idempotence des webhooks
create table invoices (id uuid primary key default gen_random_uuid(), number text unique not null, quote_id uuid references quotes, payment_id uuid references payments, pdf_path text, created_at timestamptz default now());

-- ───────────── Production, livraison, messages, contact, portfolio ─────────────
create type stage as enum ('demande_recue','devis_prepare','devis_accepte','acompte_recu','date_confirmee','creation_graphique','validation_design','fabrication','controle_qualite','preparation_livraison','solde_regle','expedition','terminee');
create table project_stages (project_id uuid references projects on delete cascade, stage stage not null, reached_at timestamptz default now(), primary key (project_id, stage));
create table deliveries (id uuid primary key default gen_random_uuid(), project_id uuid references projects on delete cascade, option_id uuid references delivery_options, planned_date date, tracking_number text, carrier text, address jsonb);
create table messages (id uuid primary key default gen_random_uuid(), project_id uuid references projects on delete cascade, author_id uuid references auth.users, body text not null, created_at timestamptz default now(), read_at timestamptz);
create table contact_requests (id uuid primary key default gen_random_uuid(), last_name text not null, first_name text not null, email text not null, phone text, event_type text, event_date date, venue text, guests int, budget text, products text, message text, files text[], handled boolean default false, created_at timestamptz default now());
create table realisations (id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, category text not null, style text, materials text[], product_ids uuid[], photos text[], photos_authorized boolean not null default false, published boolean not null default false);
create table reviews (id uuid primary key default gen_random_uuid(), project_id uuid references projects, rating int check (rating between 1 and 5), body text, verified boolean not null default false, published boolean not null default false);

-- ───────────── Sécurité (RLS) ─────────────
do $$ declare t text; begin
  foreach t in array array['universes','categories','materials','products','onsite_services','onsite_items','product_universes','product_images','product_sizes','product_materials','product_finishes','quantity_tiers','product_related','designs','packs','pack_items','delivery_options'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "lecture publique" on %I for select using (true)', t);
    execute format('create policy "admin écrit" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
  foreach t in array array['guest_lists','saved_designs','design_requests','quotes','bookings','project_stages','deliveries','messages'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "projet" on %I for select using (can_access_project(project_id))', t);
    execute format('create policy "admin" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;
-- Les clients écrivent leurs listes, designs, messages et demandes sur leurs propres projets
create policy "client écrit" on guest_lists for insert with check (can_access_project(project_id));
create policy "client modifie" on guest_lists for update using (can_access_project(project_id));
create policy "client écrit" on saved_designs for insert with check (can_access_project(project_id));
create policy "client écrit" on messages for insert with check (can_access_project(project_id) and author_id = auth.uid());
create policy "client écrit" on design_requests for insert with check (can_access_project(project_id));
-- Devis et réservations : écrits uniquement par le serveur (service role) après recalcul

alter table profiles enable row level security;
create policy "soi" on profiles for select using (id = auth.uid() or is_admin());
create policy "soi maj" on profiles for update using (id = auth.uid()) with check (role = (select role from profiles where id = auth.uid()));
alter table projects enable row level security;
create policy "accès" on projects for select using (can_access_project(id));
create policy "création" on projects for insert with check (owner_id = auth.uid());
create policy "maj" on projects for update using (can_access_project(id));
alter table project_members enable row level security;
create policy "accès" on project_members for select using (can_access_project(project_id));
create policy "propriétaire" on project_members for insert with check (exists (select 1 from projects where id = project_id and owner_id = auth.uid()));
alter table design_files enable row level security;
create policy "accès" on design_files for select using (exists (select 1 from design_requests r where r.id = request_id and can_access_project(r.project_id)));
create policy "ajout" on design_files for insert with check (uploaded_by = auth.uid() and exists (select 1 from design_requests r where r.id = request_id and can_access_project(r.project_id)));
alter table design_versions enable row level security;
create policy "accès" on design_versions for select using (exists (select 1 from design_requests r where r.id = request_id and can_access_project(r.project_id)));
create policy "admin" on design_versions for all using (is_admin()) with check (is_admin());
alter table design_comments enable row level security;
create policy "accès" on design_comments for select using (exists (select 1 from design_versions v join design_requests r on r.id = v.request_id where v.id = version_id and can_access_project(r.project_id)));
create policy "ajout" on design_comments for insert with check (author_id = auth.uid() and exists (select 1 from design_versions v join design_requests r on r.id = v.request_id where v.id = version_id and can_access_project(r.project_id)));
alter table quote_lines enable row level security;
create policy "accès" on quote_lines for select using (exists (select 1 from quotes q where q.id = quote_id and can_access_project(q.project_id)));
alter table payments enable row level security;
create policy "accès" on payments for select using (exists (select 1 from quotes q where q.id = quote_id and can_access_project(q.project_id)));
alter table invoices enable row level security;
create policy "accès" on invoices for select using (exists (select 1 from quotes q where q.id = quote_id and can_access_project(q.project_id)));
alter table settings enable row level security;
create policy "admin" on settings for all using (is_admin()) with check (is_admin());
alter table capacity_days enable row level security; create policy "admin" on capacity_days for all using (is_admin()) with check (is_admin());
alter table capacity_defaults enable row level security; create policy "admin" on capacity_defaults for all using (is_admin()) with check (is_admin());
alter table promo_codes enable row level security; create policy "admin" on promo_codes for all using (is_admin()) with check (is_admin());
alter table stripe_events enable row level security;  -- service role uniquement
alter table contact_requests enable row level security; create policy "admin" on contact_requests for all using (is_admin()) with check (is_admin());
alter table realisations enable row level security;
create policy "publiées" on realisations for select using (published and photos_authorized);
create policy "admin" on realisations for all using (is_admin()) with check (is_admin());
alter table reviews enable row level security;
create policy "publiés" on reviews for select using (published and verified);
create policy "admin" on reviews for all using (is_admin()) with check (is_admin());

-- Stockage privé des fichiers clients
insert into storage.buckets (id, name, public) values ('client-files','client-files', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('catalogue','catalogue', true) on conflict do nothing;
create policy "client-files lecture" on storage.objects for select using (bucket_id = 'client-files' and (is_admin() or can_access_project(((storage.foldername(name))[1])::uuid)));
create policy "client-files dépôt" on storage.objects for insert with check (bucket_id = 'client-files' and can_access_project(((storage.foldername(name))[1])::uuid));
create policy "catalogue admin" on storage.objects for all using (bucket_id = 'catalogue' and is_admin()) with check (bucket_id = 'catalogue' and is_admin());

-- Confirmation définitive après encaissement de l'acompte (appelée par le webhook Stripe, service role).
-- Re-vérifie la capacité sous verrou : si la pré-réservation a expiré et que la date a été prise entre-temps,
-- la réservation n'est pas confirmée et le paiement est signalé à l'administrateur pour remboursement.
create or replace function confirm_booking(p_booking uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare b bookings;
begin
  select * into b from bookings where id = p_booking for update;
  if b.status = 'confirmee' then return true; end if;
  if b.status not in ('pre_reservation','expiree') then return false; end if;
  perform pg_advisory_xact_lock(hashtext('booking:' || b.kind::text || ':' || b.event_date::text));
  if b.hold_expires_at <= now() and used_units(b.event_date, b.kind) + b.units > day_capacity(b.event_date, b.kind) then
    return false;
  end if;
  update bookings set status = 'confirmee', confirmed_at = now(), hold_expires_at = null where id = p_booking;
  insert into project_stages (project_id, stage) values (b.project_id, 'acompte_recu'), (b.project_id, 'date_confirmee') on conflict do nothing;
  return true;
end $$;
revoke execute on function confirm_booking(uuid) from public, anon, authenticated;

-- Grilles de prix unitaires par quantité, seuil de devis, gravure sur site et zones de gravure des photos
alter table products add column on_site boolean not null default false;
alter table products add column quote_from_quantity integer;
alter table products add column personalization jsonb not null default '{"text": true, "textMax": 24, "logo": true}';
alter table product_images add column engrave_zone jsonb;  -- {x,y,w,h,rotate,ink} en % de l'image
create table product_unit_tiers (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade, min_quantity integer not null, unit_cents integer not null);
alter table product_unit_tiers enable row level security;
create policy "lecture publique" on product_unit_tiers for select using (true);
create policy "admin écrit" on product_unit_tiers for all using (is_admin()) with check (is_admin());
alter table onsite_services add column travel_base_cents integer not null default 0;  -- forfait de déplacement minimum
