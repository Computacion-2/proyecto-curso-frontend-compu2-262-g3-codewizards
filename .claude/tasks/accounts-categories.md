# Tasks: Cuentas financieras y categorías (accounts-categories)

| Campo | Valor |
|-------|-------|
| Slug | `accounts-categories` |
| Plan | [`plan/accounts-categories.md`](../plan/accounts-categories.md) |
| Responsable | B — Juan José |
| Rama | `feature/front-accounts-categories` |
| Estado | En verificación (T01–T07 implementadas; falta recorrido E2E contra backend) |
| Bloqueos externos | Ninguno para el código (`ui-kit` y `data-display` integrados en `dev`); el recorrido E2E requiere backend local en `dev` con `CorsConfig`. |

## Progreso

- [x] T01 — Completar servicios de cuentas, categorías y tipos de cuenta [P]
- [x] T02 — Listado y saldo consolidado en `AccountsPage`
- [x] T03 — Diálogo de composición del saldo (`AccountBalanceDialog`)
- [x] T04 — Crear, editar y archivar cuentas (`AccountFormDialog`)
- [x] T05 — Eliminar cuenta con confirmación y manejo de `409`
- [x] T06 — Listado y filtros de categorías (`CategoryFilters` y `CategoriesPage`)
- [x] T07 — Crear, editar y eliminar categorías (`CategoryFormDialog`)
- [ ] T08 — Verificación final (parcial: estática, lint, build e informe listos; recorrido E2E en navegador ⏳ pendiente de backend con CORS)

---

## T01 — Completar servicios de cuentas, categorías y tipos de cuenta [P]

