import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { loginAction } from "./actions";
import LoginForm from "./LoginForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getAdmin()) redirect("/admin/dashboard");
  const { error } = await searchParams;
  const configured = isSupabaseConfigured();
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <Image src="/brand/logo-small.webp" alt="" width={144} height={96} className="mx-auto h-20 w-auto rounded-xl" />
      <h1 className="mt-4 text-center text-2xl font-bold">Administrator sign in</h1>
      <p className="mt-1 text-center text-sm text-earth-700">For authorised site administrators only. There is no public registration.</p>
      {!configured && (
        <p role="alert" className="mt-4 rounded-xl border-2 border-red-700 bg-red-50 p-3 text-sm">
          Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see README) to enable admin sign-in.
        </p>
      )}
      <LoginForm action={loginAction} initialError={error === "denied" ? "This account is not authorised as an administrator." : undefined} disabled={!configured} />
    </main>
  );
}
