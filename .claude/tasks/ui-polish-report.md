# Informe de implementación: Pulido de la interfaz (ui-polish)

| Campo | Valor |
|-------|-------|
| Slug | `ui-polish` |
| Rama | `feature/front-ui-polish` |
| Fecha de inicio | 2026-12-01 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| Planes §12 de cada feature | `.claude/plan/*.md` | pasos del recorrido (no se reescriben) |
| `CatalogSelect`, `PasswordField` | `src/pages/auth/components/` → `src/components/` | solo cambian de carpeta (T01) |
| `Typography` y tokens del tema | `@mui/material` | nota de moneda (T02) |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `PreferencesForm` | `src/pages/profile/components/` | nota de que los montos se muestran en COP (T02) |

### Se crea nuevo

Nada en código. Este informe y la explicación de estudio.

### Contradicciones entre el código, la memoria y el backend

- El ADMIN semilla tiene `FINANCE_*` y `SAVINGS_MANAGE` y ve las pantallas de finanzas. Propuesta para el backend en `.claude/proposals/backend-admin-permissions.md` (C-01: se espera).
- Ninguna otra.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `2d48b54` | 6 | lint + build; `grep` sin imports de la ruta antigua. Recorrido en navegador: ojo del login y selects del registro **OK** (pasos 3.1 y 3.2, confirmado por la persona); falta el de los selects y la contraseña del perfil (paso 3.5) | Ninguna |
| T02 | `17b4cb7` | 1 | lint + build. Recorrido en navegador **pendiente** (§12-H) | Ninguna |
| T03 a T06 | — | — | T03 parcial (pasos 3.1, 3.2, 3.5 a 3.7, perfil, confirmados); T04, T05 y T06 **omitidos por tiempo** (decisión de la persona, 2026-12-01) | Recorridos no hechos |
| T07 | ver `git log` | 14 | Hallazgo #1 corregido (ver «Corrección del hallazgo #1»); lint + build; contrato con `curl` como ADMIN | Hecho sin SDD (decisión de la persona) |
| T08 | — | — | Parte estática hecha (§4); falta la parte que depende del recorrido | — |

## 3. Tabla de pasos del recorrido

Una sola persona recorre (C-05). Antes de empezar: reiniciar el backend (base recién iniciada), `npm run dev`. Estado: `OK` o el hallazgo (con captura solo si es un hallazgo, C-06). Todos los estados están **pendientes** hasta que se recorran.

### T03 — Visitante, `sin.permisos`, perfil, administración y sesión

