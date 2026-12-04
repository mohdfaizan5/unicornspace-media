"use client";

import { useEffect, useState } from "react";
import { createId } from "@/features/studio/lib/ids";

/**
 * MOCK OBJECT STORAGE. Images are compressed in the browser and kept in IndexedDB.
 *
 * BACKEND: a private Neon Object Storage bucket. A server action checks the role,
 * rejects anything over MAX_IMAGE_BYTES, and returns a presigned upload URL; the
 * database stores only the object key. Reads use short-lived presigned URLs.
 * Never delete an object that a video snapshot still points at.
 */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const QUALITY = 0.8;
const MAX_EDGE = 2400;
const DB_NAME = "studio:images";
const STORE = "images";

export const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export async function compressImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("That file isn't an image.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error(`Images must be under 10 MB. This one is ${formatBytes(file.size)}.`);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This image format couldn't be read.");
  });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", QUALITY));
  if (!blob) throw new Error("This image couldn't be compressed.");
  // Already-optimised files can grow when re-encoded; keep whichever is smaller.
  return blob.size < file.size ? blob : file;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveImage(blob: Blob): Promise<string> {
  const key = createId("img");
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
  db.close();
  return key;
}

async function readImage(key: string): Promise<Blob | undefined> {
  const db = await open();
  const blob = await new Promise<Blob | undefined>((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(key);
    request.onsuccess = () => resolve(request.result as Blob | undefined);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return blob;
}

/** undefined while loading, null when the image isn't in this browser. */
export function useImageUrl(key?: string): string | null | undefined {
  const [loaded, setLoaded] = useState<{ key: string; url: string | null }>();

  useEffect(() => {
    if (!key) return;
    let url: string | null = null;
    let cancelled = false;
    readImage(key)
      .catch(() => undefined)
      .then((blob) => {
        if (cancelled) return;
        url = blob ? URL.createObjectURL(blob) : null;
        setLoaded({ key, url });
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [key]);

  return key && loaded?.key === key ? loaded.url : undefined;
}
