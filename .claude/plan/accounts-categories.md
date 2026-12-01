# Plan: Cuentas financieras y categorías (accounts-categories)

| Campo | Valor |
|-------|-------|
| Slug | `accounts-categories` |
| Spec | [`specs/accounts-categories.md`](../specs/accounts-categories.md) |
| Responsable | B — Juan José |
| Rama | `feature/front-accounts-categories` |
| Estado | Implementado |
| Última actualización | 2026-12-01 |

## 1. Resumen y trazabilidad

Se completan los servicios `accountService.js` (conservando `getAll()` compatible con `savings-plans` C-12), `categoryService.js` y el método de lectura `getAccountTypes()` en `catalogService.js`, y se implementan las páginas `AccountsPage` (`/accounts`) y `CategoriesPage` (`/categories`) usando `useFetch`, `useForm`, `DataTable`, `FormDialog`, `ConfirmDialog`, `PageHeader`, `StatCard`, `MoneyText`, `ErrorAlert` y `EmptyState`, siguiendo los patrones del curso S14–S16 (`professor-s14-s16.md`). Los diálogos se montan condicionalmente solo cuando están abiertos (igual que `DebtsPage`), evitando efectos de reinicio.

| HU | Página | Componentes | Endpoints |
|----|--------|-------------|-----------|
| HU-01 | `AccountsPage` | `PageHeader`, `StatCard`, `MoneyText`, `DataTable`, `AccountBalanceDialog`, `ErrorAlert`, `EmptyState` | `accounts-categories` E6, E11; `review-accounts` E1 |
| HU-02 | `AccountsPage` | `AccountFormDialog` (`FormDialog`, `useForm`), `ConfirmDialog` | `accounts-categories` E1, E8, E9, E10 |
| HU-03 | `CategoriesPage` | `PageHeader`, `CategoryFilters`, `DataTable`, `ErrorAlert`, `EmptyState` | `accounts-categories` E12 |
| HU-04 | `CategoriesPage` | `CategoryFormDialog` (`FormDialog`, `useForm`), `ConfirmDialog` | `accounts-categories` E14, E15, E16 |

## 2. Rutas y navegación

Las rutas y el menú ya existen en `router.jsx` y `navItems.js` sin cambios:

| Ruta | Página | Wrapper | Ítem de menú (`navItems.js`) |
|------|--------|---------|------------------------------|
| `/accounts` | `pages/accounts/AccountsPage.jsx` | `ProtectedRoute permissions={[FINANCE_READ]}` | «Cuentas» (`AccountBalanceWalletIcon`) |
| `/categories` | `pages/categories/CategoriesPage.jsx` | `ProtectedRoute permissions={[FINANCE_READ]}` | «Categorías» (`CategoryIcon`) |

## 3. Endpoints consumidos

Base: `VITE_API_URL` (`.../finanzas-personales/rest`). Contrato: backend `plan/accounts-categories.md` y `plan/review-accounts.md`.

| # (backend) | Verbo y ruta | Request / Params | Response | Éxito | Errores |
|-------------|--------------|------------------|----------|-------|---------|
| `accounts-categories` E1 | `GET /account-types` | — | `AccountTypeResponse[]` (`{ id, name }`) | 200 | 401, 403 |
| `accounts-categories` E6 | `GET /accounts` | `?status` opcional (`A`/`R`) | `FinancialAccountResponse[]` | 200 | 400, 401, 403 |
| `accounts-categories` E7 | `GET /accounts/{id}` | — | `FinancialAccountResponse` | 200 | 400, 401, 403, 404 |
| `review-accounts` E1 | `GET /accounts/balance` | — | `ConsolidatedBalanceResponse` (`{ totalBalance, accounts }`) | 200 | 401, 403 |
| `accounts-categories` E11 | `GET /accounts/{id}/balance` | — | `AccountBalanceResponse` | 200 | 400, 401, 403, 404 |
| `accounts-categories` E8 | `POST /accounts` | `{ accountTypeId, name, initialBalance }` | `FinancialAccountResponse` | 201 | 400, 401, 403, 404 |
| `accounts-categories` E9 | `PUT /accounts/{id}` | `{ accountTypeId, name, status }` | `FinancialAccountResponse` | 200 | 400, 401, 403, 404 |
| `accounts-categories` E10 | `DELETE /accounts/{id}` | — | — | 204 | 400, 401, 403, 404, 409 |
| `accounts-categories` E12 | `GET /categories` | `?type` opcional (`I`/`G`) | `CategoryResponse[]` (`{ id, name, type, global }`) | 200 | 400, 401, 403 |
| `accounts-categories` E13 | `GET /categories/{id}` | — | `CategoryResponse` | 200 | 400, 401, 403, 404 |
| `accounts-categories` E14 | `POST /categories` | `{ name, type, global }` | `CategoryResponse` | 201 | 400, 401, 403, 409 |
| `accounts-categories` E15 | `PUT /categories/{id}` | `{ name, type }` | `CategoryResponse` | 200 | 400, 401, 403, 404, 409 |
| `accounts-categories` E16 | `DELETE /categories/{id}` | — | — | 204 | 400, 401, 403, 404, 409 |

