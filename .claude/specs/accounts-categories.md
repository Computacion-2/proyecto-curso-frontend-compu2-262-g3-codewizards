# Spec: Cuentas financieras y categorías (accounts-categories)

| Campo | Valor |
|-------|-------|
| Slug | `accounts-categories` |
| Responsable | B — Juan José |
| Estado | Implementado |
| Última actualización | 2026-12-01 |
| Fuentes | `.claude/memory/prd.md`, `.claude/memory/architecture.md`, `.claude/memory/conventions.md`, stubs en `src/pages/accounts/`, `src/pages/categories/`, `src/services/`; backend: `specs/accounts-categories.md`, `plan/accounts-categories.md`, `specs/review-accounts.md`, `plan/review-accounts.md` |

## 1. Contexto y objetivo

Permite a la persona usuaria ver su dinero organizado en cuentas financieras (efectivo, banco, billetera digital), consultar cuánto tiene en cada cuenta y en total (saldo consolidado de cuentas activas), crear/editar/archivar o eliminar sus cuentas y administrar categorías propias (y globales para `ADMIN`) con las que luego se clasifican movimientos, recurrentes y presupuestos. Cubre los requisitos 1 (componentes reutilizables), 2 (páginas `Cuentas` y `Categorías`), 3 (hooks), 4 (`react-router`), 6 (servicios Axios), 7 (protección de rutas) y 8 (diseño) del taller.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| USER (`laura.perez`, `mateo.rios`) | `FINANCE_READ`, `FINANCE_WRITE` | Consulta `/accounts` (solo sus cuentas y su saldo consolidado) y `/categories` (globales y propias). Crea, edita, archiva/reactiva y elimina sus cuentas y sus categorías propias; no puede crear, editar ni eliminar categorías globales. |
| ADMIN (`admin.sistema`) | `ROLE_ADMIN`, `FINANCE_READ`, `FINANCE_WRITE` | Todo lo de USER sobre sus propias cuentas y categorías propias, más crear, editar y eliminar categorías globales (`global: true`). |
| Sin `FINANCE_WRITE` | Solo `FINANCE_READ` | Ve `/accounts` y `/categories` en solo lectura; los botones de crear, editar, archivar y eliminar quedan ocultos. |
| Sin permisos (`sin.permisos`) | Ninguno | Al abrir `/accounts` o `/categories`, `ProtectedRoute` redirige a `/forbidden`. |

## 3. Historias de usuario

### HU-01: Consultar mis cuentas y saldo consolidado
Como persona usuaria con `FINANCE_READ` quiero ver el listado de mis cuentas financieras junto con su estado, su saldo y el saldo consolidado de mis cuentas activas, para saber cuánto dinero tengo disponible en total y en cada cuenta.

**Criterios de aceptación**

- **CA-01** — Dado `laura.perez` en `/accounts`, cuando termina la carga (`E6` `GET /accounts` y `E1` `GET /accounts/balance`), entonces ve en la parte superior una tarjeta resumen (`StatCard`) con el saldo consolidado (`totalBalance` de cuentas activas) y la tabla de sus cuentas con nombre, tipo, estado en español («Activa» / «Archivada») y saldo actual para cuentas activas (y «—» en cuentas archivadas).
- **CA-02** — Dada una cuenta propia (activa o archivada), cuando la persona hace clic en la fila o en la acción «Ver saldo» (`E11` `GET /accounts/{id}/balance`), entonces se abre un diálogo con el desglose de su saldo: saldo inicial, neto de movimientos, aportes activos a planes y saldo actual.
- **CA-03** — Dado un filtro por estado («Todas», «Activas», «Archivadas») en `/accounts`, cuando se selecciona un estado, entonces la tabla muestra solo las cuentas correspondientes.
- **CA-04** — Dado un usuario sin cuentas registradas, cuando carga `/accounts`, entonces ve el estado vacío (`EmptyState`) con invitación y botón para crear su primera cuenta (si tiene `FINANCE_WRITE`). *(estado vacío)*
- **CA-05** — Dado que la carga está en curso o falla con error de red/500/403, entonces muestra estado de carga (`Skeleton`/`CircularProgress`) mientras carga, o `ErrorAlert` (con «Reintentar» salvo en `403`, que se muestra como advertencia) si falla. *(estados de carga y error)*

