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
| T01 | `cdd9fee` | `src/hooks/useDebounce.js` | `lint` + `build` + prueba en navegador (`/ui-kit-preview` temporal): retraso de 400 ms tras tecleo rápido y desmontaje antes de 400 ms sin errores en consola (CA-19, CA-20). | Ninguna. |
| T02 | `d2af68d` | `src/hooks/useForm.js` | `lint` + `build` + prueba en navegador (`/ui-kit-preview` temporal): error simulado de `ProblemDetail`, limpieza al editar el campo, `Checkbox`, `handleSubmit` sin recarga y `reset`/`reset(edit)` (CA-15 a CA-18). | Ninguna. |
| T03 | `a5ddd5e` | `src/components/ConfirmDialog.jsx` | `lint` + `build` + prueba en navegador (`/ui-kit-preview` temporal): color `error` y `primary`, cancelar, `loading` con spinner, botones inactivos y bloqueo de `Esc` (CA-11 a CA-14). | Ninguna. |
| T04 | `39000d6` | `src/components/FormDialog.jsx` | `lint` + `build` + prueba en navegador (`/ui-kit-preview` temporal): envío con `Enter` sin recarga, cierre con `Esc` y Cancelar, bloqueo en `submitting` con spinner (CA-07 a CA-10). | Se añadió `Box sx={{ pt: 1 }}` dentro de `DialogContent` para que el label flotante del primer campo no se recorte. |
| T05 | `ea3053e` | `src/components/DataTable.jsx` | `lint` + `build` + prueba en navegador (1280×800 y 420×800): `loading`, vacío, render personalizado (`Chip`), `getRowId` (`code`), `hover`/`onRowClick`, `TablePagination` (`1–2 de 3` → `3–3 de 3`), scroll horizontal interno en móvil, y `Alert` de `FormDialog` sin recorte de label (CA-01 a CA-07). | Se extrajo `isPaginated` para cumplir `complexity <= 10` y `formatDisplayedRows` en español («de»). |
| T06 | commit de cierre | docs de cierre | `lint` + `build` en verde, revisión de reglas de `conventions.md` (sin colores hex/`rgb()`/`style=`/`eslint-disable`), trazabilidad completa y actualización de estados a `Implementado`. | Ninguna. |

## 3. Resultado

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings |
| `npm run build` | OK (`vite build`) |
| Recorrido con USER / ADMIN / `sin.permisos` | N/A (`ui-kit` no define rutas ni llamadas al API; se probó en ruta temporal en navegador y se integrará contra el backend real en `accounts-categories`, `transactions`, `budgets`, `profile` y `admin-catalogs`) |
| Errores del API en pantalla (400/403/404/409) | Simulados en montaje temporal (`setFieldErrors` de `ProblemDetail.errors` en `useForm` y prop `error` de `FormDialog`) — OK |
| Requisito 8 (diseño) | OK: colores del tema, sin hex/`rgb()`/`style=`, `LoadingButton`, `CircularProgress`, `EmptyState`, `hover`, foco, `disabled` y responsividad en `TableContainer` verificada a 420 px |

## 4. Trazabilidad final

| HU / RN | Pieza | Cobertura | Paso de verificación |
|---------|-------|-----------|----------------------|
| HU-01 (`CA-01` a `CA-06`) | `DataTable.jsx` | `columns`, `render`, `loading`, `EmptyState`, `onRowClick`/`hover`, `TablePagination`, `getRowId` | Plan §12 paso 5 |
| HU-02 (`CA-07` a `CA-10`) | `FormDialog.jsx` | `<form noValidate onSubmit>`, `error` Alert, `submitting`, bloqueo de cierre | Plan §12 pasos 4 y 5 |
| HU-03 (`CA-11` a `CA-14`) | `ConfirmDialog.jsx` | Título, mensaje, `confirmColor`, `loading`, bloqueo de cierre | Plan §12 paso 3 |
| HU-04 (`CA-15` a `CA-18`) | `useForm.js` | `handleChange`, limpieza de error al editar, `setFieldErrors`, `reset`, `handleSubmit` | Plan §12 paso 2 |
| HU-05 (`CA-19`, `CA-20`) | `useDebounce.js` | Retraso 400 ms y cleanup `clearTimeout` al cambiar o desmontar | Plan §12 paso 1 |
| `RN-01` a `RN-07` | Todas | Sin servicios/`useAuth`, sin default props mutables, textos en español, ESLint 0 warnings | T01–T06 |

## 5. Hallazgos y pendientes

- **Para próximos features (MUI 9):** usar `sx={{ flexWrap: 'wrap' }}` (con `useFlexGap`) en `<Stack>` en lugar de pasar `flexWrap` como prop directa al DOM.
- **Pendiente de integración E2E:** al construir `accounts-categories`, `transactions`, `budgets`, `profile` y `admin-catalogs`, probar `ui-kit` directamente contra los endpoints reales del backend una vez el repo del backend tenga sincronizado CORS y las cuentas/permisos necesarios.
- **Migración de `auth`:** `LoginPage` y `RegisterPage` siguen usando `useState` local (`auth` RN-22); queda opcional para Persona A migrarlos a `useForm`.

## 6. Cambios en la memoria

- Ninguno en `.claude/memory/`; actualizado el estado de `ui-kit` en `AGENTS.md`.