## 4. Servicios

| Archivo | Función | Endpoint | Devuelve |
|---------|---------|----------|----------|
| `services/catalogService.js` | `getAccountTypes()` *(nota para Persona A: conservar)* | `GET /account-types` | `AccountTypeResponse[]` |
| `services/accountService.js` | `getAll(params)` *(compatible con `getAll()` sin argumentos de `savings-plans`)* | `GET /accounts` | `FinancialAccountResponse[]` |
| | `getById(id)` | `GET /accounts/{id}` | `FinancialAccountResponse` |
| | `create(body)` | `POST /accounts` | `FinancialAccountResponse` |
| | `update(id, body)` | `PUT /accounts/{id}` | `FinancialAccountResponse` |
| | `remove(id)` | `DELETE /accounts/{id}` | `undefined` (204) |
| | `getBalance(id)` | `GET /accounts/{id}/balance` | `AccountBalanceResponse` |
| | `getConsolidatedBalance()` | `GET /accounts/balance` | `ConsolidatedBalanceResponse` |
| `services/categoryService.js` | `getAll(params)` | `GET /categories` | `CategoryResponse[]` |
| | `getById(id)` | `GET /categories/{id}` | `CategoryResponse` |
| | `create(body)` | `POST /categories` | `CategoryResponse` |
| | `update(id, body)` | `PUT /categories/{id}` | `CategoryResponse` |
| | `remove(id)` | `DELETE /categories/{id}` | `undefined` (204) |

