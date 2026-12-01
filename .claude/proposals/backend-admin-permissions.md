# Propuesta para el SDD del backend: permisos propios del ADMIN

> Pensada para pegarse en `../finanzas-personales/.claude/specs/` (slug sugerido: `admin-permissions`). Escrita desde el frontend; el contrato final lo decide el backend. Estado: **Borrador**. Fecha: 2026-12-01.

## 1. Contexto y problema

El rol `ADMIN` de `data.sql` tiene hoy los permisos `FINANCE_READ`, `FINANCE_WRITE` y `SAVINGS_MANAGE`, los mismos del rol `USER`. Consecuencias:

- El ADMIN semilla (`admin.sistema@icesi.edu.co`) puede llamar a cuentas, movimientos, recurrentes, presupuestos, deudas, planes de ahorro y reportes, aunque no es un usuario de finanzas: no tiene preferencias (`GET /rest/me` devuelve programa y moneda `null`), ni cuentas ni datos propios.
- El frontend decide el menú y las rutas por los permisos del token, así que le muestra Cuentas, Categorías, Movimientos, Recurrentes, Presupuestos, Deudas, Planes de ahorro y Reportes, pantallas que no le corresponden.

El ADMIN solo necesita, de esa familia de permisos, administrar **categorías globales** y **leer los tipos de cuenta** (para el CRUD de catálogos). Hoy ambas cosas se apoyan en `FINANCE_*`:

| Endpoint | Autorización actual |
|----------|---------------------|
| `GET /rest/categories`, `GET /rest/categories/{id}` | `hasAuthority('FINANCE_READ')` |
| `POST`, `PUT`, `DELETE /rest/categories[/{id}]` | `hasAuthority('FINANCE_WRITE')` (+ rol ADMIN en el servicio si la categoría es global) |
| `GET /rest/account-types`, `GET /rest/account-types/{id}` | `hasAuthority('FINANCE_READ')` |

## 2. Propuesta

1. **Permiso nuevo `CATALOG_ADMIN`** («Permiso para administrar categorías globales y consultar los tipos de cuenta»), asignado al rol `ADMIN`.
2. **Quitar al rol `ADMIN`** los permisos `FINANCE_READ`, `FINANCE_WRITE` y `SAVINGS_MANAGE` (filas `role_permissions` (1, 3), (1, 4) y (1, 5) de `data.sql`). Conserva `USER_READ`, `USER_WRITE`, `ROLES_*` y `PERMISSIONS_WRITE`.
3. **Ampliar la autorización** de los endpoints de la tabla anterior: lectura con `hasAnyAuthority('FINANCE_READ','CATALOG_ADMIN')` y escritura de categorías con `hasAnyAuthority('FINANCE_WRITE','CATALOG_ADMIN')`. La regla «una global exige rol ADMIN» sigue en el servicio, sin cambios.
4. **Quien solo tiene `CATALOG_ADMIN`** (el ADMIN sin rol `USER`) solo puede crear, editar y borrar categorías **globales**: una categoría propia responde `403`. Los catálogos de monedas y programas siguen con `hasRole('ADMIN')`; no cambian.
5. Sin cambios en el modelo de datos ni en los endpoints de monedas, programas, usuarios o roles.

El ADMIN que **además** conserva el rol `USER` (el autorregistrado que fue promovido, caso que `user-profile` ya contempla) sigue teniendo finanzas y ahorro por herencia del rol `USER`.

## 3. Historias de usuario y criterios de aceptación

### HU-01: El ADMIN no accede a finanzas personales
Como ADMIN sin rol `USER` quiero no ver ni poder usar las funciones de finanzas personales, que no me corresponden.

- **CA-01** — Dado un token de ADMIN sin rol `USER`, cuando se decodifica, entonces `authorities` no contiene `FINANCE_READ`, `FINANCE_WRITE` ni `SAVINGS_MANAGE` y sí `CATALOG_ADMIN`.
- **CA-02** — Dado ese ADMIN, cuando llama a `GET` de `/rest/accounts`, `/rest/transactions`, `/rest/recurring-transactions`, `/rest/budgets`, `/rest/debts`, `/rest/savings-plans` o `/rest/reports/**`, entonces recibe `403`.
- **CA-03** — Dado ese ADMIN, cuando llama a los `POST`, `PUT` o `DELETE` de esos recursos, entonces recibe `403`.
- **CA-04** — Dado un ADMIN que además tiene el rol `USER`, cuando llama a esos mismos endpoints, entonces funcionan igual que para un USER.

### HU-02: El ADMIN administra categorías globales
Como ADMIN quiero listar, crear, editar y eliminar categorías globales para mantenerlas al día.

