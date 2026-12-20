import Link from "next/link";
import { Search, SearchX } from "lucide-react";
import { listTrips } from "@/lib/db";
import TripCard from "@/components/TripCard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Viajes" };

export default async function TripsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; continente?: string; tag?: string }>;
}) {
  const { q = "", continente = "", tag = "" } = await searchParams;
  const trips = await listTrips({
    publishedOnly: true,
    query: q || undefined,
    continent: continente || undefined,
    tag: tag || undefined,
  });
  const all = await listTrips({ publishedOnly: true });
  const continents = [...new Set(all.map((t) => t.continent).filter(Boolean))];
  const tags = [...new Set(all.flatMap((t) => t.tags))].slice(0, 14);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold tracking-widest text-clay uppercase">El archivo</p>
      <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">Todos los viajes</h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Busca por país, ciudad o palabra —«aurora», «tacos», «sakura»— o filtra por
        continente y etiquetas. Cada tarjeta abre la historia completa con su álbum.
      </p>

      <form action="/viajes" method="get" className="mt-8 rounded-3xl border border-sand bg-cream p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
            <span className="sr-only">Buscar viajes</span>
            <input
              name="q"
              defaultValue={q}
              placeholder="Buscar país, ciudad o palabra…"
              className="w-full rounded-full border border-sand bg-white py-2.5 pr-4 pl-10 text-sm outline-none placeholder:text-stone-400 focus:border-clay focus:ring-2 focus:ring-clay/25"
            />
          </label>
          <select
            name="continente"
            defaultValue={continente}
            className="rounded-full border border-sand bg-white px-4 py-2.5 text-sm outline-none focus:border-clay focus:ring-2 focus:ring-clay/25"
            aria-label="Filtrar por continente"
          >
            <option value="">Todos los continentes</option>
            {continents.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button type="submit" className="rounded-full bg-clay px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-clay-dark">
            Buscar
          </button>
        </div>
        {tags.length ? (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold tracking-wider text-stone-500 uppercase">Etiquetas:</span>
            {tags.map((t) => (
              <Link
                key={t}
                href={`/viajes?tag=${encodeURIComponent(t)}`}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  tag === t ? "bg-clay text-white" : "border border-sand bg-white text-stone-600 hover:border-clay hover:text-clay-dark"
                }`}
              >
                #{t}
              </Link>
            ))}
            {tag || q || continente ? (
              <Link href="/viajes" className="ml-2 text-xs font-semibold text-clay underline underline-offset-2">
                Limpiar filtros
              </Link>
            ) : null}
          </div>
        ) : null}
      </form>

      <p className="mt-8 text-sm text-stone-500">
        {trips.length} {trips.length === 1 ? "viaje encontrado" : "viajes encontrados"}
        {q ? <> para «<strong className="text-ink">{q}</strong>»</> : null}
      </p>

      {trips.length ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-sand bg-cream px-6 py-16 text-center">
          <SearchX className="h-10 w-10 text-clay" />
          <h2 className="mt-4 font-display text-2xl font-bold">Nada por aquí… todavía</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
            No hay viajes que coincidan con esa búsqueda. Prueba con otro término o
            explora el archivo completo.
          </p>
          <Link href="/viajes" className="mt-5 rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-clay-dark">
            Ver todos los viajes
          </Link>
        </div>
      )}
    </div>
  );
}
