import fs from "node:fs";
import path from "node:path";
import type { Store } from "@netlify/blobs";
import { SEED_TRIPS } from "./seed-data";
import { slugify } from "./utils";

export interface Photo {
  id: number;
  tripId: number;
  url: string;
  caption: string;
  alt: string;
  sortOrder: number;
  width: number | null;
  height: number | null;
}

export interface Trip {
  id: number;
  slug: string;
  title: string;
  country: string;
  region: string;
  continent: string;
  lat: number | null;
  lng: number | null;
  startDate: string | null;
  endDate: string | null;
  excerpt: string;
  story: string;
  highlights: string[];
  tips: string;
  budgetEur: number | null;
  travelStyle: string;
  tags: string[];
  status: "published" | "draft";
  featured: number;
  coverUrl: string;
  createdAt: string;
  updatedAt: string;
  photoCount: number;
  photos: Photo[];
}

type StoredTrip = Omit<Trip, "photoCount">;

interface StoreData {
  trips: StoredTrip[];
  nextTripId: number;
  nextPhotoId: number;
}

export interface TripInput {
  title: string;
  country: string;
  region: string;
  continent: string;
  lat: number | null;
  lng: number | null;
  startDate: string | null;
  endDate: string | null;
  excerpt: string;
  story: string;
  highlights: string[];
  tips: string;
  budgetEur: number | null;
  travelStyle: string;
  tags: string[];
  status: "published" | "draft";
  featured: number;
  coverUrl: string;
}

export interface PhotoWithTrip extends Photo {
  tripTitle: string;
  tripSlug: string;
  country: string;
}

/*
 * Almacenamiento:
 * - En local (y en cualquier servidor con disco) se usa data/db.json.
 * - En Netlify (funciones sin disco escribible) se usa Netlify Blobs,
 *   que persiste entre despliegues. Las fotos subidas también van a Blobs
 *   y se sirven desde /api/uploads/[...path].
 */

const STORE_NAME = "los-viajes-de-lolo";
const DB_KEY = "db.json";

export function isNetlifyRuntime(): boolean {
  return process.env.NETLIFY === "true";
}

let blobStorePromise: Promise<Store> | null = null;

/**
 * Netlify Blobs se importa de forma perezosa (dynamic import) para que un
 * hipotético fallo al cargar el paquete nunca pueda tumbar el módulo
 * completo ni, por tanto, las páginas públicas.
 */
async function blobStore(): Promise<Store> {
  if (!blobStorePromise) {
    blobStorePromise = import("@netlify/blobs").then(({ getStore }) =>
      getStore({ name: STORE_NAME, consistency: "strong" })
    );
  }
  return blobStorePromise;
}

const FOLDER_BY_SLUG: Record<string, string> = {
  "japon-en-primavera": "japon",
  "noruega-bajo-las-auroras": "noruega",
  "mexico-color-y-sabor": "mexico",
  "marruecos-medina-y-atlas": "marruecos",
  "patagonia-fin-del-mundo": "patagonia",
  "vietnam-norte-a-sur": "vietnam",
};

function seedStore(): StoreData {
  let nextPhotoId = 1;
  const trips: StoredTrip[] = SEED_TRIPS.map((t, i) => {
    const folder = FOLDER_BY_SLUG[t.slug] ?? t.slug;
    const created = `${t.startDate}T12:00:00.000Z`;
    return {
      id: i + 1,
      slug: t.slug,
      title: t.title,
      country: t.country,
      region: t.region,
      continent: t.continent,
      lat: t.lat,
      lng: t.lng,
      startDate: t.startDate,
      endDate: t.endDate,
      excerpt: t.excerpt,
      story: t.story,
      highlights: t.highlights,
      tips: t.tips,
      budgetEur: t.budgetEur,
      travelStyle: t.travelStyle,
      tags: t.tags,
      status: t.status,
      featured: t.featured,
      coverUrl: `/seed/${folder}/${t.coverFile}`,
      createdAt: created,
      updatedAt: created,
      photos: t.photos.map((p, pi) => ({
        id: nextPhotoId++,
        tripId: i + 1,
        url: `/seed/${folder}/${p.file}`,
        caption: p.caption,
        alt: p.alt,
        sortOrder: pi,
        width: null,
        height: null,
      })),
    };
  });
  return { trips, nextTripId: trips.length + 1, nextPhotoId };
}

function localDbPath(): string {
  return path.join(process.cwd(), "data", "db.json");
}

