import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Camera, Compass, NotebookPen } from "lucide-react";
import { getStats, listTrips } from "@/lib/db";
import { formatDateShort } from "@/lib/utils";
import PhotoGallery from "@/components/PhotoGallery";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sobre Lolo" };

export default async function AboutPage() {
  const stats = await getStats();
  const trips = [...(await listTrips({ publishedOnly: true }))].sort((a, b) =>
    (a.startDate ?? "").localeCompare(b.startDate ?? "")
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold tracking-widest text-clay uppercase">Detrás de la mochila</p>
      <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">Hola, soy Lolo</h1>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[420px_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-3xl border border-sand shadow-sm">
          <Image
            src="/seed/lolo/retrato.jpg"
            alt="Lolo de espaldas con su mochila roja junto a un lago de montaña"
            width={840}
            height={680}
            sizes="(max-width: 1024px) 100vw, 420px"
            className="h-auto w-full object-cover"
          />
          <p className="bg-cream px-5 py-3 text-center text-sm text-stone-500 italic">
            «La mochila pesa menos si la historia merece la pena.»
          </p>
        </div>

        <div className="space-y-5 text-lg leading-relaxed text-stone-700">
          <p>
            Me llamo <strong className="text-ink">Manolo</strong>, pero en cuanto cojo la
            mochila dejo de ser Manolo y paso a ser <strong className="text-ink">Lolo</strong>.
            Este blog nace de una libreta de papel chaquetera y de la terquedad de contar
            cada viaje como se lo contaría a un amigo: sin prisa, con nombres, con olores
            y con las fotos de verdad.
          </p>
          <p>
            Viajo madrugando para fotografiar los sitios vacíos, regateando en los zocos,
            comiendo en los puestos con más cola y durmiendo donde quepa la tienda. Luego
            vuelvo a casa, revelo las fotos y escribo la historia aquí, en{" "}
            <em>Los viajes de Lolo</em>.
          </p>
          <p>
            Si estás leyendo esto, probablemente también te pica el gusanillo. Bienvenido:
            ponte cómodo, el álbum está abierto y el próximo destino aún está por decidir.
          </p>

          <dl className="grid grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl border border-sand bg-cream p-4 text-center">
              <dd className="font-display text-3xl font-bold text-clay">{stats.trips}</dd>
              <dt className="mt-1 text-xs font-semibold tracking-wider text-stone-500 uppercase">Viajes</dt>
            </div>
            <div className="rounded-2xl border border-sand bg-cream p-4 text-center">
              <dd className="font-display text-3xl font-bold text-clay">{stats.countries}</dd>
              <dt className="mt-1 text-xs font-semibold tracking-wider text-stone-500 uppercase">Países</dt>
            </div>
            <div className="rounded-2xl border border-sand bg-cream p-4 text-center">
              <dd className="font-display text-3xl font-bold text-clay">{stats.photos}</dd>
              <dt className="mt-1 text-xs font-semibold tracking-wider text-stone-500 uppercase">Fotos</dt>
            </div>
          </dl>

          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            {[
              { icon: NotebookPen, title: "Escribo", text: "La historia completa de cada viaje, con sus notas prácticas al final." },
              { icon: Camera, title: "Fotografío", text: "Amaneceres, mercados y gente. Cada foto lleva su pie con la memoria del momento." },
              { icon: Compass, title: "Me pierdo", text: "Sin GPS en los cascos antiguos. Lo mejor del viaje suele estar dos calles más allá." },
            ].map((i) => (
              <div key={i.title} className="rounded-2xl border border-sand bg-cream p-4">
                <i.icon className="h-6 w-6 text-clay" />
                <h3 className="mt-2 font-display text-lg font-bold text-ink">{i.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{i.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LÍNEA DE TIEMPO */}
      <section className="mt-16">
        <h2 className="font-display text-3xl font-bold">El cuaderno, por orden</h2>
        <ol className="relative mt-8 space-y-4 border-l-2 border-sand pl-6">
          {trips.map((t) => (
            <li key={t.id} className="relative">
              <span className="absolute top-5 -left-[31px] h-3 w-3 rounded-full bg-clay ring-4 ring-paper" />
              <Link
                href={`/viajes/${t.slug}`}
                className="group flex flex-col gap-3 rounded-2xl border border-sand bg-cream p-4 shadow-sm transition hover:border-clay/50 sm:flex-row sm:items-center"
              >
                <Image src={t.coverUrl} alt={t.title} width={180} height={110} className="h-24 w-full rounded-xl object-cover sm:w-40" />
                <span className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500">
                    <CalendarDays className="h-3.5 w-3.5 text-clay" /> {formatDateShort(t.startDate)} · {t.country}
                  </span>
                  <span className="mt-1 block font-display text-xl font-bold group-hover:text-clay-dark">{t.title}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-stone-600">{t.excerpt}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-clay" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* FOTOS DE LOLO */}
      <section className="mt-16">
        <h2 className="font-display text-3xl font-bold">Lolo en ruta</h2>
        <div className="mt-6">
          <PhotoGallery
            items={[
              { url: "/seed/lolo/aeropuerto.jpg", caption: "Esperando el vuelo con la maleta entre los pies: el ritual de siempre", alt: "Hombre esperando en un aeropuerto con una maleta" },
              { url: "/seed/lolo/furgoneta.jpg", caption: "Roadtrip por carretera secundaria: la furgoneta sabe el camino", alt: "Furgoneta amarilla en una carretera entre rocas rojas" },
              { url: "/seed/lolo/nubes.jpg", caption: "Ventana 23A, sobre las nubes: donde empiezan todas las historias", alt: "Vista desde la ventanilla de un avión sobre las nubes al atardecer" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
