import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  Check,
  Clock3,
  Compass,
  Images,
  Lightbulb,
  MapPin,
  PiggyBank,
  Sparkles,
} from "lucide-react";
import { getTripBySlug, listTrips } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { daysBetween, formatDate, readingMinutes } from "@/lib/utils";
import TripCard from "@/components/TripCard";
import Markdown from "@/components/Markdown";
import PhotoGallery from "@/components/PhotoGallery";

export const dynamic = "force-dynamic";

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) notFound();

  const admin = await isAdmin();
  if (trip.status === "draft" && !admin) notFound();

  const days = daysBetween(trip.startDate, trip.endDate);
  const minutes = readingMinutes(trip.story);
  const related = (await listTrips({ publishedOnly: true }))
    .filter((t) => t.id !== trip.id)
    .map((t) => ({
      trip: t,
      score:
        (t.continent && t.continent === trip.continent ? 2 : 0) +
        t.tags.filter((tag) => trip.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.trip);

  const facts = [
    { icon: CalendarDays, label: "Fechas", value: `${formatDate(trip.startDate)}${trip.endDate && trip.endDate !== trip.startDate ? ` → ${formatDate(trip.endDate)}` : ""}` },
    ...(days ? [{ icon: Clock3, label: "Duración", value: `${days} ${days === 1 ? "día" : "días"}` }] : []),
    ...(trip.continent ? [{ icon: Compass, label: "Continente", value: trip.continent }] : []),
    ...(trip.travelStyle ? [{ icon: Sparkles, label: "Estilo", value: trip.travelStyle }] : []),
    ...(trip.budgetEur ? [{ icon: PiggyBank, label: "Presupuesto total", value: `${trip.budgetEur.toLocaleString("es-ES")} €` }] : []),
    { icon: Camera, label: "Fotos del álbum", value: `${trip.photoCount}` },
    { icon: Clock3, label: "Lectura", value: `${minutes} min` },
  ];

  return (
    <article>
      {/* HERO */}
      <section className="relative flex min-h-[62vh] items-end overflow-hidden bg-ink">
        <Image src={trip.coverUrl} alt={trip.photos[0]?.alt || trip.title} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-44 pb-12 sm:px-6">
          <Link href="/viajes" className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25">
            <ArrowLeft className="h-3.5 w-3.5" /> Todos los viajes
          </Link>
          <p className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-clay px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
            <MapPin className="h-3.5 w-3.5" /> {trip.country}
            {trip.region ? <span className="font-medium normal-case">· {trip.region}</span> : null}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.08] font-bold text-white sm:text-6xl">
            {trip.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90">{trip.excerpt}</p>
          {trip.status === "draft" ? (
            <p className="mt-4 inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-ink">
              Borrador — solo visible para Manolo
            </p>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* FICHA DEL VIAJE */}
        <section className="mt-10 grid grid-cols-2 gap-3 rounded-3xl border border-sand bg-cream p-5 shadow-sm sm:grid-cols-3 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-clay/10 text-clay">
                <f.icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold tracking-wider text-stone-500 uppercase">{f.label}</span>
                <span className="block truncate text-sm font-semibold text-ink" title={f.value}>{f.value}</span>
              </span>
            </div>
          ))}
        </section>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* HISTORIA */}
          <div className="min-w-0">
            <h2 className="font-display text-3xl font-bold">La historia</h2>
            <div className="mt-5">
              <Markdown>{trip.story}</Markdown>
            </div>

            {trip.tips ? (
              <aside className="mt-10 rounded-3xl border border-ocean/25 bg-ocean/5 p-6">
                <h3 className="flex items-center gap-2 font-display text-xl font-bold text-ocean">
                  <Lightbulb className="h-5 w-5" /> Notas de Lolo para tu viaje
                </h3>
                <p className="mt-3 leading-relaxed text-stone-700">{trip.tips}</p>
              </aside>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-sand pt-6">
              <span className="text-sm font-semibold text-stone-500">Compartir esta historia:</span>
              <a
                target="_blank" rel="noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(`Los viajes de Lolo — ${trip.title}: /viajes/${trip.slug}`)}`}
                className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95"
              >
                WhatsApp
              </a>
              <a
                target="_blank" rel="noreferrer"
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(trip.title)}&url=${encodeURIComponent(`/viajes/${trip.slug}`)}`}
                className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white transition hover:bg-clay"
              >
                X / Twitter
              </a>
              {trip.lat !== null && trip.lng !== null ? (
                <a
                  target="_blank" rel="noreferrer"
                  href={`https://www.google.com/maps/search/?api=1&query=${trip.lat},${trip.lng}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-cream px-4 py-2 text-sm font-semibold text-ink transition hover:border-clay hover:text-clay-dark"
                >
                  <MapPin className="h-4 w-4 text-clay" /> Ver en el mapa
                </a>
              ) : null}
            </div>
          </div>

          {/* LATERAL: MOMENTOS + ETIQUETAS */}
          <aside className="space-y-6">
            {trip.highlights.length ? (
              <section className="rounded-3xl border border-sand bg-cream p-6 shadow-sm">
                <h3 className="flex items-center gap-2 font-display text-xl font-bold">
                  <Sparkles className="h-5 w-5 text-clay" /> Momentos que no olvido
                </h3>
                <ul className="mt-4 space-y-3">
                  {trip.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5 text-sm leading-relaxed text-stone-700">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-olive/15 text-olive">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {trip.tags.length ? (
              <section className="rounded-3xl border border-sand bg-cream p-6 shadow-sm">
                <h3 className="font-display text-xl font-bold">Etiquetas</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {trip.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/viajes?tag=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-sand px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:border-clay hover:text-clay-dark"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="rounded-3xl bg-ink p-6 text-white">
              <h3 className="font-display text-xl font-bold">¿Quién cuenta esto?</h3>
              <div className="mt-4 flex items-center gap-3">
                <Image src="/seed/lolo/retrato.jpg" alt="Lolo, Manolo, de espaldas con su mochila junto a un lago" width={96} height={96} className="h-16 w-16 rounded-full object-cover ring-2 ring-clay" />
                <p className="text-sm leading-relaxed text-white/80">
                  Soy <strong className="text-white">Manolo</strong> —para los amigos, Lolo—.
                  Viajo, hago fotos y luego lo cuento aquí.
                </p>
              </div>
              <Link href="/sobre-lolo" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-clay hover:text-white">
                Conocer a Lolo <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          </aside>
        </div>

        {/* GALERÍA */}
        <section className="mt-16">
          <p className="text-xs font-bold tracking-widest text-clay uppercase">El álbum</p>
          <h2 className="mt-1 flex items-center gap-2.5 font-display text-3xl font-bold sm:text-4xl">
            <Images className="h-8 w-8 text-clay" /> Fotos del viaje
            <span className="text-lg font-normal text-stone-400">({trip.photoCount})</span>
          </h2>
          {trip.photos.length ? (
            <div className="mt-6">
              <PhotoGallery
                items={trip.photos.map((p) => ({ url: p.url, caption: p.caption, alt: p.alt }))}
              />
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-sand bg-cream px-5 py-8 text-center text-sm text-stone-500">
              Todavía no hay fotos en este viaje. En cuanto estén reveladas, aparecerán aquí.
            </p>
          )}
        </section>

        {/* RELACIONADOS */}
        {related.length ? (
          <section className="mt-16">
            <h2 className="font-display text-3xl font-bold">Viajes que te pueden gustar</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <TripCard key={t.id} trip={t} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}
