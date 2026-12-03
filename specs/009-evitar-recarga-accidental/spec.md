# SPEC 009 — Evitar la recarga accidental

> **Estado:** Implementado
> **Depende de:** SPEC 008
> **Fecha:** 2026-12-03
> **Autor:** Christian Garcia
> **Objetivo:** Que una recarga o un cierre accidental no hagan perder la partida: en móvil, arrastrar hacia abajo no recarga, y en cualquier pantalla el navegador pide confirmación antes de salir.

## 1. Resumen

La partida no se guarda en el navegador, así que recargar la página la pierde entera. Este spec quita las dos formas más fáciles de hacerlo sin querer. En móvil, arrastrar hacia abajo deja de recargar la página. Y en cualquier pantalla de la aplicación, el navegador pide confirmación antes de recargar, cerrar la pestaña o salir de la aplicación. Ambas cosas valen igual en la pantalla de inicio, en la de partida y en la de campeón. El motor no cambia.

## 2. Contexto y problema

Tras SPEC 008, recargar en cualquier momento lleva a la pantalla de inicio con los cuatro equipos activados, sin aviso. En móvil, la partida se juega tocando el dado y las fichas, y un arrastre hacia abajo en mitad de un gesto basta para que el navegador recargue la página y se pierda una partida de muchos minutos. En escritorio, un atajo de teclado o cerrar la pestaña por error tiene el mismo efecto. Guardar la partida en el navegador resolvería también estos casos, pero es un cambio mucho mayor; este spec cubre antes lo más barato.

## 3. Objetivos y alcance

### Objetivos

- Que un arrastre hacia abajo en móvil nunca recargue la página.
- Que salir de la página exija siempre confirmarlo, en cualquier pantalla.

### Entra

- Desactivar la recarga al arrastrar hacia abajo en todas las pantallas de la aplicación.
- Confirmación del navegador al recargar, cerrar la pestaña o salir de la aplicación, en todas las pantallas: inicio, partida y campeón.
- Prueba en navegador de la confirmación y revisión manual del arrastre en un móvil real.

### Fuera de alcance (para specs futuros)

- Guardar la partida en el navegador y recuperarla al recargar.
- Texto propio en la confirmación: el navegador muestra siempre el suyo.
- Confirmación en navegadores que no la permiten, como Safari de iOS.
- Interceptar el botón Atrás o el gesto de volver para quedarse en la aplicación.

## 4. Usuarios y actores

- **Jugadores**: de 2 a 4 personas que comparten un mismo dispositivo; no quieren perder la partida por un gesto o una tecla involuntarios.
- **Navegador**: decide cómo se muestra la confirmación y si la muestra.

## 5. Glosario

Se mantienen los términos de SPEC 006, SPEC 007 y SPEC 008 (pantalla de partida, pantalla de inicio, pantalla de campeón, pantalla «Empieza el equipo X», menú).

- **Recarga por arrastre**: gesto de los navegadores móviles por el que arrastrar hacia abajo desde lo alto de la página la recarga.
- **Salir de la página**: recargarla, cerrar su pestaña o la ventana, o navegar fuera de la aplicación.
- **Confirmación de salida**: diálogo propio del navegador que pregunta si se quiere salir de la página y deja quedarse.

## 6. Historias de usuario

### HU-01: Confirmar antes de salir de la aplicación (P1)

**Como** jugador, **quiero** que el navegador me pregunte antes de recargar o cerrar la pestaña, **para** no perder la partida por una tecla o un toque involuntarios.

**Criterios de aceptación**

