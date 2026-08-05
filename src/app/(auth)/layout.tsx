import type { Metadata } from "next";
import Link from "next/link";
import { studio } from "@/lib/content/site";

// Login/registro no deben aparecer en resultados de búsqueda.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <Link href="/" className="font-display text-2xl font-semibold text-foreground">
        {studio.name}
      </Link>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
