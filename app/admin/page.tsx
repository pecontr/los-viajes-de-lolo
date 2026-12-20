import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  Camera,
  Eye,
  FilePenLine,
  Globe2,
  LogOut,
  Map,
  NotebookPen,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { getStats, listTrips } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { formatDateShort } from "@/lib/utils";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteTripAction, logoutAction } from "./actions";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mi panel" };

export default async function AdminDashboardPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  const trips = await listTrips();
  const stats = await getStats();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-clay uppercase">Panel de autor</p>
          <h1 className="mt-1 font-display text-4xl font-bold">Mis viajes, Lolo</h1>
          <p className="mt-2 max-w-xl text-stone-600">
            Publica un viaje nuevo en tres pasos: datos, historia y fotos del álbum.
            Los borradores solo los ves tú.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/nuevo" className="inline-flex items-center gap-2 rounded-full bg-clay px-5 py-2.5 font-semibold text-white shadow transition hover:bg-clay-dark">
            <Plus className="h-4.5 w-4.5" /> Nuevo viaje
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="inline-flex items-center gap-2 rounded-full border border-sand bg-cream px-5 py-2.5 font-semibold text-stone-700 transition hover:border-clay hover:text-clay-dark">
              <LogOut className="h-4.5 w-4.5" /> Salir
            </button>
          </form>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: NotebookPen, label: "Viajes publicados", value: stats.trips },
          { icon: FilePenLine, label: "Borradores", value: stats.drafts },
          { icon: Camera, label: "Fotos en los álbumes", value: stats.photos },
          { icon: Globe2, label: "Países", value: stats.countries },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-sand bg-cream p-5 shadow-sm">
            <s.icon className="h-6 w-6 text-clay" />
            <dd className="mt-2 font-display text-3xl font-bold">{s.value}</dd>
            <dt className="mt-0.5 text-xs font-semibold tracking-wider text-stone-500 uppercase">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-10 overflow-hidden rounded-3xl border border-sand bg-cream shadow-sm">
        <div className="flex items-center justify-between border-b border-sand px-5 py-4">
          <h2 className="font-display text-xl font-bold">Todos los viajes</h2>
          <span className="text-sm text-stone-500">{trips.length} en total</span>
        </div>
        {trips.length ? (
          <ul className="divide-y divide-sand">
            {trips.map((trip) => (
              <li key={trip.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
                <Image
                  src={trip.coverUrl}
                  alt={trip.title}
                  width={160}
                  height={100}
                  className="h-20 w-full shrink-0 rounded-xl object-cover sm:w-36"
                />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg leading-snug font-bold">{trip.title}</span>
                    {trip.featured ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-clay px-2 py-0.5 text-[11px] font-bold text-white">
                        <Star className="h-3 w-3 fill-white" /> Destacado
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        trip.status === "published" ? "bg-olive/15 text-olive" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {trip.status === "published" ? "Publicado" : "Borrador"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-stone-500">
                    {trip.country || "Sin país"}
                    {trip.region ? ` · ${trip.region}` : ""}
                    {" · "}
                    {formatDateShort(trip.startDate) || "Sin fechas"}
                    {" · "}
                    {trip.photoCount} fotos
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-1.5">
                  <Link
                    href={`/viajes/${trip.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-clay hover:text-clay-dark"
                  >
                    <Eye className="h-3.5 w-3.5" /> Ver
                  </Link>
                  <Link
                    href={`/admin/${trip.id}/editar`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-clay"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Editar
                  </Link>
                  <ConfirmForm action={deleteTripAction} message={`¿Seguro que quieres borrar «${trip.title}» y todas sus fotos? Esta acción no se puede deshacer.`}>
                    <input type="hidden" name="id" value={trip.id} />
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100">
                      <Trash2 className="h-3.5 w-3.5" /> Borrar
                    </button>
                  </ConfirmForm>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-12 text-center text-sm text-stone-500">
            Todavía no hay viajes. Estrena el blog con tu primer destino.
          </p>
        )}
      </div>

      <p className="mt-6 flex items-center gap-2 text-sm text-stone-500">
        <Map className="h-4 w-4 text-clay" />
        Consejo: al crear un viaje, rellena latitud y longitud para que aparezca en el mapa de la portada.
      </p>
    </div>
  );
}
