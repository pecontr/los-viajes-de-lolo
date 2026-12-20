import { getUploadedPhoto, isNetlifyRuntime } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TYPE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  if (!isNetlifyRuntime()) {
    return new Response("Not found", { status: 404 });
  }
  const { path: segments } = await params;
  if (!segments?.length || segments.some((s) => s === ".." || s === "")) {
    return new Response("Not found", { status: 404 });
  }
  const key = segments.map((s) => decodeURIComponent(s)).join("/");
  const blob = await getUploadedPhoto(key);
  if (!blob) {
    return new Response("Not found", { status: 404 });
  }
  const ext = key.split(".").pop()?.toLowerCase() ?? "";
  const contentType = blob.type || TYPE_BY_EXT[ext] || "application/octet-stream";
  return new Response(blob, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