1. **Dado** la pantalla de partida en un turno cualquiera, **cuando** recargo la página, **entonces** el navegador pide confirmación.
2. **Dado** la confirmación de salida, **cuando** elijo quedarme, **entonces** la aplicación sigue en el mismo estado, con la selección de ficha que hubiera.
3. **Dado** la confirmación de salida, **cuando** elijo salir, **entonces** la página se recarga y muestra la pantalla de inicio con los cuatro equipos activados, como en SPEC 008.
4. **Dado** la pantalla de partida en la tirada inicial, con la pantalla «Empieza el equipo X», con el menú abierto o con la confirmación de «Nueva partida» abierta, **cuando** cierro la pestaña, **entonces** el navegador pide confirmación.
5. **Dado** la pantalla de inicio tras tocarla, **cuando** recargo o cierro la pestaña, **entonces** el navegador pide confirmación.
6. **Dado** la pantalla de campeón, **cuando** recargo o cierro la pestaña, **entonces** el navegador pide confirmación.

### HU-02: Arrastrar sin recargar en móvil (P1)

**Como** jugador en un móvil, **quiero** que arrastrar hacia abajo no recargue la página, **para** no perder la partida con un gesto involuntario.

**Criterios de aceptación**

1. **Dado** la pantalla de partida en un móvil, **cuando** arrastro hacia abajo desde lo alto, **entonces** la página no se recarga y la partida sigue igual.
2. **Dado** la pantalla de inicio o la de campeón en un móvil, **cuando** arrastro hacia abajo desde lo alto, **entonces** la página tampoco se recarga.
3. **Dado** cualquier pantalla, **cuando** toco el dado, una ficha o un botón, **entonces** responden igual que antes.

## 7. Requisitos funcionales

- **RF-001**: En cualquier pantalla de la aplicación (inicio, partida y campeón, con o sin el menú, la confirmación de «Nueva partida» o la pantalla «Empieza el equipo X» abiertos), salir de la página debe hacer que el navegador pida su confirmación de salida. Sustituye el caso límite de SPEC 008 por el que recargar no avisa.
- **RF-002**: Elegir quedarse en la confirmación de salida debe dejar la aplicación exactamente como estaba, selección de ficha incluida.
- **RF-003**: En ninguna pantalla de la aplicación, arrastrar hacia abajo debe recargar la página.
- **RF-004**: Quitar la recarga por arrastre no debe cambiar la respuesta a los toques en el dado, las fichas, el engranaje, el menú y los botones de las pantallas.

## 8. Requisitos no funcionales

- **RNF-001**: Las pantallas siguen cabiendo enteras sin scroll en las ventanas de RNF-004 de SPEC 008, y la prueba en navegador de pantalla sin scroll sigue pasando.
- **RNF-002**: La confirmación de salida es la del navegador, que ya es accesible con teclado y lector de pantalla (P-15); la aplicación no añade un diálogo propio.
- **RNF-003**: El motor no cambia: `git diff master -- src/engine` vacío (P-01, P-02, P-05).
- **RNF-004**: No se guarda nada en el navegador y no se añade ninguna dependencia sin justificarla en el plan (P-16, P-17).

## 9. Casos límite

- Safari de iOS y otros navegadores que ignoran la petición de confirmación → se sale sin aviso; allí solo protege la desactivación de la recarga por arrastre. Se documenta y se acepta.
- Pantalla de inicio recién abierta, sin haber tocado nada → los navegadores solo muestran la confirmación si se ha interactuado con la página, así que se sale sin aviso. No hay nada que perder.
- Aplicación abierta desde la pantalla de inicio del móvil, a pantalla completa → mismo comportamiento que en el navegador, en lo que el sistema permita.
- Botón Atrás o gesto de volver → la aplicación no tiene más páginas, así que sale de ella y, donde el navegador lo permita, pide la misma confirmación.
- Confirmar «Nueva partida» en el menú o pulsar el botón de nueva partida de la pantalla de campeón → se va a la pantalla de inicio sin confirmación de salida, porque no se sale de la página.
- Navegador de escritorio sin recarga por arrastre → ese cambio no se nota.

## 10. Criterios de éxito

