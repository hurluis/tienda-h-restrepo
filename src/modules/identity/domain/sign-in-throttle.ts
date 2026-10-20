/**
 * Límite de intentos de ingreso al panel (sección 3.1.3). Es la misma política que aplica
 * `tienda.admin_sign_in` en la base de datos; aquí la usa el autenticador en memoria.
 *
 * - Por (correo, origen): desde el 5.º fallo, bloqueo de 1, 2, 4… minutos, hasta una hora.
 * - Por origen, con cualquier correo: 30 minutos tras 20 fallos.
 * - El contador vuelve a empezar tras una hora sin fallos.
 * - No hay bloqueo solo por correo: permitiría a cualquiera dejar al dueño por fuera a propósito.
 */
export interface LockRule {
  /** Fallos seguidos a partir de los cuales se bloquea. */
  readonly failuresToLock: number;
  /** Duración del primer bloqueo; cada fallo siguiente la duplica, hasta `maxLockSeconds`. */
  readonly firstLockSeconds: number;
  readonly maxLockSeconds: number;
}

export const SIGN_IN_THROTTLE: {
  readonly pair: LockRule;
  readonly client: LockRule;
  readonly resetAfterSeconds: number;
  /** Un contador sin bloqueo y sin fallos en este tiempo ya no sirve y se borra. */
  readonly forgetAfterSeconds: number;
} = {
  pair: { failuresToLock: 5, firstLockSeconds: 60, maxLockSeconds: 60 * 60 },
  client: { failuresToLock: 20, firstLockSeconds: 30 * 60, maxLockSeconds: 30 * 60 },
  resetAfterSeconds: 60 * 60,
  forgetAfterSeconds: 24 * 60 * 60,
};

export interface FailureCount {
  readonly failures: number;
  readonly lastFailureAt: Date;
  readonly lockedUntil: Date | null;
}

const SECOND = 1000;

/** Cuánto dura el bloqueo tras `failures` fallos seguidos; 0 si todavía no se bloquea. */
export function lockSeconds(rule: LockRule, failures: number): number {
  if (failures < rule.failuresToLock) return 0;
  return Math.min(
    rule.firstLockSeconds * 2 ** (failures - rule.failuresToLock),
    rule.maxLockSeconds,
  );
}

/** Cuenta un fallo más y, si toca, bloquea. */
export function recordFailure(
  rule: LockRule,
  previous: FailureCount | undefined,
  now: Date,
): FailureCount {
  const restarts =
    previous === undefined ||
    now.getTime() - previous.lastFailureAt.getTime() > SIGN_IN_THROTTLE.resetAfterSeconds * SECOND;
  const failures = restarts ? 1 : previous.failures + 1;
  const seconds = lockSeconds(rule, failures);
  return {
    failures,
    lastFailureAt: now,
    lockedUntil: seconds === 0 ? null : new Date(now.getTime() + seconds * SECOND),
  };
}

/** Segundos que faltan para volver a intentar (al menos 1), o `null` si ningún contador bloquea. */
export function retryAfterSeconds(
  counts: readonly (FailureCount | undefined)[],
  now: Date,
): number | null {
  const remaining = Math.max(
    0,
    ...counts.map((count) => (count?.lockedUntil?.getTime() ?? 0) - now.getTime()),
  );
  return remaining === 0 ? null : Math.max(1, Math.ceil(remaining / SECOND));
}

/** Contador viejo y sin bloqueo vigente: se puede borrar sin cambiar la política. */
export const isForgotten = (count: FailureCount, now: Date): boolean =>
  now.getTime() - count.lastFailureAt.getTime() > SIGN_IN_THROTTLE.forgetAfterSeconds * SECOND &&
  (count.lockedUntil === null || count.lockedUntil.getTime() < now.getTime());
