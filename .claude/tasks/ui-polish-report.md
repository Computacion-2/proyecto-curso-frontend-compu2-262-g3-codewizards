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
| T01 | `2d48b54` | 6 | lint + build; `grep` sin imports de la ruta antigua. Recorrido en navegador **pendiente** (ojo del login, selects del registro y del perfil) | Ninguna |
| T02 | `17b4cb7` | 1 | lint + build. Recorrido en navegador **pendiente** (§12-H) | Ninguna |
| T03 a T06 | — | — | **Pendientes**: son recorridos manuales en el navegador (§3) | — |
| T07 | — | — | Depende de los hallazgos | — |
| T08 | — | — | Parte estática hecha (§4); falta la parte que depende del recorrido | — |

## 3. Tabla de pasos del recorrido

Una sola persona recorre (C-05). Antes de empezar: reiniciar el backend (base recién iniciada), `npm run dev`. Estado: `OK` o el hallazgo (con captura solo si es un hallazgo, C-06). Todos los estados están **pendientes** hasta que se recorran.

### T03 — Visitante, `sin.permisos`, perfil, administración y sesión

| Paso | Usuario | Pantalla y acción | Resultado esperado | Cubre | Estado |
|------|---------|-------------------|--------------------|-------|--------|
| 3.1 | visitante | `/login`: ojo de la contraseña; credenciales inválidas | muestra y oculta el texto; error «Credenciales inválidas.» | CA-07, T01 | pendiente |
| 3.2 | visitante | `/register`: selects de programa y moneda; registrar una cuenta | opciones cargadas; «Cuenta creada. Ya puedes iniciar sesión.» | T01 | pendiente |
| 3.3 | visitante | abrir `/profile` y `/accounts` | `/login` | CA-26 | pendiente |
| 3.4 | `laura.perez` | `session-simplify`: login, logout, volver a una ruta privada | entra, sale, `/login` | CA-24, CA-29 | pendiente |
| 3.5 | `laura.perez` | `/profile`: resumen, editar nombre (restaurar), preferencias con la nota de COP, contraseña con la cuenta de prueba | plan de `profile` §12, pasos 1 a 19 | CA-28, T02 | pendiente |
| 3.6 | `sin.permisos` | iniciar sesión | `/profile` con «Tu cuenta aún no tiene permisos asignados.»; menú solo «Perfil» | CA-16 | pendiente |
| 3.7 | `sin.permisos` | URLs `/`, `/accounts`, `/savings-plans`, `/admin/currencies` | 403 con «Ir a mi perfil» y «Cerrar sesión» | CA-17 | pendiente |
| 3.8 | cualquiera | URL inexistente | 404 con los botones de la sesión | CA-18 | pendiente |
| 3.9 | `admin.sistema` | menú y `/profile` | «Administración» y «Perfil»; «Sin definir» y tarjeta sin formulario ni nota | CA-19, CA-20 | pendiente |
| 3.10 | `admin.sistema` | `/admin/currencies`, `/admin/academic-programs`, `/admin/account-types` | `admin-catalogs` §12: listar, crear, editar y eliminar | CA-28 | pendiente |
| 3.11 | `admin.sistema` | anotar qué pantallas de finanzas ve hoy | lista en «Hallazgos» (se espera al backend, C-01) | CA-22 | pendiente |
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

## 6. Resultado

Pendiente (se completa en T08).

## 7. Cambios en la memoria

- `conventions.md` §Dinero: los montos se muestran siempre en `COP` (ya aplicado, commit `87f6809`).
- `architecture.md`: marcas «(objetivo)» retiradas (commit `87f6809`).