**Cubre:** Plan §3, §4 (`accountService`, `categoryService`, `catalogService`), `RN-01`
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/accountService.js`
- `[modificar]` `src/services/categoryService.js`
- `[modificar]` `src/services/catalogService.js`

**Cambios**

- En `accountService.js`: conservar `getAll(params)` compatible con `getAll()` sin argumentos (usado por `savings-plans`), y agregar `getById(id)`, `create(body)`, `update(id, body)`, `remove(id)`, `getBalance(id)` y `getConsolidatedBalance()`.
- En `categoryService.js`: eliminar `eslint-disable no-unused-vars` y agregar `getAll(params)`, `getById(id)`, `create(body)`, `update(id, body)` y `remove(id)`.
- En `catalogService.js`: agregar `getAccountTypes()` (`GET /account-types`) con JSDoc avisando a Persona A que lo conserve al implementar `admin-catalogs`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.

**Commit:** `feat(accounts-categories): implement account, category and account-type services (accounts-categories T01)`

---

## T02 — Listado y saldo consolidado en `AccountsPage`

**Cubre:** HU-01 (`CA-01`, `CA-03`, `CA-04`, `CA-05`), Plan §6, §7, §10, §11, `RN-03`, `RN-04`, `RN-08`, `RN-09`
**Depende de:** T01

**Archivos**

- `[modificar]` `src/pages/accounts/AccountsPage.jsx`

**Cambios**

- Cargar `accountService.getAll()` y `accountService.getConsolidatedBalance()` con `useFetch`.
- Mostrar `PageHeader` («Cuentas» y botón «Nueva cuenta» solo con `FINANCE_WRITE`).
- Mostrar `StatCard` superior con `totalBalance` en `MoneyText` (estado `loading` con `Skeleton` y `ErrorAlert` si falla el consolidado).
- Agregar filtro por estado («Todas», «Activas», «Archivadas») y filtrar en el render con `.filter(...)`.
- Indexar `consolidated.accounts` con un objeto simple `{}` (sin `Map`) y mostrar `DataTable` con columnas Nombre, Tipo, Estado (`Chip` de `ACCOUNT_STATUSES`) y Saldo actual (`MoneyText` en activas, «—» en archivadas).
- Manejar `EmptyState` cuando no hay cuentas y `ErrorAlert` cuando falla la carga.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido: `laura.perez` en `/accounts` ve consolidado + cuentas + filtro de estado (CA-01, CA-03); sin cuentas ve `EmptyState` (CA-04); sin `FINANCE_WRITE` oculta «Nueva cuenta» (CA-12).

**Commit:** `feat(accounts-categories): list accounts with consolidated balance and status filter (accounts-categories T02)`

---

## T03 — Diálogo de composición del saldo (`AccountBalanceDialog`)

**Cubre:** HU-01 (`CA-02`), Plan §6, §9, `RN-04`, `RN-05`, `RN-09`
**Depende de:** T02

**Archivos**

- `[nuevo]` `src/pages/accounts/components/AccountBalanceDialog.jsx`
- `[modificar]` `src/pages/accounts/AccountsPage.jsx`

**Cambios**

- Crear `AccountBalanceDialog`: recibe `account` y `onClose`, consulta `accountService.getBalance(account.id)` con `useFetch`, muestra `CircularProgress` mientras carga, `ErrorAlert` con «Reintentar» si falla, y los 4 montos (`Saldo inicial`, `Neto de movimientos`, `Aportes activos`, `Saldo actual`) con `MoneyText` (destacando el saldo actual con color `error` si es negativo o `success`/`primary` si es positivo).
- Conectar `onRowClick` y un botón «Ver saldo» en `AccountsPage` para abrir el diálogo tanto en cuentas activas como en archivadas.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido: clic en fila o en «Ver saldo» (incluyendo `Cuenta Archivada`) abre el diálogo y muestra la composición del saldo (CA-02).

**Commit:** `feat(accounts-categories): add account balance breakdown dialog (accounts-categories T03)`

---

## T04 — Crear, editar y archivar cuentas (`AccountFormDialog`)

**Cubre:** HU-02 (`CA-06`, `CA-07`, `CA-08`, `CA-11`, `CA-12`), Plan §6, §8, §9, §10, `RN-01` a `RN-03`, `RN-08`
**Depende de:** T02

**Archivos**

- `[nuevo]` `src/pages/accounts/components/AccountFormDialog.jsx`
- `[modificar]` `src/pages/accounts/AccountsPage.jsx`

**Cambios**

- Crear `AccountFormDialog` usando `FormDialog` y `useForm` (montado solo cuando está abierto): carga `catalogService.getAccountTypes()` con `useFetch`, muestra campos `accountTypeId`, `name`, `initialBalance` (solo al crear) y `status` (solo al editar con `ACCOUNT_STATUSES`).
- Validar campos obligatorios y `initialBalance >= 0` con mensajes del backend; enviar DTO exacto (`create` o `update`), manejar `400` por campo + `Alert`, `403` (`warning`), `404` (`error` + recarga) y éxito («Cuenta creada.» / «Cuenta actualizada.»).
- Integrar botón «Nueva cuenta» y botón «Editar» por fila (`event.stopPropagation()`) en `AccountsPage`, ocultos si falta `FINANCE_WRITE`, recargando cuentas y consolidado al guardar.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido: validación en vacío (CA-08), creación con recarga de consolidado (CA-06), edición sin `initialBalance` y cambio entre `A` y `R` (CA-07).

**Commit:** `feat(accounts-categories): add create, edit and archive dialog for accounts (accounts-categories T04)`

---

## T05 — Eliminar cuenta con confirmación y manejo de `409`

**Cubre:** HU-02 (`CA-09`, `CA-10`, `CA-11`, `CA-12`), Plan §6, §9, §10, §11, `RN-03`, `RN-08`
**Depende de:** T04

**Archivos**

- `[modificar]` `src/pages/accounts/AccountsPage.jsx`

**Cambios**

- Agregar botón «Eliminar» por fila (solo con `FINANCE_WRITE` y `event.stopPropagation()`) y `ConfirmDialog` con `confirmLabel="Eliminar"` y `loading`.
- Al confirmar, llamar `accountService.remove(id)`: en `204` notificar «Cuenta eliminada.» y recargar cuentas + consolidado; en `403` notificar `warning`; en `404` notificar `error` y recargar; en `409`/red notificar `error` con `getErrorMessage(error)`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido: eliminar cuenta sin historial → desaparece (CA-09); eliminar cuenta con historial → notificación `error` `409` sugiriendo archivar (CA-10).

**Commit:** `feat(accounts-categories): add delete confirmation and 409 handling to AccountsPage (accounts-categories T05)`

---

## T06 — Listado y filtros de categorías (`CategoryFilters` y `CategoriesPage`)

**Cubre:** HU-03 (`CA-13`, `CA-14`, `CA-15`, `CA-18`, `CA-22`), Plan §6, §7, §10, §11, `RN-06`, `RN-08`, `RN-09`
**Depende de:** T01

**Archivos**

- `[nuevo]` `src/pages/categories/components/CategoryFilters.jsx`
- `[modificar]` `src/pages/categories/CategoriesPage.jsx`

**Cambios**

- Crear `CategoryFilters` con `Tabs` para alcance («Todas», «Propias», «Globales») y `TextField select` para tipo («Todos», «Ingreso», «Gasto»).
- Implementar `CategoriesPage` cargando `categoryService.getAll()` con `useFetch`, `PageHeader` («Categorías» y botón «Nueva categoría» solo con `FINANCE_WRITE`), filtrado combinado en el render y `DataTable` con columnas Nombre, Tipo (`Chip` de `CATEGORY_TYPES`), Alcance (`Chip` «Global» / «Propia») y columna de acciones (solo visible si `canWrite`).
- Manejar estados `loading`, `EmptyState` y `ErrorAlert`.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido: `laura.perez` ve globales y propias combinando filtros de pestaña y tipo (CA-13, CA-14); USER no ve acciones en filas globales (CA-18).

**Commit:** `feat(accounts-categories): list and filter own and global categories (accounts-categories T06)`

---

## T07 — Crear, editar y eliminar categorías (`CategoryFormDialog`)

**Cubre:** HU-04 (`CA-16` a `CA-22`), Plan §6, §8, §9, §10, §11, `RN-06` a `RN-08`
**Depende de:** T06

**Archivos**

- `[nuevo]` `src/pages/categories/components/CategoryFormDialog.jsx`
- `[modificar]` `src/pages/categories/CategoriesPage.jsx`

**Cambios**

- Crear `CategoryFormDialog` usando `FormDialog` y `useForm` (montado solo al estar abierto): campos `name`, `type` (`CATEGORY_TYPES`) y `Checkbox` «Categoría global» visible solo al crear cuando `isAdmin` es `true`.
- Validar obligatorios en cliente y manejar `400` por campo, `409` en `Alert` del diálogo (duplicado o en uso `RF13`), `403` (`warning`) y `404` (`error` + recarga).
- Integrar creación, edición (solo si `!row.global || isAdmin`) y eliminación con `ConfirmDialog` en `CategoriesPage`, manejando `409` al eliminar categoría en uso.

**Validación**

- `npm run lint` (0 warnings) y `npm run build` en verde.
- Recorrido: USER crea/edita/elimina propias y ve `409` en duplicados o categorías en uso (CA-16, CA-19, CA-20); `admin.sistema` crea/edita/elimina globales (CA-17).

**Commit:** `feat(accounts-categories): add create, edit and delete flows for categories (accounts-categories T07)`

---

## T08 — Verificación final

**Cubre:** todo el feature (`accounts-categories`)
**Depende de:** T01 a T07

**Validación**

- [x] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Recorrido de escritorio y móvil en navegador: comprobación estática sin hex/`rgb()`/`style=`, `eslint-disable` ni APIs fuera de `professor-s14-s16.md` OK; verificación visual en navegador con datos reales ⏳ pendiente junto al E2E.
- [ ] Recorrido E2E contra el backend real (plan §12 pasos 1–10 con `laura.perez`, `admin.sistema`, `sin.permisos` y errores 400/403/404/409): ⏳ pendiente por disponibilidad de backend con `CorsConfig` en este entorno (`origin/develop` local `1cbf2be` sin `CorsConfig` y remoto no accesible con `JuanJoe-21`).
- [x] Trazabilidad completa y reporte en `.claude/tasks/accounts-categories-report.md`; `AGENTS.md` actualizado conservando estados `Clarificada` / `Aprobado` / `En verificación` hasta completar el E2E en navegador.

**Commit:** `docs(accounts-categories): record implementation report and pending E2E verification (accounts-categories T08)`