### HU-02: Crear, editar, archivar y eliminar cuentas
Como persona usuaria con `FINANCE_WRITE` quiero crear cuentas financieras, actualizar su nombre/tipo/estado y eliminar las que no tengan historial para mantener mis cuentas al día.

**Criterios de aceptación**

- **CA-06** — Dado `laura.perez` pulsando «Nueva cuenta», cuando llena tipo de cuenta (de `GET /account-types`), nombre y saldo inicial `>= 0` y guarda (`E8` `POST /accounts`), entonces el diálogo se cierra, aparece la notificación `success` «Cuenta creada.» y se actualizan la tabla y el saldo consolidado.
- **CA-07** — Dado el diálogo de edición de una cuenta (`E9` `PUT /accounts/{id}`), cuando se abre, entonces permite modificar tipo, nombre y estado («Activa» `A` / «Archivada» `R`) mediante selector en el mismo formulario (sin botón aparte por fila), **no** permite editar el saldo inicial, y al guardar actualiza la lista y el saldo consolidado (una cuenta archivada deja de sumar al consolidado).
- **CA-08** — Dado que se envía el formulario con datos inválidos (`name` vacío o > 100 caracteres, `initialBalance` negativo o > 2 decimales, tipo sin elegir), cuando el cliente o el backend (`400`) responden, entonces cada error aparece bajo su campo (`helperText`) y el `detail` en el `Alert` del diálogo sin cerrarlo. *(error 400)*
- **CA-09** — Dado que se intenta eliminar una cuenta sin movimientos, recurrentes ni aportes (`E10` `DELETE /accounts/{id}`), cuando confirma en `ConfirmDialog`, entonces responde `204`, aparece «Cuenta eliminada.» y desaparece de la lista.
- **CA-10** — Dado que la cuenta tiene movimientos, recurrentes o aportes y se intenta eliminar, cuando el backend responde `409`, entonces aparece la notificación `error` con el mensaje del servidor («No se puede eliminar una cuenta con movimientos, recurrentes o aportes. Archívela en su lugar.») y la cuenta permanece intacta. *(error 409)*
- **CA-11** — Dado un error `403` o `404` al guardar o eliminar una cuenta (por ejemplo permisos revocados o cuenta eliminada en otra pestaña), entonces `403` muestra notificación `warning` sin cerrar sesión y `404` muestra notificación `error` y recarga la lista. *(errores 403/404)*
- **CA-12** — Dado un usuario sin `FINANCE_WRITE`, cuando entra a `/accounts`, entonces los botones «Nueva cuenta», «Editar» y «Eliminar» no se muestran.

### HU-03: Consultar y filtrar categorías propias y globales
Como persona usuaria con `FINANCE_READ` quiero listar y filtrar las categorías globales y mis propias categorías por tipo (ingreso o gasto) y alcance para identificar cómo clasificar mis movimientos.

**Criterios de aceptación**

- **CA-13** — Dado `laura.perez` en `/categories`, cuando carga (`E12` `GET /categories`), entonces ve las categorías globales del sistema y sus propias categorías (nunca las propias de `mateo.rios`), mostrando nombre, tipo («Ingreso» / «Gasto» con color semántico) y si es «Global» o «Propia».
- **CA-14** — Dados los filtros de pestañas por alcance («Todas», «Propias», «Globales») y el selector de tipo («Todos», «Ingreso», «Gasto») sobre una sola tabla, cuando la persona cambia cualquiera de los dos filtros, entonces la tabla muestra solo las categorías que cumplen ambos criterios.
- **CA-15** — Dado un listado vacío tras filtrar o error/carga del API, entonces muestra `EmptyState` («No hay categorías…»), indicador de carga mientras espera, o `ErrorAlert` según `architecture.md`. *(carga, vacío, error)*

