import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_BYTES = 6 * 1024 * 1024;

function matchesSignature(b: Buffer, ext: string): boolean {
  if (ext === "jpg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (ext === "png") return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (ext === "webp") return b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

/**
 * Saves product photos and returns their public URLs.
 * Production (Vercel): photos go to Vercel Blob so they survive redeploys. Needs BLOB_READ_WRITE_TOKEN.
 * Local development without the token: photos are written to public/uploads.
 */
export async function saveProductImages(files: File[]): Promise<string[]> {
  const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const dir = path.join(process.cwd(), "public", "uploads");
  if (!useBlob) await mkdir(dir, { recursive: true });

  const urls: string[] = [];
  for (const file of files) {
    if (!file || file.size === 0) continue;
    const ext = TYPES[file.type];
    if (!ext) throw new Error(`${file.name}: use a JPG, PNG or WebP photo.`);
    if (file.size > MAX_BYTES) throw new Error(`${file.name} is larger than 6 MB.`);
    const bytes = Buffer.from(await file.arrayBuffer());
    // Check the file's real signature, not the browser-supplied type, so a renamed script cannot be saved.
    if (!matchesSignature(bytes, ext)) throw new Error(`${file.name} is not a valid ${ext.toUpperCase()} image.`);

    const name = `${randomUUID()}.${ext}`;
    if (useBlob) {
      const blob = await put(`products/${name}`, bytes, { access: "public", contentType: file.type, addRandomSuffix: false });
      urls.push(blob.url);
    } else {
      await writeFile(path.join(dir, name), bytes);
      urls.push(`/uploads/${name}`);
    }
  }
  return urls;
}
