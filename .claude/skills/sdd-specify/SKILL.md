---
name: sdd-specify
description: Escribe la especificación (historias de usuario, criterios de aceptación y reglas de interfaz) de un feature del backlog del frontend de Finanzas Personales en .claude/specs/<feature>.md. Úsala cuando se pida especificar, definir o redactar la spec de una pantalla o módulo del frontend antes de planearlo o implementarlo.
---

# sdd-specify

Convierte una idea o petición en una spec que diga **qué** debe poder hacer la persona en la interfaz y **por qué**, sin decidir todavía **cómo** (componentes, hooks, archivos).

## Entrada

- El slug del feature (debe existir en el backlog de `.claude/memory/prd.md`) y, opcionalmente, notas de la persona.

## Antes de escribir

1. Lee `.claude/memory/prd.md` (alcance, rúbrica, backlog, roles y usuarios semilla).
2. Lee la spec y el plan del módulo en el backend (`../finanzas-personales/.claude/specs/<x>.md` y `../finanzas-personales/.claude/plan/<x>.md`; la tabla «Mapa de recursos» de `architecture.md` dice cuáles). De ahí salen las reglas de negocio, los endpoints disponibles, los campos y los códigos de error. Si el backend no está a mano, usa Swagger (`/finanzas-personales/swagger-ui.html`).
3. Hojea `.claude/memory/architecture.md` (rutas, protección, manejo de errores) y `.claude/memory/conventions.md` (permisos en la UI, diseño, códigos del dominio) para no especificar algo que choque con ellos.
4. Si ya existe `.claude/specs/<feature>.md`, actualízalo en vez de crear otro.

## Cómo escribir la spec

1. Copia `templates/spec.md` a `.claude/specs/<feature>.md` y llena todas las secciones.
2. **Historias de usuario** (`HU-01`, `HU-02`, ...): «Como `<rol>` quiero `<acción en la interfaz>` para `<beneficio>`». Una por capacidad visible: ver, crear, editar, eliminar, filtrar, confirmar, navegar.
3. **Criterios de aceptación** (`CA-01`, ...) en formato Dado / Cuando / Entonces, verificables **mirando la pantalla**: qué se ve, qué mensaje aparece, a dónde navega, qué cambia en la lista. Incluye siempre:
   - Estados de carga, vacío y error de carga.
   - Errores del API que el endpoint puede devolver (400 con errores por campo, 403, 404, 409) y cómo se ven según `architecture.md`.
   - Visibilidad por rol o permiso (qué no ve un USER, qué pasa con `sin.permisos`).
4. **Reglas** (`RN-01`, ...): cada una con su origen. Las de negocio citan la spec del backend (`backend debts RN-03`, `RF21`); las de interfaz, la convención o la decisión de la persona. No dupliques en el cliente reglas que el backend ya valida: especifica cómo se **muestra** su resultado.
5. **Pantallas y acciones**: ruta, protección, qué contiene y qué endpoint usa cada acción (por su id `E3` del plan del backend).
6. **Fuera de alcance** y **dependencias** con otros features del frontend (componentes, hooks o servicios que necesita u ofrece).
7. Todo lo que no puedas afirmar con las fuentes va a **Preguntas abiertas** con la marca `[NECESITA ACLARACIÓN]`. Si la interfaz necesita algo que el backend no ofrece (un campo, un filtro, un endpoint), es una pregunta abierta y un posible cambio en el SDD del backend, nunca un supuesto.

## Salida

- `.claude/specs/<feature>.md` con estado `Borrador`.
- Un resumen corto: número de historias, criterios, reglas y preguntas abiertas, y la recomendación de correr `sdd-clarify` si hay preguntas.

## No hagas

- No escribas código, nombres de componentes ni hooks: eso es del plan.
- No inventes endpoints, campos ni reglas de negocio que no estén en el backend.
- No cambies el alcance del `prd.md`; si la petición lo excede, dilo.
