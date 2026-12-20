"use server";

import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  addPhoto,
  createTrip,
  deletePhoto,
  deleteTrip,
  deleteUploadedPhoto,
  getTripById,
  isNetlifyRuntime,
  reorderPhotos,
  saveUploadedPhoto,
  setTripCover,
  updatePhotoMeta,
  updateTrip,
  type TripInput,
} from "@/lib/db";
import { checkPassword, clearSessionCookie, isAdmin, setSessionCookie } from "@/lib/auth";

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

function str(fd: FormData, name: string): string {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
}

function numOrNull(fd: FormData, name: string): number | null {
  const v = str(fd, name);
  if (!v) return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function dateOrNull(fd: FormData, name: string): string | null {
  const v = str(fd, name);
  return v || null;
}

function splitLines(v: string): string[] {
  return v.split("\n").map((s) => s.trim()).filter(Boolean);
}

function splitComma(v: string): string[] {
  return v.split(",").map((s) => s.trim()).filter(Boolean);
}

function safeReturnTo(fd: FormData, tripId: number): string {
  const v = str(fd, "returnTo");
  return v.startsWith("/admin/") ? v : `/admin/${tripId}/editar`;
}

async function removeStoredPhoto(url: string) {
  if (url.startsWith("/api/uploads/")) {
    await deleteUploadedPhoto(decodeURIComponent(url.slice("/api/uploads/".length)));
    return;
  }
  if (!url.startsWith("/uploads/")) return;
  const diskPath = path.join(process.cwd(), "public", url);
  try {
    fs.rmSync(diskPath, { force: true });
  } catch {
    /* best effort */
  }
}

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

function revalidateAll() {
  revalidatePath("/", "layout");
}

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    redirect("/admin/login?error=1");
  }
  await setSessionCookie();
  redirect("/admin");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/");
}

export async function saveTripAction(
  formData: FormData
): Promise<{ error?: string; redirectTo?: string }> {
  await requireAdmin();

  const title = str(formData, "title");
  if (!title) return { error: "El título del viaje es obligatorio." };

  const idRaw = str(formData, "id");
  const editingId = idRaw ? Number(idRaw) : null;

  const input: TripInput = {
    title,
    country: str(formData, "country"),
    region: str(formData, "region"),
    continent: str(formData, "continent"),
    lat: numOrNull(formData, "lat"),
    lng: numOrNull(formData, "lng"),
    startDate: dateOrNull(formData, "startDate"),
    endDate: dateOrNull(formData, "endDate"),
    excerpt: str(formData, "excerpt"),
    story: str(formData, "story"),
    highlights: splitLines(str(formData, "highlightsText")),
    tips: str(formData, "tips"),
    budgetEur: numOrNull(formData, "budgetEur"),
    travelStyle: str(formData, "travelStyle"),
    tags: splitComma(str(formData, "tagsText")),
    status: str(formData, "status") === "draft" ? "draft" : "published",
    featured: formData.get("featured") ? 1 : 0,
    coverUrl: str(formData, "coverUrl"),
  };

  let tripId: number;
  if (editingId) {
    await updateTrip(editingId, input);
    tripId = editingId;
  } else {
    tripId = await createTrip(input);
  }

  const trip = await getTripById(tripId);
  if (!trip) return { error: "No se ha podido guardar el viaje." };

  const files = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);
  const captions = formData.getAll("photoCaptions").map((c) => String(c));

  if (files.length) {
    const onNetlify = isNetlifyRuntime();
    const dir = onNetlify
      ? null
      : path.join(process.cwd(), "public", "uploads", trip.slug);
    if (dir) fs.mkdirSync(dir, { recursive: true });
    let firstNewUrl: string | null = null;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      if (file.size > 25 * 1024 * 1024) continue;
      const caption = (captions[i] ?? "").trim();
      try {
        if (onNetlify) {
          // En Netlify no hay disco: la foto va a Netlify Blobs tal cual
          // y se sirve desde /api/uploads/<clave>.
          const ext = EXT_BY_TYPE[file.type] ?? "jpg";
          const name = `${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
          const key = `${trip.slug}/${name}`;
          await saveUploadedPhoto(key, file, file.type);
          const url = `/api/uploads/${key}`;
          await addPhoto(tripId, url, caption, caption || trip.title, null, null);
          if (!firstNewUrl) firstNewUrl = url;
        } else {
          const sharp = (await import("sharp")).default;
          const buffer = Buffer.from(await file.arrayBuffer());
          const name = `${Date.now()}-${randomUUID().slice(0, 8)}.webp`;
          const dest = path.join(dir as string, name);
          const info = await sharp(buffer)
            .rotate()
            .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
            .webp({ quality: 82 })
            .toFile(dest);
          const url = `/uploads/${trip.slug}/${name}`;
          await addPhoto(tripId, url, caption, caption || trip.title, info.width, info.height);
          if (!firstNewUrl) firstNewUrl = url;
        }
      } catch {
        continue;
      }
    }

    if (firstNewUrl && !input.coverUrl) {
      await setTripCover(tripId, firstNewUrl);
    }
  }

  revalidateAll();
  return { redirectTo: `/admin/${tripId}/editar?saved=1` };
}

export async function deleteTripAction(formData: FormData) {
  await requireAdmin();
  const id = Number(str(formData, "id"));
  const trip = await getTripById(id);
  if (trip) {
    for (const p of trip.photos) {
      await removeStoredPhoto(p.url);
    }
    await deleteTrip(id);
  }
  revalidateAll();
  redirect("/admin");
}

export async function deletePhotoAction(formData: FormData) {
  await requireAdmin();
  const photoId = Number(str(formData, "photoId"));
  const tripId = Number(str(formData, "tripId"));
  const trip = await getTripById(tripId);
  const photo = trip?.photos.find((p) => p.id === photoId);
  if (photo) {
    await removeStoredPhoto(photo.url);
    const remaining = trip!.photos.filter((p) => p.id !== photoId);
    if (trip!.coverUrl === photo.url) {
      await setTripCover(tripId, remaining[0]?.url ?? "");
    }
    await deletePhoto(photoId);
  }
  revalidateAll();
  redirect(safeReturnTo(formData, tripId));
}

export async function updatePhotoAction(formData: FormData) {
  await requireAdmin();
  const photoId = Number(str(formData, "photoId"));
  const tripId = Number(str(formData, "tripId"));
  await updatePhotoMeta(photoId, str(formData, "caption"), str(formData, "alt"));
  revalidateAll();
  redirect(safeReturnTo(formData, tripId));
}

export async function movePhotoAction(formData: FormData) {
  await requireAdmin();
  const tripId = Number(str(formData, "tripId"));
  const photoId = Number(str(formData, "photoId"));
  const dir = str(formData, "dir") === "down" ? 1 : -1;
  const trip = await getTripById(tripId);
  if (trip) {
    const ids = trip.photos.map((p) => p.id);
    const idx = ids.indexOf(photoId);
    const swap = idx + dir;
    if (idx >= 0 && swap >= 0 && swap < ids.length) {
      [ids[idx], ids[swap]] = [ids[swap], ids[idx]];
      await reorderPhotos(ids);
    }
  }
  revalidateAll();
  redirect(safeReturnTo(formData, tripId));
}

export async function setCoverAction(formData: FormData) {
  await requireAdmin();
  const tripId = Number(str(formData, "tripId"));
  await setTripCover(tripId, str(formData, "url"));
  revalidateAll();
  redirect(safeReturnTo(formData, tripId));
}
