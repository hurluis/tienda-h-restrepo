"use client";

import Image from "next/image";
import { type ChangeEvent, type Dispatch, type SetStateAction, useState } from "react";

import { Badge } from "@/shared/ui/badge";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlusIcon } from "@/shared/ui/icons";

import type { ImageInput } from "../../application";

import styles from "./admin.module.css";
import { ADMIN_FIELDS } from "./admin-form-data";
import type { PhotoUploadAction } from "./admin-form-state";
import {
  PHOTO_FAILED_MESSAGE,
  PHOTO_UNREADABLE_MESSAGE,
  photoUploadErrorMessage,
} from "./admin-messages";
import photoStyles from "./photo-manager.module.css";
import {
  encodePhoto,
  fitInSquare,
  PHOTO_BACKGROUND,
  PHOTO_EDGE,
  photoFileName,
} from "./reduce-photo";

/** Dibuja la foto entera, centrada, sobre un cuadrado blanco de 1200 px y la codifica (ADR-0020). */
async function reduceInBrowser(file: Blob): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_EDGE;
    canvas.height = PHOTO_EDGE;
    const context = canvas.getContext("2d");
    if (context === null) return null;
    context.fillStyle = PHOTO_BACKGROUND;
    context.fillRect(0, 0, PHOTO_EDGE, PHOTO_EDGE);
    context.imageSmoothingQuality = "high";
    const box = fitInSquare(bitmap.width, bitmap.height);
    context.drawImage(bitmap, box.x, box.y, box.width, box.height);
    bitmap.close();
    return await encodePhoto(
      (type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality)),
    );
  } catch {
    // Un archivo que el navegador no sabe abrir (por ejemplo, HEIC en Chrome).
    return null;
  }
}

const move = <T,>(list: readonly T[], from: number, to: number): T[] => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
};

/**
 * Fotos del producto (A2, A1): se agregan desde la galería o la cámara, se reducen en el navegador y se
 * suben una por una; se ordenan y se quitan. La primera es la principal. Viajan en el formulario como
 * campos ocultos, en orden.
 */
export function PhotoManager({
  images,
  onChange,
  uploadAction,
  inputId,
  error,
}: {
  images: readonly ImageInput[];
  onChange: Dispatch<SetStateAction<readonly ImageInput[]>>;
  uploadAction: PhotoUploadAction;
  inputId: string;
  error?: string;
}) {
  const [progress, setProgress] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const uploading = progress !== "";

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.currentTarget.files ?? [])];
    event.currentTarget.value = "";
    setUploadError(null);
    for (const [index, file] of files.entries()) {
      setProgress(`Subiendo foto ${index + 1} de ${files.length}…`);
      const photo = await reduceInBrowser(file);
      if (photo === null) {
        setUploadError(PHOTO_UNREADABLE_MESSAGE);
        continue;
      }
      const formData = new FormData();
      formData.append(ADMIN_FIELDS.photo, photo, photoFileName(photo));
      let result: Awaited<ReturnType<PhotoUploadAction>>;
      try {
        result = await uploadAction(formData);
      } catch {
        result = { status: "failed" };
      }
      if (result.status === "uploaded") {
        const { src } = result;
        // La misma foto subida dos veces vuelve con la misma `src`: no se repite en el producto.
        onChange((current) =>
          current.some((image) => image.src === src) ? current : [...current, { src, alt: "" }],
        );
      } else {
        setUploadError(
          result.status === "failed" ? PHOTO_FAILED_MESSAGE : photoUploadErrorMessage(result.error),
        );
      }
    }
    setProgress("");
  }

  const errorId = `${inputId}-error`;
  return (
    <div className={`${styles.field} ${error === undefined ? "" : photoStyles.invalid}`}>
      <span className={styles.label} id={`${inputId}-label`}>
        Fotos
      </span>
      <ul className={photoStyles.photos} aria-labelledby={`${inputId}-label`}>
        {images.map((image, index) => (
          <li key={image.src} className={photoStyles.photo}>
            <div className={photoStyles.frame}>
              <Image src={image.src} alt={`Foto ${index + 1}`} fill sizes="132px" />
              {index === 0 && (
                <span className={photoStyles.main}>
                  <Badge tone="neutral">Principal</Badge>
                </span>
              )}
            </div>
            <div className={photoStyles.tools}>
              <button
                type="button"
                className={photoStyles.tool}
                aria-label={`Mover la foto ${index + 1} antes`}
                disabled={index === 0}
                onClick={() => onChange((current) => move(current, index, index - 1))}
              >
                <ChevronLeftIcon />
              </button>
              <button
                type="button"
                className={photoStyles.tool}
                aria-label={`Mover la foto ${index + 1} después`}
                disabled={index === images.length - 1}
                onClick={() => onChange((current) => move(current, index, index + 1))}
              >
                <ChevronRightIcon />
              </button>
              <button
                type="button"
                className={photoStyles.tool}
                aria-label={`Quitar la foto ${index + 1}`}
                onClick={() => onChange((current) => current.filter((_, at) => at !== index))}
              >
                <CloseIcon />
              </button>
            </div>
            <input type="hidden" name={ADMIN_FIELDS.imageSrc} value={image.src} />
            <input type="hidden" name={ADMIN_FIELDS.imageAlt} value={image.alt} />
          </li>
        ))}
        <li>
          <label className={photoStyles.add} aria-disabled={uploading}>
            <input
              id={inputId}
              className="sr-only"
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={addPhotos}
              aria-invalid={error !== undefined}
              aria-describedby={
                error === undefined ? `${inputId}-hint` : `${errorId} ${inputId}-hint`
              }
            />
            <PlusIcon />
            Agregar fotos
          </label>
        </li>
      </ul>
      <p className={styles.text} role="status">
        {progress}
      </p>
      {(error !== undefined || uploadError !== null) && (
        <p className={styles.error} id={errorId} role={uploadError === null ? undefined : "alert"}>
          {uploadError ?? error}
        </p>
      )}
      <p className={styles.hint} id={`${inputId}-hint`}>
        Se reducen a 1200 × 1200 px con fondo blanco antes de subirlas. En equipos reacondicionados
        o importados de segunda, sube fotos reales del equipo.
      </p>
    </div>
  );
}
