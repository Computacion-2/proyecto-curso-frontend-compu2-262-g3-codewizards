---
name: sdd-clarify
description: Revisa una spec del frontend en .claude/specs/ en busca de ambigüedades, contradicciones y huecos, formula preguntas concretas a la persona y actualiza la spec con las respuestas. Úsala después de sdd-specify y antes de sdd-plan, o cuando se pida aclarar o revisar una spec.
---

# sdd-clarify

Deja la spec sin ambigüedades antes de diseñar. Una pregunta que se responde aquí cuesta minutos; descubierta en la implementación cuesta horas.

## Entrada

- `.claude/specs/<feature>.md` en estado `Borrador`.

## Pasos

1. Lee la spec, `.claude/memory/prd.md`, `.claude/memory/architecture.md`, `.claude/memory/conventions.md` y la spec y el plan del módulo en el backend (`../finanzas-personales/.claude/`).
2. Revisa la spec contra esta lista y anota cada hallazgo:
   - Preguntas `[NECESITA ACLARACIÓN]` que ya tenga.
   - Criterios que no se pueden verificar en pantalla (sin mensaje, navegación o cambio observable).
   - Reglas sin criterio que las pruebe, o criterios sin regla que los justifique.
   - Contradicciones con el contrato del backend: endpoint, campo, filtro o código de error que no existe o se llama distinto.
   - Contradicciones con la memoria: rutas, protección por rol/permiso, tabla de errores, diseño.
   - Estados de la interfaz sin definir: cargando, vacío, error de carga, enviando, éxito.
   - Casos límite: listas largas (¿paginación o filtro?), montos en cero, fechas pasadas o futuras, recursos archivados, cerrados o retirados (¿se muestran, se ocultan, se pueden editar?), recurso de otro usuario por URL (404), sesión vencida a mitad de un formulario.
   - Acciones destructivas o irreversibles sin confirmación definida.
   - Qué pasa en la pantalla después de una acción (¿se recarga la lista, se navega, se cierra el diálogo?).
   - Dependencias con otros features del frontend no acordadas (componentes, hooks o servicios que se consumen u ofrecen).
3. Prioriza: primero lo que cambia el contrato con el backend o las rutas; después lo que cambia reglas y flujos; al final detalles visuales.
4. Presenta **máximo 5 preguntas por ronda**, numeradas, cada una con opciones concretas y tu recomendación (usa la herramienta de preguntas si está disponible). No preguntes lo que ya responden las fuentes.
5. Con las respuestas:
   - Registra cada pregunta y respuesta en la sección **Clarificaciones** de la spec con el formato de `templates/clarifications.md`.
   - Aplica el cambio donde corresponda (historia, criterio, regla) y elimina la marca `[NECESITA ACLARACIÓN]` resuelta.
   - Si una respuesta cambia el alcance, una convención o **requiere un cambio en el backend**, avisa que también hay que actualizar `prd.md`, `conventions.md`, `architecture.md` o abrir un feature en el SDD del backend, y hazlo solo si la persona lo confirma.
6. Repite hasta que no queden preguntas abiertas. Entonces cambia el estado a `Clarificada`.

## Salida

- Spec actualizada, con la sección Clarificaciones llena y estado `Clarificada` (o `Borrador` si quedan preguntas, indicando cuáles).

## No hagas

- No respondas tú las preguntas de negocio ni de diseño: propone opciones y una recomendación, pero decide la persona.
- No diseñes la solución técnica.