Se eliminan los `eslint-disable no-unused-vars` de `accountService.js` y `categoryService.js`.

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useFetch` | existente | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | Cuentas, consolidado, detalle de saldo, tipos de cuenta y categorías |
| `useForm` | existente (`ui-kit`) | `useForm(initialValues)` → `{ values, errors, handleChange, setFieldErrors, handleSubmit }` | Diálogos de cuenta y de categoría |
| `useAuth` | existente | `() → { user }` | `hasPermission(..., FINANCE_WRITE)` y `hasRole(..., ROLES.ADMIN)` |
| `useNotification` | existente | `() → { notify }` | Avisos `success`, `warning` (403) y `error` (404/409/red) |

No se crean hooks nuevos.

## 6. Componentes

**Reutilizables usados:** `PageHeader`, `StatCard`, `MoneyText`, `DataTable`, `FormDialog`, `ConfirmDialog`, `ErrorAlert`, `EmptyState`.

**Nuevos propios de cada página** (extraídos para mantener cada archivo bajo 250 líneas y funciones con `complexity <= 10` y `<= 120` líneas):

| Componente | Ubicación | Props | Por qué no basta uno existente |
|------------|-----------|-------|-------------------------------|
| `AccountFormDialog` | `pages/accounts/components/` | `account` (`null` = crear), `onClose`, `onSaved` | Carga los tipos de cuenta al abrir, adapta campos entre crear (`initialBalance`) y editar (`status`), mapea DTO y maneja errores del API. |
| `AccountBalanceDialog` | `pages/accounts/components/` | `account`, `onClose` | Muestra el desglose de `GET /accounts/{id}/balance` (inicial, neto de movimientos, aportes activos, saldo actual) con estados de carga y error. |
| `CategoryFormDialog` | `pages/categories/components/` | `category` (`null` = crear), `isAdmin`, `onClose`, `onSaved` | Maneja campos `name`, `type` y el checkbox `global` visible solo al crear cuando `isAdmin` es `true`. |
| `CategoryFilters` | `pages/categories/components/` | `scope`, `type`, `onScopeChange`, `onTypeChange` | Agrupa las pestañas de alcance (`Todas`, `Propias`, `Globales`) y el filtro de tipo (`Todos`, `Ingreso`, `Gasto`). |

## 7. Estado y flujo de datos

| Página | Carga (`useFetch`) y dependencias | Estado local | Después de cada acción |
|--------|-----------------------------------|--------------|------------------------|
| `AccountsPage` | `accountService.getAll()`, `[]` y `accountService.getConsolidatedBalance()`, `[]` | `statusFilter` (`''` \| `'A'` \| `'R'`), `formAccount` (`undefined` \| `null` \| `account`), `balanceAccount` (`null` \| `account`), `deleteTarget` (`null` \| `account`), `deleting` | Crear/editar → cierra diálogo, `notify`, `accounts.reload()` + `consolidated.reload()`. Eliminar → cierra `ConfirmDialog`, `notify`, recarga ambos. |
| `CategoriesPage` | `categoryService.getAll()`, `[]` | `scope` (`'all'` \| `'own'` \| `'global'`), `typeFilter` (`''` \| `'I'` \| `'G'`), `formCategory`, `deleteTarget`, `deleting` | Crear/editar → cierra diálogo, `notify`, `reload()`. Eliminar → cierra `ConfirmDialog`, `notify`, `reload()`. |

Notas de implementación simples (nivel del curso):
- El filtrado por `statusFilter` en `AccountsPage` y por `scope`/`typeFilter` en `CategoriesPage` se calcula en el render con `.filter(...)` sobre los arreglos ya cargados (el usuario tiene pocas cuentas y categorías; evita peticiones extra al cambiar pestaña).
- El índice de saldos activos en `AccountsPage` se arma con un objeto simple `{}` (`forEach` sobre `consolidated?.accounts`, sin `Map`/`Set`) para obtener en `O(1)` el `currentBalance` de cada cuenta activa.
- En botones de acción dentro de celdas de `AccountsPage`, se usa `event.stopPropagation()` para que pulsar «Editar» o «Eliminar» no abra el diálogo de saldo por clic de fila.

## 8. Formularios

**Crear / Editar cuenta (`AccountFormDialog`)**

| Campo (`name`) | Input | Inicial | Validación del cliente (mensaje del backend) | Opciones |
|----------------|-------|---------|----------------------------------------------|----------|
| `accountTypeId` | `TextField select` | `''` (crear) / `String(account.accountTypeId)` (editar) | obligatorio — «El tipo de cuenta es obligatorio.» | `catalogService.getAccountTypes()` (`id`, `name`) |
| `name` | `TextField` | `''` / `account.name` | obligatorio tras `trim()` — «El nombre es obligatorio.» (`maxLength: 100`) | — |
| `initialBalance` *(solo crear)* | `TextField type="number"` | `''` | obligatorio (`=== ''`) — «El saldo inicial es obligatorio.»; `< 0` o `NaN` — «El saldo inicial no puede ser negativo.» (`min: 0`, `step: '0.01'`) | — |
| `status` *(solo editar)* | `TextField select` | `account.status` | obligatorio — «El estado es obligatorio.» | `ACCOUNT_STATUSES` (`A` Activa, `R` Archivada) |

Al enviar se construye explícitamente el DTO exacto: `{ accountTypeId: Number(values.accountTypeId), name: values.name.trim(), initialBalance: Number(values.initialBalance) }` al crear, o `{ accountTypeId: Number(values.accountTypeId), name: values.name.trim(), status: values.status }` al editar (sin `initialBalance`).

**Crear / Editar categoría (`CategoryFormDialog`)**

| Campo (`name`) | Input | Inicial | Validación del cliente (mensaje del backend) | Opciones |
|----------------|-------|---------|----------------------------------------------|----------|
| `name` | `TextField` | `''` / `category.name` | obligatorio tras `trim()` — «El nombre es obligatorio.» (`maxLength: 100`) | — |
| `type` | `TextField select` | `'G'` / `category.type` | obligatorio — «El tipo es obligatorio.» | `CATEGORY_TYPES` (`I` Ingreso, `G` Gasto) |
| `global` *(solo crear y si `isAdmin`)* | `Checkbox` | `false` | — | booleano |

Al crear se envía `{ name: values.name.trim(), type: values.type, global: Boolean(isAdmin && values.global) }`; al editar, `{ name: values.name.trim(), type: values.type }`.

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Carga de cuentas / consolidado / categorías / tipos / detalle saldo | cargando / vacío / error | `StatCard` con `loading` (`Skeleton`), `DataTable` con `loading` (`CircularProgress`), `EmptyState` con CTA (si tiene `FINANCE_WRITE`), `ErrorAlert` con «Reintentar» (403 en `warning` sin reintento). |
| Crear / editar cuenta o categoría | 400 con `errors` | `helperText` por campo vía `useForm.setFieldErrors` + `Alert` en `FormDialog` con `detail`. |
| Crear / editar categoría | 409 (duplicado o en uso RF13) | `Alert` en `FormDialog` con el `detail` del backend. |
| Crear / editar / eliminar | 403 | Notificación `warning` con `detail` y cierre del diálogo (sin cerrar sesión). |
| Editar / eliminar / detalle saldo | 404 | Notificación `error` con `detail` y `reload()` (en `AccountBalanceDialog`, `ErrorAlert` o `EmptyState`). |
| Eliminar cuenta con historial o categoría en uso | 409 | Notificación `error` con el `detail` del backend (sugiere archivar cuenta o indica usos de categoría). |

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| Acceso a `/accounts` y `/categories` | `ProtectedRoute permissions={[FINANCE_READ]}` (sin permiso → `/forbidden`). |
| Botones «Nueva cuenta», «Editar» y «Eliminar» en `/accounts` | `hasPermission(user, PERMISSIONS.FINANCE_WRITE)`. |
| Botón «Nueva categoría» en `/categories` | `hasPermission(user, PERMISSIONS.FINANCE_WRITE)`. |
| Botones «Editar» y «Eliminar» de una fila en `/categories` | `canWrite && (!row.global || isAdmin)` (`hasRole(user, ROLES.ADMIN)`). |
| Casilla «Categoría global» al crear en `/categories` | `isAdmin` (`hasRole(user, ROLES.ADMIN)`). |

## 11. Diseño

- **Cuentas:** `PageHeader` («Cuentas», acción «Nueva cuenta»), `StatCard` superior con `totalBalance` (`AccountBalanceWalletIcon`, color `primary`, `MoneyText`), barra de filtro por estado (`ToggleButtonGroup` o `TextField select` limpio: «Todas», «Activas», «Archivadas»), y `DataTable` con columnas Nombre, Tipo, Estado (`Chip` de `ACCOUNT_STATUSES`), Saldo actual (`MoneyText` para activas, «—» para archivadas) y Acciones (`VisibilityIcon` «Ver saldo», `EditIcon`, `DeleteIcon`).
- **Categorías:** `PageHeader` («Categorías», acción «Nueva categoría»), `CategoryFilters` con `Tabs` («Todas», «Propias», «Globales») y selector de tipo («Todos», «Ingreso», «Gasto»), y `DataTable` con columnas Nombre, Tipo (`Chip` verde `I` / rojo `G`), Alcance (`Chip` «Global» con color `primary` / «Propia» con color `default`) y Acciones.
- **Textos de éxito y confirmación:** «Cuenta creada.», «Cuenta actualizada.», «Cuenta eliminada.», «Categoría creada.», «Categoría actualizada.», «Categoría eliminada.»; confirmaciones «¿Eliminar la cuenta «X»? Esta acción no se puede deshacer.» y «¿Eliminar la categoría «X»? Esta acción no se puede deshacer.».

## 12. Verificación manual

Backend en `dev` (con `CorsConfig`) sobre base recién iniciada; frontend en `http://localhost:5173`.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Abrir `/accounts` | `StatCard` con total de cuentas activas (`Bolsillo Efectivo` + `Nequi Personal`), tabla con sus 3 cuentas (2 activas con saldo y `Cuenta Archivada` con «—»). | CA-01 |
| 2 | `laura.perez` | Filtrar por «Archivadas» y hacer clic en `Cuenta Archivada` (o «Ver saldo») | Tabla muestra solo `Cuenta Archivada`; diálogo muestra `initialBalance`, `transactionsNet`, `activeContributions` y `currentBalance`. | CA-02, CA-03 |
| 3 | `laura.perez` | Crear cuenta con campos vacíos y luego con datos válidos | Errores en cliente/400 por campo; al crear válido muestra «Cuenta creada.», aparece en tabla y sube el saldo consolidado. | CA-06, CA-08 |
| 4 | `laura.perez` | Editar la cuenta recién creada (no sale `initialBalance`), archivarla (`R`), y luego eliminarla | Al archivar sale «Archivada» y deja de sumar al consolidado; al eliminar (sin historial) sale «Cuenta eliminada.». | CA-07, CA-09 |
| 5 | `laura.perez` | Intentar eliminar `Bolsillo Efectivo` (tiene movimientos) | `ConfirmDialog` → API responde `409` → notificación `error` sugiriendo archivarla; cuenta intacta. | CA-10 |
| 6 | `laura.perez` | Abrir `/categories`, cambiar pestañas y filtro de tipo | Ve globales (`Alimentación`, `Transporte`, `Nómina / Salario`) y su propia (`Gimnasio y Deporte`), nunca `Suscripciones Streaming` de Mateo; filtros combinados funcionan; globales sin botones editar/eliminar. | CA-13, CA-14, CA-18 |
| 7 | `laura.perez` | Crear categoría propia, probar nombre repetido (`Alimentación` → `409`), editar/eliminar categoría sin usos y probar editar `Alimentación` o `Gimnasio y Deporte` (en uso → `409`) | Duplicado y categoría en uso muestran `409`; categoría propia nueva se crea, edita y elimina. | CA-16, CA-19, CA-20, CA-21 |
| 8 | `admin.sistema` | Abrir `/categories` y crear categoría con «Categoría global» marcada; luego editarla y eliminarla | Ve la casilla `global`, crea categoría «Global», puede editarla y eliminarla si no tiene usos. | CA-17 |
| 9 | `sin.permisos` | Abrir `/accounts` o `/categories` | `ProtectedRoute` redirige a `/forbidden`. | §2 |
| 10 | `laura.perez` | Revisar `/accounts` y `/categories` en móvil (~420 px) y escritorio | Sin scroll horizontal de página, botones con hover/foco/loading, colores del tema. | CA-05, RN-10 |

## 13. Riesgos y decisiones

- **Base ya integrada en `dev`:** `ui-kit` (PR #4) y `data-display` (PR #3) ya quedaron fusionados en `dev`, por lo que este feature consume directamente `PageHeader`, `StatCard`, `MoneyText`, `domainCodes.js` y `accountService.getAll()`.
- **Aceleración mínima de `catalogService.getAccountTypes()`:** `admin-catalogs` (Persona A) aún está en stub. Igual que Persona C hizo con `accountService.getAll()`, se agrega únicamente `getAccountTypes()` en `catalogService.js` y se deja documentado en el encabezado y en el informe para que Persona A lo conserve.
- **Diálogos montados solo al estar abiertos** (alternativa descartada: montarlos siempre y resetear con `useEffect`) — evita efectos extra de sincronización y mantiene el patrón uniforme con `DebtsPage` y `SavingsPlansPage`.
