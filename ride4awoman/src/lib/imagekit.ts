import "server-only";
import ImageKit, { toFile } from "@imagekit/nodejs";

export const imageKitConfigured = () => !!(process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_URL_ENDPOINT);
let client: ImageKit | null = null;
const ik = () => (client ??= new ImageKit({ privateKey: process.env.IMAGEKIT_PRIVATE_KEY! }));

const MAX_BYTES = 8 * 1024 * 1024;
function sniff(b: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

/** Validate (type by file signature, size) and upload to ImageKit. The private key never leaves the server. */
export async function uploadImage(file: File, folder: "gallery" | "announcements") {
  if (!imageKitConfigured()) throw new Error("ImageKit is not configured. Add the IMAGEKIT_* environment variables.");
  if (!file || file.size === 0) throw new Error("Choose an image to upload.");
  if (file.size > MAX_BYTES) throw new Error("Images must be 8 MB or smaller.");
  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) throw new Error("Only JPEG, PNG or WebP images are allowed.");
  const ext = type === "image/jpeg" ? "jpg" : type === "image/png" ? "png" : "webp";
  const res = await ik().files.upload({
    file: await toFile(buf, `upload.${ext}`, { type }),
    fileName: `ride4awoman-${Date.now()}.${ext}`,
    folder: `/ride4awoman/${folder}`,
    useUniqueFileName: true,
  });
  const r = res as unknown as { fileId: string; url: string; width?: number; height?: number };
  return { fileId: r.fileId, url: r.url, width: r.width ?? null, height: r.height ?? null };
}

/** Deletes only files this app recorded in its own database. */
export async function deleteImage(fileId: string | null | undefined) {
  if (!fileId || !imageKitConfigured()) return;
  try { await ik().files.delete(fileId); } catch (e) { console.error("ImageKit delete failed", (e as Error).message); }
}

/** ImageKit URL-based transformation: resized, auto format (WebP/AVIF), quality 80. */
export function ikUrl(url: string, width: number, source: "imagekit" | "local") {
  if (source !== "imagekit") return url;
  try { const u = new URL(url); u.searchParams.set("tr", `w-${width},q-80,f-auto`); return u.toString(); } catch { return url; }
}
export function ikSrcSet(url: string, source: "imagekit" | "local", widths = [480, 960, 1600]) {
  return source === "imagekit" ? widths.map((w) => `${ikUrl(url, w, source)} ${w}w`).join(", ") : undefined;
}
