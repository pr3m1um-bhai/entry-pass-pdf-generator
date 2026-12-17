import JSZip from "jszip";
import type { BulkParticipant } from "./bulk";

/**
 * Bulk participant photos. Photos are matched to CSV rows by file name:
 * the participantId, the registrationNumber, the full name, or the exact
 * file name written in the optional CSV `photo` column. Everything stays
 * in the browser — photos are downscaled locally and never uploaded.
 */

export interface BulkPhoto {
  /** Normalized match key derived from the file name. */
  key: string;
  /** Original file name, shown in the UI. */
  fileName: string;
  /** Downscaled image as a data URL, ready for the pass template. */
  dataUrl: string;
}

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"];

/** Longest side of a stored photo, in pixels. Keeps bulk PDFs light. */
const MAX_PHOTO_PX = 800;

export function isImageName(name: string): boolean {
  const lower = name.toLowerCase();
  return IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Normalizes a file name or CSV value into a match key: basename only,
 * extension removed, lowercased, spaces and underscores removed.
 * "Photos/QCSC-P24-1001.JPG" -> "qcsc-p24-1001"; "Rahim Uddin.png" -> "rahimuddin".
 */
export function normalizePhotoKey(raw: string): string {
  const base = raw.split(/[\\/]/).pop() ?? raw;
  const withoutExt = base.replace(/\.[a-z0-9]+$/i, "");
  return withoutExt.toLowerCase().replace(/[\s_]+/g, "").trim();
}

function participantKeys(p: BulkParticipant): string[] {
  const keys: string[] = [];
  if (p.photoFile) keys.push(normalizePhotoKey(p.photoFile));
  keys.push(normalizePhotoKey(p.form.participantId));
  keys.push(normalizePhotoKey(p.form.registrationNumber));
  keys.push(normalizePhotoKey(p.form.fullName));
  return keys.filter(Boolean);
}

/**
 * Matches photos to participants. Returns a map from CSV row number to the
 * matched photo. The CSV `photo` column wins over ID/reg/name matching.
 */
export function matchPhotos(
  participants: BulkParticipant[],
  photos: BulkPhoto[]
): Map<number, BulkPhoto> {
  const byKey = new Map<string, BulkPhoto>();
  for (const photo of photos) {
    if (!byKey.has(photo.key)) byKey.set(photo.key, photo);
  }
  const matched = new Map<number, BulkPhoto>();
  for (const p of participants) {
    for (const key of participantKeys(p)) {
      const photo = byKey.get(key);
      if (photo) {
        matched.set(p.rowNumber, photo);
        break;
      }
    }
  }
  return matched;
}

/** Photos whose key matched no participant (likely a naming mistake). */
export function unusedPhotos(
  participants: BulkParticipant[],
  photos: BulkPhoto[],
  matched: Map<number, BulkPhoto>
): BulkPhoto[] {
  const used = new Set(Array.from(matched.values()).map((p) => p.key));
  void participants;
  return photos.filter((p) => !used.has(p.key));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

/**
 * Reads an image file, downscales it to at most MAX_PHOTO_PX on the longest
 * side, and returns it as a JPEG data URL. Falls back to the raw file data
 * URL if canvas processing is unavailable.
 */
export async function fileToPhotoDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const scale = Math.min(1, MAX_PHOTO_PX / Math.max(img.naturalWidth, img.naturalHeight));
    if (scale >= 1 && file.size < 600_000) {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas unavailable");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function blobToPhoto(blob: Blob, fileName: string): Promise<BulkPhoto> {
  const file = new File([blob], fileName, { type: blob.type || "image/jpeg" });
  const dataUrl = await fileToPhotoDataUrl(file);
  return { key: normalizePhotoKey(fileName), fileName, dataUrl };
}

/**
 * Turns the user's selection (image files and/or one ZIP of photos) into
 * BulkPhoto entries. Non-image files are ignored and reported by name.
 */
export async function collectPhotos(
  files: File[]
): Promise<{ photos: BulkPhoto[]; ignored: string[] }> {
  const photos: BulkPhoto[] = [];
  const ignored: string[] = [];

  for (const file of files) {
    if (file.name.toLowerCase().endsWith(".zip")) {
      try {
        const zip = await JSZip.loadAsync(file);
        for (const entry of Object.values(zip.files)) {
          if (entry.dir) continue;
          const base = entry.name.split("/").pop() ?? entry.name;
          if (base.startsWith(".") || entry.name.includes("__MACOSX")) continue;
          if (!isImageName(base)) {
            ignored.push(base);
            continue;
          }
          const blob = await entry.async("blob");
          photos.push(await blobToPhoto(blob, base));
        }
      } catch {
        ignored.push(`${file.name} (could not be opened as ZIP)`);
      }
    } else if (isImageName(file.name) || file.type.startsWith("image/")) {
      try {
        photos.push(await blobToPhoto(file, file.name));
      } catch {
        ignored.push(file.name);
      }
    } else {
      ignored.push(file.name);
    }
  }

  // De-duplicate by key: the first file with a given name wins.
  const seen = new Set<string>();
  const deduped = photos.filter((p) => {
    if (seen.has(p.key)) return false;
    seen.add(p.key);
    return true;
  });
  return { photos: deduped, ignored };
}

const DEMO_COLORS = ["#2563eb", "#059669", "#d97706", "#7c3aed", "#db2777"];

/**
 * A fictional initials photo for the "Try Sample Data" demo, so users can
 * see bulk photos working without supplying real photos.
 */
export function makeDemoBulkPhoto(fullName: string, index: number): BulkPhoto {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 592;
  const ctx = canvas.getContext("2d");
  const color = DEMO_COLORS[index % DEMO_COLORS.length];
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.arc(240, 215, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(240, 540, 200, 160, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    const initials = fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join("")
      .toUpperCase();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 120px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(initials || "?", 240, 260);
    ctx.font = "bold 34px Arial, sans-serif";
    ctx.fillText("DEMO PHOTO", 240, 555);
  }
  const fileName = `${fullName.trim()}.png`;
  return {
    key: normalizePhotoKey(fileName),
    fileName,
    dataUrl: canvas.toDataURL("image/png"),
  };
}

/** Waits until an image data URL is decoded and paintable. */
export async function preloadPhoto(dataUrl: string | null): Promise<void> {
  if (!dataUrl) return;
  try {
    await loadImage(dataUrl);
  } catch {
    // A photo that fails to decode simply renders as its alt box; the
    // capture still proceeds so one bad photo cannot block the batch.
  }
}