async function loadStore(): Promise<StoreData> {
  if (isNetlifyRuntime()) {
    try {
      const data = (await (await blobStore()).get(DB_KEY, {
        type: "json",
        consistency: "strong",
      })) as StoreData | null;
      if (data && Array.isArray(data.trips)) return normalize(data);
      const seed = seedStore();
      await saveStore(seed);
      return seed;
    } catch {
      // Sin contexto de Blobs (p. ej. entornos parciales) el blog público
      // sigue funcionando con los datos de ejemplo en memoria.
      return seedStore();
    }
  }

  const file = localDbPath();
  try {
    const raw = fs.readFileSync(file, "utf8");
    const data = JSON.parse(raw) as StoreData;
    if (data && Array.isArray(data.trips)) return normalize(data);
  } catch {
    /* primera vez o corrupto: se siembra */
  }
  const seed = seedStore();
  await saveStore(seed);
  return seed;
}

function normalize(data: StoreData): StoreData {
  const maxTrip = data.trips.reduce((m, t) => Math.max(m, t.id), 0);
  const maxPhoto = data.trips.reduce(
    (m, t) => t.photos.reduce((mm, p) => Math.max(mm, p.id), m),
    0
  );
  return {
    trips: data.trips,
    nextTripId: data.nextTripId ?? maxTrip + 1,
    nextPhotoId: data.nextPhotoId ?? maxPhoto + 1,
  };
}

async function saveStore(data: StoreData): Promise<void> {
  if (isNetlifyRuntime()) {
    await (await blobStore()).setJSON(DB_KEY, data);
    return;
  }
  const file = localDbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

/* ---------- Fotos subidas en Netlify (Blobs) ---------- */

export async function saveUploadedPhoto(
  key: string,
  content: Blob | ArrayBuffer,
  contentType: string
): Promise<void> {
  await (await blobStore()).set(key, content as Blob, {
    metadata: { contentType },
  });
}

export async function getUploadedPhoto(key: string): Promise<Blob | null> {
  try {
    const blob = await (await blobStore()).get(key, {
      type: "blob",
      consistency: "strong",
    });
    return (blob as Blob | null) ?? null;
  } catch {
    return null;
  }
}

export async function deleteUploadedPhoto(key: string): Promise<void> {
  try {
    await (await blobStore()).delete(key);
  } catch {
    /* best effort */
  }
}

/* ---------- Conversión y ordenación ---------- */

function toTrip(t: StoredTrip): Trip {
  const photos = [...t.photos].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
  );
  return {
    ...t,
    photos,
    photoCount: photos.length,
    coverUrl: t.coverUrl || photos[0]?.url || "/seed/lolo/retrato.jpg",
  };
}

function sortTrips(trips: StoredTrip[]): StoredTrip[] {
  return [...trips].sort((a, b) => {
    if (b.featured !== a.featured) return b.featured - a.featured;
    const byDate = (b.startDate ?? "").localeCompare(a.startDate ?? "");
    if (byDate !== 0) return byDate;
    return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
  });
}

/* ---------- Consultas públicas ---------- */

export interface ListFilters {
  publishedOnly?: boolean;
  query?: string;
  continent?: string;
  tag?: string;
}