| Paso | Usuario | Pantalla y acción | Resultado esperado | Cubre | Estado |
|------|---------|-------------------|--------------------|-------|--------|
| 3.1 | visitante | `/login`: ojo de la contraseña; credenciales inválidas | muestra y oculta el texto; error «Credenciales inválidas.» | CA-07, T01 | OK |
| 3.2 | visitante | `/register`: selects de programa y moneda; registrar una cuenta | opciones cargadas; «Cuenta creada. Ya puedes iniciar sesión.» | T01 | OK |
| 3.3 | visitante | abrir `/profile` y `/accounts` | `/login` | CA-26 | pendiente |
| 3.4 | `laura.perez` | `session-simplify`: login, logout, volver a una ruta privada | entra, sale, `/login` | CA-24, CA-29 | pendiente |
| 3.5 | `laura.perez` | `/profile`: resumen, editar nombre (restaurar), preferencias con la nota de COP, contraseña con la cuenta de prueba | plan de `profile` §12, pasos 1 a 19 | CA-28, T02 | pendiente |
| 3.6 | `sin.permisos` | iniciar sesión | `/profile` con «Tu cuenta aún no tiene permisos asignados.»; menú solo «Perfil» | CA-16 | OK |
| 3.7 | `sin.permisos` | URLs `/`, `/accounts`, `/savings-plans`, `/admin/currencies` | 403 con «Ir a mi perfil» y «Cerrar sesión» | CA-17 | OK |
| 3.8 | cualquiera | URL inexistente | 404 con los botones de la sesión | CA-18 | pendiente |
| 3.9 | `admin.sistema` | menú y `/profile` | «Administración» y «Perfil»; «Sin definir» y tarjeta sin formulario ni nota | CA-19, CA-20 | Hallazgo #1 (el aviso de «sin permisos» aparece para el ADMIN) |
| 3.10 | `admin.sistema` | `/admin/currencies`, `/admin/academic-programs`, `/admin/account-types` | `admin-catalogs` §12: listar, crear, editar y eliminar | CA-28 | pendiente |
| 3.11 | `admin.sistema` | anotar qué pantallas de finanzas ve hoy | lista en «Hallazgos» (se espera al backend, C-01) | CA-22 | Ver hallazgo #1: el backend ya quitó `FINANCE_*` y `SAVINGS_MANAGE` al ADMIN (token con `CATALOG_ADMIN`) |
| 3.12 | `laura.perez` | URL `/admin/currencies` | `/forbidden`; el menú no muestra «Administración» | CA-21 | pendiente |
| 3.13 | `laura.perez` | borrar el token y pulsar una acción | `/login?expired=1` con el aviso | CA-23 | pendiente |
| 3.14 | `laura.perez` | apagar el backend, recargar una pantalla con datos, encenderlo y «Reintentar» | «No se pudo conectar con el servidor.»; el reintento carga | CA-25 | pendiente |
| 3.15 | `laura.perez` | `/debts/9999` y `/savings-plans/9999` | «No encontramos este recurso» con botón para volver | CA-27 | pendiente |
| 3.16 | `laura.perez` | provocar un 400, un 404 y un 409 en un módulo de cada feature | campo, notificación o `Alert` según `architecture.md` | CA-26 | pendiente |

### T04 — Cuentas, categorías, movimientos y presupuestos

Con `laura.perez` y `mateo.rios`. Para cada pantalla (`/accounts`, `/categories`, `/transactions`, `/recurring`, `/budgets`) aplicar la lista de control y los pasos §12 del plan de su feature.

| Pantalla | Lista de control (plan §12-A) | Pasos §12 del feature | Estado |
|----------|-------------------------------|------------------------|--------|
| `/accounts` | pendiente | `accounts-categories` | pendiente |
| `/categories` | pendiente | `accounts-categories` | pendiente |
| `/transactions` | pendiente | `transactions` | pendiente |
| `/recurring` | pendiente | `transactions` | pendiente |
| `/budgets` | pendiente | `budgets` | pendiente |

### T05 — Deudas, ahorro, inicio y reportes

Con `laura.perez` y `mateo.rios`.

| Pantalla | Lista de control (plan §12-A) | Pasos §12 del feature | Estado |
|----------|-------------------------------|------------------------|--------|
| `/` (inicio) | pendiente | `dashboard-reports` §12-1 a §12-20 | pendiente |
| `/reports` | pendiente | `dashboard-reports` | pendiente |
| `/debts`, `/debts/:debtId` | pendiente | `debts` §12-1 a §12-21 | pendiente |
| `/savings-plans`, `/savings-plans/:planId`, `/savings-plans/invitations` | pendiente | `savings-plans` §12-1 a §12-31 | pendiente |
| Piezas de `data-display` en esas pantallas | pendiente | `data-display` §12 | pendiente |

Al terminar el recorrido de ahorro: retirar los aportes de los planes de prueba (limpieza del plan de `savings-plans` §12).

### T06 — Barrido de ancho

Cada pantalla a 375 px y a 1280 px (CA-12 a CA-15): sin desplazamiento horizontal de la página, tablas desplazables dentro de su tarjeta, botones bajo el título, menú como cajón, diálogos completos, gráficas legibles; a 1280 px contenido alineado de forma consistente.

