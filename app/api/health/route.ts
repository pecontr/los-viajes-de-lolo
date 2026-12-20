import { getStats, listTrips } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface Step {
  name: string;
  ok: boolean;
  detail: string;
}

/**
 * Diagnóstico rápido del despliegue: prueba, sin tumbar la respuesta,
 * la importación de Netlify Blobs, el acceso a los datos del blog y
 * la carga de sharp. Devuelve siempre 200 con el detalle por pasos.
 */
export async function GET() {
  const steps: Step[] = [];

  steps.push({
    name: "entorno",
    ok: true,
    detail: `NETLIFY=${process.env.NETLIFY ?? "—"} node=${process.version}`,
  });

  try {
    const blobs = await import("@netlify/blobs");
    steps.push({
      name: "import @netlify/blobs",
      ok: typeof blobs.getStore === "function",
      detail: typeof blobs.getStore === "function" ? "ok" : "getStore ausente",
    });
    if (typeof blobs.getStore === "function") {
      const store = blobs.getStore({
        name: "los-viajes-de-lolo",
        consistency: "strong",
      });
      const data = await store.get("db.json", {
        type: "json",
        consistency: "strong",
      });
      steps.push({
        name: "lectura blobs db.json",
        ok: true,
        detail: data ? "datos presentes" : "sin datos todavía (se sembrarán)",
      });
    }
  } catch (err) {
    steps.push({
      name: "netlify blobs",
      ok: false,
      detail: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    });
  }

  try {
    const trips = await listTrips({ publishedOnly: true });
    const stats = await getStats();
    steps.push({
      name: "datos del blog",
      ok: trips.length > 0,
      detail: `${stats.trips} viajes publicados, ${stats.photos} fotos`,
    });
  } catch (err) {
    steps.push({
      name: "datos del blog",
      ok: false,
      detail: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    });
  }

  try {
    await import("sharp");
    steps.push({ name: "import sharp", ok: true, detail: "ok" });
  } catch (err) {
    steps.push({
      name: "import sharp",
      ok: false,
      detail: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
    });
  }

  return Response.json(
    { ok: steps.every((s) => s.ok || s.name === "netlify blobs" || s.name === "lectura blobs db.json"), steps },
    { headers: { "Cache-Control": "no-store" } }
  );
}