### HU-04: Gestionar categorías propias (USER) y globales (ADMIN)
Como persona usuaria con `FINANCE_WRITE` quiero crear, editar y eliminar mis categorías propias, y como `ADMIN` quiero gestionar además las categorías globales, respetando las restricciones de uso y unicidad.

**Criterios de aceptación**

- **CA-16** — Dado `laura.perez` pulsando «Nueva categoría», cuando crea una categoría con nombre válido y tipo (`I` o `G`), entonces **no** ve opción de marcarla como global, se envía `POST /categories` (`E14`), aparece «Categoría creada.» y se recarga la lista.
- **CA-17** — Dado `admin.sistema` (`ADMIN`) creando una categoría, cuando abre el diálogo, entonces ve además una casilla «Categoría global» (`global`); si la marca crea una global (`global: true`), y si no la marca crea una propia (`global: false`). Al editar una categoría, su alcance (`global`) no cambia.
- **CA-18** — Dado `laura.perez` (USER) mirando una categoría **global**, cuando revisa sus acciones, entonces no ve botones de editar ni eliminar; si por alguna razón se invocara una acción de escritura sobre una global y el backend responde `403`, se muestra la notificación `warning` con el `detail` del backend. *(visibilidad y error 403)*
- **CA-19** — Dado un intento de crear o renombrar una categoría con un nombre ya existente (propia o global para USER; global para ADMIN, ignorando mayúsculas y espacios), cuando el backend responde `409`, entonces el `Alert` del diálogo muestra el `detail` sin cerrar el formulario. *(error 409 duplicado)*
- **CA-20** — Dado que una categoría propia (o global para ADMIN) tiene movimientos, recurrentes o presupuestos asociados, cuando se intenta editar o eliminar y el backend responde `409`, entonces se muestra el `detail` del backend («No se puede modificar ni eliminar una categoría con movimientos, recurrentes o presupuestos.») en el diálogo (al editar) o en notificación `error` (al eliminar). *(error 409 RF13)*
- **CA-21** — Dado un formulario inválido (`name` vacío o > 100 caracteres, `type` vacío), cuando se envía, entonces los errores se muestran bajo cada campo (`helperText`). *(error 400)*
- **CA-22** — Dado un usuario sin `FINANCE_WRITE`, cuando entra a `/categories`, entonces no ve ningún botón de crear, editar o eliminar.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Toda operación de cuentas se limita al usuario del token; nunca se envía dueño ni `accessAccountId`. | backend `accounts-categories` RN-01, RN-02 |
| RN-02 | El saldo inicial de una cuenta es `>= 0` (máx. 2 decimales) al crear y nunca se puede modificar después (`PUT` lo omite). | backend `accounts-categories` RN-06, RN-21 |
| RN-03 | Una cuenta nace activa (`A`), puede archivarse (`R`) o reactivarse (`A`) por `PUT`, y solo se elimina físicamente (`DELETE`) si no tiene movimientos, recurrentes ni aportes (`409` en caso contrario). | backend `accounts-categories` RN-07, RN-20, RN-22 |
| RN-04 | El saldo consolidado (`GET /accounts/balance`) suma únicamente las cuentas activas (`A`); las archivadas (`R`) no suman ni aparecen en ese consolidado, pero su saldo individual sí puede consultarse con `GET /accounts/{id}/balance`. | backend `review-accounts` CA-01, CA-02; `accounts-categories` RN-08 |
| RN-05 | El saldo actual de una cuenta es `initialBalance + transactionsNet - activeContributions` y puede ser negativo. | backend `accounts-categories` RN-09 |
| RN-06 | Categorías: `type` es `I` (Ingreso, verde `success`) o `G` (Gasto, rojo `error`). Un USER solo gestiona categorías propias; `ADMIN` puede crear categorías globales (`global: true`) y editar/eliminar globales, pero nunca ve ni toca categorías propias de otros usuarios (`404`). | backend `accounts-categories` RN-11 a RN-17, RN-19 |
| RN-07 | Una categoría con movimientos, recurrentes o presupuestos asociados no se edita ni se elimina (`409`). | backend `accounts-categories` RN-14 (`RF13`) |
| RN-08 | Los botones de escritura se ocultan si `!hasPermission(user, PERMISSIONS.FINANCE_WRITE)` y las acciones sobre categorías globales se ocultan si `!hasRole(user, ROLES.ADMIN)`. | `conventions.md` §Autorización en la UI |
| RN-09 | Todos los montos usan `MoneyText` / `formatMoney` (moneda `COP` por defecto mientras `profile` no exponga preferencias) y los códigos (`A`/`R`, `I`/`G`) usan `constants/domainCodes.js`. | `conventions.md` |
| RN-10 | Textos en español con tildes; solo MUI + tema; `npm run lint` con 0 warnings. | `conventions.md` |

