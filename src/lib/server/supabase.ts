import "server-only";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "./env";

/** Client service role : contourne la RLS. Uniquement côté serveur, après vérification des droits. */
export function adminDb() {
  return createClient(env.supabaseUrl, env.supabaseService, { auth: { persistSession: false } });
}

/** Client de l'utilisateur connecté : la RLS s'applique. */
export async function userDb() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnon, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* appelé depuis un composant serveur : le rafraîchissement se fait dans proxy.ts */
        }
      },
    },
  });
}

export async function currentUser() {
  const db = await userDb();
  const { data } = await db.auth.getUser();
  return { db, user: data.user };
}
