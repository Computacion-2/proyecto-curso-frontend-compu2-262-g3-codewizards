# Informe de implementación: Administración de catálogos

| Campo | Valor |
|-------|-------|
| Slug | `admin-catalogs` |
| Rama | `feature/front-admin-catalogs` |
| Fecha de inicio | 2026-11-30 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `DataTable` | `src/components/DataTable.jsx` | tabla; las columnas aceptan `render`, se usa para la columna «Acciones» |
| `FormDialog` | `src/components/FormDialog.jsx` | diálogo de crear/editar (`error` muestra el `Alert`) |
| `ConfirmDialog` | `src/components/ConfirmDialog.jsx` | confirmar eliminar (`confirmLabel`, `loading`) |
| `EmptyState`, `ErrorAlert`, `PageHeader`, `LoadingButton` | `src/components/` | vacío con acción, error de carga con «Reintentar», título con acciones |
| `useFetch`, `useForm`, `useNotification` | `src/hooks/` | carga con `reload`, formulario con errores por campo, notificaciones |
| `getErrorMessage`, `getFieldErrors` | `src/utils/apiError.js` | lectura de `ProblemDetail` |
| Patrón de `DebtFormDialog` | `src/pages/debts/components/DebtFormDialog.jsx` | diálogo montado solo mientras está abierto, `save` con `try/catch`, `slotProps.htmlInput` para `maxLength` |
| Patrón de `DebtsPage` | `src/pages/debts/DebtsPage.jsx` | botón «Nuevo» en `PageHeader` y en `EmptyState`, `ErrorAlert` / `EmptyState` / `DataTable` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `catalogService` | `src/services/catalogService.js` | 10 funciones de escritura y `getAccountTypes` (T01) |
| `CurrenciesPage`, `AcademicProgramsPage`, `AccountTypesPage` | `src/pages/admin/` | pasan de stub a configuración + `CatalogManager` |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `CatalogManager` | Orquesta lo común de las tres pantallas; solo lo usa este feature (`pages/admin/components/`). |
| `CatalogFormDialog` | Formulario guiado por `config.fields`; separado para respetar el límite de 120 líneas por función. |

### Contradicciones entre el código, la memoria y el backend

- `DebtFormDialog` cierra el diálogo ante un 403; el plan de este feature lo deja abierto (spec CA-12 solo pide la advertencia). Se sigue el plan.
- Ninguna otra: las rutas, el menú (`navItems.js`) y los endpoints coinciden con `architecture.md` y con los planes del backend.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|

## 3. Resultado

Pendiente (se completa en T06).

## 4. Trazabilidad final

Pendiente (se completa en T06).

## 5. Hallazgos y pendientes

- 

## 6. Cambios en la memoria

- 
