# Spec: Administración de catálogos

| Campo | Valor |
|-------|-------|
| Slug | `admin-catalogs` |
| Responsable | A — Jhostin |
| Estado | Implementado |
| Última actualización | 2026-11-30 |
| Fuentes | `.claude/memory/prd.md`; `.claude/memory/architecture.md`; backend: `specs/review-accounts.md` y `plan/review-accounts.md` (monedas y programas, E3–E9), `specs/accounts-categories.md` y `plan/accounts-categories.md` (tipos de cuenta, E1–E5) |

## 1. Contexto y objetivo

La persona con rol ADMIN podrá mantener desde la interfaz los tres catálogos que alimentan el resto de la app: **monedas**, **programas académicos** y **tipos de cuenta** (listar, crear, editar y eliminar). Cubre «todos los endpoints» de la condición de aprobación y los requisitos de páginas, hooks, servicios y protección por rol. Los listados de monedas y programas ya se usan en el registro (`/public/*`); aquí se agrega la escritura.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| ADMIN | rol `ADMIN` | Ve «Administración» en el menú y las tres pantallas; crea, edita y elimina en cada catálogo. |
| USER | `FINANCE_*`, `SAVINGS_MANAGE` | No ve «Administración». Si escribe la ruta `/admin/*`, va a `/forbidden`. |
| Sin permisos (`sin.permisos@icesi.edu.co`) | — | Igual que USER: `/forbidden`. |
| Sin sesión | — | `/login`. |

## 3. Historias de usuario

### HU-01: Ver un catálogo
Como ADMIN quiero ver el listado de monedas, de programas académicos y de tipos de cuenta para saber qué hay registrado.

**Criterios de aceptación**

- **CA-01** — Dado un ADMIN, cuando abre `/admin/currencies`, entonces ve una tabla con `code`, `name` y `symbol` de cada moneda.
- **CA-02** — Dado un ADMIN, cuando abre `/admin/academic-programs`, entonces ve una tabla con el `name` de cada programa (el `id` no es necesario mostrarlo).
- **CA-03** — Dado un ADMIN, cuando abre `/admin/account-types`, entonces ve una tabla con el `name` de cada tipo de cuenta.
- **CA-04** — Dado que la carga está en curso, entonces se ve un indicador de carga. *(estado)*
- **CA-05** — Dado que el catálogo viene vacío, entonces se ve un estado vacío con la invitación a crear el primer registro. *(estado)*
- **CA-06** — Dado que el API falla al cargar, entonces se ve `ErrorAlert` con «Reintentar»; un 403 se ve como advertencia sin «Reintentar». *(error)*

### HU-02: Crear un registro
Como ADMIN quiero crear una moneda, un programa o un tipo de cuenta para ampliar el catálogo.

**Criterios de aceptación**

- **CA-07** — Dado un ADMIN en un catálogo, cuando pulsa «Nueva…», entonces se abre un diálogo con los campos del recurso: moneda (`code`, `name`, `symbol`), programa (`name`), tipo de cuenta (`name`). El campo `code` admite máximo 3 caracteres y se envía sin transformar (el backend lo pasa a mayúsculas).
- **CA-08** — Dado un formulario válido, cuando lo envía, entonces el diálogo se cierra, aparece una notificación de éxito («Moneda creada.», «Programa creado.», «Tipo de cuenta creado.») y el nuevo registro aparece en la tabla.
- **CA-09** — Dado que el envío está en curso, entonces el botón de enviar queda deshabilitado con indicador de carga. *(estado)*
- **CA-10** — Dado que el API responde 400 con `errors`, entonces cada mensaje se ve bajo su campo, el `detail` en un `Alert` del diálogo y el diálogo sigue abierto. *(error)*
- **CA-11** — Dado que el API responde 409 (código, nombre duplicado), entonces el `detail` se ve en el `Alert` del diálogo, que sigue abierto. *(error)*
- **CA-12** — Dado que el API responde 403, entonces se ve una advertencia «No tienes permiso para realizar esta acción.» o el `detail`. *(error)*

### HU-03: Editar un registro
Como ADMIN quiero editar una moneda, un programa o un tipo de cuenta para corregir sus datos.

**Criterios de aceptación**

- **CA-13** — Dado un registro de la tabla, cuando pulsa «Editar», entonces se abre el mismo diálogo con los datos actuales.
- **CA-14** — Dado una moneda, entonces el campo `code` se ve pero no se puede editar (solo `name` y `symbol`).
- **CA-15** — Dado un formulario válido, cuando lo guarda, entonces el diálogo se cierra, hay notificación de éxito y la tabla muestra los datos nuevos.
- **CA-16** — Dado que el API responde 400, 404 o 409, entonces se muestra como en CA-10/CA-11; ante un 404 (registro ya eliminado) se notifica el error, se cierra el diálogo y se recarga la tabla. *(error)*

### HU-04: Eliminar un registro
Como ADMIN quiero eliminar una moneda, un programa o un tipo de cuenta que ya no se necesita.

**Criterios de aceptación**

- **CA-17** — Dado un registro, cuando pulsa «Eliminar», entonces aparece una confirmación con el nombre del registro; si cancela, no pasa nada.
- **CA-18** — Dado que confirma y el API responde 204, entonces el registro desaparece de la tabla y hay notificación de éxito.
- **CA-19** — Dado un registro en uso (moneda o programa asignado a una persona, tipo con cuentas) o la moneda `COP`, cuando el API responde 409, entonces se ve una notificación de error con el `detail` y el registro sigue en la tabla. *(error)*
- **CA-20** — Dado que el API responde 404, entonces se notifica el error y se recarga la tabla. *(error)*

