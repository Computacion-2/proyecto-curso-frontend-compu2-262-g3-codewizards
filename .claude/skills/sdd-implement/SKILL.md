---
name: sdd-implement
description: Implementa las tareas del frontend de .claude/tasks/<feature>.md una por una (servicios, hooks, componentes y páginas en React), con un análisis previo de qué reutilizar y un informe final en .claude/tasks/<feature>-report.md. Úsala cuando se pida implementar, ejecutar o continuar las tareas de un feature del frontend.
---

# sdd-implement

Ejecuta las tareas tal como están escritas, sin adelantarse ni salirse de ellas, y deja evidencia de lo hecho.

## Entrada

- `.claude/tasks/<feature>.md`, y opcionalmente el id de la tarea por la cual empezar (`T03`). Sin id, se toma la primera tarea `[ ]` cuyas dependencias estén hechas.

## Paso 0 — Preparación (una vez por feature)

1. Lee `AGENTS.md`, `.claude/memory/architecture.md`, `.claude/memory/conventions.md`, la spec, el plan y las tareas del feature.
2. Verifica la rama: debe ser `feature/front-<feature>`. Si no lo es, avisa y no sigas.
3. Haz el **análisis de reutilización** con `templates/reuse-analysis.md`: busca en `src/` (y en los features ya implementados) componentes, hooks, servicios, utilidades y patrones de página que el plan pueda usar en vez de crear algo nuevo; detecta también contradicciones entre el código, la memoria y el contrato real del backend. Guárdalo al inicio de `.claude/tasks/<feature>-report.md`.
4. Si el análisis encuentra algo que cambia el plan (un componente que ya existe con otras props, un campo que el backend llama distinto), detente y proponlo antes de seguir.

## Ciclo por tarea

1. Relee la tarea completa y lo que cita del plan.
2. Implementa **solo** los archivos y cambios listados, con el estilo de `conventions.md` y del código vecino. Al completar un stub, borra su `TODO` y deja el encabezado con el responsable.
3. Ejecuta `npm run lint` y `npm run build`. Si fallan, corrige; no agregues `eslint-disable` ni bajes reglas.
4. Haz el recorrido manual de la tarea contra el backend (`npm run dev` con el backend en `dev`). Si hay un navegador disponible para el agente, recórrelo tú y anota lo observado; si no, deja los pasos listos y pide a la persona que los confirme. Si algo falla después de dos intentos por una causa fuera de la tarea (backend caído, contrato distinto), detente y reporta.
5. Marca la tarea `[x]` en `tasks.md` (en la lista de Progreso).
6. Haz el commit con el mensaje de la tarea y el trailer de coautoría del agente, si aplica. **No** hagas push.
7. Agrega una línea a la bitácora del informe: tarea, commit, archivos, verificación hecha, desviaciones.
8. Sigue con la siguiente tarea solo si la persona pidió ejecutar varias; si no, resume y espera.

## Cuando algo no cuadra

- La tarea es ambigua o contradice la spec, el plan, la memoria o el backend → detente, explica y propone la corrección del documento correspondiente. No inventes.
- Hace falta un cambio no listado (otro archivo, una dependencia de npm) → pregunta antes; si se aprueba, agrégalo a la tarea para que quede trazado.
- El backend no ofrece lo que la tarea necesita o responde distinto a su plan → anótalo como hallazgo y propone el cambio en el SDD del backend. No lo cambies desde aquí.
- Descubres un error en código existente fuera del alcance → anótalo en el informe; no lo corrijas sin permiso.

## Al terminar el feature

1. Ejecuta la tarea de **Verificación final**.
2. Completa `.claude/tasks/<feature>-report.md` con `templates/implementation-report.md`.
3. Cambia el estado de spec, plan y tasks a `Implementado`.
4. Si algo cambió la arquitectura o una convención, actualiza `.claude/memory/` y avisa.

## No hagas

- No toques el repositorio del backend, `node_modules/`, `dist/` ni `.env`.
- No uses datos simulados en lugar del API para dar una tarea por hecha.
- No hagas `git push`, PR ni merge.
