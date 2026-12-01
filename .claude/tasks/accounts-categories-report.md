# Informe de implementación: Cuentas financieras y categorías (accounts-categories)

| Campo | Valor |
|-------|-------|
| Slug | `accounts-categories` |
| Rama | `feature/front-accounts-categories` |
| Fecha de inicio | 2026-11-30 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `DataTable`, `FormDialog`, `ConfirmDialog` | `src/components/` | Listados, diálogos de creación/edición y confirmaciones de borrado (`ui-kit`). |
| `PageHeader`, `StatCard`, `MoneyText` | `src/components/` | Encabezado, tarjeta de saldo consolidado y montos formateados (`data-display`). |
| `ErrorAlert`, `EmptyState`, `LoadingButton` | `src/components/` | Estados de error, vacío y envío (`front-foundation`). |
| `useFetch`, `useForm`, `useAuth`, `useNotification` | `src/hooks/` | Carga de datos, estado/errores de formulario, permisos y notificaciones. |
| `ACCOUNT_STATUSES`, `CATEGORY_TYPES`, `getCodeInfo` | `src/constants/domainCodes.js` | Chips en español con color semántico del tema (`data-display`). |
| `getErrorMessage`, `getFieldErrors`, `hasPermission`, `hasRole` | `src/utils/` | Manejo de `ProblemDetail` y visibilidad por `FINANCE_WRITE` / `ADMIN`. |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `accountService` | `src/services/accountService.js` | Conservar `getAll(params)` compatible con `savings-plans` y completar `getById`, `create`, `update`, `remove`, `getBalance`, `getConsolidatedBalance` (T01). |
| `categoryService` | `src/services/categoryService.js` | Implementar `getAll`, `getById`, `create`, `update`, `remove` (T01). |
| `catalogService` | `src/services/catalogService.js` | Agregar `getAccountTypes()` para el selector de cuentas, con nota para Persona A (T01). |
| `AccountsPage`, `CategoriesPage` | `src/pages/accounts/`, `src/pages/categories/` | Reemplazar stubs por páginas completas (T02–T07). |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| `AccountFormDialog.jsx` | Formulario propio de cuentas (crear con `initialBalance`, editar con `status`) y carga de `/account-types`. |
| `AccountBalanceDialog.jsx` | Diálogo de desglose de saldo (`GET /accounts/{id}/balance`) para cuentas activas y archivadas. |
| `CategoryFilters.jsx` | Pestañas de alcance + selector de tipo, separado para mantener `CategoriesPage` bajo `complexity <= 10`. |
| `CategoryFormDialog.jsx` | Formulario de categorías con casilla `global` solo para `ADMIN` al crear. |

### Contradicciones entre el código, la memoria y el backend

- `catalogService.js` pertenece a `admin-catalogs` (Persona A) y aún no tenía `getAccountTypes()`: se agrega manteniendo el mismo estilo de los métodos públicos y avisando a Persona A (decisión C-05).
- `accountService.getAll()` fue adelantado por Persona C en `savings-plans`: se conserva la firma compatible sin romper llamadas sin argumentos.
- `professor-s14-s16.md` restringe `Set`/`Map`/`flatMap`: el índice de saldos activos en `AccountsPage` se construye con un objeto simple `{}` y `.forEach`.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