| Pantalla | 375 px | 1280 px |
|----------|--------|---------|
| `/login`, `/register` | pendiente | pendiente |
| `/profile` | pendiente | pendiente |
| `/admin/currencies`, `/admin/academic-programs`, `/admin/account-types` | pendiente | pendiente |
| `/forbidden`, 404 | pendiente | pendiente |
| `/` y `/reports` (con gráficas) | pendiente | pendiente |
| `/debts` y detalle | pendiente | pendiente |
| `/savings-plans` y detalle | pendiente | pendiente |
| `/accounts`, `/categories` | pendiente | pendiente |
| `/transactions`, `/recurring` | pendiente | pendiente |
| `/budgets` | pendiente | pendiente |

## 4. Verificación estática (hecha, 2026-12-01)

| Comprobación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings |
| `npm run build` | OK (solo el aviso de tamaño del bundle, anterior) |
| Colores `#hex`/`rgb()` fuera de `theme.js` | 0 |
| Atributo `style=` | 0 |
| `console.log/warn/info/debug` | 0 |
| `alert(` / `confirm(` globales | 0 (las dos coincidencias de `grep` son funciones propias llamadas `confirm`: `FinanceDelete.jsx` y `recurringService.js`) |
| `eslint-disable` en `src/` | 0 |
| Archivos `.css` | solo `src/index.css` (estilos globales mínimos) |
| `IconButton` sin `aria-label` | 0 de los que hay |
| `Button`, `IconButton` y `LoadingButton` sin acción (`onClick`, `submit`, `component`/`href`) | 0 de 59 (revisión por patrón; el recorrido de la lista de control lo confirma en pantalla) |
| Imports de la ruta antigua de `CatalogSelect` y `PasswordField` | 0 |
| Contrato `GET` de deudas, ahorro, reportes y presupuestos por usuario | 200 para Laura, Mateo y ADMIN; 403 para `sin.permisos` |

## 5. Hallazgos

Ninguno todavía. Se anotan aquí durante el recorrido con: pantalla, usuario, paso, gravedad (bloqueante / importante / menor), descripción, feature de origen y estado (`corregido`, `pendiente del backend`, `aplazado`).

| # | Pantalla | Usuario | Paso | Gravedad | Descripción | Feature de origen | Estado |
|---|----------|---------|------|----------|-------------|-------------------|--------|
| 1 | `/profile` | `admin.sistema` | 3.9 | importante | El ADMIN ve «Tu cuenta aún no tiene permisos asignados.». Causa: el backend (otro agente, 2026-12-01) ya le quitó `FINANCE_*` y `SAVINGS_MANAGE` y le dio `CATALOG_ADMIN` (comprobado en su token: `CATALOG_ADMIN`, `PERMISSIONS_WRITE`, `ROLES_*`, `USER_*`, `ROLE_ADMIN`). El aviso se decide con «no tiene `FINANCE_READ`», así que lo muestra por error. Efectos relacionados que habría que revisar: `getHomeRoute` lo manda a `/profile` en vez de a administración; «Categorías» no aparece en el menú ni la ruta lo deja pasar aunque tiene `CATALOG_ADMIN`. | `profile`, `front-foundation` (`homeRoute`, `navItems`, `router`) | corregido (2026-12-01, sin SDD por decisión de la persona; ver abajo) |

### Corrección del hallazgo #1

Cambios hechos tras confirmar con `curl` que el backend ya acepta `CATALOG_ADMIN` (`GET /categories` 200, `GET /account-types` 200, `POST /categories` global 201, `POST` propia 403, `GET /accounts` y `/debts` 403 para el ADMIN):

- `utils/authorities.js`: permiso `CATALOG_ADMIN`.
- `utils/homeRoute.js`: un ADMIN sin `FINANCE_READ` entra por `/admin/currencies`.
- `pages/profile/ProfilePage.jsx`: el aviso «Tu cuenta aún no tiene permisos asignados.» no sale para un ADMIN.
- `pages/errors/components/ErrorPageContent.jsx`: el ADMIN ve «Volver al inicio» (su ruta de inicio) y no «Ir a mi perfil».
- `router/ProtectedRoute.jsx` (nueva prop `anyPermissions`), `router/router.jsx` y `layouts/navItems.js` + `NavList.jsx`: «Categorías» se abre y se ve con `FINANCE_READ` o `CATALOG_ADMIN`.
- `pages/categories/CategoriesPage.jsx` y `CategoryFormDialog.jsx`: un ADMIN sin `FINANCE_WRITE` solo ve y crea categorías globales (sin casilla «global», porque toda categoría nueva lo es).
- `memory/architecture.md`, `prd.md` y `conventions.md` actualizados.

