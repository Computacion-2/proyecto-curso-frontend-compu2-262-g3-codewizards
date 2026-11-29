# Plan: Componentes de tabla, diálogos y formularios (ui-kit)

| Campo | Valor |
|-------|-------|
| Slug | `ui-kit` |
| Spec | [`specs/ui-kit.md`](../specs/ui-kit.md) |
| Responsable | B — Juan José |
| Rama | `feature/front-ui-kit` |
| Estado | Implementado |
| Última actualización | 2026-11-29 |

## 1. Resumen y trazabilidad

Se completan los tres componentes presentacionales (`DataTable`, `FormDialog`, `ConfirmDialog`) y los dos hooks (`useForm`, `useDebounce`) ya declarados como stubs en `src/`, usando únicamente React estándar (`useState`, `useEffect`, `useCallback`) y componentes base de Material UI (`Table`, `TableContainer`, `TablePagination`, `Dialog`, `Alert`, `CircularProgress`) junto con `LoadingButton` y `EmptyState` de `front-foundation`. No se agregan dependencias, rutas ni servicios nuevos.

| HU | Pieza | Componentes / elementos MUI | Endpoints |
|----|-------|-----------------------------|-----------|
| HU-01 | `src/components/DataTable.jsx` | `Table`, `TableContainer`, `TablePagination`, `CircularProgress`, `Paper`, `EmptyState` | — (recibe filas por props) |
| HU-02 | `src/components/FormDialog.jsx` | `Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`, `Alert`, `Button`, `LoadingButton`, `<form>` | — |
| HU-03 | `src/components/ConfirmDialog.jsx` | `Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`, `Typography`, `Button`, `LoadingButton` | — |
| HU-04 | `src/hooks/useForm.js` | `useState`, `useCallback` | — (compatible con `ProblemDetail.errors`) |
| HU-05 | `src/hooks/useDebounce.js` | `useState`, `useEffect` (`setTimeout` / `clearTimeout`) | — |

## 2. Rutas y navegación

No se agregan ni modifican rutas ni ítems en `router.jsx` o `navItems.js`. Los componentes y hooks se consumen desde páginas de `profile`, `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts` y `savings-plans`.

## 3. Endpoints consumidos

Ninguno directo. El contrato de `DataTable` y `useForm` se alinea con:

| Aspecto (backend) | Contrato que respeta el kit | Fuente |
|-------------------|-----------------------------|--------|
| Paginación de `GET /transactions` | `page` base `0`, `size` por defecto `20` (máx. `100`), `total = page.totalElements` | `SpringDataWebConfig` (`VIA_DTO`) |
| Validación Bean Validation (400) | `ProblemDetail.errors`: `{ campo: mensaje }` consumido por `useForm.setFieldErrors(getFieldErrors(error))` | `RestExceptionHandler`, `utils/apiError.js` |

## 4. Servicios

Ninguno. `ui-kit` no realiza llamadas HTTP.

## 5. Hooks

| Hook | Nuevo / existente | Firma | Responsabilidad |
|------|-------------------|-------|-----------------|
| `useForm` | existente (completar stub) | `useForm(initialValues) → { values, setValues, errors, setFieldErrors, handleChange, reset, handleSubmit }` | Estado controlado por `name` (`TextField`, `Select` y `Checkbox`), limpieza del error del campo editado, reinicio (`reset(nextValues?)`) y `handleSubmit(onSubmit)` con `preventDefault`. |
| `useDebounce` | existente (completar stub) | `useDebounce(value, delay = 400) → debouncedValue` | Retrasa cambios de `value` con `setTimeout` y cancela el temporizador pendiente en la limpieza de `useEffect`. |

Detalle de `useForm`:
- `handleChange(event)`: lee `{ name, type, value, checked }` de `event.target`; si `type === 'checkbox'` asigna `checked`, en otro caso `value`; limpia `errors[name]` dejándolo en `undefined`.
- `setFieldErrors(nextErrors)`: actualiza `errors` (usa `nextErrors ?? {}` para tolerar valores nulos).
- `reset(nextValues)`: vuelve `values` a `nextValues ?? initialValues` y limpia `errors` a `{}` (se recomienda pasar una constante de módulo como `initialValues` si `reset` se usa en dependencias de `useEffect`, igual que `RegisterPage`).
- `handleSubmit(onSubmit)`: devuelve `(event) => { event.preventDefault(); onSubmit(values); }`.

## 6. Componentes

