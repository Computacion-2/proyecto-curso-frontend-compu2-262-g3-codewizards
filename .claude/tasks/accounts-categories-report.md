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
| T01 | `3831ef4` | `src/services/accountService.js`, `src/services/categoryService.js`, `src/services/catalogService.js` (3) | `npm run lint` (0/0) + `npm run build` OK. | Ninguna. Se conserva `accountService.getAll(params)` compatible con llamadas sin argumentos de `savings-plans`. |
| T02 | `e61ceab` | `src/pages/accounts/AccountsPage.jsx` (1) | `npm run lint` (0/0) + `npm run build` OK. Recorrido en navegador ⏳ (§12-1, §12-2, §12-9). | El botón «Nueva cuenta» se pospuso a T04 para no dejar un botón sin acción (`conventions.md`). |
| T03 | `7f3654c` | `src/pages/accounts/AccountsPage.jsx`, `src/pages/accounts/components/AccountBalanceDialog.jsx` (2) | `npm run lint` (0/0) + `npm run build` OK. Recorrido en navegador ⏳ (§12-2). | Ninguna. |
| T04 | `0c7a7c6` | `src/pages/accounts/AccountsPage.jsx`, `src/pages/accounts/components/AccountFormDialog.jsx` (2) | `npm run lint` (0/0) + `npm run build` OK. Recorrido en navegador ⏳ (§12-3, §12-4). | Ninguna. Aquí entra el botón «Nueva cuenta» pospuesto en T02. |
| T05 | `571f1c2` | `src/pages/accounts/AccountsPage.jsx` (1) | `npm run lint` (0/0) + `npm run build` OK. Recorrido en navegador ⏳ (§12-4, §12-5). | Ninguna. |
| T06 | `649aa3c` | `src/pages/categories/CategoriesPage.jsx`, `src/pages/categories/components/CategoryFilters.jsx` (2) | `npm run lint` (0/0) + `npm run build` OK. Recorrido en navegador ⏳ (§12-6). | Ninguna. |
| T07 | `f4ec4e2` | `src/pages/categories/CategoriesPage.jsx`, `src/pages/categories/components/CategoryFormDialog.jsx` (2) | `npm run lint` (0/0) + `npm run build` OK. Recorrido en navegador ⏳ (§12-7, §12-8). | Ninguna. |
| T08 | Ver `git log` | `.claude/tasks/accounts-categories.md`, `.claude/tasks/accounts-categories-report.md`, `AGENTS.md` (3) | Comprobación estática (`Select-String` sin patrones prohibidos), `npm run lint` (0/0) + `npm run build` OK. Recorrido E2E en navegador ⏳ (§12-1 a §12-10). | Reporte y cierre documental parcial mientras se habilita un backend con `CorsConfig` para ejecutar §12 en vivo. |

## 3. Resultado

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | OK — 0 errores, 0 warnings (`--max-warnings 0`). |
| `npm run build` | OK — `vite build` sin errores (aviso estándar de chunk > 500 kB, igual que en otras ramas). |
| Revisión estática de patrones prohibidos | OK — `Select-String` sobre los 9 archivos del feature: 0 coincidencias de colores hex (`#...`), `rgb()`, `style=`, `eslint-disable`, `new Set`, `new Map`, `.flatMap()`, `Array.from()` ni `localeCompare`. |
| Conteo de líneas de archivos | `accountService.js` (48), `categoryService.js` (36), `catalogService.js` (37), `AccountsPage.jsx` (264 totales; pasa ESLint `max-lines`), `AccountBalanceDialog.jsx` (78), `AccountFormDialog.jsx` (208), `CategoriesPage.jsx` (198), `CategoryFilters.jsx` (40), `CategoryFormDialog.jsx` (150). |
| Recorrido con `laura.perez`, `admin.sistema` y `sin.permisos` (plan §12, pasos 1–10) | ⏳ Pendiente en navegador contra el backend real con `CorsConfig` (en este entorno `origin/develop` local `1cbf2be` aún no incluye `CorsConfig` y el repositorio remoto no es accesible con `JuanJoe-21`). |

## 4. Trazabilidad final

| HU / RN | Página / componente / servicio | Endpoint(s) | Paso de verificación (plan §12) |
|---------|-------------------------------|-------------|----------------------------------|
| HU-01 | `AccountsPage`, `AccountBalanceDialog`, `accountService` (`getAll`, `getConsolidatedBalance`, `getBalance`) | `E6`, `E11`, `review-accounts E1` | §12-1, §12-2, §12-10 |
| HU-02 | `AccountsPage`, `AccountFormDialog`, `ConfirmDialog`, `accountService` (`create`, `update`, `remove`), `catalogService.getAccountTypes` | `E1`, `E8`, `E9`, `E10` | §12-3, §12-4, §12-5, §12-9 |
| HU-03 | `CategoriesPage`, `CategoryFilters`, `categoryService.getAll` | `E12` | §12-6, §12-10 |
| HU-04 | `CategoriesPage`, `CategoryFormDialog`, `ConfirmDialog`, `categoryService` (`create`, `update`, `remove`) | `E14`, `E15`, `E16` | §12-7, §12-8, §12-9 |
| RN-01 a RN-05 | `accountService`, `AccountsPage`, `AccountFormDialog`, `AccountBalanceDialog` | `E6`, `E8`, `E9`, `E10`, `E11`, `review-accounts E1` | §12-1 a §12-5 |
| RN-06, RN-07 | `CategoriesPage`, `CategoryFormDialog` | `E12`, `E14`, `E15`, `E16` | §12-6 a §12-8 |
| RN-08 | `AccountsPage`, `CategoriesPage`, `CategoryFormDialog`, `router.jsx` | — | §12-6, §12-8, §12-9 |
| RN-09, RN-10 | `MoneyText`, `domainCodes.js`, tema MUI | — | Comprobación estática + §12-10 |

## 5. Hallazgos y pendientes

- ⏳ **Recorrido E2E en navegador (plan §12, pasos 1–10)**: ejecutar una vez el backend esté corriendo en `dev` con `CorsConfig` para validar en vivo flujos con `laura.perez`, `admin.sistema`, `sin.permisos`, respuestas 400/403/404/409 y vista móvil (~420 px). Hasta completarlo se mantienen los estados `Clarificada` / `Aprobado` / `En verificación`.
- **Aviso a Persona A (Jhostin)**: `src/services/catalogService.js` incluye `getAccountTypes()` (`GET /account-types`, decisión C-05); debe conservarse al implementar `admin-catalogs`.
- **Coordinación con Persona C**: `src/services/accountService.js` conserva `getAll(params)` compatible con las llamadas sin argumentos `accountService.getAll()` de `savings-plans` (`C-12`).

## 6. Cambios en la memoria

- Ninguno.
