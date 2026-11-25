# Tasks: <Nombre del feature>

| Campo | Valor |
|-------|-------|
| Slug | `<feature>` |
| Plan | [`plan/<feature>.md`](../plan/<feature>.md) |
| Responsable | <Nombre> |
| Rama | `feature/front-<feature>` |
| Estado | Pendiente |
| Bloqueos externos | <`ui-kit` T02, ... o "Ninguno"> |

## Progreso

- [ ] T01 — <título>
- [ ] T02 — <título>
- [ ] T03 — <título> [P]
- [ ] T0n — Verificación final

---

## T01 — <título>

**Cubre:** <§4 servicios, E1, E3>
**Depende de:** <— / T0x / feature Tyy>

**Archivos**

- `[modificar]` `src/services/xService.js`
- `[nuevo]` `src/pages/<feature>/components/XForm.jsx`

**Cambios**

- <cambio concreto>
- <cambio concreto>

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: <usuario> → <pantalla> → <acción> → <resultado esperado> (CA-xx).

**Commit:** `feat(<feature>): <descripción> (<feature> T01)`

---

## T0n — Verificación final

**Cubre:** todo el feature

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Recorrido completo del plan (§12) sobre una base recién iniciada del backend, con USER, ADMIN y `sin.permisos`.
- [ ] Errores del API vistos en pantalla según `architecture.md` (400 por campo, 403, 404, 409).
- [ ] Requisito 8 del taller en las pantallas del feature: estilos del tema, colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, navegación clara.
- [ ] Toda HU y RN de la spec está cubierta (tabla de trazabilidad del plan).
- [ ] Estados actualizados: spec, plan y tasks → `Implementado`.

**Commit:** `chore(<feature>): verify feature (<feature> T0n)` (solo si hubo cambios)
