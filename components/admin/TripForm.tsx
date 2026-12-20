"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Heading2, ImagePlus, Loader2, Quote, Save, X } from "lucide-react";
import type { Trip } from "@/lib/db";
import { saveTripAction } from "@/app/admin/actions";

interface PendingFile {
  file: File;
  caption: string;
  preview: string;
}

const CONTINENTS = ["Europa", "Asia", "América", "África", "Oceanía", "Otro"];
const STYLES = ["Mochilero clásico", "Roadtrip", "Trekking y naturaleza", "Viaje gastronómico", "Escapada cultural", "Ciudad y cultura"];

const inputCls =
  "w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:border-clay focus:ring-2 focus:ring-clay/25";
const labelCls = "mb-1.5 block text-xs font-bold tracking-wider text-stone-500 uppercase";

export default function TripForm({ trip }: { trip?: Trip }) {
  const router = useRouter();
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const storyRef = useRef<HTMLTextAreaElement>(null);

  const isEdit = Boolean(trip);

  function onFilesSelected(fileList: FileList | null) {
    if (!fileList) return;
    const next = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({ file, caption: "", preview: URL.createObjectURL(file) }));
    setPendingFiles((cur) => [...cur, ...next]);
  }

  function removeFile(index: number) {
    setPendingFiles((cur) => {
      const removed = cur[index];
      if (removed) URL.revokeObjectURL(removed.preview);
      return cur.filter((_, i) => i !== index);
    });
  }

  function insertIntoStory(snippet: string) {
    const ta = storyRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? ta.value.length;
    const value = ta.value.slice(0, start) + snippet + ta.value.slice(ta.selectionEnd ?? start);
    ta.value = value;
    ta.focus();
    const pos = start + snippet.length;
    ta.setSelectionRange(pos, pos);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.delete("__newPhotos");
    pendingFiles.forEach((pf) => {
      fd.append("photos", pf.file);
      fd.append("photoCaptions", pf.caption);
    });
    try {
      const result = await saveTripAction(fd);
      if (result?.error) {
        setError(result.error);
        setSaving(false);
        return;
      }
      if (result?.redirectTo) {
        router.push(result.redirectTo);
        router.refresh();
      }
    } catch {
      setError("Ha ocurrido un error al guardar. Inténtalo de nuevo.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      {trip ? <input type="hidden" name="id" value={trip.id} /> : null}
      {error ? (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      ) : null}

      <section className="rounded-3xl border border-sand bg-cream p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-xl font-bold">Datos del viaje</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="f-title">Título *</label>
            <input id="f-title" name="title" required defaultValue={trip?.title ?? ""} placeholder="Ej.: Japón en primavera: templos, sakura y neones" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-country">País</label>
            <input id="f-country" name="country" defaultValue={trip?.country ?? ""} placeholder="Ej.: Japón" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-region">Región / ciudades</label>
            <input id="f-region" name="region" defaultValue={trip?.region ?? ""} placeholder="Ej.: Kioto y Tokio" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-continent">Continente</label>
            <select id="f-continent" name="continent" defaultValue={trip?.continent ?? ""} className={inputCls}>
              <option value="">Sin especificar</option>
              {CONTINENTS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="f-style">Estilo de viaje</label>
            <input id="f-style" name="travelStyle" list="travel-styles" defaultValue={trip?.travelStyle ?? ""} placeholder="Ej.: Mochilero clásico" className={inputCls} />
            <datalist id="travel-styles">
              {STYLES.map((s) => (<option key={s} value={s} />))}
            </datalist>
          </div>
          <div>
            <label className={labelCls} htmlFor="f-start">Fecha de inicio</label>
            <input id="f-start" type="date" name="startDate" defaultValue={trip?.startDate ?? ""} className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-end">Fecha de fin</label>
            <input id="f-end" type="date" name="endDate" defaultValue={trip?.endDate ?? ""} className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-budget">Presupuesto total (€)</label>
            <input id="f-budget" type="number" min="0" step="any" name="budgetEur" defaultValue={trip?.budgetEur ?? ""} placeholder="Ej.: 2450" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-tags">Etiquetas (separadas por comas)</label>
            <input id="f-tags" name="tagsText" defaultValue={trip?.tags.join(", ") ?? ""} placeholder="Naturaleza, Ciudades, Fotografía" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-lat">Latitud (para el mapa)</label>
            <input id="f-lat" type="number" step="any" name="lat" defaultValue={trip?.lat ?? ""} placeholder="Ej.: 35.01" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-lng">Longitud (para el mapa)</label>
            <input id="f-lng" type="number" step="any" name="lng" defaultValue={trip?.lng ?? ""} placeholder="Ej.: 135.77" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="f-cover">Foto de portada (URL, opcional)</label>
            <input id="f-cover" name="coverUrl" defaultValue={trip?.coverUrl ?? ""} placeholder="Déjalo vacío para usar la primera foto subida" className={inputCls} />
            <p className="mt-1 text-xs text-stone-500">Si subes fotos nuevas y dejas esto vacío, la primera foto subida se usará como portada.</p>
          </div>
          <div>
            <label className={labelCls} htmlFor="f-status">Estado</label>
            <select id="f-status" name="status" defaultValue={trip?.status ?? "published"} className={inputCls}>
              <option value="published">Publicado</option>
              <option value="draft">Borrador (solo visible para ti)</option>
            </select>
          </div>
          <label className="flex items-end gap-2.5 pb-2 text-sm font-medium text-stone-700">
            <input type="checkbox" name="featured" value="1" defaultChecked={trip?.featured === 1} className="h-5 w-5 rounded accent-[#C1502E]" />
            Marcar como viaje destacado
          </label>
          <div className="sm:col-span-2">
            <label className={labelCls} htmlFor="f-excerpt">Extracto (resumen corto para las tarjetas)</label>
            <textarea id="f-excerpt" name="excerpt" rows={3} defaultValue={trip?.excerpt ?? ""} placeholder="Una o dos frases que den ganas de leer la historia…" className={inputCls} />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-sand bg-cream p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">La historia</h2>
          <div className="flex gap-2">
            <button type="button" onClick={() => insertIntoStory("\n\n## Nuevo capítulo\n\n")} className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-clay hover:text-clay-dark">
              <Heading2 className="h-3.5 w-3.5" /> Capítulo
            </button>
            <button type="button" onClick={() => insertIntoStory("\n\n> Frase para recordar\n\n")} className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:border-clay hover:text-clay-dark">
              <Quote className="h-3.5 w-3.5" /> Cita
            </button>
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-stone-500">
          Escribe en Markdown: <code className="rounded bg-sand/70 px-1">##</code> para capítulos,{" "}
          <code className="rounded bg-sand/70 px-1">**negrita**</code>, listas con{" "}
          <code className="rounded bg-sand/70 px-1">-</code> y citas con{" "}
          <code className="rounded bg-sand/70 px-1">&gt;</code>.
        </p>
        <textarea
          ref={storyRef}
          id="f-story"
          name="story"
          rows={16}
          defaultValue={trip?.story ?? ""}
          placeholder={"Cuéntalo como se lo contarías a un amigo al volver…\n\n## El primer día\n\n…"}
          className={`${inputCls} mt-4 font-mono text-[13px] leading-relaxed`}
        />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="f-highlights">Momentos que no olvido (uno por línea)</label>
            <textarea id="f-highlights" name="highlightsText" rows={5} defaultValue={trip?.highlights.join("\n") ?? ""} placeholder={"Amanecer sin multitudes en…\nLa mejor comida del viaje…"} className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="f-tips">Notas prácticas para otros viajeros</label>
            <textarea id="f-tips" name="tips" rows={5} defaultValue={trip?.tips ?? ""} placeholder="Presupuesto, mejor época, transportes, errores a evitar…" className={inputCls} />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-sand bg-cream p-5 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <ImagePlus className="h-5 w-5 text-clay" /> Fotos nuevas
        </h2>
        <p className="mt-2 text-sm text-stone-500">
          Selecciona varias fotos a la vez (JPG o PNG). Se optimizarán automáticamente a WebP.
          Añade el pie de foto de cada una si quieres que aparezca en la galería.
        </p>
        <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sand bg-white px-4 py-10 text-center transition hover:border-clay/60">
          <ImagePlus className="h-8 w-8 text-clay" />
          <span className="mt-2 text-sm font-semibold text-ink">Haz clic para elegir fotos</span>
          <span className="mt-1 text-xs text-stone-500">o arrástralas aquí · máx. 25 MB por foto</span>
          <input
            type="file"
            name="__newPhotos"
            multiple
            accept="image/*"
            className="sr-only"
            onChange={(e) => onFilesSelected(e.target.files)}
          />
        </label>

        {pendingFiles.length ? (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {pendingFiles.map((pf, i) => (
              <li key={`${pf.file.name}-${i}`} className="relative overflow-hidden rounded-2xl border border-sand bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pf.preview} alt={pf.file.name} className="h-40 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-clay"
                  aria-label={`Quitar ${pf.file.name}`}
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="p-3">
                  <p className="truncate text-xs font-medium text-stone-500">{pf.file.name}</p>
                  <input
                    value={pf.caption}
                    onChange={(e) =>
                      setPendingFiles((cur) => cur.map((x, xi) => (xi === i ? { ...x, caption: e.target.value } : x)))
                    }
                    placeholder="Pie de foto (opcional)"
                    className="mt-2 w-full rounded-lg border border-sand px-3 py-2 text-sm outline-none focus:border-clay focus:ring-2 focus:ring-clay/25"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-clay px-6 py-3 font-semibold text-white shadow transition hover:bg-clay-dark disabled:cursor-wait disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Save className="h-4.5 w-4.5" />}
          {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear viaje"}
        </button>
        <p className="text-xs text-stone-500">
          {pendingFiles.length
            ? `${pendingFiles.length} foto(s) nueva(s) se subirán al guardar.`
            : "Las fotos ya subidas se gestionan debajo del formulario."}
        </p>
      </div>
    </form>
  );
}
