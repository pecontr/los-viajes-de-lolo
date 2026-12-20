import Image from "next/image";
import { ChevronDown, ChevronUp, Star, Trash2 } from "lucide-react";
import type { Trip } from "@/lib/db";
import {
  deletePhotoAction,
  movePhotoAction,
  setCoverAction,
  updatePhotoAction,
} from "@/app/admin/actions";
import ConfirmForm from "./ConfirmForm";

export default function PhotoManager({ trip }: { trip: Trip }) {
  const returnTo = `/admin/${trip.id}/editar`;
  return (
    <section className="rounded-3xl border border-sand bg-cream p-5 shadow-sm sm:p-6">
      <h2 className="font-display text-xl font-bold">
        Álbum del viaje <span className="text-base font-normal text-stone-400">({trip.photos.length} fotos)</span>
      </h2>
      <p className="mt-1.5 text-sm text-stone-500">
        Edita los pies de foto, reordena el álbum con las flechas y marca la portada con la estrella.
      </p>

      {!trip.photos.length ? (
        <p className="mt-5 rounded-2xl border border-dashed border-sand bg-white px-4 py-8 text-center text-sm text-stone-500">
          Este viaje aún no tiene fotos. Sube las primeras con el formulario de arriba.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {trip.photos.map((photo, idx) => {
            const isCover = trip.coverUrl === photo.url;
            return (
              <li key={photo.id} className="flex flex-col gap-4 rounded-2xl border border-sand bg-white p-4 sm:flex-row">
                <div className="relative shrink-0">
                  <Image
                    src={photo.url}
                    alt={photo.alt || photo.caption}
                    width={220}
                    height={150}
                    className="h-32 w-full rounded-xl object-cover sm:w-44"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white">
                    #{idx + 1}
                  </span>
                  {isCover ? (
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-clay px-2 py-0.5 text-[11px] font-bold text-white">
                      <Star className="h-3 w-3 fill-white" /> Portada
                    </span>
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <form action={updatePhotoAction} className="space-y-2">
                    <input type="hidden" name="photoId" value={photo.id} />
                    <input type="hidden" name="tripId" value={trip.id} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <input
                      name="caption"
                      defaultValue={photo.caption}
                      placeholder="Pie de foto"
                      className="w-full rounded-lg border border-sand px-3 py-2 text-sm outline-none focus:border-clay focus:ring-2 focus:ring-clay/25"
                    />
                    <input
                      name="alt"
                      defaultValue={photo.alt}
                      placeholder="Texto alternativo (accesibilidad)"
                      className="w-full rounded-lg border border-sand px-3 py-2 text-sm outline-none focus:border-clay focus:ring-2 focus:ring-clay/25"
                    />
                    <button type="submit" className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-clay">
                      Guardar pie
                    </button>
                  </form>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <form action={movePhotoAction}>
                      <input type="hidden" name="photoId" value={photo.id} />
                      <input type="hidden" name="tripId" value={trip.id} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <input type="hidden" name="dir" value="up" />
                      <button type="submit" disabled={idx === 0} className="inline-flex items-center gap-1 rounded-full border border-sand px-3 py-1.5 text-xs font-semibold text-stone-600 transition enabled:hover:border-clay enabled:hover:text-clay-dark disabled:opacity-35">
                        <ChevronUp className="h-3.5 w-3.5" /> Subir
                      </button>
                    </form>
                    <form action={movePhotoAction}>
                      <input type="hidden" name="photoId" value={photo.id} />
                      <input type="hidden" name="tripId" value={trip.id} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <input type="hidden" name="dir" value="down" />
                      <button type="submit" disabled={idx === trip.photos.length - 1} className="inline-flex items-center gap-1 rounded-full border border-sand px-3 py-1.5 text-xs font-semibold text-stone-600 transition enabled:hover:border-clay enabled:hover:text-clay-dark disabled:opacity-35">
                        <ChevronDown className="h-3.5 w-3.5" /> Bajar
                      </button>
                    </form>
                    {!isCover ? (
                      <form action={setCoverAction}>
                        <input type="hidden" name="tripId" value={trip.id} />
                        <input type="hidden" name="url" value={photo.url} />
                        <input type="hidden" name="returnTo" value={returnTo} />
                        <button type="submit" className="inline-flex items-center gap-1 rounded-full border border-sand px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-clay hover:text-clay-dark">
                          <Star className="h-3.5 w-3.5" /> Hacer portada
                        </button>
                      </form>
                    ) : null}
                    <ConfirmForm
                      action={deletePhotoAction}
                      message="¿Seguro que quieres borrar esta foto del álbum?"
                    >
                      <input type="hidden" name="photoId" value={photo.id} />
                      <input type="hidden" name="tripId" value={trip.id} />
                      <input type="hidden" name="returnTo" value={returnTo} />
                      <button type="submit" className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100">
                        <Trash2 className="h-3.5 w-3.5" /> Borrar
                      </button>
                    </ConfirmForm>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