## 5. Datos que se muestran

| Dato | Origen (endpoint y campo) | Formato | HU |
|------|---------------------------|---------|----|
| Saldo consolidado | `GET /accounts/balance` → `totalBalance` | `StatCard` + `MoneyText` | HU-01 |
| Cuenta (nombre, tipo, estado) | `GET /accounts` → `name`, `accountTypeName`, `status` | texto + `Chip` (`ACCOUNT_STATUSES`) | HU-01 |
| Saldo actual por cuenta | `GET /accounts/balance` → `accounts[].currentBalance` / `GET /accounts/{id}/balance` → `currentBalance` | `MoneyText` | HU-01 |
| Desglose de saldo | `GET /accounts/{id}/balance` → `initialBalance`, `transactionsNet`, `activeContributions`, `currentBalance` | `MoneyText` | HU-01 |
| Categoría (nombre, tipo, alcance) | `GET /categories` → `name`, `type`, `global` | texto + `Chip` (`CATEGORY_TYPES`, «Global»/«Propia») | HU-03 |

## 6. Pantallas y acciones

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| Listado de cuentas y consolidado | `/accounts` | `FINANCE_READ` | `accounts-categories` E6 (`GET /accounts`), `review-accounts` E1 (`GET /accounts/balance`) | HU-01 |
| Detalle de saldo de una cuenta | `/accounts` (diálogo) | `FINANCE_READ` | `accounts-categories` E11 (`GET /accounts/{id}/balance`) | HU-01 |
| Catálogo de tipos de cuenta | `/accounts` (select) | `FINANCE_READ` | `accounts-categories` E1 (`GET /account-types`) | HU-02 |
| Crear cuenta | `/accounts` (diálogo) | `FINANCE_WRITE` | `accounts-categories` E8 (`POST /accounts`) | HU-02 |
| Editar / archivar / reactivar cuenta | `/accounts` (diálogo) | `FINANCE_WRITE` | `accounts-categories` E9 (`PUT /accounts/{id}`) | HU-02 |
| Eliminar cuenta | `/accounts` (confirmación) | `FINANCE_WRITE` | `accounts-categories` E10 (`DELETE /accounts/{id}`) | HU-02 |
| Listado de categorías | `/categories` | `FINANCE_READ` | `accounts-categories` E12 (`GET /categories`) | HU-03 |
| Crear categoría (propia o global) | `/categories` (diálogo) | `FINANCE_WRITE` (+ `ADMIN` si `global: true`) | `accounts-categories` E14 (`POST /categories`) | HU-04 |
| Editar categoría | `/categories` (diálogo) | `FINANCE_WRITE` (+ `ADMIN` si global) | `accounts-categories` E15 (`PUT /categories/{id}`) | HU-04 |
| Eliminar categoría | `/categories` (confirmación) | `FINANCE_WRITE` (+ `ADMIN` si global) | `accounts-categories` E16 (`DELETE /categories/{id}`) | HU-04 |

