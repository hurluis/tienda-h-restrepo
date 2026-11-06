"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";

import { VIDEO_FILE_URL_PREFIXES } from "@/shared/config/video-hosts";
import { buttonClass } from "@/shared/ui/button";
import { AlertIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/shared/ui/icons";

import type { VideoInput } from "../../application";
import {
  PRODUCT_MAX_VIDEOS,
  parseVideoUrl,
  VIDEO_TITLE_MAX_LENGTH,
  VIDEO_URL_MAX_LENGTH,
  type VideoKind,
} from "../../domain";

import styles from "./admin.module.css";
import { ADMIN_FIELDS } from "./admin-form-data";
import { describedBy, FieldError, useServerDraft } from "./admin-form-parts";
import type { VideoUploadRequestAction } from "./admin-form-state";
import { ChangeFields, type SectionProps, useChange } from "./product-editor-sections";
import videoStyles from "./video-manager.module.css";
import { UPLOAD_PICK_ID, VideoUploader } from "./video-upload";

const ORIGIN_LABELS: Record<VideoKind, string> = {
  youtube: "YouTube",
  vimeo: "Vimeo",
  file: "Archivo de video",
};

const URL_ID = "editor-video-url";
const TITLE_ID = "editor-video-title";
const rowId = (index: number) => `editor-video-${index}`;

const move = <T,>(list: readonly T[], from: number, to: number): T[] => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
};

/**
 * De dónde es el enlace, con las mismas reglas del servidor: así un video recién agregado ya muestra si
 * se va a aceptar. Guardar lo decide el servidor, que vuelve a validar.
 */
function originOf(url: string): { readonly label: string; readonly known: boolean } {
  const parsed = parseVideoUrl(url, VIDEO_FILE_URL_PREFIXES);
  if (parsed.ok) return { label: ORIGIN_LABELS[parsed.value.kind], known: true };
  return {
    label:
      parsed.error.code === "video.host_not_allowed" ? "Sitio no admitido" : "Enlace no válido",
    known: false,
  };
}

/** Un video repetido tiene el mismo enlace: se distingue por su turno entre los iguales. */
const rowKeys = (videos: readonly VideoInput[]) =>
  videos.map(
    (video, index) =>
      `${video.url}#${videos.slice(0, index).filter(({ url }) => url === video.url).length}`,
  );

/**
 * Videos del producto (YouTube, Vimeo o un archivo del almacenamiento de la tienda). Se agregan por enlace o
 * subiendo el archivo (ADR-0023), se ordenan y se quitan en la lista; nada se guarda hasta "Guardar videos".
 * Viajan en el formulario como campos ocultos, en orden. El panel no carga nada de terceros: solo muestra el
 * enlace como texto (y, tras subir un archivo, su vista previa desde el almacenamiento de la tienda).
 */
