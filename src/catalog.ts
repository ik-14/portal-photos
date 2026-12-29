import { useCallback, useEffect, useRef, useState } from "react";
import { useSessionId } from "./hooks/useSessionId";
import { bundledPhotos, type Photo } from "./photos";

export type { Photo, PlaceId } from "./photos";

type UploadedPhoto = { name: string; url: string; title?: string };

function personalPhoto(src: string, title: string): Photo {
  return { id: src, title, place: null, src, thumb: src, personal: true };
}

function isUpload(item: UploadedPhoto) {
  return typeof item?.name === "string" && /^[-\w]+\.(jpe?g|png|webp)$/i.test(item.name)
    && item.url === `/uploads/${item.name}`;
}

async function sendPhoto(file: File, sessionId: string): Promise<UploadedPhoto> {
  const data = new FormData();
  data.append("sessionId", sessionId);
  data.append("image", file);
  const response = await fetch("/api/upload", { method: "POST", body: data });
  if (!response.ok) throw new Error("Upload failed");
  const upload = await response.json();
  if (!isUpload(upload)) throw new Error("Invalid upload response");
  return upload;
}

export function useCatalog() {
  const sessionId = useSessionId();
  const [photos, setPhotos] = useState(bundledPhotos);
  const [online, setOnline] = useState(false);
  const localUrls = useRef(new Set<string>());

  useEffect(() => {
    const controller = new AbortController();
    const urls = localUrls.current;

    async function loadUploads() {
      try {
        const response = await fetch(`/api/images?sessionId=${encodeURIComponent(sessionId)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const { images } = await response.json();
        if (controller.signal.aborted || !Array.isArray(images)) return;
        const uploads = images.filter(isUpload).map((item: UploadedPhoto, index: number) =>
          personalPhoto(item.url, item.title || `My photo ${index + 1}`),
        );
        if (uploads.length) setPhotos(current => [...current, ...uploads]);
        setOnline(true);
      } catch {
        // Static hosting has no API. The catalog and local file viewer still work.
      }
    }

    if (import.meta.env.MODE !== "static") void loadUploads();
    return () => {
      controller.abort();
      urls.forEach(url => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, [sessionId]);

  // Capture sendToServer when the picker opens. A late API response must never
  // turn a visitor's choice to open a local file into an upload.
  const addPhoto = useCallback(async (file: File, sendToServer = online): Promise<Photo> => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("Choose a JPEG, PNG or WebP image.");
    }
    if (sendToServer && file.size > 10 * 1024 * 1024) {
      throw new Error("Choose a photo up to 10 MB to upload.");
    }

    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      URL.revokeObjectURL(url);
      throw new Error("This photo couldn’t be read. Try another image.");
    }

    const title = file.name.replace(/\.[^.]+$/, "").trim() || "My photo";
    let src = url;
    if (sendToServer && online) {
      try {
        src = (await sendPhoto(file, sessionId)).url;
      } catch {
        setOnline(false);
        throw new Error("Upload failed. Choose the photo again to open it on this device.");
      } finally {
        URL.revokeObjectURL(url);
      }
    } else {
      localUrls.current.add(url);
    }
    const photo = personalPhoto(src, title);
    setPhotos(current => [...current, photo]);
    return photo;
  }, [online, sessionId]);

  return { photos, addPhoto, online };
}