### HU-05: Acceso solo para ADMIN
Como persona responsable de la seguridad quiero que estas pantallas solo las abra un ADMIN.

- **CA-21** — Dado un USER o `sin.permisos`, cuando abre `/admin/*` por URL, entonces va a `/forbidden`; el menú no muestra «Administración».
- **CA-22** — Dado un ADMIN con el token vencido, cuando hace cualquier acción, entonces el 401 lleva a `/login?expired=1` (interceptor existente).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | El `code` de moneda son exactamente 3 letras A–Z y se guarda en mayúsculas; no se edita después de creada. | backend review-accounts RN-05, RN-07 |
| RN-02 | `name` de moneda máx. 50 y `symbol` máx. 5; ambos obligatorios. Nombre de programa obligatorio, máx. 100, único sin distinguir mayúsculas. Nombre de tipo de cuenta obligatorio, máx. 50, único. | backend review-accounts RN-08, RN-11; accounts-categories RN-04, RN-18 |
| RN-03 | No se elimina una moneda o programa en uso, ni `COP`, ni un tipo con cuentas: responde 409 y se muestra su `detail`. | backend review-accounts RN-09, RN-10, RN-12; accounts-categories RN-05 |
| RN-04 | El backend recorta espacios y valida; la UI no duplica esas reglas más allá de `maxLength` en los campos. | `conventions.md`; backend RN-14 |
| RN-05 | Eliminar siempre pide confirmación. | `conventions.md` |
| RN-06 | Leer monedas y programas usa `/public/*` (no existe `GET /currencies` ni `GET /academic-programs`: respondería 405). | backend review-accounts plan E3/E7 |
| RN-07 | Las rutas `/admin/*` solo para rol `ADMIN`; la UI solo oculta, el backend decide. | `architecture.md` |

## 5. Datos que se muestran

| Dato | Origen | Formato | HU |
|------|--------|---------|----|
| Código, nombre, símbolo de moneda | `GET /public/currencies` → `code`, `name`, `symbol` | Texto | HU-01 |
| Nombre de programa | `GET /public/academic-programs` → `name` (y `id` para editar/eliminar) | Texto | HU-01 |
| Nombre de tipo de cuenta | `GET /account-types` → `name` (y `id`) | Texto | HU-01 |

## 6. Pantallas y acciones

| Pantalla / acción | Ruta | Protección | Endpoint | HU |
|-------------------|------|------------|----------|----|
| Monedas | `/admin/currencies` | rol `ADMIN` | `GET /public/currencies` | HU-01 |
| Crear / editar / eliminar moneda | diálogo / confirmación | rol `ADMIN` | E3 `POST /currencies`, E4 `PUT /currencies/{code}`, E5 `DELETE /currencies/{code}` | HU-02 a HU-04 |
| Programas | `/admin/academic-programs` | rol `ADMIN` | `GET /public/academic-programs` | HU-01 |
| Crear / editar / eliminar programa | diálogo / confirmación | rol `ADMIN` | E7 `POST /academic-programs`, E8 `PUT /academic-programs/{id}`, E9 `DELETE /academic-programs/{id}` | HU-02 a HU-04 |
| Tipos de cuenta | `/admin/account-types` | rol `ADMIN` | E1 `GET /account-types` | HU-01 |
| Crear / editar / eliminar tipo | diálogo / confirmación | rol `ADMIN` | E3 `POST /account-types`, E4 `PUT /account-types/{id}`, E5 `DELETE /account-types/{id}` | HU-02 a HU-04 |

Las tres rutas y el menú ya existen; este feature reemplaza el contenido de las páginas.

## 7. Dependencias

- **Necesita de:** `front-foundation` (`PageHeader`, `EmptyState`, `ErrorAlert`, `LoadingButton`, notificaciones, `apiError`); `auth` (`ProtectedRoute`, `useFetch`); `ui-kit` (`DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`).
- **Ofrece a:** `profile` (el `catalogService` con los listados para los selects); `accounts-categories` (B) usa `GET /account-types`, que no debe cambiar.
- **Backend:** `review-accounts` (monedas y programas) y `accounts-categories` (tipos de cuenta).

## 8. Fuera de alcance

- Gestión de usuarios, roles y permisos (MVC).
- Cambiar el `code` de una moneda, reasignar usuarios al borrar, borrado lógico.
- Búsqueda, orden o paginación (los catálogos son listas cortas que el API devuelve completas).
- Categorías globales (son de `accounts-categories`).

## 9. Preguntas abiertas

Ninguna. Resueltas en la ronda 1 de §10.

## 10. Clarificaciones

### Ronda 1 — 2026-11-30

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿El campo `code` de moneda se convierte a mayúsculas al escribir? | A) Enviar tal cual y que el backend normalice · B) Convertir en el cliente mientras se escribe | A) Se envía tal cual: el backend ya lo normaliza (backend RN-05) y la tabla mostrará el `code` que devuelve el API en mayúsculas. El campo solo limita a 3 caracteres. | HU-02, CA-07, RN-01 |
| C-02 | ¿Un catálogo por página o una pantalla con pestañas? | A) Tres páginas en las rutas ya registradas · B) Una pantalla con pestañas | A) Tres páginas (`/admin/currencies`, `/admin/academic-programs`, `/admin/account-types`): las rutas y el menú ya existen y no se tocan. | §6, RN-07 |

**Cambios aplicados a la spec**

- CA-07: el campo `code` de moneda admite máximo 3 caracteres y se envía sin transformar.
- §9 sin preguntas abiertas; estado `Clarificada`.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- Ninguno.
