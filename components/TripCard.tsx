import Link from "next/link";
import Image from "next/image";
import { CalendarDays, Camera, MapPin, Star } from "lucide-react";
import type { Trip } from "@/lib/db";
import { daysBetween, formatDateShort, truncate } from "@/lib/utils";

export default function TripCard({ trip }: { trip: Trip }) {
  const days = daysBetween(trip.startDate, trip.endDate);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-sand bg-cream shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/viajes/${trip.slug}`} className="relative block aspect-[16/10] overflow-hidden">
        <Image
          src={trip.coverUrl}
          alt={trip.photos[0]?.alt || trip.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />
        <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
          <MapPin className="h-4 w-4" /> {trip.country}
          {trip.region ? <span className="font-normal text-white/80">· {trip.region}</span> : null}
        </span>
        {trip.featured ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-clay px-2.5 py-1 text-xs font-bold text-white shadow">
            <Star className="h-3.5 w-3.5 fill-white" /> Destacado
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-clay" />
            {formatDateShort(trip.startDate)}
            {days ? ` · ${days} días` : ""}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5 text-clay" /> {trip.photoCount} fotos
          </span>
          {trip.continent ? (
            <span className="rounded-full bg-sand/70 px-2 py-0.5 text-stone-600">{trip.continent}</span>
          ) : null}
        </div>

        <Link href={`/viajes/${trip.slug}`}>
          <h3 className="mt-2.5 font-display text-xl leading-snug font-bold text-ink group-hover:text-clay-dark">
            {trip.title}
          </h3>
        </Link>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{truncate(trip.excerpt, 170)}</p>

        {trip.tags.length ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {trip.tags.slice(0, 4).map((tag) => (
              <Link
                key={tag}
                href={`/viajes?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-sand px-2.5 py-1 text-[11px] font-medium text-stone-600 transition hover:border-clay hover:text-clay-dark"
              >
                #{tag}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
