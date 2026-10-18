# Cómo contribuir

## Flujo

1. Crea una rama desde `main`: `feat/carrito`, `fix/precio-oferta`, `docs/adr-base-de-datos`.
2. Escribe primero la prueba del comportamiento (dominio o caso de uso), luego el código.
3. Corre `npm run verify` (y `npm run test:e2e` si tocaste rutas o flujos).
4. Abre un PR con la plantilla. Si cambiaste una decisión de arquitectura, incluye su ADR.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/es/) en español:

```
feat(catalog): filtrar por financiamiento
fix(ordering): copiar el precio con oferta al pedido
docs(adr): registrar la elección de base de datos
```

Tipos: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`, `ci`. El alcance es el módulo o la capa.

## Definición de terminado

Un cambio está terminado cuando:

- [ ] Las reglas de negocio nuevas tienen prueba en dominio o caso de uso.
- [ ] `npm run verify` pasa sin advertencias (cobertura incluida).
- [ ] `npm run test:e2e` pasa si se tocó una ruta o un flujo del cliente.
- [ ] Se ve bien en celular (390 px) y en computador (1440 px).
- [ ] Los textos para el cliente están en español claro y sin errores.
- [ ] La documentación sigue siendo cierta (README, guía de arquitectura, glosario, ADR).
- [ ] No hay código comentado, `console.log`, ni `TODO` sin dueño.

## Reglas que no se negocian

- Las dependencias apuntan hacia adentro. Si `npm run arch` falla, se corrige el diseño, no la regla. Cambiar una regla requiere un ADR.
- El precio que se cobra lo calcula el servidor.
- Nada de colores, radios o sombras literales en componentes: se usan los tokens de `src/shared/ui/tokens.css`.
- Ningún secreto en el código ni en el repositorio: solo `.env.local` (ignorado por git) y la plantilla `.env.example`.

## Agentes de IA

Las instrucciones para agentes de código están en [AGENTS.md](AGENTS.md).
