# Tasks: Componentes de tabla, diálogos y formularios (ui-kit)

| Campo | Valor |
|-------|-------|
| Slug | `ui-kit` |
| Plan | [`plan/ui-kit.md`](../plan/ui-kit.md) |
| Responsable | B — Juan José |
| Rama | `feature/front-ui-kit` |
| Estado | Implementado |
| Bloqueos externos | Ninguno (usa `LoadingButton` y `EmptyState` ya implementados en `front-foundation`) |

## Progreso

- [x] T01 — Implementar `useDebounce` [P]
- [x] T02 — Implementar `useForm` [P]
- [x] T03 — Completar `ConfirmDialog` [P]
- [x] T04 — Completar `FormDialog` [P]
- [x] T05 — Completar `DataTable` [P]
- [x] T06 — Verificación final

---

## T01 — Implementar `useDebounce` [P]

**Cubre:** HU-05 (`CA-19`, `CA-20`), Plan §5 (`useDebounce`), `RN-07`
**Depende de:** —

**Archivos**

- `[modificar]` `src/hooks/useDebounce.js`

**Cambios**

- Usar `useState(value)` y `useEffect` con `setTimeout` (`delay = 400` ms por defecto) para actualizar el valor retrasado.
- Devolver la limpieza `() => clearTimeout(id)` en `useEffect` con dependencias `[value, delay]`.
- Actualizar el encabezado JSDoc dejando `Responsable: Juan José (Persona B)` y quitando el `TODO`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido (montaje temporal local en el navegador, borrado antes del commit): escribir rápido en un campo conectado a `useDebounce(text, 400)` → solo actualiza 400 ms después del último tecleo (CA-19); desmontar con timer pendiente → sin warnings en consola (CA-20).

**Commit:** `feat(ui-kit): implement useDebounce hook with cleanup (ui-kit T01)`

---

## T02 — Implementar `useForm` [P]

**Cubre:** HU-04 (`CA-15` a `CA-18`), Plan §5 (`useForm`), §8, `RN-05`, `RN-07`
**Depende de:** —

**Archivos**

- `[modificar]` `src/hooks/useForm.js`

**Cambios**

- Mantener estado `values` (`useState(initialValues)`) y `errors` (`useState({})`).
- Implementar `handleChange` con `useCallback` leyendo `{ name, type, value, checked }` de `event.target` (`type === 'checkbox' ? checked : value`) y limpiando `errors[name]` (`undefined`).
- Exponer `setFieldErrors` normalizando `nextErrors ?? {}`, `reset(nextValues)` reiniciando `values` a `nextValues ?? initialValues` y `errors` a `{}` (con `useCallback`), y `handleSubmit(onSubmit)` previniendo el envío HTML por defecto y llamando `onSubmit(values)`.
- Actualizar JSDoc (`Responsable: Juan José (Persona B)`, quitar `TODO`).

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido (montaje temporal local en el navegador, borrado antes del commit): cambiar campos de texto y checkbox (CA-15); simular `setFieldErrors({ name: 'Error' })` y editar `name` → limpia solo su error (CA-15, CA-16); probar `reset()` y `reset(valoresEdicion)` (CA-17); enviar formulario con `handleSubmit` → no recarga la página y entrega `values` (CA-18).

**Commit:** `feat(ui-kit): implement useForm hook for controlled inputs and field errors (ui-kit T02)`

---

## T03 — Completar `ConfirmDialog` [P]

**Cubre:** HU-03 (`CA-11` a `CA-14`), Plan §6 (`ConfirmDialog`), §9, §11, `RN-01`, `RN-02`, `RN-04`, `RN-07`
**Depende de:** —

**Archivos**

- `[modificar]` `src/components/ConfirmDialog.jsx`

**Cambios**

- Aceptar props `{ open, title, message, onConfirm, onCancel, loading = false, confirmLabel = 'Confirmar', confirmColor = 'error' }`.
- Usar `onClose={loading ? undefined : onCancel}` y `fullWidth maxWidth="xs"` en `<Dialog>`.
- Deshabilitar el botón «Cancelar» (`disabled={loading}`) y reemplazar el botón de confirmación por `<LoadingButton color={confirmColor} variant="contained" loading={loading} onClick={onConfirm}>`.
- Actualizar JSDoc con responsable y props completas, quitando el `TODO`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido (montaje temporal local en el navegador, borrado antes del commit): abrir diálogo con título/mensaje, pulsar «Cancelar» (CA-11, CA-14); verificar botón rojo por defecto y variante con `confirmColor="primary"` (CA-12); activar `loading` → spinner visible, ambos botones inactivos y bloqueo de `Esc`/clic fuera (CA-13).

**Commit:** `feat(ui-kit): add loading state and configurable color to ConfirmDialog (ui-kit T03)`

---

## T04 — Completar `FormDialog` [P]