export function VideoSection({
  product,
  changeAction,
  requestVideoUploadAction,
  videoUploadAvailable,
}: SectionProps & {
  readonly requestVideoUploadAction: VideoUploadRequestAction;
  /** Falso cuando el entorno no puede subir archivos (sin la clave de servicio del almacenamiento). */
  readonly videoUploadAvailable: boolean;
}) {
  const { state, formAction, pending, feedback } = useChange(changeAction, []);
  const saved = product.videos.map(({ url, title }) => ({ url, title }));
  const [videos, setVideos] = useServerDraft<readonly VideoInput[]>(
    () => saved,
    JSON.stringify(saved),
  );
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [addError, setAddError] = useState<string | undefined>();
  const [announcement, setAnnouncement] = useState("");
  // Con una subida en curso la lista no cambia ni se guarda: el video nuevo entra al terminar.
  const [uploading, setUploading] = useState(false);
  const [flagged, setFlagged] = useState<{
    readonly index: number;
    readonly videos: readonly VideoInput[];
  } | null>(null);
  const [seen, setSeen] = useState(state);
  const toFocus = useRef<string | null>(null);

  const errorIndex =
    state.status === "rejected" && state.error?.code === "admin_product.invalid_video"
      ? state.error.index
      : null;
  // El video con problema se marca mientras la lista siga como se envió: al editarla, la marca se va.
  if (seen !== state) {
    setSeen(state);
    setFlagged(errorIndex === null ? null : { index: errorIndex, videos });
  }
  const invalidRow = flagged?.videos === videos ? flagged.index : null;

  useEffect(() => {
    if (errorIndex !== null) document.getElementById(rowId(errorIndex))?.focus();
  }, [state, errorIndex]);
  // Tras agregar, mover o quitar, el foco no se pierde con el botón que ya no está.
  useEffect(() => {
    if (toFocus.current === null) return;
    document.getElementById(toFocus.current)?.focus();
    toFocus.current = null;
  });

  const full = videos.length >= PRODUCT_MAX_VIDEOS;
  const keys = rowKeys(videos);
  const dirty =
    JSON.stringify(videos) !== JSON.stringify(saved) ? "Hay cambios sin guardar." : null;

  function add() {
    if (url.trim() === "") {
      setAddError("Pega el enlace del video.");
      document.getElementById(URL_ID)?.focus();
      return;
    }
    setVideos([...videos, { url: url.trim(), title: title.trim() }]);
    setUrl("");
    setTitle("");
    setAddError(undefined);
    setAnnouncement(`Video ${videos.length + 1} agregado a la lista.`);
    toFocus.current = videos.length + 1 >= PRODUCT_MAX_VIDEOS ? rowId(videos.length) : URL_ID;
  }

  function addUploaded(video: VideoInput) {
    setVideos([...videos, video]);
    // El aviso de "Video subido" lo da el propio cargador. El foco vuelve al selector, donde sigue la vista
    // previa; con el máximo de videos ya no se puede elegir otro, así que va al video que se agregó.
    toFocus.current =
      videos.length + 1 >= PRODUCT_MAX_VIDEOS ? rowId(videos.length) : UPLOAD_PICK_ID;
  }

  function shift(from: number, to: number) {
    setVideos(move(videos, from, to));
    // El foco sigue al video: en su botón "antes" o "después", o en el otro si ya no puede ir más lejos.
    const forward = to > from;
    const atEnd = forward ? to === videos.length - 1 : to === 0;
    toFocus.current = `${rowId(to)}-${forward !== atEnd ? "after" : "before"}`;
  }

  function remove(index: number) {
    setVideos(videos.filter((_, at) => at !== index));
    toFocus.current = videos.length === 1 ? URL_ID : rowId(Math.min(index, videos.length - 2));
  }

  function addOnEnter(event: KeyboardEvent<HTMLFieldSetElement>) {
    // Enter en un campo agrega a la lista; guardar es solo con el botón.
    if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    add();
  }

  return (
    <section className={`${styles.section} ${styles.wide}`} aria-labelledby="editor-videos-title">
      <h2 id="editor-videos-title">Videos</h2>
      <form action={formAction} className={styles.form} noValidate>
        <ChangeFields productId={product.id} change="videos" />
        {videos.length === 0 ? (
          <p className={styles.text}>Este producto aún no tiene videos.</p>
        ) : (
          <ol className={videoStyles.list}>
            {videos.map((video, index) => {
              const origin = originOf(video.url);
              const id = rowId(index);
              return (
                <li
                  key={keys[index]}
                  id={id}
                  tabIndex={-1}
                  className={`${videoStyles.row} ${invalidRow === index ? videoStyles.invalid : ""}`}
                >
                  <div className={videoStyles.info}>
                    <p className={videoStyles.meta}>
                      <span>Video {index + 1}</span>
                      <span className={origin.known ? undefined : videoStyles.unknown}>
                        {!origin.known && <AlertIcon />}
                        {origin.label}
                      </span>
                    </p>
                    <p className={videoStyles.title}>
                      {video.title === "" ? (
                        <span className={videoStyles.untitled}>
                          Sin título: se usa el nombre del producto
                        </span>
                      ) : (
                        video.title
                      )}
                    </p>
                    <p className={videoStyles.url}>{video.url}</p>
                  </div>
                  <div className={videoStyles.tools}>
                    <button
                      type="button"
                      id={`${id}-before`}
                      className={videoStyles.tool}
                      aria-label={`Mover el video ${index + 1} antes`}
                      disabled={index === 0 || uploading}
                      onClick={() => shift(index, index - 1)}
                    >
                      <ChevronLeftIcon />
                    </button>
                    <button
                      type="button"
                      id={`${id}-after`}
                      className={videoStyles.tool}
                      aria-label={`Mover el video ${index + 1} después`}
                      disabled={index === videos.length - 1 || uploading}
                      onClick={() => shift(index, index + 1)}
                    >
                      <ChevronRightIcon />
                    </button>
                    <button
                      type="button"
                      className={videoStyles.tool}
                      aria-label={`Quitar el video ${index + 1}`}
                      disabled={uploading}
                      onClick={() => remove(index)}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                  <input type="hidden" name={ADMIN_FIELDS.videoUrl} value={video.url} />
                  <input type="hidden" name={ADMIN_FIELDS.videoTitle} value={video.title} />
                </li>
              );
            })}
          </ol>
        )}
        <fieldset className={styles.field} disabled={full || uploading} onKeyDown={addOnEnter}>
          <legend>Agregar un video</legend>
          <div className={videoStyles.add}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor={URL_ID}>
                Enlace del video
              </label>
              <input
                id={URL_ID}
                className={styles.input}
                type="url"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={VIDEO_URL_MAX_LENGTH}
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value);
                  setAddError(undefined);
                }}
                aria-invalid={addError !== undefined}
                aria-describedby={describedBy(addError !== undefined && `${URL_ID}-error`)}
              />
              <FieldError id={`${URL_ID}-error`} message={addError} />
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
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={buttonClass({ variant: "outline" })}
              onClick={add}
              aria-describedby={full ? "editor-videos-full" : undefined}
            >
              Agregar a la lista
            </button>
          </div>
        </fieldset>
        <VideoUploader
          requestUpload={requestVideoUploadAction}
          available={videoUploadAvailable}
          full={full}
          onUploaded={addUploaded}
          onBusyChange={setUploading}
        />
        {full && (
          <p className={styles.text} id="editor-videos-full">
            Ya tienes {PRODUCT_MAX_VIDEOS} videos, el máximo por producto.
          </p>
        )}
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
        <p className={styles.hint}>
          Pega un enlace de YouTube o Vimeo (recomendado: súbelo como no listado), o el enlace
          público de un archivo .mp4 o .webm del almacenamiento de la tienda en Supabase. En la
          ficha se ven después de las fotos y solo se cargan cuando el cliente pulsa reproducir.
        </p>
        <div className={styles.actions}>
          <button type="submit" className={buttonClass()} disabled={pending || uploading}>
            {pending ? "Guardando…" : "Guardar videos"}
          </button>
          {dirty !== null && <span className={styles.text}>{dirty}</span>}
        </div>
        {feedback}
      </form>
    </section>
  );
}
