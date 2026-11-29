# Informe de implementación: Componentes de tabla, diálogos y formularios (ui-kit)

| Campo | Valor |
|-------|-------|
| Slug | `ui-kit` |
| Rama | `feature/front-ui-kit` |
| Fecha de inicio | 2026-11-29 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `LoadingButton` | `src/components/LoadingButton.jsx` | Botones de envío en `FormDialog` y de confirmación en `ConfirmDialog` (spinner, ancho estable y `disabled`). |
| `EmptyState` | `src/components/EmptyState.jsx` | Estado vacío de `DataTable` cuando `!loading` y `rows` está vacío. |
| `theme` | `src/theme/theme.js` | Paleta (`primary`, `error`), `Paper`/`Alert`/`Button` y estados hover/foco/deshabilitado. |
| `getFieldErrors`, `getErrorMessage` | `src/utils/apiError.js` | Formato de `ProblemDetail.errors` (`campo → mensaje`) consumido por `useForm.setFieldErrors` y texto de `FormDialog.error`. |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `useDebounce` | `src/hooks/useDebounce.js` | `useEffect` con `setTimeout` y limpieza `clearTimeout` (T01). |
| `useForm` | `src/hooks/useForm.js` | `handleChange`, `setFieldErrors`, `reset(nextValues?)` y `handleSubmit(onSubmit)` (T02). |
| `ConfirmDialog` | `src/components/ConfirmDialog.jsx` | Props `loading`, `confirmLabel`, `confirmColor = 'error'`, bloqueo de cierre y `LoadingButton` (T03). |
| `FormDialog` | `src/components/FormDialog.jsx` | `<form noValidate onSubmit>`, prop `error` con `Alert`, `submitting`, `submitLabel` y `LoadingButton` (T04). |
| `DataTable` | `src/components/DataTable.jsx` | `CircularProgress` en `loading`, `EmptyState`, `col.render`, `getRowId`, `hover`/`onRowClick` y `TablePagination` (T05). |

### Se crea nuevo (y por qué no existía nada reutilizable)

Ningún archivo nuevo en `src/`: todos los elementos del kit ya existían como stubs con sus firmas base en `src/components/` y `src/hooks/`.

### Contradicciones entre el código, la memoria y el backend

- El stub de `DataTable.jsx` dejaba abierta la clave `row.id`, mientras que `CurrenciesPage` (`admin-catalogs`) maneja monedas identificadas por `code`; ya quedó cubierto en el plan con la prop `getRowId` (`(row) => row.id` por defecto).
- `eslint.config.js` activa `@eslint-react/no-unstable-default-props` (`complexity <= 10`, sin `= []` o `= {}` en parámetros), lo cual obliga a normalizar `rows ?? []` dentro de `DataTable` y declarar `defaultGetRowId` a nivel de módulo.
- `LoginPage` y `RegisterPage` mantienen estado local (`auth` RN-22); su eventual migración a `useForm` queda fuera de este feature.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
