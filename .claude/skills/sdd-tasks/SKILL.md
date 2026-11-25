---
name: sdd-tasks
description: Descompone un plan aprobado del frontend (.claude/plan/<feature>.md) en tareas pequeñas, ordenadas y verificables en .claude/tasks/<feature>.md, cada una con archivos, cambios, validaciones (lint, build y recorrido manual) y mensaje de commit. Úsala cuando un plan esté Aprobado y se pida generar o dividir las tareas.
---

# sdd-tasks

Convierte el plan en una lista de tareas que un agente pueda ejecutar una por una, cada una cerrando con lint y build en verde, una verificación en el navegador y un commit.

## Entrada

- `.claude/plan/<feature>.md` en estado `Aprobado`. Si no lo está, detente y pide la aprobación.

## Reglas para dividir

1. **Tamaño:** una tarea = un commit = algo que se revisa en minutos (en general 1–4 archivos).
2. **Orden de abajo hacia arriba**, para que cada tarea compile, pase el lint y se pueda ver sola:
   1. Servicios (funciones contra el backend).
   2. Utilidades y constantes (`utils/`, `constants/`) si el plan las pide.
   3. Hooks nuevos.
   4. Componentes reutilizables nuevos o extendidos.
   5. Páginas: primero el listado (carga, vacío, error), luego cada acción (crear, editar, eliminar, acciones de negocio), una tarea por acción o por formulario.
   6. Rutas y menú (`router.jsx`, `navItems.js`) junto con la primera página que los necesite.
   7. Verificación final.
3. La verificación manual de una pantalla va en la **misma** tarea que la construye, nunca al final.
4. Marca con `[P]` las tareas que no dependen de la anterior; indica las dependencias con otros features (`Bloqueada por: ui-kit T02`).
5. Cada tarea cita lo que cubre del plan y la spec (`§9 crear`, `RN-02`, `CA-05`), para que nada del plan quede sin tarea.

## Contenido

Copia `templates/tasks.md` a `.claude/tasks/<feature>.md`. Ids `T01`, `T02`, ... (en commits: `(<feature> T03)`). Cada tarea lleva:

- **Archivos**: rutas exactas, marcando `[nuevo]` o `[modificar]`.
- **Cambios**: qué hacer, en viñetas concretas.
- **Validación**: `npm run lint` y `npm run build` en verde, más los pasos del recorrido manual con su resultado esperado (usuario, pantalla, acción, lo que se ve).
- **Commit**: mensaje Conventional Commits en inglés.

Cierra con una tarea **Verificación final**: lint y build, recorrido completo del feature con USER, ADMIN y `sin.permisos` sobre una base recién iniciada, requisito 8 del taller (diseño) revisado en las pantallas del feature y trazabilidad completa.

## Salida

- `.claude/tasks/<feature>.md` con todas las casillas en `[ ]` y estado `Pendiente`.
- Un resumen: número de tareas, cuáles se pueden paralelizar y bloqueos externos.

## No hagas

- No agregues trabajo que no esté en el plan.
- No mezcles en una tarea páginas de features distintos.
