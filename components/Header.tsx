import Link from "next/link";
import { Compass, Images, Map, NotebookPen, UserRound } from "lucide-react";
import { isAdmin } from "@/lib/auth";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/viajes", label: "Viajes" },
  { href: "/fotos", label: "Fotos" },
  { href: "/sobre-lolo", label: "Sobre Lolo" },
];

export default async function Header() {
  const admin = await isAdmin();
  return (
    <header className="sticky top-0 z-40 border-b border-sand bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-clay text-white">
            <Compass className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold">Los viajes de Lolo</span>
            <span className="block text-xs font-medium text-stone-500">Historias que me encuentra el camino</span>
          </span>
        </Link>

        <nav className="ml-auto flex flex-wrap items-center gap-1 text-sm font-medium">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-stone-600 transition hover:bg-sand/70 hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-sand sm:block" aria-hidden />
          {admin ? (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 font-semibold text-white transition hover:bg-clay"
            >
              <NotebookPen className="h-4 w-4" /> Mi panel
            </Link>
          ) : (
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-stone-500 transition hover:bg-sand/70 hover:text-ink"
              title="Acceso de Manolo"
            >
              <UserRound className="h-4 w-4" /> <span className="hidden sm:inline">Soy Lolo</span>
            </Link>
          )}
        </nav>
      </div>
      <div className="hidden items-center justify-center gap-5 border-t border-sand/70 py-1.5 text-[11px] font-medium tracking-wide text-stone-500 uppercase lg:flex">
        <span className="inline-flex items-center gap-1.5"><Map className="h-3.5 w-3.5 text-clay" /> Mapa de viajes</span>
        <span className="inline-flex items-center gap-1.5"><Images className="h-3.5 w-3.5 text-clay" /> Galerías con historia</span>
        <span>Kioto · Lofoten · CDMX · Marrakech · Patagonia</span>
      </div>
    </header>
  );
}