- **CA-05** — Dado un ADMIN con `CATALOG_ADMIN`, cuando llama a `GET /rest/categories`, entonces recibe `200` con las categorías visibles para él (las globales; no tiene categorías propias).
- **CA-06** — Dado ese ADMIN, cuando crea una categoría con `global: true`, entonces recibe `201`; con `global: false` o ausente, recibe `403`.
- **CA-07** — Dado ese ADMIN, cuando edita o elimina una categoría global, entonces funciona como hoy (incluido el `409` si está en uso); una categoría propia de otro usuario sigue respondiendo `404`.
- **CA-08** — Dado un USER sin `CATALOG_ADMIN`, cuando crea una categoría con `global: true`, entonces recibe `403` como hoy.

### HU-03: El ADMIN consulta los tipos de cuenta
Como ADMIN quiero listar los tipos de cuenta para administrarlos (la escritura ya es solo ADMIN).

- **CA-09** — Dado un ADMIN con `CATALOG_ADMIN`, cuando llama a `GET /rest/account-types` o `GET /rest/account-types/{id}`, entonces recibe `200`.
- **CA-10** — Dado un USER con `FINANCE_READ`, cuando llama a esos `GET`, entonces sigue recibiendo `200`.

### HU-04: Sin regresiones
- **CA-11** — Dado el MVC (`/mvc/admin/**`, login, registro), cuando se usa, entonces se comporta igual que antes.
- **CA-12** — Dado `POST /rest/public/auth/login`, cuando un ADMIN inicia sesión, entonces recibe `200` y su token trae los permisos nuevos.
- **CA-13** — Dado `./mvnw clean test`, cuando se ejecuta, entonces pasa con las pruebas actualizadas y las nuevas.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | El rol `ADMIN` no tiene `FINANCE_READ`, `FINANCE_WRITE` ni `SAVINGS_MANAGE`; el rol `USER` los conserva. | Esta propuesta |
| RN-02 | `CATALOG_ADMIN` solo habilita: leer categorías y tipos de cuenta, y escribir categorías globales. No abre ningún otro recurso de finanzas. | Esta propuesta |
| RN-03 | Una categoría propia solo la crea, edita o borra quien tiene `FINANCE_WRITE`. | `accounts-categories` RN-17 |
| RN-04 | Los permisos del token salen de la unión de los permisos de todos los roles de la cuenta. | Modelo M1 |

## 5. Cambios previstos (a confirmar por el backend)

- `data.sql`: insertar el permiso `CATALOG_ADMIN`, borrar las asignaciones (1, 3), (1, 4), (1, 5) y asignarlo al rol `ADMIN` (con el patrón `SELECT … WHERE r.name = 'ADMIN'` que ya usa el archivo para los permisos de roles).
- `CategoryRestController` y `AccountTypeRestController`: cambiar los `@PreAuthorize` indicados; el servicio de categorías rechaza con `403` una categoría propia a quien no tiene `FINANCE_WRITE`.
- Pruebas: actualizar las que usan al ADMIN contra finanzas, ahorro o reportes (esperar `403` o usar un usuario con rol `USER`); `ProfileRestControllerTest`, `SecurityUserTest` y `CustomUserDetailsServiceTest` (permisos del ADMIN); agregar las de HU-01 a HU-03.
- Postman: los pasos de `tokenAdmin` contra cuentas, movimientos, ahorro o reportes pasan a `tokenUser`, o a esperar `403`.
- Documentación: `docs/modelo_datos.md` (permisos y roles), `memory/conventions.md` (tabla de autorización), textos de Swagger de los endpoints afectados.
- Pantallas del MVC que listen permisos por rol: revisar que sigan funcionando.

## 6. Fuera de alcance

- Cambiar los permisos del rol `USER`.
- Nuevos permisos para monedas y programas (ya usan `hasRole('ADMIN')`).
- Cambios al modelo de datos y a la gestión de usuarios y roles del MVC.

## 7. Preguntas abiertas

- [NECESITA ACLARACIÓN] Nombre del permiso: `CATALOG_ADMIN` (propuesto) u otro como `CATEGORIES_GLOBAL_MANAGE`. Como también cubre la lectura de tipos de cuenta, un nombre más general es más honesto.
- [NECESITA ACLARACIÓN] ¿El ADMIN sin rol `USER` ve en `GET /rest/categories` solo las globales (propuesto) o también puede crear propias? Se descartó lo segundo por RN-03.

## 8. Ajustes necesarios en el frontend una vez aplicado (feature aparte)

- `utils/homeRoute.js`: la ruta de inicio del ADMIN sin `FINANCE_READ` pasa a `/admin/currencies` (hoy sería `/profile`).
- `ProfilePage`: el aviso «Tu cuenta aún no tiene permisos asignados.» solo para sesiones sin permisos y sin rol ADMIN.
- `layouts/navItems.js`: «Categorías» visible con `FINANCE_READ` o `CATALOG_ADMIN`; la pantalla de categorías (Persona B) debe mostrar solo la gestión de globales cuando no hay `FINANCE_WRITE`.
- `memory/prd.md` y `architecture.md`: el ADMIN deja de tener «todo lo anterior».
