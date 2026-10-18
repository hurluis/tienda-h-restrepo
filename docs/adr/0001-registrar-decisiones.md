# ADR-0001: Registrar las decisiones de arquitectura

## Estado

Aceptada

## Fecha

2026-10-16

## Contexto

El proyecto va a crecer durante años (catálogo, panel, pagos en línea) y lo van a tocar varias personas y agentes de IA. Sin registro, cada decisión se vuelve a discutir y nadie recuerda por qué el código es como es.

## Decisión

Cada decisión costosa de revertir se registra como un ADR en `docs/adr/NNNN-titulo-en-kebab-case.md`, numerado en secuencia, con estas secciones: Estado, Fecha, Contexto, Decisión, Alternativas consideradas, Consecuencias.

- Un ADR aceptado no se edita para cambiar la decisión: se escribe uno nuevo que lo reemplaza y se marca el anterior como "Reemplazada por ADR-XXXX".
- El código enlaza el ADR cuando la razón de una línea no es obvia (por ejemplo `docs/adr/0006`).

## Alternativas consideradas

- **Wiki externa**: se desactualiza porque vive lejos del código. Rechazada.
- **Solo comentarios en el código**: no cubren decisiones transversales (framework, base de datos). Rechazada.

## Consecuencias

- Cada PR que cambie una decisión de arquitectura incluye su ADR.
- Los agentes leen `docs/adr/` antes de proponer cambios estructurales (ver `AGENTS.md`).
