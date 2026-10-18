/**
 * Adelanta el reloj del proceso para compilar o probar a una hora dada (ADR-0006).
 * Uso: FAKE_NOW=2026-10-17T04:57:30Z NODE_OPTIONS="--import ./scripts/fake-date.mjs" npx next build
 * Solo para verificaciones manuales; nunca se carga en la aplicación.
 */
const RealDate = Date;
const target = RealDate.parse(process.env.FAKE_NOW ?? "");
if (Number.isNaN(target))
  throw new Error("Define FAKE_NOW con un instante ISO, por ejemplo 2026-10-17T04:57:30Z");
const offset = target - RealDate.now();

class FakeDate extends RealDate {
  constructor(...args) {
    if (args.length === 0) super(RealDate.now() + offset);
    else super(...args);
  }

  static now() {
    return RealDate.now() + offset;
  }
}

globalThis.Date = FakeDate;
