import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { SEED_TRIPS } from "./seed-data";
import { slugify, parseList } from "./utils";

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

type Row = Record<string, unknown>;

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "lolo.db"));
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS trips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      continent TEXT NOT NULL DEFAULT '',
      lat REAL,
      lng REAL,
      start_date TEXT,
      end_date TEXT,
      excerpt TEXT NOT NULL DEFAULT '',
      story TEXT NOT NULL DEFAULT '',
      highlights TEXT NOT NULL DEFAULT '[]',
      tips TEXT NOT NULL DEFAULT '',
      budget_eur REAL,
      travel_style TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'published',
      featured INTEGER NOT NULL DEFAULT 0,
      cover_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      alt TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      width INTEGER,
      height INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_photos_trip ON photos(trip_id, sort_order);
    CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status);
  `);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) AS c FROM trips").get() as Row;
  if (Number(row.c) > 0) return;

  const insertTrip = db.prepare(`
    INSERT INTO trips (slug, title, country, region, continent, lat, lng, start_date, end_date,
      excerpt, story, highlights, tips, budget_eur, travel_style, tags, status, featured, cover_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertPhoto = db.prepare(`
    INSERT INTO photos (trip_id, url, caption, alt, sort_order) VALUES (?, ?, ?, ?, ?)
  `);

  for (const t of SEED_TRIPS) {
    const info = insertTrip.run(
      t.slug, t.title, t.country, t.region, t.continent, t.lat, t.lng,
      t.startDate, t.endDate, t.excerpt, t.story,
      JSON.stringify(t.highlights), t.tips, t.budgetEur, t.travelStyle,
      JSON.stringify(t.tags), t.status, t.featured,
      `/seed/${t.slug === "japon-en-primavera" ? "japon" : t.slug === "noruega-bajo-las-auroras" ? "noruega" : t.slug === "mexico-color-y-sabor" ? "mexico" : t.slug === "marruecos-medina-y-atlas" ? "marruecos" : t.slug === "patagonia-fin-del-mundo" ? "patagonia" : "vietnam"}/${t.coverFile}`
    );
    const tripId = Number(info.lastInsertRowid);
    const folder =
      t.slug === "japon-en-primavera" ? "japon" :
      t.slug === "noruega-bajo-las-auroras" ? "noruega" :
      t.slug === "mexico-color-y-sabor" ? "mexico" :
      t.slug === "marruecos-medina-y-atlas" ? "marruecos" :
      t.slug === "patagonia-fin-del-mundo" ? "patagonia" : "vietnam";
    t.photos.forEach((p, i) => {
      insertPhoto.run(tripId, `/seed/${folder}/${p.file}`, p.caption, p.alt, i);
    });
  }
}

function mapPhoto(row: Row): Photo {
  return {
    id: Number(row.id),
    tripId: Number(row.trip_id),
    url: String(row.url),
    caption: String(row.caption ?? ""),
    alt: String(row.alt ?? ""),
    sortOrder: Number(row.sort_order ?? 0),
    width: row.width ? Number(row.width) : null,
    height: row.height ? Number(row.height) : null,
  };
}

function mapTrip(row: Row, photos: Photo[]): Trip {
  const cover =
    (row.cover_url as string) || photos[0]?.url || "/seed/lolo/retrato.jpg";
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    country: String(row.country ?? ""),
    region: String(row.region ?? ""),
    continent: String(row.continent ?? ""),
    lat: row.lat === null || row.lat === undefined ? null : Number(row.lat),
    lng: row.lng === null || row.lng === undefined ? null : Number(row.lng),
    startDate: row.start_date ? String(row.start_date) : null,
    endDate: row.end_date ? String(row.end_date) : null,
    excerpt: String(row.excerpt ?? ""),
    story: String(row.story ?? ""),
    highlights: parseList(row.highlights as string),
    tips: String(row.tips ?? ""),
    budgetEur:
      row.budget_eur === null || row.budget_eur === undefined ? null : Number(row.budget_eur),
    travelStyle: String(row.travel_style ?? ""),
    tags: parseList(row.tags as string),
    status: String(row.status) === "draft" ? "draft" : "published",
    featured: Number(row.featured ?? 0),
    coverUrl: cover,
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
    photoCount: photos.length,
    photos,
  };
}

function photosFor(tripId: number): Photo[] {
  const rows = getDb()
    .prepare("SELECT * FROM photos WHERE trip_id = ? ORDER BY sort_order ASC, id ASC")
    .all(tripId) as Row[];
  return rows.map(mapPhoto);
}

function withPhotos(row: Row): Trip {
  return mapTrip(row, photosFor(Number(row.id)));
}

export interface ListFilters {
  publishedOnly?: boolean;
  query?: string;
  continent?: string;
  tag?: string;
}

export function listTrips(filters: ListFilters = {}): Trip[] {
  const db = getDb();
  const where: string[] = [];
  const params: string[] = [];
  if (filters.publishedOnly) {
    where.push("status = 'published'");
  }
  if (filters.continent) {
    where.push("continent = ?");
    params.push(filters.continent);
  }
  if (filters.tag) {
    where.push("tags LIKE ?");
    params.push(`%"${filters.tag}"%`);
  }
  if (filters.query) {
    where.push("(title LIKE ? OR country LIKE ? OR region LIKE ? OR excerpt LIKE ? OR tags LIKE ?)");
    const q = `%${filters.query}%`;
    params.push(q, q, q, q, q);
  }
  const sql = `SELECT * FROM trips${where.length ? " WHERE " + where.join(" AND ") : ""} ORDER BY featured DESC, start_date DESC, created_at DESC`;
  const rows = db.prepare(sql).all(...params) as Row[];
  return rows.map(withPhotos);
}