## 7. Dependencias

- **Necesita de `front-foundation` y `auth`:** `useAuth`, `useNotification`, `ErrorAlert`, `EmptyState`, `LoadingButton`, `apiError`, `authorities`, `ProtectedRoute`.
- **Necesita de `ui-kit`:** `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`.
- **Necesita de `data-display`:** `useFetch`, `PageHeader`, `StatCard`, `MoneyText`, `formatMoney`, `ACCOUNT_STATUSES`, `CATEGORY_TYPES`, `getCodeInfo` (ya integrados en `dev`).
- **Necesita de `admin-catalogs` (Persona A):** `catalogService.getAccountTypes()` (`GET /account-types`). Según C-05, este feature agrega `getAccountTypes()` en `catalogService.js` y deja nota para que Jhostin lo conserve al implementar `admin-catalogs`.
- **Ya coordinado con `savings-plans` (Persona C):** `accountService.getAll()` fue adelantado por Persona C en PR #3 (`C-12`); debe conservarse compatible al ampliar `accountService.js`.
- **Ofrece a:** `transactions` (`accountService`, `categoryService`), `budgets` (`categoryService`), `savings-plans` (`accountService.getAll`).
- **Backend:** `accounts-categories` y `review-accounts` (`E1`).

## 8. Fuera de alcance

- CRUD de tipos de cuenta (`/admin/account-types`): pertenece a `admin-catalogs` (Persona A).
- Preferencia de moneda dinámica desde `GET /me` (`profile` aún en stub; se usa `COP` por defecto hasta su integración o en `ui-polish`).
- Transferencias entre cuentas y movimientos/presupuestos (features `transactions` y `budgets`).

## 9. Preguntas abiertas

Ninguna. Resueltas en la Ronda 1 (C-01 a C-05).

## 10. Clarificaciones

### Ronda 1 — 2026-11-30

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | En `/accounts`, cómo mostrar el saldo de cuentas archivadas (que no vienen en `GET /accounts/balance`). | A) Mostrar consolidado en activas y «—» en archivadas, consultando `GET /accounts/{id}/balance` al abrir detalle · B) Pedir `GET /accounts/{id}/balance` por cada archivada al cargar | A: activas toman su saldo de `GET /accounts/balance`, archivadas muestran «—» y su saldo se consulta en el diálogo de detalle. | CA-01, CA-02 |
| C-02 | En `/accounts`, si se incluye diálogo de detalle con la composición del saldo (`GET /accounts/{id}/balance`). | A) Sí, al clic en fila o «Ver saldo» · B) No, solo columnas | A: diálogo con saldo inicial, neto de movimientos, aportes activos y saldo actual. | CA-02 |
| C-03 | Cómo archivar o reactivar una cuenta. | A) Selector de estado dentro del diálogo de edición · B) Botón rápido adicional en cada fila | A: solo en el diálogo de edición, junto al filtro de estado en el listado. | CA-07 |
| C-04 | En `/categories`, cómo organizar propias vs globales y el filtro de tipo. | A) Una sola tabla con pestañas de alcance y filtro de tipo · B) Dos tablas separadas | A: una tabla con pestañas «Todas», «Propias», «Globales» y filtro de tipo. | CA-14 |
| C-05 | Dependencia de `catalogService.getAccountTypes()` mientras `admin-catalogs` está en stub. | A) Agregar `getAccountTypes()` ahora en `catalogService.js` y avisar a Persona A · B) Esperar a Persona A | A: implementar `getAccountTypes()` en `catalogService.js` dejando nota para Jhostin. | §7 |

**Cambios aplicados a la spec**

- CA-01, CA-02, CA-07, CA-14 y §7 actualizados según C-01 a C-05.
- §9 sin preguntas abiertas y estado cambiado a `Clarificada`.

**Cambios pendientes fuera de la spec**

- Avisar a Persona A (Jhostin) que conserve `catalogService.getAccountTypes()` al implementar `admin-catalogs`.
