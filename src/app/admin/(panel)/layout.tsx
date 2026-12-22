import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { logoutAction } from "../login/actions";

const links = [
  ["/admin/dashboard", "Overview"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/settings", "Settings"],
  ["/admin/export", "Export / backup"],
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin(); // server-side role check on every admin page
  return (
    <>
      <header className="border-b-2 border-herb-700 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 no-underline">
            <Image src="/brand/logo-small.webp" alt="" width={72} height={48} className="h-10 w-auto" />
            <span className="font-display text-lg font-bold">Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex flex-wrap gap-1">
            {links.map(([h, l]) => <Link key={h} href={h} className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-herb-50">{l}</Link>)}
            <Link href="/" target="_blank" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-herb-50">View site</Link>
          </nav>
          <form action={logoutAction} className="flex items-center gap-2">
            <span className="hidden text-xs text-earth-700 sm:inline">{admin.email}</span>
            <button type="submit" className="btn btn-secondary btn-sm">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
