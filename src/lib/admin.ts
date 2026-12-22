import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export interface AdminContext {
  userId: string;
  email: string;
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
}

/**
 * Server-side gate used by EVERY admin page, server action and route handler.
 * 1. Verifies the session with Supabase Auth (getUser validates the JWT with the Auth server).
 * 2. Confirms the user is listed in public.admins. A signed-in non-admin is rejected.
 * Database RLS and Storage policies enforce the same rule again, independently.
 */
export async function getAdmin(): Promise<AdminContext | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", auth.user.id).maybeSingle();
  if (!row) return null;
  return { userId: auth.user.id, email: auth.user.email ?? "", supabase };
}

/** For pages: redirects to the login page when not an admin. */
export async function requireAdmin(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For server actions / route handlers: throws instead of redirecting. */
export async function assertAdmin(): Promise<AdminContext> {
  const admin = await getAdmin();
  if (!admin) throw new Error("Not authorised");
  return admin;
}
