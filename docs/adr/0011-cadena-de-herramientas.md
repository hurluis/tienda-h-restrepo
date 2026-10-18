# ADR-0011: Versiones de la cadena de herramientas

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

Al iniciar el proyecto (octubre de 2026) las versiones más nuevas no siempre son compatibles entre sí. Cada elección se verificó contra los rangos que declaran las dependencias.

## Decisión

| Herramienta     | Versión                           | Motivo                                                                                         |
| --------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| Node.js         | 24 LTS (`.nvmrc`, `engines >=24`) | Versión de soporte largo; la 26 también funciona en local                                      |
| npm             | el que trae Node                  | Sin herramientas extra; `package-lock.json` versionado                                         |
| TypeScript      | 6.0.x                             | TypeScript 7 (compilador nativo) aún no es compatible con typescript-eslint, que exige `<6.1`  |
| ESLint          | 9.x                               | ESLint 10 aún no es compatible con los plugins de eslint-config-next (react, import, jsx-a11y) |
| Next.js / React | 16.4 / 19.3                       | Versiones estables actuales                                                                    |
| Vitest          | 5 con Vite 8                      | Resuelve los alias de `tsconfig` sin plugins extra                                             |

## Alternativas consideradas

- **Usar siempre la última versión de todo**: TypeScript 7 y ESLint 10 rompen el lint hoy. Rechazada.

## Consecuencias

- Revisar en cada actualización trimestral si typescript-eslint ya soporta TypeScript 7 y eslint-config-next soporta ESLint 10; actualizar con un ADR que reemplace este.
- `npm audit` reporta una vulnerabilidad alta en `braces`, dependencia transitiva de `@next/eslint-plugin-next` (solo desarrollo, sin versión corregida publicada). No llega a producción; se acepta y se revisa en cada actualización.
