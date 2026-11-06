import postgres, { type Sql } from "postgres";

import { SUPABASE_ROOT_CA } from "./supabase-ca";

/**
 * Cliente de PostgreSQL (ADR-0018). Se conecta por el pooler de Supabase en modo transacción: cada
 * transacción puede ir a una conexión distinta del servidor, así que no se usan sentencias preparadas.
 * Pocas conexiones por instancia: en serverless hay muchas instancias y el pooler reparte.
 */
export function createDatabase(url: string): Sql {
  const options = {
    // Cifrado y validación del servidor: por defecto postgres.js no usa TLS, y `ssl: "require"` cifra
    // sin validar el certificado, lo que no frena a un servidor suplantado. Por esta conexión pasan la
    // contraseña del panel y los tokens (ADR-0020), así que se valida la cadena contra la raíz de
    // Supabase y el nombre del host. Una opción explícita gana sobre un `?sslmode=` de la URL.
    // ponytail: la raíz embebida vence el 2031-04-26; reemplazar `SUPABASE_ROOT_CA` antes (ver su nota).
    ssl: { ca: SUPABASE_ROOT_CA, rejectUnauthorized: true },
    prepare: false,
    // Sin encadenar consultas en una conexión: con el pooler en modo transacción, la segunda consulta
    // en cola nunca recibe respuesta y la petición se cuelga (se descubrió al pedir 20 números de
    // pedido a la vez, cuando los pedidos se guardaban). La opción existe en postgres.js, pero sus
    // tipos no la declaran; por eso va en una variable.
    // Consecuencia: `sql.begin` no sirve; una escritura atómica va en una sola sentencia (ADR-0018).
    max_pipeline: 0,
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  };
  return postgres(url, options);
}
