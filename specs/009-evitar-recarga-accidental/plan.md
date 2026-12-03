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

## PARTE-02: Sin recarga por arrastre

**Estado:** Hecha

### Enfoque

Los navegadores móviles recargan al arrastrar hacia abajo cuando el desplazamiento del documento llega al borde superior y sigue tirando. La propiedad CSS estándar `overscroll-behavior-y: none` en `html` y `body` les dice que no hagan nada con ese tirón vertical: ni recarga ni rebote. El eje horizontal no se toca, para no quitar el gesto de volver deslizando. Como ninguna pantalla tiene scroll (la partida ocupa `h-dvh` con `overflow-hidden`), no se pierde nada. Va en una capa `@layer base` de `src/styles.css`, que es global, así que cubre a la vez las pantallas de inicio, partida y campeón. Los toques no pasan por esta propiedad, así que el dado, las fichas y los botones responden igual (RF-004).

El gesto de arrastre no se puede simular en Chromium de escritorio: la prueba en navegador comprueba el estilo calculado y una revisión manual en un Android real comprueba el gesto (CE-03).

### Archivos

- `src/styles.css`: `@layer base` con `overscroll-behavior-y: none` en `html` y `body`, con comentario que cita RF-003.
- `e2e/overscroll.spec.ts` (nuevo): comprueba el estilo calculado en la pantalla de inicio y en la de partida.

### Pasos

- [x] 1. `e2e/overscroll.spec.ts`: en la pantalla de inicio y, tras «¡A jugar!», en la de partida, `html` y `body` tienen `overscroll-behavior-y: none`. Se ejecuta y se ve fallar; después, la regla en `src/styles.css` hasta que pase. Estilo y prueba en el mismo paso, como permite P-07 para los estilos (RF-003).
- [x] 2. Revisión manual en un móvil Android con Chrome, que haces tú: con `pnpm ng serve --host 0.0.0.0` abierto desde el móvil en la misma red, arrastrar hacia abajo desde lo alto en la pantalla de inicio, en la de partida y en la de campeón (o, si llegar al ganador es largo, al menos en inicio y partida, porque el estilo es el mismo documento), y tocar el dado, una ficha, el engranaje y los botones. Resultado registrado en «Decisiones técnicas» (HU-02, RF-004, CE-03).

### Pruebas y trazabilidad

| Elemento | Paso | Prueba |
| --- | --- | --- |
| HU-02.1 (partida: arrastrar no recarga) | 1, 2 | `overscroll.spec.ts`: estilo en la partida; revisión manual |
| HU-02.2 (inicio y campeón: tampoco recarga) | 1, 2 | `overscroll.spec.ts`: estilo en la pantalla de inicio; el de campeón es el mismo documento; revisión manual |
| HU-02.3 (los toques responden igual) | 1, 2 | Batería e2e completa sin cambios; revisión manual de toques |
| RF-003 | 1, 2 | Ver HU-02.1 y HU-02.2 |
| RF-004 | 1, 2 | Ver HU-02.3 |
| RNF-001 (sin scroll en las ventanas de SPEC 008) | 1 | `e2e/screen.spec.ts` sigue pasando |
| RNF-003, RNF-004 (transversales) | cierre | `git diff master -- src/engine package.json` vacío |
| Hecho cuando (HU-02, CE-03, pantalla sin scroll) | 1, 2 | Todo lo anterior |

Comandos: `pnpm test:e2e` en el paso 1, `pnpm check` y `pnpm test:e2e` al cerrar la parte.

### Skills y agentes

Ninguno: el cambio es una regla CSS y una prueba.

### Decisiones técnicas

- **Sí:** `overscroll-behavior-y: none` en `html` y `body`. Es el estándar para quitar la recarga por arrastre y el rebote vertical, sin JavaScript.
- **No:** cancelar `touchmove` con JavaScript. Bloquea también gestos legítimos y obliga a escuchar eventos táctiles no pasivos, peor para el rendimiento.
- **No:** `overscroll-behavior: none` en ambos ejes. En el eje horizontal quitaría el gesto de volver deslizando, y el spec deja fuera de alcance interceptar el gesto de volver.
- **Revisión manual (CE-03):** en un móvil Android con Chrome, arrastrar hacia abajo desde lo alto no recarga la página, y el dado, las fichas, el engranaje y los botones responden igual.
- **Cierre:** `pnpm check` (616 tests) y `pnpm test:e2e` (45 pruebas, incluida `screen.spec.ts`) en verde; `git diff master -- src/engine package.json` vacío; `localStorage` y `sessionStorage` solo aparecen en el texto de este plan.
