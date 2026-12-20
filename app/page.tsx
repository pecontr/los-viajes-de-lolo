import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, Globe2, MapPinned, NotebookPen, Route } from "lucide-react";
import { getStats, listAllPhotos, listTrips } from "@/lib/db";
import TripCard from "@/components/TripCard";
import WorldMap from "@/components/WorldMap";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trips = await listTrips({ publishedOnly: true });
  const featured = trips.filter((t) => t.featured);
  const latest = [...trips].sort((a, b) => (b.startDate ?? "").localeCompare(a.startDate ?? "")).slice(0, 6);
  const mapTrips = trips.filter((t) => t.lat !== null && t.lng !== null);
  const stats = await getStats();
  const strip = await listAllPhotos(10);

  return (
    <div>
      {/* HERO */}
      <section className="relative flex min-h-[calc(100vh-140px)] items-end overflow-hidden">
        <Image
          src="/seed/japon/cover.jpg"
          alt="El monte Fuji tras la pagoda de Chureito, entre cerezos en flor"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-40 pb-14 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur">
            <Route className="h-4 w-4" /> El blog de Manolo, viajero
          </span>
          <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[1.05] font-bold text-white sm:text-7xl">
            Los viajes de Lolo
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90">
            Historias que me va encontrando el camino: amaneceres en Kioto, auroras en
            Lofoten, tacos en CDMX y viento patagónico. Todo contado tal y como lo viví,
            con las fotos de cada día.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/viajes"
              className="inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3 font-semibold text-white shadow-lg transition hover:bg-clay-dark"
            >
              Explorar los viajes <ArrowRight className="h-4.5 w-4.5" />
            </Link>
            <Link
              href="/sobre-lolo"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              Conocer a Lolo
            </Link>
          </div>
          <dl className="mt-10 flex flex-wrap gap-6 text-white">
            <div>
              <dt className="text-xs tracking-wider text-white/70 uppercase">Viajes contados</dt>
              <dd className="font-display text-3xl font-bold">{stats.trips}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wider text-white/70 uppercase">Países</dt>
              <dd className="font-display text-3xl font-bold">{stats.countries}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wider text-white/70 uppercase">Continentes</dt>
              <dd className="font-display text-3xl font-bold">{stats.continents}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wider text-white/70 uppercase">Fotos en la mochila</dt>
              <dd className="font-display text-3xl font-bold">{stats.photos}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* DESTACADOS */}
      {featured.length ? (
        <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-clay uppercase">Imprescindibles</p>
              <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Viajes destacados</h2>
            </div>
            <Link href="/viajes" className="inline-flex items-center gap-1.5 font-semibold text-clay hover:text-clay-dark">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {featured.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        </section>
      ) : null}

      {/* MAPA */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <p className="text-xs font-bold tracking-widest text-clay uppercase">Por dónde ando</p>
        <h2 className="mt-1 flex items-center gap-2.5 font-display text-3xl font-bold sm:text-4xl">
          <MapPinned className="h-8 w-8 text-clay" /> El mapa de Lolo
        </h2>
        <p className="mt-3 max-w-2xl text-stone-600">
          Cada punto es una historia publicada. Toca uno y salta directamente al viaje:
          fechas, fotos y todo lo que aprendí por el camino.
        </p>
        <div className="mt-6">
          <WorldMap
            trips={mapTrips.map((t) => ({ slug: t.slug, title: t.title, country: t.country, lat: t.lat!, lng: t.lng! }))}
          />
        </div>
      </section>

      {/* ÚLTIMOS VIAJES */}
      <section className="paper-texture mt-20 border-y border-sand bg-cream/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-clay uppercase">Recién llegados</p>
              <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Últimos viajes</h2>
            </div>
            <Link href="/viajes" className="inline-flex items-center gap-1.5 font-semibold text-clay hover:text-clay-dark">
              Todos los viajes <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        </div>
      </section>

      {/* CÓMO VIAJO */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <p className="text-xs font-bold tracking-widest text-clay uppercase">Manifiesto viajero</p>
        <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Así viaja Lolo</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: NotebookPen,
              title: "Historias primero",
              text: "Cada viaje se cuenta como una historia: qué pasó, a quién conocí y qué me llevé. Los datos útiles vienen después, en las notas del final.",
            },
            {
              icon: Camera,
              title: "Fotos con pie y memoria",
              text: "Ninguna foto va sola: lleva su pie explicando el momento. Y en el panel puedo subir álbumes nuevos en minutos, recién llegado a casa.",
            },
            {
              icon: Globe2,
              title: "Sin prisa, con mapa",
              text: "Madrugo para ver los sitios vacíos, camino sin GPS en los cascos antiguos y anoto en la libreta lo que la cámara no sabe contar.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-3xl border border-sand bg-cream p-6 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clay/10 text-clay">
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TIRA DE FOTOS */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-widest text-clay uppercase">De la mochila</p>
            <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Postales recientes</h2>
          </div>
          <Link href="/fotos" className="inline-flex items-center gap-1.5 font-semibold text-clay hover:text-clay-dark">
            Ver galería completa <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {strip.map((p, i) => (
            <Link
              key={p.id}
              href={`/viajes/${p.tripSlug}`}
              className={i === 0 ? "group relative block overflow-hidden rounded-2xl sm:col-span-2 sm:row-span-2" : "group relative block overflow-hidden rounded-2xl"}
            >
              <Image
                src={p.url}
                alt={p.alt || p.caption}
                width={700}
                height={i === 0 ? 900 : 500}
                sizes="(max-width: 640px) 50vw, 25vw"
                className="h-40 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-48 lg:h-44"
                style={i === 0 ? { height: "100%" } : undefined}
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-3 pt-8 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                {p.caption || p.tripTitle}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
