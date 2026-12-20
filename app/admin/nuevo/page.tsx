import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import TripForm from "@/components/admin/TripForm";

export const dynamic = "force-dynamic";

export const metadata = { title: "Nuevo viaje" };

export default async function NewTripPage() {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-clay-dark">
        <ArrowLeft className="h-4 w-4" /> Volver al panel
      </Link>
      <h1 className="mt-3 font-display text-4xl font-bold">Contar un viaje nuevo</h1>
      <p className="mt-2 max-w-2xl text-stone-600">
        Rellena la ficha, escribe la historia y sube el álbum de fotos. Puedes dejarlo en
        borrador y publicarlo cuando esté listo.
      </p>
      <div className="mt-8">
        <TripForm />
      </div>
    </div>
  );
}
