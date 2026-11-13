# Órdenes de trabajo

Cada archivo `NNNN-titulo.md` es un encargo completo para un agente de código. Se ejecuta así:

1. El agente lee la orden entera, `AGENTS.md` y lo que la orden cite, antes de tocar código.
2. Trabaja en la rama que indica la orden, nunca en `main`.
3. Termina solo cuando se cumplen todos los criterios de "Terminado" con la salida real de los comandos.
4. Escribe al final de la orden, en "Entrega", qué hizo, qué verificó y qué quedó pendiente.
5. Hace commit y push de su rama. Otra persona revisa antes de unirla a `main`.

Reglas de los commits: autor `hurluis <luismiguelgiraldohurtado@gmail.com>`, mensaje en español, sin mencionar a ningún asistente ni agregar líneas `Co-Authored-By`.
