import { listAllPhotos } from "@/lib/db";
import PhotoGallery from "@/components/PhotoGallery";

export const dynamic = "force-dynamic";

export const metadata = { title: "Galería de fotos" };

export default async function PhotosPage() {
  const photos = await listAllPhotos(400);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-xs font-bold tracking-widest text-clay uppercase">La mochila fotográfica</p>
      <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">Todas las fotos</h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        {photos.length} imágenes de todos los viajes publicados. Haz clic en cualquiera
        para verla en grande con su historia; el pie te lleva de vuelta al viaje.
      </p>
      <div className="mt-8">
        <PhotoGallery
          items={photos.map((p) => ({
            url: p.url,
            caption: p.caption || p.alt,
            alt: p.alt || p.caption,
            label: `${p.country} — ${p.tripTitle}`,
            href: `/viajes/${p.tripSlug}`,
          }))}
        />
      </div>
    </div>
  );
}