export function getTripBySlug(slug: string): Trip | null {
  const row = getDb().prepare("SELECT * FROM trips WHERE slug = ?").get(slug) as Row | undefined;
  return row ? withPhotos(row) : null;
}

export function getTripById(id: number): Trip | null {
  const row = getDb().prepare("SELECT * FROM trips WHERE id = ?").get(id) as Row | undefined;
  return row ? withPhotos(row) : null;
}

export interface PhotoWithTrip extends Photo {
  tripTitle: string;
  tripSlug: string;
  country: string;
}

export function listAllPhotos(limit = 300): PhotoWithTrip[] {
  const rows = getDb()
    .prepare(
      `SELECT p.*, t.title AS trip_title, t.slug AS trip_slug, t.country AS country
       FROM photos p JOIN trips t ON t.id = p.trip_id
       WHERE t.status = 'published'
       ORDER BY p.trip_id DESC, p.sort_order ASC
       LIMIT ?`
    )
    .all(limit) as Row[];
  return rows.map((r) => ({
    ...mapPhoto(r),
    tripTitle: String(r.trip_title),
    tripSlug: String(r.trip_slug),
    country: String(r.country),
  }));
}

export function getStats() {
  const db = getDb();
  const trips = db.prepare("SELECT COUNT(*) AS c FROM trips WHERE status = 'published'").get() as Row;
  const drafts = db.prepare("SELECT COUNT(*) AS c FROM trips WHERE status = 'draft'").get() as Row;
  const photos = db.prepare("SELECT COUNT(*) AS c FROM photos").get() as Row;
  const countries = db
    .prepare("SELECT COUNT(DISTINCT country) AS c FROM trips WHERE status = 'published' AND country != ''")
    .get() as Row;
  const continents = db
    .prepare("SELECT COUNT(DISTINCT continent) AS c FROM trips WHERE status = 'published' AND continent != ''")
    .get() as Row;
  return {
    trips: Number(trips.c),
    drafts: Number(drafts.c),
    photos: Number(photos.c),
    countries: Number(countries.c),
    continents: Number(continents.c),
  };
}

export function uniqueSlug(base: string, excludeId?: number): string {
  const db = getDb();
  const clean = slugify(base) || "viaje";
  let candidate = clean;
  let n = 2;
  for (;;) {
    const row = db.prepare("SELECT id FROM trips WHERE slug = ?").get(candidate) as Row | undefined;
    if (!row || (excludeId !== undefined && Number(row.id) === excludeId)) return candidate;
    candidate = `${clean}-${n++}`;
  }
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

export function createTrip(input: TripInput): number {
  const db = getDb();
  const slug = uniqueSlug(input.title);
  const info = db
    .prepare(
      `INSERT INTO trips (slug, title, country, region, continent, lat, lng, start_date, end_date,
        excerpt, story, highlights, tips, budget_eur, travel_style, tags, status, featured, cover_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug, input.title, input.country, input.region, input.continent, input.lat, input.lng,
      input.startDate, input.endDate, input.excerpt, input.story,
      JSON.stringify(input.highlights), input.tips, input.budgetEur, input.travelStyle,
      JSON.stringify(input.tags), input.status, input.featured, input.coverUrl
    );
  return Number(info.lastInsertRowid);
}

export function updateTrip(id: number, input: TripInput) {
  const db = getDb();
  const existing = getTripById(id);
  const slug = existing ? uniqueSlug(input.title, id) : uniqueSlug(input.title);
  db.prepare(
    `UPDATE trips SET slug=?, title=?, country=?, region=?, continent=?, lat=?, lng=?,
      start_date=?, end_date=?, excerpt=?, story=?, highlights=?, tips=?, budget_eur=?,
      travel_style=?, tags=?, status=?, featured=?, cover_url=?, updated_at=datetime('now')
     WHERE id=?`
  ).run(
    slug, input.title, input.country, input.region, input.continent, input.lat, input.lng,
    input.startDate, input.endDate, input.excerpt, input.story,
    JSON.stringify(input.highlights), input.tips, input.budgetEur, input.travelStyle,
    JSON.stringify(input.tags), input.status, input.featured, input.coverUrl, id
  );
  return slug;
}

export function deleteTrip(id: number) {
  getDb().prepare("DELETE FROM photos WHERE trip_id = ?").run(id);
  getDb().prepare("DELETE FROM trips WHERE id = ?").run(id);
}

export function addPhoto(
  tripId: number,
  url: string,
  caption: string,
  alt: string,
  width: number | null,
  height: number | null
): number {
  const db = getDb();
  const row = db.prepare("SELECT COALESCE(MAX(sort_order), -1) AS m FROM photos WHERE trip_id = ?").get(tripId) as Row;
  const info = db
    .prepare("INSERT INTO photos (trip_id, url, caption, alt, sort_order, width, height) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(tripId, url, caption, alt, Number(row.m) + 1, width, height);
  return Number(info.lastInsertRowid);
}

export function deletePhoto(photoId: number) {
  getDb().prepare("DELETE FROM photos WHERE id = ?").run(photoId);
}

export function updatePhotoMeta(photoId: number, caption: string, alt: string) {
  getDb().prepare("UPDATE photos SET caption = ?, alt = ? WHERE id = ?").run(caption, alt, photoId);
}

export function reorderPhotos(orderedIds: number[]) {
  const db = getDb();
  const stmt = db.prepare("UPDATE photos SET sort_order = ? WHERE id = ?");
  orderedIds.forEach((id, i) => stmt.run(i, id));
}

export function setTripCover(tripId: number, url: string) {
  getDb().prepare("UPDATE trips SET cover_url = ?, updated_at = datetime('now') WHERE id = ?").run(url, tripId);
}
