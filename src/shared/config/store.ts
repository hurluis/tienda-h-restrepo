/**
 * Datos del negocio que se muestran en la tienda.
 * Los marcados como "ejemplo" son provisionales hasta que el cliente confirme los reales.
 */
export const STORE = {
  name: "Jorge H. Restrepo",
  tagline: "Soluciones en impresión digital y fotocopiado",
  city: "Medellín",
  /** Ejemplo. */
  address: "Calle 10 # 38-90, Medellín",
  /** Ejemplo. */
  phoneDisplay: "300 000 0000",
  /** Ejemplo. */
  email: "ventas@ejemplo.com",
  /** Única red social del negocio (confirmada por el dueño). */
  instagramUrl: "https://www.instagram.com/jorgehrestrepo_/",
  hours: [
    { days: "Lunes a viernes", time: "8:00 a. m. a 6:00 p. m." },
    { days: "Sábados", time: "8:00 a. m. a 1:00 p. m." },
  ],
  /** El mismo horario, para calcular "Abierto ahora" (minutos desde la medianoche; 0 = domingo). */
  schedule: [
    { days: [1, 2, 3, 4, 5], opens: 8 * 60, closes: 18 * 60, closesLabel: "6:00 p. m." },
    { days: [6], opens: 8 * 60, closes: 13 * 60, closesLabel: "1:00 p. m." },
  ],
  /** Ubicación para el mapa y "Cómo llegar" (ejemplo). */
  directions: "Sobre la Calle 10, a 90 metros de la Carrera 38",
} as const;
