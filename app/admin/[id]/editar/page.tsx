import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, Trash2 } from "lucide-react";
import { getTripById } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import TripForm from "@/components/admin/TripForm";
import PhotoManager from "@/components/admin/PhotoManager";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteTripAction } from "../../actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Editar viaje" };

export default async function EditTripPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const { saved } = await searchParams;
  const trip = await getTripById(Number(id));
  if (!trip) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-clay-dark">
          <ArrowLeft className="h-4 w-4" /> Volver al panel
        </Link>
        <Link
          href={`/viajes/${trip.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-cream px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-clay hover:text-clay-dark"
        >
          <Eye className="h-4 w-4" /> Ver en el blog
        </Link>
      </div>

      <h1 className="mt-3 font-display text-4xl font-bold">Editar: {trip.title}</h1>
      <p className="mt-1.5 text-sm text-stone-500">
        URL pública: <span className="font-mono">/viajes/{trip.slug}</span>
      </p>

      {saved ? (
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-olive/30 bg-olive/10 px-4 py-2 text-sm font-semibold text-olive">
          <CheckCircle2 className="h-4.5 w-4.5" /> Cambios guardados. El blog ya muestra la versión nueva.
        </p>
      ) : null}

      <div className="mt-8 space-y-8">
        <TripForm trip={trip} />
        <PhotoManager trip={trip} />

        <section className="rounded-3xl border border-red-200 bg-red-50/60 p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold text-red-800">Zona de peligro</h2>
          <p className="mt-1.5 text-sm text-red-700/80">
            Borra este viaje y todas sus fotos para siempre. Si es un error, los visitantes no
            lo echarán de menos… pero tú sí.
          </p>
          <ConfirmForm
            action={deleteTripAction}
            message={`¿Seguro que quieres borrar «${trip.title}» con todas sus fotos? No hay vuelta atrás.`}
            className="mt-4"
          >
            <input type="hidden" name="id" value={trip.id} />
            <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700">
              <Trash2 className="h-4 w-4" /> Borrar este viaje
            </button>
          </ConfirmForm>
        </section>
      </div>
    </div>
  );
}
