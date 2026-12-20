import { redirect } from "next/navigation";
import { Compass, KeyRound } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { loginAction } from "../actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Acceso autor" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-sand bg-cream p-8 shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-clay text-white">
          <Compass className="h-7 w-7" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-bold">Hola, Lolo</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Este es tu panel privado: desde aquí publicas viajes nuevos, subes las fotos
          del álbum y corriges las historias ya contadas.
        </p>

        {error ? (
          <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            Contraseña incorrecta. Inténtalo de nuevo.
          </p>
        ) : null}

        <form action={loginAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-bold tracking-wider text-stone-500 uppercase">
              Contraseña de autor
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
              <input
                id="password"
                name="password"
                type="password"
                required
                autoFocus
                placeholder="••••••••"
                className="w-full rounded-xl border border-sand bg-white py-3 pr-4 pl-11 text-sm outline-none placeholder:text-stone-400 focus:border-clay focus:ring-2 focus:ring-clay/25"
              />
            </div>
          </div>
          <button type="submit" className="w-full rounded-full bg-clay py-3 font-semibold text-white transition hover:bg-clay-dark">
            Entrar a mi panel
          </button>
        </form>

        <p className="mt-6 rounded-2xl bg-sand/50 px-4 py-3 text-xs leading-relaxed text-stone-600">
          <strong>Demo:</strong> la contraseña inicial es <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-ink">lolo2026</code>.
          En producción, cámbiala con la variable de entorno <code className="rounded bg-white px-1.5 py-0.5 font-mono">ADMIN_PASSWORD</code>.
        </p>
      </div>
    </div>
  );
}