**Reutilizables usados (`front-foundation`):** `LoadingButton`, `EmptyState`.

**Completados en `src/components/` (no se crean archivos nuevos):**

| Componente | Props | Comportamiento clave |
|------------|-------|----------------------|
| `DataTable` | `columns`, `rows`, `loading = false`, `emptyMessage = 'No hay registros.'`, `onRowClick`, `getRowId = defaultGetRowId`, `page`, `size = 20`, `total`, `onPageChange` | Si `loading` es `true`, muestra `CircularProgress` centrado dentro del contenedor. Si `rows` es vacío/nulo, muestra `<EmptyState message={emptyMessage} />`. Renderiza encabezados (`col.header`) y celdas (`col.render ? col.render(row) : row[col.field]`). Usa `getRowId(row)` como `key`. Si recibe `onRowClick`, activa `hover` y cursor `pointer`. Si recibe `page`, `total` y `onPageChange`, muestra `<TablePagination>` solo con cambio de página (`rowsPerPageOptions={[]}`). |
| `FormDialog` | `open`, `title`, `onClose`, `onSubmit`, `submitting = false`, `submitLabel = 'Guardar'`, `error = ''`, `children` | Envuelve `DialogTitle`, `DialogContent` y `DialogActions` en `<form noValidate onSubmit={onSubmit}>`. Bloquea cierre por clic fuera/`Esc` mientras `submitting` sea `true`. Si `error` no está vacío, pinta `<Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>` arriba de `children`. «Cancelar» queda deshabilitado con `submitting` y enviar usa `<LoadingButton type="submit" variant="contained" loading={submitting}>`. |
| `ConfirmDialog` | `open`, `title`, `message`, `onConfirm`, `onCancel`, `loading = false`, `confirmLabel = 'Confirmar'`, `confirmColor = 'error'` | Bloquea cierre por clic fuera/`Esc` mientras `loading` sea `true`. «Cancelar» queda deshabilitado con `loading`; confirmar usa `<LoadingButton color={confirmColor} variant="contained" loading={loading} onClick={onConfirm}>`. |

Notas de ESLint para `DataTable`:
- `defaultGetRowId = (row) => row.id` va fuera del componente para no violar `@eslint-react/no-unstable-default-props`.
- Para evitar `rows = []` en la firma, se normaliza dentro con `const safeRows = rows ?? [];`.
- El cálculo del contenido de celda se extrae a un helper local `renderCellValue(column, row)` y el cuerpo a `DataTableBody` o helpers puros si hace falta mantener `complexity <= 10`.

## 7. Estado y flujo de datos

Ninguna pieza de `ui-kit` guarda estado global ni llama `useFetch`:
- `DataTable`, `FormDialog` y `ConfirmDialog` son 100 % controlados por props de la página padre.
- `useForm` mantiene únicamente estado local del formulario (`values`, `errors`).
- `useDebounce` mantiene únicamente `debounced` sincronizado por `useEffect`.

## 8. Formularios

`ui-kit` provee el contenedor (`FormDialog`) y el hook (`useForm`) que luego usarán los formularios de cada módulo. Convención para quien los consuma:
- Cada `TextField` / `Select` pasa `name`, `value={values.campo}`, `onChange={handleChange}`, `error={Boolean(errors.campo)}`, `helperText={errors.campo}`, `disabled={submitting}`.
- Al abrir diálogo para crear: `reset(INITIAL_VALUES)` (y `setFormError('')`); para editar: `reset(registroMapeado)`.
- Al fallar el envío en la página: `setFieldErrors(getFieldErrors(error))` y `setFormError(getErrorMessage(error))` pasado en la prop `error` de `FormDialog`.

## 9. Errores y estados

| Pieza | Estado / situación | Cómo se ve |
|-------|--------------------|------------|
| `DataTable` | `loading === true` | `CircularProgress` centrado en un `Paper` (`variant="outlined"`), sin mostrar `EmptyState`. |
| `DataTable` | `!loading` y `rows` vacío | `EmptyState` con `emptyMessage` («No hay registros.» por defecto). |
| `DataTable` | Error de carga | Lo maneja la página encima de la tabla con `ErrorAlert`. |
| `FormDialog` | `submitting === true` | Spinner en `LoadingButton`, «Cancelar» deshabilitado, diálogo bloqueado contra cierre accidental. |
| `FormDialog` | `error` (400/409/red) | `Alert` `severity="error"` arriba del formulario + errores por campo en `children` vía `useForm`. |
| `ConfirmDialog` | `loading === true` | Spinner en `LoadingButton`, «Cancelar» deshabilitado, diálogo bloqueado contra cierre accidental. |