**Cubre:** HU-02 (`CA-07` a `CA-10`), Plan §6 (`FormDialog`), §8, §9, §11, `RN-01`, `RN-02`, `RN-04`, `RN-07`
**Depende de:** —

**Archivos**

- `[modificar]` `src/components/FormDialog.jsx`

**Cambios**

- Aceptar props `{ open, title, onClose, onSubmit, submitting = false, submitLabel = 'Guardar', error = '', children }`.
- Envolver `DialogTitle`, `DialogContent` y `DialogActions` dentro de `<form noValidate onSubmit={onSubmit}>`.
- Bloquear cierre por clic fuera o `Esc` mientras `submitting` sea `true` (`onClose={submitting ? undefined : onClose}`).
- Mostrar `<Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>` arriba de `children` cuando `error` tenga texto.
- Usar `type="button"` y `disabled={submitting}` en «Cancelar», y `<LoadingButton type="submit" variant="contained" loading={submitting}>{submitLabel}</LoadingButton>` para el envío.
- Actualizar JSDoc con responsable y props, quitando el `TODO`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido (montaje temporal local en el navegador, borrado antes del commit): abrir diálogo, enviar con `Enter` dentro de un campo y con el botón principal sin recarga de página (CA-07, CA-08); pasar `error="Error de prueba"` y verificar `Alert` arriba del formulario (CA-07); activar `submitting` → spinner, Cancelar deshabilitado y cierre bloqueado (CA-09, CA-10).

**Commit:** `feat(ui-kit): add form submit, error alert and loading state to FormDialog (ui-kit T04)`

---

## T05 — Completar `DataTable` [P]

**Cubre:** HU-01 (`CA-01` a `CA-06`), Plan §3, §6 (`DataTable`), §9, §11, `RN-01` a `RN-04`, `RN-06`, `RN-07`
**Depende de:** —

**Archivos**

- `[modificar]` `src/components/DataTable.jsx`

**Cambios**

- Definir fuera del componente `const defaultGetRowId = (row) => row.id;` y estilos constantes (`CLICKABLE_ROW_SX`, etc.) para respetar `@eslint-react/no-unstable-default-props` y `conventions.md`.
- Aceptar props `{ columns, rows, loading = false, emptyMessage = 'No hay registros.', onRowClick, getRowId = defaultGetRowId, page, size = 20, total, onPageChange }`.
- Normalizar `const safeRows = rows ?? [];`.
- En estado `loading`: renderizar contenedor `<Paper variant="outlined">` con `<CircularProgress />` centrado (`py: 6`).
- En estado vacío (`safeRows.length === 0`): renderizar `<Paper variant="outlined">` con `<EmptyState message={emptyMessage} />`.
- En estado con datos: `<TableContainer component={Paper} variant="outlined">` con `<Table>`, usando `col.render ? col.render(row) : row[col.field]` (en helper puro `renderCell`), `key={getRowId(row)}`, `hover={Boolean(onRowClick)}` y `onClick` solo cuando exista `onRowClick`.
- Si `Number.isInteger(total) && Number.isInteger(page) && Boolean(onPageChange)`: mostrar `<TablePagination component="div" count={total} page={page} rowsPerPage={size} onPageChange={(_e, newPage) => onPageChange(newPage)} rowsPerPageOptions={[]} />` (comprobando en consola que MUI 9 no emita warnings).
- Mantener complejidad `<= 10` y actualizar JSDoc con responsable y props, quitando el `TODO`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido (montaje temporal local en el navegador, borrado antes del commit, desktop y móvil): estado `loading` con spinner (CA-02); lista vacía con `EmptyState` (CA-03); columnas con `render`, colección sin `id` usando `getRowId={(r) => r.code}` sin warnings de React (CA-01, CA-06); fila con `onRowClick` muestra `hover` y cursor pointer (CA-04); paginación cambia página a través de `onPageChange` y no aparece sin props de paginación (CA-05); tabla ancha en móvil hace scroll dentro de `TableContainer` sin romper la vista.

**Commit:** `feat(ui-kit): complete DataTable with loading, empty state, custom render and pagination (ui-kit T05)`

---

## T06 — Verificación final

**Cubre:** todo el feature (`ui-kit`)
**Depende de:** T01, T02, T03, T04, T05

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [x] Recorrido completo del plan (§12, pasos 1 a 5) en el navegador (escritorio y ancho móvil) sin código temporal dejado en `src/`.
- [x] Requisito 8 del taller revisado en los componentes de `ui-kit`: colores del tema, sin hex/`rgb()`/`style=`, feedback en hover/foco/deshabilitado/carga.
- [x] Toda HU (`HU-01` a `HU-05`) y RN (`RN-01` a `RN-07`) de la spec verificada; reporte guardado en `.claude/tasks/ui-kit-report.md`.
- [x] Estados actualizados: spec, plan y tasks → `Implementado`, y tabla de `AGENTS.md` al día.

**Commit:** `docs(ui-kit): close ui-kit implementation report (ui-kit T06)`