Después, un segundo ajuste (`248a9a0`): para un ADMIN sin `FINANCE_WRITE` la pantalla de Categorías no muestra las pestañas Todas / Propias / Globales (solo tiene globales). La persona lo comprobó en el navegador con `admin.sistema` (sin pestañas, sin casilla «global») y con `laura.perez` (pestañas visibles, no puede crear globales).

Verificación: lint 0/0 y build OK; contrato con `curl`; el recorrido rápido del ADMIN y de Laura en Categorías, confirmado por la persona. El resto de los recorridos se omitió por tiempo (decisión de la persona, 2026-12-01).

## 6. Resultado

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings (2026-12-01) |
| `npm run build` | OK (solo el aviso de tamaño del bundle, anterior) |
| Auditoría estática (CA-32) | 0 colores sueltos, 0 `style=`, 0 `console.log`, 0 `eslint-disable`, 0 imports de la ruta antigua |
| Componentes compartidos en `components/` (CA-33) | OK (`CatalogSelect`, `PasswordField`) |
| Nota de moneda en preferencias (T02) | OK, vista por la persona al recorrer el perfil |
| Recorrido con `sin.permisos` (CA-16, CA-17) | OK, confirmado por la persona |
| Recorrido con ADMIN (CA-19 a CA-22) | Parcial: hallazgo #1 corregido; menú, inicio, `/profile`, Categorías y 403 revisados en el recorrido rápido con la persona |
| Recorrido de las pantallas de B y C (CA-28, CA-30) | **No hecho** (omitido por tiempo) |
| Barrido a 375 y 1280 px (CA-12 a CA-15) | **No hecho** (omitido por tiempo) |
| Sesión vencida, backend apagado y errores 400/403/404/409 en todos los módulos (CA-23 a CA-27) | **No hecho** (la sesión vencida y el backend apagado, ya probados en `auth` y `profile` en sus propios recorridos) |
| Estados de `debts`, `savings-plans`, `dashboard-reports`, `data-display`, `profile` y `session-simplify` | Sin cambios: siguen sin pasar a `Implementado` porque su recorrido no se hizo (CA-30 no cumplido) |

## 6.1 Trazabilidad final

| HU | Estado |
|----|--------|
| HU-01 Coherencia visual | Revisión estática hecha; recorrido por pantalla no hecho |
| HU-02 Elementos interactivos | Revisión estática hecha (59 botones con acción, todos los `IconButton` con `aria-label`); hover, foco y `loading` no recorridos |
| HU-03 Celular y escritorio | No hecho |
| HU-04 `sin.permisos` | Hecho |
| HU-05 ADMIN | Hecho tras el hallazgo #1 (inicio, aviso, Categorías, 403) |
| HU-06 Sesión y errores | No hecho en este feature |
| HU-07 Recorrido y evidencia | Parcial: la tabla del informe está armada; solo los pasos 3.1, 3.2, 3.5 a 3.7 y el ADMIN se confirmaron |
| HU-08 Limpieza y consistencia | Hecho (componentes movidos, auditoría estática, memoria al día) |

## 6.2 Pendientes para la sustentación

- Recorrido de las pantallas de B y C y barrido a 375 px (plan §12-B y §12-C); los pasos están en este informe y en los planes de cada feature.
- Con ese recorrido hecho, pasar a `Implementado` los estados de `debts`, `savings-plans`, `dashboard-reports`, `data-display`, `profile` y `session-simplify`.
- Reiniciar el backend antes de la sustentación (datos de prueba).

## 7. Cambios en la memoria

- `conventions.md` §Dinero: los montos se muestran siempre en `COP` (ya aplicado, commit `87f6809`).
- `architecture.md`: marcas «(objetivo)» retiradas (commit `87f6809`).
