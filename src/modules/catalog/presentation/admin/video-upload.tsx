"use client";

import { type ChangeEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";

import {
  MAX_VIDEO_BYTES,
  VIDEO_UPLOAD_ACCEPT,
  VIDEO_UPLOAD_POLICY,
} from "@/shared/config/video-upload";
import { buttonClass } from "@/shared/ui/button";
import { AlertIcon, CheckIcon, PlusIcon } from "@/shared/ui/icons";

import type { VideoInput } from "../../application";
import { validateVideoUpload, VIDEO_TITLE_MAX_LENGTH, videoTypeFromExtension } from "../../domain";

import styles from "./admin.module.css";
import { formatMegabytes } from "./admin-messages";
import type { VideoUploadRequestAction } from "./admin-form-state";
import { isTrustedUploadTicket, putVideo } from "./upload-video";
import uploadStyles from "./video-upload.module.css";
import {
  VIDEO_UPLOAD_CANCELED_MESSAGE,
  VIDEO_UPLOAD_DONE_MESSAGE,
  VIDEO_UPLOAD_PREPARE_FAILED_MESSAGE,
  VIDEO_UPLOAD_UNAVAILABLE_MESSAGE,
  videoPutFailureMessage,
  videoUploadErrorMessage,
} from "./video-upload-messages";

/** El selector de archivo: tras subir, el foco vuelve aquí para que la confirmación y la vista previa sigan a la vista. */
export const UPLOAD_PICK_ID = "editor-video-file";
const TITLE_ID = "editor-video-upload-title";
const UPLOAD_ID = "editor-video-upload";
const CANCEL_ID = "editor-video-cancel";
/** Lo escribe `VideoSection` cuando el producto ya tiene el máximo de videos. */
const FULL_NOTE_ID = "editor-videos-full";

type Phase = "idle" | "preparing" | "uploading";
type Notice = { readonly kind: "error" | "info" | "success"; readonly text: string };

const PHASE_TEXT: Record<Exclude<Phase, "idle">, string> = {
  preparing: "Preparando la subida…",
  uploading: "Subiendo el video…",
};

/** El título que se propone: el nombre del archivo sin su extensión, con el largo que admite el servidor. */
const titleFromFileName = (fileName: string) =>
  fileName
    .replace(/\.[^.]*$/, "")
    .trim()
    .slice(0, VIDEO_TITLE_MAX_LENGTH);

/**
 * Subir un video desde el dispositivo (galería, y cámara en Android; archivos en el computador). El archivo
 * se valida aquí y otra vez en el servidor, que entrega una URL firmada; el navegador lo sube directo al
 * almacenamiento con progreso y se puede cancelar. Al terminar, el video entra a la lista del editor; nada
 * se publica hasta guardar el producto (ADR-0023).
 */
export function VideoUploader({
  requestUpload,
  available,
  full,
  onUploaded,
  onBusyChange,
}: {
  requestUpload: VideoUploadRequestAction;
  /** Falso cuando el entorno no tiene la clave de servicio del almacenamiento. */
  available: boolean;
  /** El producto ya tiene el máximo de videos. */
  full: boolean;
  onUploaded: (video: VideoInput) => void;
  /** Avisa si hay una subida en curso, para que el resto del formulario espere. */
  onBusyChange: (busy: boolean) => void;
}) {
  const [selected, setSelected] = useState<{ file: File; contentType: string } | null>(null);
  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [canceling, setCanceling] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);
  const toFocus = useRef<string | null>(null);

  const uploading = phase !== "idle";
  const blocked = full || uploading;
  const total = selected?.file.size ?? 0;
  const percent = total === 0 ? 0 : Math.min(100, Math.floor((loaded / total) * 100));

  useEffect(() => {
    if (toFocus.current === null) return;
    document.getElementById(toFocus.current)?.focus();
    toFocus.current = null;
  });

  // Cerrar la pestaña con una subida a medias la perdería: el navegador pregunta antes.
  useEffect(() => {
    if (!uploading) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [uploading]);

  // Si el editor se cierra (otra página del panel), la subida se cancela en lugar de seguir sin pantalla.
  useEffect(() => {
    return () => controller.current?.abort();
  }, []);

  if (!available) {
    return (
      <fieldset className={styles.field}>
        <legend>Subir un video desde tu dispositivo</legend>
        <p className={styles.text}>{VIDEO_UPLOAD_UNAVAILABLE_MESSAGE}</p>
      </fieldset>
    );
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    // Vaciar el campo deja elegir de nuevo el mismo archivo después de un error.
    event.currentTarget.value = "";
    if (file === undefined) return;
    setPreview(null);
    // Algunos sistemas no declaran el tipo de un .mp4 o .webm: se deduce de la extensión.
    const mimeType =
      file.type !== "" ? file.type : (videoTypeFromExtension(file.name, VIDEO_UPLOAD_POLICY) ?? "");
    const verdict = validateVideoUpload(
      { fileName: file.name, mimeType, sizeBytes: file.size },
      VIDEO_UPLOAD_POLICY,
    );
    if (!verdict.ok) {
      setSelected(null);
      setNotice({ kind: "error", text: videoUploadErrorMessage(verdict.error, file.size) });
      return;
    }
    setSelected({ file, contentType: verdict.value.contentType });
    setTitle(titleFromFileName(file.name));
    setNotice(null);
  }

  async function upload() {
    if (selected === null || uploading) return;
    const { file, contentType } = selected;
    const attempt = new AbortController();
    controller.current = attempt;
    setNotice(null);
    setPreview(null);
    setLoaded(0);
    setCanceling(false);
    setPhase("preparing");
    onBusyChange(true);
    toFocus.current = CANCEL_ID;
    try {
      const permission = await requestUpload({
        fileName: file.name,
        mimeType: contentType,
        sizeBytes: file.size,
      }).catch(() => ({ status: "failed" }) as const);
      if (attempt.signal.aborted) {
        setNotice({ kind: "info", text: VIDEO_UPLOAD_CANCELED_MESSAGE });
        toFocus.current = UPLOAD_ID;
        return;
      }
      if (permission.status !== "ready") {
        setNotice({
          kind: "error",
          text:
            permission.status === "rejected"
              ? videoUploadErrorMessage(permission.error, file.size)
              : VIDEO_UPLOAD_PREPARE_FAILED_MESSAGE,
        });
        toFocus.current = UPLOAD_ID;
        return;
      }
      // Defensa en profundidad: la acción es del propio servidor, pero el navegador no manda el archivo ni
      // muestra nada que no apunte al almacenamiento de la tienda.
      if (!isTrustedUploadTicket(permission)) {
        setNotice({ kind: "error", text: VIDEO_UPLOAD_PREPARE_FAILED_MESSAGE });
        toFocus.current = UPLOAD_ID;
        return;
      }
      setPhase("uploading");
      const outcome = await putVideo(
        permission.uploadUrl,
        // `slice` fija el tipo aunque el sistema no lo hubiera declarado; el bucket solo recibe MP4 y WebM.
        file.slice(0, file.size, contentType),
        { signal: attempt.signal, onProgress: (sent) => setLoaded(Math.min(sent, file.size)) },
      );
      if (outcome.ok) {
        onUploaded({ url: permission.publicUrl, title: title.trim() });
        setPreview(permission.publicUrl);
        setSelected(null);
        setTitle("");
        setNotice({ kind: "success", text: VIDEO_UPLOAD_DONE_MESSAGE });
        return;
      }
      toFocus.current = UPLOAD_ID;
      setNotice(
        outcome.reason === "aborted"
          ? { kind: "info", text: VIDEO_UPLOAD_CANCELED_MESSAGE }
          : {
              kind: "error",
              text: videoPutFailureMessage(outcome.reason, file.size, MAX_VIDEO_BYTES),
            },
      );
    } finally {
      controller.current = null;
      setPhase("idle");
      setCanceling(false);
      onBusyChange(false);
    }
  }

  function cancel() {
    setCanceling(true);
    controller.current?.abort();
  }

  function uploadOnEnter(event: KeyboardEvent<HTMLFieldSetElement>) {
    // Enter en el título sube el video; no debe guardar el formulario de los videos.
    if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement)) return;
    if (event.target.type === "file") return;
    event.preventDefault();
    void upload();
  }

  // Un solo `role="status"` (ya es una región viva cortés): su texto cambia en su lugar, de "Preparando" a
  // "Subiendo" y luego a la confirmación o al aviso de cancelación. Los errores van aparte, en una alerta.
  const statusText = uploading
    ? canceling
      ? "Cancelando…"
      : PHASE_TEXT[phase]
    : notice !== null && notice.kind !== "error"
      ? notice.text
      : null;
  const retry = notice?.kind === "error";
  const hintId = `${UPLOAD_PICK_ID}-hint`;

  return (
    <fieldset className={`${styles.field} ${uploadStyles.upload}`} onKeyDown={uploadOnEnter}>
      <legend>Subir un video desde tu dispositivo</legend>
      <div className={styles.field}>
        <label className={uploadStyles.pick} aria-disabled={blocked}>
          <input
            id={UPLOAD_PICK_ID}
            className="sr-only"
            type="file"
            accept={VIDEO_UPLOAD_ACCEPT}
            disabled={blocked}
            onChange={choose}
            aria-describedby={full ? `${hintId} ${FULL_NOTE_ID}` : hintId}
          />
          <PlusIcon />
          Elegir un video
        </label>
        <p className={styles.hint} id={hintId}>
          Formato MP4 o WebM, de hasta {formatMegabytes(MAX_VIDEO_BYTES)}. En el celular elige un
          video de la galería. En Android también puedes grabarlo con la cámara; los .mov del iPhone
          no se admiten.
        </p>
      </div>

      {selected !== null && (
        <>
          <div className={uploadStyles.file}>
            <span className={uploadStyles.fileName}>{selected.file.name}</span>
            <span className={uploadStyles.fileSize}>
              {formatMegabytes(selected.file.size)} (máximo {formatMegabytes(MAX_VIDEO_BYTES)})
            </span>
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor={TITLE_ID}>
              Título <span className={styles.optional}>(opcional)</span>
            </label>
            <input
              id={TITLE_ID}
              className={styles.input}
              autoComplete="off"
              maxLength={VIDEO_TITLE_MAX_LENGTH}
              value={title}
              disabled={uploading}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
        </>
      )}

      {uploading && (
        <div className={uploadStyles.progress}>
          <progress
            className={uploadStyles.bar}
            max={100}
            value={percent}
            aria-label="Avance de la subida del video"
          />
          <p className={uploadStyles.amount}>
            {percent} % · {formatMegabytes(loaded)} de {formatMegabytes(total)}
          </p>
        </div>
      )}

      {(selected !== null || uploading) && (
        <div className={styles.actions}>
          {uploading ? (
            <button
              type="button"
              id={CANCEL_ID}
              className={buttonClass({ variant: "outline" })}
              disabled={canceling}
              onClick={cancel}
            >
              Cancelar
            </button>
          ) : (
            <button
              type="button"
              id={UPLOAD_ID}
              className={buttonClass({ variant: "outline" })}
              onClick={() => void upload()}
            >
              {retry ? "Reintentar" : "Subir video"}
            </button>
          )}
        </div>
      )}

      {statusText !== null && (
        <p className={notice?.kind === "success" ? styles.saved : styles.text} role="status">
          {notice?.kind === "success" && <CheckIcon />}
          {statusText}
        </p>
      )}
      {notice?.kind === "error" && (
        <p className={styles.error} role="alert">
          <AlertIcon />
          {notice.text}
        </p>
      )}
      {preview !== null && (
        <video
          className={uploadStyles.preview}
          src={preview}
          controls
          preload="metadata"
          aria-label="Vista previa del video subido"
        />
      )}
    </fieldset>
  );
}