export async function listTrips(filters: ListFilters = {}): Promise<Trip[]> {
  const store = await loadStore();
  let trips = store.trips;
  if (filters.publishedOnly) trips = trips.filter((t) => t.status === "published");
  if (filters.continent) trips = trips.filter((t) => t.continent === filters.continent);
  if (filters.tag) trips = trips.filter((t) => t.tags.includes(filters.tag as string));
  if (filters.query) {
    const q = filters.query.toLowerCase();
    trips = trips.filter((t) =>
      [t.title, t.country, t.region, t.excerpt, t.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }
  return sortTrips(trips).map(toTrip);
}

export async function getTripBySlug(slug: string): Promise<Trip | null> {
  const store = await loadStore();
  const trip = store.trips.find((t) => t.slug === slug);
  return trip ? toTrip(trip) : null;
}

export async function getTripById(id: number): Promise<Trip | null> {
  const store = await loadStore();
  const trip = store.trips.find((t) => t.id === id);
  return trip ? toTrip(trip) : null;
}

export async function listAllPhotos(limit = 300): Promise<PhotoWithTrip[]> {
  const store = await loadStore();
  const published = store.trips
    .filter((t) => t.status === "published")
    .sort((a, b) => b.id - a.id);
  const out: PhotoWithTrip[] = [];
  for (const trip of published) {
    const photos = [...trip.photos].sort((a, b) => a.sortOrder - b.sortOrder);
    for (const p of photos) {
      out.push({
        ...p,
        tripTitle: trip.title,
        tripSlug: trip.slug,
        country: trip.country,
      });
    }
  }
  return out.slice(0, limit);
}

export async function getStats() {
  const store = await loadStore();
  const published = store.trips.filter((t) => t.status === "published");
  return {
    trips: published.length,
    drafts: store.trips.length - published.length,
    photos: store.trips.reduce((m, t) => m + t.photos.length, 0),
    countries: new Set(published.map((t) => t.country).filter(Boolean)).size,
    continents: new Set(published.map((t) => t.continent).filter(Boolean)).size,
  };
}

/* ---------- Mutaciones (panel de autor) ---------- */

function uniqueSlugIn(trips: StoredTrip[], base: string, excludeId?: number): string {
  const clean = slugify(base) || "viaje";
  let candidate = clean;
  let n = 2;
  for (;;) {
    const found = trips.find((t) => t.slug === candidate);
    if (!found || found.id === excludeId) return candidate;
    candidate = `${clean}-${n++}`;
  }
}

export async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
  const store = await loadStore();
  return uniqueSlugIn(store.trips, base, excludeId);
}

export async function createTrip(input: TripInput): Promise<number> {
  const store = await loadStore();
  const now = new Date().toISOString();
  const trip: StoredTrip = {
    id: store.nextTripId++,
    slug: uniqueSlugIn(store.trips, input.title),
    title: input.title,
    country: input.country,
    region: input.region,
    continent: input.continent,
    lat: input.lat,
    lng: input.lng,
    startDate: input.startDate,
    endDate: input.endDate,
    excerpt: input.excerpt,
    story: input.story,
    highlights: input.highlights,
    tips: input.tips,
    budgetEur: input.budgetEur,
    travelStyle: input.travelStyle,
    tags: input.tags,
    status: input.status,
    featured: input.featured,
    coverUrl: input.coverUrl,
    createdAt: now,
    updatedAt: now,
    photos: [],
  };
  store.trips.push(trip);
  await saveStore(store);
  return trip.id;
}

export async function updateTrip(id: number, input: TripInput): Promise<string> {
  const store = await loadStore();
  const trip = store.trips.find((t) => t.id === id);
  if (!trip) throw new Error(`Viaje ${id} no encontrado`);
  trip.slug = uniqueSlugIn(store.trips, input.title, id);
  trip.title = input.title;
  trip.country = input.country;
  trip.region = input.region;
  trip.continent = input.continent;
  trip.lat = input.lat;
  trip.lng = input.lng;
  trip.startDate = input.startDate;
  trip.endDate = input.endDate;
  trip.excerpt = input.excerpt;
  trip.story = input.story;
  trip.highlights = input.highlights;
  trip.tips = input.tips;
  trip.budgetEur = input.budgetEur;
  trip.travelStyle = input.travelStyle;
  trip.tags = input.tags;
  trip.status = input.status;
  trip.featured = input.featured;
  trip.coverUrl = input.coverUrl;
  trip.updatedAt = new Date().toISOString();
  await saveStore(store);
  return trip.slug;
}

export async function deleteTrip(id: number): Promise<void> {
  const store = await loadStore();
  store.trips = store.trips.filter((t) => t.id !== id);
  await saveStore(store);
}

export async function addPhoto(
  tripId: number,
  url: string,
  caption: string,
  alt: string,
  width: number | null,
  height: number | null
): Promise<number> {
  const store = await loadStore();
  const trip = store.trips.find((t) => t.id === tripId);
  if (!trip) throw new Error(`Viaje ${tripId} no encontrado`);
  const maxOrder = trip.photos.reduce((m, p) => Math.max(m, p.sortOrder), -1);
  const photo: Photo = {
    id: store.nextPhotoId++,
    tripId,
    url,
    caption,
    alt,
    sortOrder: maxOrder + 1,
    width,
    height,
  };
  trip.photos.push(photo);
  await saveStore(store);
  return photo.id;
}

export async function deletePhoto(photoId: number): Promise<void> {
  const store = await loadStore();
  for (const trip of store.trips) {
    trip.photos = trip.photos.filter((p) => p.id !== photoId);
  }
  await saveStore(store);
}

export async function updatePhotoMeta(
  photoId: number,
  caption: string,
  alt: string
): Promise<void> {
  const store = await loadStore();
  for (const trip of store.trips) {
    const photo = trip.photos.find((p) => p.id === photoId);
    if (photo) {
      photo.caption = caption;
      photo.alt = alt;
    }
  }
  await saveStore(store);
}

export async function reorderPhotos(orderedIds: number[]): Promise<void> {
  const store = await loadStore();
  const order = new Map(orderedIds.map((id, i) => [id, i]));
  for (const trip of store.trips) {
    for (const photo of trip.photos) {
      const idx = order.get(photo.id);
      if (idx !== undefined) photo.sortOrder = idx;
    }
  }
  await saveStore(store);
}

export async function setTripCover(tripId: number, url: string): Promise<void> {
  const store = await loadStore();
  const trip = store.trips.find((t) => t.id === tripId);
  if (!trip) return;
  trip.coverUrl = url;
  trip.updatedAt = new Date().toISOString();
  await saveStore(store);
}
