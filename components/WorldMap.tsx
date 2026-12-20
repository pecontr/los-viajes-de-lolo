"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import * as topojson from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import { MapPin } from "lucide-react";

export interface MapTrip {
  slug: string;
  title: string;
  country: string;
  lat: number;
  lng: number;
}

export default function WorldMap({ trips }: { trips: MapTrip[] }) {
  const [active, setActive] = useState<MapTrip | null>(null);

  const { paths, project } = useMemo(() => {
    const width = 960;
    const height = 480;
    const projection = geoNaturalEarth1().fitExtent(
      [
        [10, 10],
        [width - 10, height - 10],
      ],
      { type: "Sphere" } as never
    );
    const path = geoPath(projection);
    const topo = worldData as never;
    const countries = topojson.feature(topo, (topo as { objects: { countries: never } }).objects.countries) as unknown as {
      features: Array<{ id: string | number }>;
    };
    const paths = countries.features.map((f) => (
      <path
        key={String(f.id)}
        d={path(f as never) ?? ""}
        fill="#E9DFCE"
        stroke="#FAF5EC"
        strokeWidth={0.6}
      />
    ));
    const project = (lng: number, lat: number) => projection([lng, lat]) ?? [0, 0];
    return { paths, project };
  }, []);

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-sand bg-[#dbe9e6]">
        <svg viewBox="0 0 960 480" className="h-auto w-full" role="img" aria-label="Mapa mundi con los viajes de Lolo">
          <rect width="960" height="480" fill="#dbe9e6" />
          {paths}
          {trips.map((t) => {
            const [x, y] = project(t.lng, t.lat);
            const isActive = active?.slug === t.slug;
            return (
              <g
                key={t.slug}
                className="cursor-pointer"
                onMouseEnter={() => setActive(t)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(t)}
              >
                <circle cx={x} cy={y} r={isActive ? 14 : 10} fill="#C1502E" opacity={isActive ? 0.25 : 0.12} />
                <circle cx={x} cy={y} r={isActive ? 7 : 5.5} fill="#C1502E" stroke="#fff" strokeWidth={2} />
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3 min-h-12">
        {active ? (
          <Link
            href={`/viajes/${active.slug}`}
            className="inline-flex flex-wrap items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-clay"
          >
            <MapPin className="h-4 w-4 text-clay" />
            <span>
              <strong>{active.country}</strong> — {active.title}
            </span>
            <span className="text-white/70">Leer la historia →</span>
          </Link>
        ) : (
          <p className="px-1 text-sm text-stone-500">
            Toca un punto del mapa para saltar a la historia de ese viaje.
          </p>
        )}
      </div>
    </div>
  );
}
