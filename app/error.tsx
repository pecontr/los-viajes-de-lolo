"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-bold tracking-widest text-clay uppercase">Uy, un bache en el camino</p>
      <h1 className="mt-3 font-display text-4xl font-bold">Esta página falló al cargar</h1>
      <p className="mt-4 leading-relaxed text-stone-600">
        Ha habido un problema al preparar esta ruta. El resto del blog sigue funcionando:
        vuelve a la portada o inténtalo de nuevo.
      </p>
      {error.digest ? (
        <p className="mt-3 text-xs text-stone-400">Referencia: {error.digest}</p>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-clay px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-clay-dark"
        >
          Reintentar
        </button>
        <Link
          href="/"
          className="rounded-full border border-sand bg-cream px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-clay hover:text-clay-dark"
        >
          Ir a la portada
        </Link>
      </div>
    </div>
  );
}
