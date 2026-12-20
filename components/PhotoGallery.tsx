"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Expand, MapPin, X } from "lucide-react";

export interface GalleryItem {
  url: string;
  caption: string;
  alt: string;
  href?: string;
  label?: string;
}

export default function PhotoGallery({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (dir: 1 | -1) => {
      setIndex((cur) => {
        if (cur === null) return cur;
        return (cur + dir + items.length) % items.length;
      });
    },
    [items.length]
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  if (!items.length) return null;
  const current = index !== null ? items[index] : null;

  return (
    <>
      <div className="columns-2 gap-4 [column-fill:_balance] md:columns-3">
        {items.map((item, i) => (
          <button
            key={`${item.url}-${i}`}
            type="button"
            onClick={() => setIndex(i)}
            className="group relative mb-4 block w-full overflow-hidden break-inside-avoid rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-clay/50"
            aria-label={`Abrir foto: ${item.caption || item.alt}`}
          >
            <Image
              src={item.url}
              alt={item.alt}
              width={900}
              height={650}
              sizes="(max-width: 768px) 50vw, 33vw"
              className="h-auto w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition group-hover:opacity-100">
              <span className="p-3 text-left text-xs leading-snug font-medium text-white">
                {item.caption || item.alt}
                {item.label ? <span className="mt-1 block text-white/75">{item.label}</span> : null}
              </span>
              <Expand className="absolute top-3 right-3 h-5 w-5 text-white" />
            </span>
          </button>
        ))}
      </div>

      {current ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/92 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotos"
          onClick={close}
        >
          <div className="flex items-center justify-between px-4 py-3 text-sm text-white/80">
            <span>
              {index! + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={close}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-medium text-white transition hover:bg-clay"
            >
              <X className="h-4 w-4" /> Cerrar
            </button>
          </div>

          <div
            className="relative flex flex-1 items-center justify-center px-14 pb-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-clay"
              aria-label="Foto anterior"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <figure className="max-h-full max-w-5xl">
              <Image
                key={current.url}
                src={current.url}
                alt={current.alt}
                width={1600}
                height={1100}
                sizes="90vw"
                className="max-h-[72vh] w-auto rounded-xl object-contain"
              />
              <figcaption className="mt-3 text-center text-sm text-white/85">
                {current.caption || current.alt}
                {current.label ? (
                  <span className="mt-0.5 flex items-center justify-center gap-1 text-xs text-white/60">
                    <MapPin className="h-3.5 w-3.5" /> {current.label}
                  </span>
                ) : null}
              </figcaption>
            </figure>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-clay"
              aria-label="Foto siguiente"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
