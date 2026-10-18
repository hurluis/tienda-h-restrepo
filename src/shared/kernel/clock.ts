/** Puerto para leer la hora actual. Permite fijar "hoy" en las pruebas. */
export interface Clock {
  now(): Date;
}