- **CE-01**: Una prueba en navegador comprueba que salir de la página en la pantalla de partida y en la de inicio, tras tocarla, pide confirmación, y que quedarse conserva la partida.
- **CE-02**: Tests de componente o de la aplicación comprueban que la confirmación de salida queda pedida desde que arranca la aplicación y sigue así al pasar por inicio, partida y campeón.
- **CE-03**: Una revisión manual en un móvil real con Chrome de Android comprueba que arrastrar hacia abajo no recarga en las pantallas de inicio, partida y campeón, y se registra en el plan.
- **CE-04**: `pnpm check` pasa al cerrar cada parte, `pnpm test:e2e` pasa al cerrar la última y `git diff master -- src/engine` está vacío.

## 11. Supuestos y dependencias

- Requiere SPEC 008 (pantalla de inicio, pantalla de campeón, menú y «Nueva partida»).
- El texto y el aspecto de la confirmación de salida los decide el navegador y no se pueden cambiar.
- Los navegadores solo muestran la confirmación de salida si se ha interactuado con la página.
- Los navegadores móviles actuales permiten desactivar la recarga por arrastre en una página que no necesita scroll; en los que no, sigue recargando.
- La aplicación tiene una sola página: salir de ella es siempre salir de la aplicación.

## 12. Decisiones tomadas y descartadas

- **Sí:** desactivar la recarga por arrastre en toda la aplicación. Ninguna pantalla necesita scroll y el comportamiento es el mismo en todas.
- **No:** desactivarla solo en la pantalla de partida. Comportamiento distinto según la pantalla sin ganar nada.
- **Sí:** pedir confirmación de salida en cualquier pantalla, también en la de inicio y en la de campeón. Un comportamiento único, sin distinguir si hay partida en curso.
- **No:** pedirla solo con la pantalla de partida. Exige seguir qué pantalla se ve y da un comportamiento distinto según el momento.
- **Sí:** aceptar que Safari de iOS no muestra la confirmación y documentarlo. Ningún recurso de la página lo cambia.
- **No:** guardar la partida en el navegador en este spec. Resolvería también iOS, pero amplía mucho el alcance; irá en su propio spec.
- **No:** diálogo propio en lugar del del navegador. El navegador no deja sustituir su confirmación al salir.
- **Sí:** prueba en navegador para la confirmación y revisión manual para el arrastre. La confirmación se puede automatizar en Chromium; el gesto de arrastre en un móvil real no.

## 13. Partes / incrementos

### PARTE-01: Confirmación al salir

- **Objetivo**: que salir de la página pida confirmación en cualquier pantalla.
- **Alcance**: confirmación de salida en las pantallas de inicio, partida y campeón, y prueba en navegador.
- **Cubre**: HU-01 · RF-001, RF-002 · RNF-002
- **Depende de**: —
- **Hecho cuando**: se cumplen los criterios de HU-01, CE-01 y CE-02.

### PARTE-02: Sin recarga por arrastre

- **Objetivo**: que arrastrar hacia abajo en móvil no recargue la página.
- **Alcance**: desactivar la recarga por arrastre en toda la aplicación sin cambiar la respuesta a los toques.
- **Cubre**: HU-02 · RF-003, RF-004 · RNF-001
- **Depende de**: —
- **Hecho cuando**: se cumplen los criterios de HU-02 y CE-03, y la prueba de pantalla sin scroll sigue pasando.

**Transversales**: RNF-003, RNF-004
**Orden sugerido**: PARTE-01 → PARTE-02

## 14. Preguntas abiertas

Ninguna.

## 15. Qué NO entra en este spec

- Guardar la partida en el navegador y recuperarla al recargar.
- Texto propio en la confirmación: el navegador muestra siempre el suyo.
- Confirmación en navegadores que no la permiten, como Safari de iOS.
- Interceptar el botón Atrás o el gesto de volver para quedarse en la aplicación.

Cada uno de estos, si llega, irá en su propio spec.
