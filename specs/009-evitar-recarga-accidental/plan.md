# Plan técnico — SPEC 009 — Evitar la recarga accidental

> **Spec:** `specs/009-evitar-recarga-accidental/spec.md`
> **Rama:** `feat/spec-009-evitar-recarga-accidental`
> **Fecha:** 2026-12-03

## PARTE-01: Confirmación al salir

**Estado:** Hecha

### Enfoque

`App` escucha el evento `beforeunload` de la ventana en su objeto `host` y siempre llama a `preventDefault()`, que es la forma estándar de pedir al navegador su confirmación de salida. Como la confirmación se pide en todas las pantallas (RF-001), no hace falta mirar el estado: un solo binding, sin servicio ni condiciones. `App` vive durante toda la vida de la página, así que el binding se registra al arrancar y cubre inicio, partida y campeón, con o sin menú, confirmación de «Nueva partida» o «Empieza el equipo X» abiertos. Ir a la pantalla de inicio con «Nueva partida» no sale de la página y no dispara el evento. El handler no toca el almacén, así que quedarse deja la aplicación como estaba (RF-002).

No se usa `returnValue`: está obsoleto y `preventDefault()` basta en Chrome, Firefox y Safari de escritorio actuales.

### Archivos

- `src/app/app.ts`: binding `'(window:beforeunload)': '$event.preventDefault()'` en `host` y su comentario con RF-001.
- `src/app/app.spec.ts`: tests de la confirmación de salida en cada pantalla y de que el evento no cambia el estado.
- `e2e/leave.spec.ts` (nuevo): prueba en navegador de la confirmación de salida.

### Pasos

- [x] 1. Tests en `app.spec.ts`, que lanzan un `beforeunload` cancelable en `window` y comprueban `defaultPrevented`: en la pantalla de inicio; en la partida durante la tirada inicial, con «Empieza el equipo X» y en un turno normal; con el menú abierto y con su confirmación de «Nueva partida»; en la pantalla de campeón (estado ganador construido); y tras «Nueva partida», de vuelta en la pantalla de inicio. Otro test comprueba que, con una ficha seleccionada, el evento deja igual el estado, la selección y el cartel (RF-002). Se ejecutan con `pnpm test:once` y se ven fallar en la aserción de `defaultPrevented` (P-07).
- [x] 2. Binding en `host` de `App`, hasta que pasen los tests del paso 1.
- [x] 3. `e2e/leave.spec.ts`: en una partida con una ficha seleccionada, `page.close({ runBeforeUnload: true })` hace aparecer un diálogo de tipo `beforeunload`; al rechazarlo (quedarse), la página sigue abierta con la misma selección y las mismas fichas. Después, al recargar y aceptar el diálogo, aparece la pantalla de inicio con los cuatro equipos activados. En la pantalla de inicio, tras tocar un equipo dos veces, cerrar pide la misma confirmación (HU-01, CE-01). Se ejecuta con `pnpm test:e2e`.

### Pruebas y trazabilidad

| Elemento | Paso | Prueba |
| --- | --- | --- |
| HU-01.1 (recargar en la partida pide confirmación) | 1, 2, 3 | `app.spec.ts`: `HU-01.1: …` en un turno normal; `leave.spec.ts`: diálogo `beforeunload` en la partida |
| HU-01.2 (quedarse deja la partida igual, selección incluida) | 1, 2, 3 | `app.spec.ts`: `RF-002: …` con ficha seleccionada; `leave.spec.ts`: misma selección y fichas tras rechazar |
| HU-01.3 (salir recarga y muestra inicio con los cuatro activados) | 3 | `leave.spec.ts`: recargar aceptando el diálogo |
| HU-01.4 (tirada inicial, «Empieza el equipo X», menú y confirmación de «Nueva partida») | 1, 2 | `app.spec.ts`: `HU-01.4: …` para cada caso |
| HU-01.5 (pantalla de inicio tras tocarla) | 1, 2, 3 | `app.spec.ts`: `HU-01.5: …`; `leave.spec.ts`: cerrar tras tocar un equipo |
| HU-01.6 (pantalla de campeón) | 1, 2 | `app.spec.ts`: `HU-01.6: …` con estado ganador |
| RF-001 | 1, 2, 3 | Ver HU-01.1, HU-01.4, HU-01.5, HU-01.6; además, tras «Nueva partida» desde el menú |
| RF-002 | 1, 2, 3 | Ver HU-01.2 |
| RNF-002 (confirmación del navegador, sin diálogo propio) | 2, 3 | `leave.spec.ts`: el diálogo es de tipo `beforeunload`, del navegador; ningún `role="dialog"` nuevo en la aplicación |
| RNF-003 (motor sin cambios, transversal) | cierre | `git diff master -- src/engine` vacío |
| RNF-004 (nada guardado, sin dependencias, transversal) | cierre | `package.json` sin cambios; sin `localStorage` ni `sessionStorage` en el diff |
| Hecho cuando (HU-01, CE-01, CE-02) | 1, 2, 3 | Todo lo anterior en verde |

Comandos: `pnpm test:once` en cada paso, `pnpm check` y `pnpm test:e2e` al cerrar la parte.

### Skills y agentes

- `caveman:cavecrew-reviewer`: revisión del diff al cerrar la parte.

### Decisiones técnicas

- **Sí:** el test de RF-002 pasa ya en el paso 1, porque hoy nada escucha el evento; es un test de no regresión que protege el estado cuando llegue el handler. Los siete de RF-001 fallan en `defaultPrevented`.
- **Sí:** binding en el `host` de `App`. Es el componente raíz, vive toda la página y el proyecto ya usa `host` para los eventos.
- **No:** servicio propio con `addEventListener`. Más código para algo que no depende del estado.
- **Sí:** solo `preventDefault()`. Es el estándar actual; `returnValue` está obsoleto.
- **Sí:** en la prueba en navegador, `page.close({ runBeforeUnload: true })` para quedarse. Playwright solo lanza `beforeunload` al cerrar si se le pide, y al rechazar el diálogo la página sigue abierta para comprobar el estado.
- **Sí:** al recargar, la prueba espera el diálogo con `waitForEvent('dialog')` y comprueba que es de tipo `beforeunload` antes de aceptarlo. Ajuste de la revisión del cierre: con un manejador que solo acepta, la prueba pasaría aunque el navegador no preguntase.
- **Cierre:** `pnpm check` (616 tests) y `pnpm test:e2e` (43 pruebas) en verde; sin el handler, las dos pruebas de `leave.spec.ts` fallan; `git diff master -- src/engine package.json` vacío.