## 10. Permisos en la interfaz

`ui-kit` no lee `useAuth` ni `authorities`. Cada página oculta los botones que abren `FormDialog` o `ConfirmDialog` y decide si pasa `onRowClick` o columnas de acción según `hasRole` / `hasPermission`.

## 11. Diseño

- **Contenedor de tabla:** `<TableContainer component={Paper} variant="outlined">` para bordes consistentes con las `Card` del tema (`borderRadius: 10`) y scroll horizontal automático en pantallas móviles sin romper el layout.
- **Colores y estados:** provienen únicamente del tema (`theme.js` y MUI); `ConfirmDialog` usa `confirmColor="error"` por defecto; `DataTable` usa `hover` de MUI solo cuando `onRowClick` existe (`sx={{ cursor: 'pointer' }}`).
- **Textos por defecto:** `emptyMessage = 'No hay registros.'`, `submitLabel = 'Guardar'`, `confirmLabel = 'Confirmar'`, botón «Cancelar».

## 12. Verificación manual

Como `ui-kit` no tiene ruta propia, además de `npm run lint` (0 warnings) y `npm run build` en verde, en cada tarea se verifica montando temporalmente el componente/hook en una página de prueba local (sin commitear código temporal; borrado antes del commit) y recorriendo en el navegador:

| Paso | Qué se prueba | Resultado esperado | Cubre |
|------|---------------|--------------------|-------|
| 1 | `useDebounce`: cambiar un input rápido y desmontar antes de 400 ms | El valor debounced actualiza solo 400 ms después del último tecleo; al desmontar no hay warnings en consola | CA-19, CA-20 |
| 2 | `useForm`: cambiar campos, simular `setFieldErrors({ name: 'Error' })`, enviar con `<form>` y llamar `reset()` / `reset(otro)` | Al editar `name` se borra solo su error; `handleSubmit` evita recarga y pasa `values`; `reset` limpia errores y carga valores | CA-15 a CA-18 |
| 3 | `ConfirmDialog`: abrir, pulsar Cancelar, pulsar Confirmar con `loading` activo | Botón en rojo (`error`), configurable con `confirmColor`; con `loading` muestra spinner, deshabilita Cancelar y bloquea `Esc`/clic fuera | CA-11 a CA-14 |
| 4 | `FormDialog`: enviar con `Enter`, probar `error="Mensaje"`, probar `submitting` | `Enter` dispara `onSubmit` sin recarga; `Alert` aparece arriba del contenido; con `submitting` deshabilita Cancelar y muestra spinner | CA-07 a CA-10 |
| 5 | `DataTable`: estados `loading`, vacío, columnas con `render`, `getRowId` con `code`, `onRowClick` y `TablePagination` (desktop y móvil) | Spinner centrado en `loading`; `EmptyState` en vacío; `hover` y clic solo con `onRowClick`; sin warnings de `key`; cambio de página dispara `onPageChange(newPage)`; scroll horizontal contenido en móvil | CA-01 a CA-06 |

*La integración final de punta a punta contra el backend real quedará cubierta además al implementar `accounts-categories`, `transactions`, `budgets`, `profile` y `admin-catalogs`.*

## 13. Riesgos y decisiones

- **Helpers locales en `DataTable.jsx` en lugar de subcomponentes extra** — si `DataTable` creciera sobre `complexity <= 10`, extraer un componente privado `DataTableBody` requeriría moverlo a otro archivo para cumplir «un componente por archivo» de `conventions.md`, o mantener funciones puras de renderizado como `renderCell`. Empezar con funciones puras y JSX compacto mantiene la estructura simple y acorde al nivel visto en clase.
- **`rowsPerPageOptions={[]}` en `TablePagination`** — oculta el selector de tamaño de página manteniendo fija la prop `rowsPerPage={size}` (`20` por defecto), acorde con C-03; en la verificación de la tarea de `DataTable` se comprobará en consola del navegador que MUI 9 no emita warnings con esa configuración (si emitiera alguno por no incluir `size`, se usará `rowsPerPageOptions={[size]}`).
- **Migración de `LoginPage` y `RegisterPage` a `useForm`** — sigue fuera de `ui-kit` (`auth` RN-22) para no tocar código de Persona A sin su visto bueno.
