# Plan: Administración de catálogos

| Campo | Valor |
|-------|-------|
| Slug | `admin-catalogs` |
| Spec | [`specs/admin-catalogs.md`](../specs/admin-catalogs.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-admin-catalogs` |
| Estado | Implementado |
| Última actualización | 2026-11-30 |

## 1. Resumen y trazabilidad

Las tres pantallas (monedas, programas, tipos de cuenta) hacen lo mismo: tabla + diálogo crear/editar + confirmar eliminar. En vez de repetir ~150 líneas tres veces, se escribe **un componente propio del feature** (`CatalogManager`) que recibe una configuración (título, columnas, campos y funciones del servicio) y tres páginas delgadas que solo declaran esa configuración. Reutiliza `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`, `useFetch` y `useNotification`; no agrega hooks, componentes globales ni dependencias.

| HU | Página | Componentes | Endpoints |
|----|--------|-------------|-----------|
| HU-01 Ver | `CurrenciesPage`, `AcademicProgramsPage`, `AccountTypesPage` | `CatalogManager`, `DataTable`, `EmptyState`, `ErrorAlert` | `GET /public/currencies`, `GET /public/academic-programs`, E1 `GET /account-types` |
| HU-02 Crear | las tres | `CatalogFormDialog`, `FormDialog` | E3 `POST /currencies`, E7 `POST /academic-programs`, E3 `POST /account-types` |
| HU-03 Editar | las tres | `CatalogFormDialog` | E4 `PUT /currencies/{code}`, E8 `PUT /academic-programs/{id}`, E4 `PUT /account-types/{id}` |
| HU-04 Eliminar | las tres | `ConfirmDialog` | E5 `DELETE /currencies/{code}`, E9 `DELETE /academic-programs/{id}`, E5 `DELETE /account-types/{id}` |
| HU-05 Solo ADMIN | las tres | `ProtectedRoute` (ya en `router.jsx`) | — |

(Los ids E3–E9 de monedas y programas son los de backend `plan/review-accounts.md`; los de tipos de cuenta, los de `plan/accounts-categories.md`.)

## 2. Rutas y navegación

Ya existen; **no se modifican** `router.jsx` ni `navItems.js` (coinciden con `architecture.md`).

| Ruta | Página | Wrapper | Ítem de menú |
|------|--------|---------|--------------|
| `/admin/currencies` | `pages/admin/CurrenciesPage.jsx` | `roles={[ADMIN]}` | «Monedas» (sección «Administración») |
| `/admin/academic-programs` | `pages/admin/AcademicProgramsPage.jsx` | `roles={[ADMIN]}` | «Programas» |
| `/admin/account-types` | `pages/admin/AccountTypesPage.jsx` | `roles={[ADMIN]}` | «Tipos de cuenta» |

## 3. Endpoints consumidos

Base: `VITE_API_URL`. Todos los de escritura exigen rol `ADMIN`.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| (público) | `GET /public/currencies` | — | `{ code, name, symbol }[]` | 200 | — |
| E3 | `POST /currencies` | `{ code, name, symbol }` | `CurrencyResponse` | 201 | 400, 401, 403, 409 |
| E4 | `PUT /currencies/{code}` | `{ name, symbol }` | `CurrencyResponse` | 200 | 400, 401, 403, 404 |
| E5 | `DELETE /currencies/{code}` | — | — | 204 | 401, 403, 404, 409 |
| (público) | `GET /public/academic-programs` | — | `{ id, name }[]` | 200 | — |
| E7 | `POST /academic-programs` | `{ name }` | `AcademicProgramResponse` | 201 | 400, 401, 403, 409 |
| E8 | `PUT /academic-programs/{id}` | `{ name }` | `AcademicProgramResponse` | 200 | 400, 401, 403, 404, 409 |
| E9 | `DELETE /academic-programs/{id}` | — | — | 204 | 401, 403, 404, 409 |
| E1 | `GET /account-types` | — | `{ id, name }[]` | 200 | 401, 403 |
| E3 | `POST /account-types` | `{ name }` | `AccountTypeResponse` | 201 | 400, 403, 409 |
| E4 | `PUT /account-types/{id}` | `{ name }` | `AccountTypeResponse` | 200 | 400, 403, 404, 409 |
| E5 | `DELETE /account-types/{id}` | — | — | 204 | 403, 404, 409 |

No existe `GET /currencies` ni `GET /academic-programs` (405): la lectura es la pública.

## 4. Servicios (`services/catalogService.js`)

Se amplía el archivo existente (ya agrupa los tres catálogos, según su cabecera); se conservan `getPublicCurrencies` y `getPublicAcademicPrograms`. Al implementar se borra de la cabecera la nota «El resto lo implementa `admin-catalogs`».

| Función | Endpoint | Devuelve |
|---------|----------|----------|
| `createCurrency(body)` | `POST /currencies` | `CurrencyResponse` |
| `updateCurrency(code, body)` | `PUT /currencies/${code}` | `CurrencyResponse` |
| `removeCurrency(code)` | `DELETE /currencies/${code}` | `undefined` (204) |
| `createAcademicProgram(body)` | `POST /academic-programs` | `AcademicProgramResponse` |
| `updateAcademicProgram(id, body)` | `PUT /academic-programs/${id}` | `AcademicProgramResponse` |
| `removeAcademicProgram(id)` | `DELETE /academic-programs/${id}` | `undefined` |
| `getAccountTypes()` | `GET /account-types` | `{ id, name }[]` |
| `createAccountType(body)` | `POST /account-types` | `AccountTypeResponse` |
| `updateAccountType(id, body)` | `PUT /account-types/${id}` | `AccountTypeResponse` |
| `removeAccountType(id)` | `DELETE /account-types/${id}` | `undefined` |

Cada función `async`, devuelve `res.data`, sin `try/catch`. Los bodies llevan exactamente los campos de la tabla §3. (`accounts-categories` de B usará `getAccountTypes()` para su select; no cambia.)

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useFetch` | existente | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | carga del listado |
| `useForm` | existente | `useForm(initialValues)` → `{ values, errors, handleChange, setFieldErrors, … }` | formulario del diálogo |
| `useNotification` | existente | `{ notify(msg, severity) }` | éxitos y errores de acción |

No hay hooks nuevos.

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| `PageHeader` | `title`, `subtitle`, `actions` (botón «Nuevo …») |
| `DataTable` | `columns` (con columna «Acciones»), `rows`, `loading`, `getRowId` |
| `EmptyState` | `message`, `action` (botón «Nuevo …») |
| `ErrorAlert` | `error`, `onRetry` |
| `FormDialog` | `open`, `title`, `onClose`, `onSubmit`, `submitting`, `submitLabel`, `error`, `children` |
| `ConfirmDialog` | `open`, `title`, `message`, `onConfirm`, `onCancel`, `loading`, `confirmLabel="Eliminar"` |

**Nuevos** (propios del feature, en `pages/admin/components/`)

| Componente | Props | Por qué no basta uno existente |
|------------|-------|-------------------------------|
| `CatalogManager` | `config` (ver abajo) | Orquesta carga, tabla, diálogo y eliminación. Es la parte común de las tres páginas; solo la usa este feature, por eso no va en `components/`. |
| `CatalogFormDialog` | `config`, `editing` (fila o `null`), `onClose`, `onSaved` | Formulario con campos según `config.fields`; se monta solo cuando está abierto, así `useForm` toma los valores iniciales de la fila editada. Se separa para respetar el límite de 120 líneas por función. |

`config` (objeto constante de módulo en cada página):

```js
{
  title, subtitle,
  noun,            // «Moneda» · «Programa» · «Tipo de cuenta»
  nounLower,       // «moneda» · «programa» · «tipo de cuenta»
  feminine,        // true → «creada», false → «creado»
  columns,         // [{ field, header, render? }] sin la columna de acciones
  fields,          // [{ name, label, maxLength, readOnlyOnEdit?, editable? }]
  getAll, create, update, remove,   // funciones de catalogService
  getKey,          // (row) => code | id   (clave para update/remove y getRowId)
  getName,         // (row) => texto para el mensaje de confirmación
}
```

`CatalogManager` agrega la columna «Acciones» (dos `IconButton` con `aria-label` «Editar» y «Eliminar»). Lo hace con una función auxiliar, para que cada página no repita lógica.

## 7. Estado y flujo de datos

| Componente | Carga (`useFetch`) | Estado local | Después de cada acción |
|------------|--------------------|--------------|------------------------|
| `CatalogManager` | `config.getAll()`, `[]` (cada página tiene su propio `config`; al navegar se vuelve a pedir) | `formOpen` (bool), `editing` (fila o `null`), `toDelete` (fila o `null`), `deleting` (bool) | crear/editar → cerrar diálogo, `notify` éxito, `reload()` · eliminar → cerrar confirmación, `notify`, `reload()` |
| `CatalogFormDialog` | — | `useForm` (`values`, `errors`), `submitting`, `formError` | éxito → `onSaved()` (el padre cierra, notifica y recarga); error → queda abierto |

## 8. Formularios

El `name` de cada campo es el del DTO. Una sola definición de formulario para crear y editar.

**Moneda**

| Campo (`name`) | Input | Inicial | Notas |
|----------------|-------|---------|-------|
| `code` | `TextField`, `maxLength` 3 | `''` (al editar, el de la fila) | Solo lectura al editar (CA-14) y **no** se envía en el `PUT`. Se envía tal cual al crear (C-01). |
| `name` | `TextField`, `maxLength` 50 | `''` | |
| `symbol` | `TextField`, `maxLength` 5 | `''` | |

**Programa académico:** `name` (`maxLength` 100). **Tipo de cuenta:** `name` (`maxLength` 50).

Validación del cliente: ninguna más allá de `maxLength` (RN-04). Los mensajes de obligatorio y de formato vienen del backend en `errors[name]`, que `useForm.setFieldErrors` pone en el `helperText` de su campo. Al enviar: botón con `loading`, campos deshabilitados (`disabled={submitting}`).

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Carga | cargando | `DataTable` con `loading` (`CircularProgress`) |
| Carga | vacío | `EmptyState` «No hay <nounLower>s registrados.» con el botón «Nuevo …» |
| Carga | error | `ErrorAlert` con «Reintentar» (403: advertencia sin «Reintentar») |
| Crear / editar | 400 con `errors` | `helperText` por campo + `Alert` con `detail` en el diálogo; sigue abierto |
| Crear / editar | 409 | `Alert` con `detail` en el diálogo; sigue abierto |
| Crear / editar | 403 | notificación `warning` con `detail` o «No tienes permiso para realizar esta acción.»; el diálogo sigue abierto |
| Editar | 404 | notificación `error` con `detail`, cierra el diálogo y `reload()` |
| Eliminar | 409 | notificación `error` con `detail` (en uso, `COP`, tipo con cuentas); cierra la confirmación; el registro sigue en la tabla |
| Eliminar | 404 | notificación `error` y `reload()` |
| Eliminar | 403 | notificación `warning` |
| Cualquiera | 401 | interceptor → `/login?expired=1` |
| Cualquiera | 500 / sin respuesta | `Alert`/notificación con «No se pudo conectar con el servidor.» u otro mensaje genérico de `getErrorMessage` |

En código, el manejo de los códigos de acción se concentra en una función auxiliar del feature `notifyActionError(error, notify)` (403 → `warning`, otros → `error`), dentro de `CatalogManager.jsx`, para respetar la complejidad ≤ 10.

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| Rutas `/admin/*` y menú «Administración» | Ya filtrados por rol `ADMIN` (`ProtectedRoute` y `navItems.js`). |
| Botones «Nuevo», editar y eliminar | Siempre visibles dentro de la pantalla: solo un ADMIN llega a ella, así que no se repite `hasRole` (evita un chequeo redundante). |

## 11. Diseño

- Estructura (cada página): `PageHeader` con título y botón «Nuevo …» (`variant="contained"`, `AddIcon`) → `ErrorAlert` / `EmptyState` / `DataTable`. Diálogos de MUI dentro de `CatalogManager`.
- Columnas — monedas: «Código», «Nombre», «Símbolo», «Acciones». Programas y tipos: «Nombre», «Acciones».
- Iconos de fila: `EditIcon` (color por defecto) y `DeleteIcon` (`color="error"`), cada uno con `aria-label` y `Tooltip`.
- Textos — títulos «Monedas», «Programas académicos», «Tipos de cuenta»; botones «Nueva moneda», «Nuevo programa», «Nuevo tipo de cuenta»; diálogo «Nueva moneda»/«Editar moneda» (igual en los demás); éxitos «Moneda creada.», «Moneda actualizada.», «Moneda eliminada.» (idem «Programa …», «Tipo de cuenta …»); confirmación «¿Eliminar <nombre>? Esta acción no se puede deshacer.», botón «Eliminar» (`confirmColor="error"`).
- Sin colores propios: solo tokens del tema.

## 12. Verificación manual

Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`. Cada paso de crear deja datos: se eliminan al final (pasos 15–17) para dejar la base como estaba.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `admin.sistema` | Abrir `/admin/currencies` | tabla con `COP` y las demás monedas semilla (código, nombre, símbolo) | CA-01 |
| 2 | `admin.sistema` | Abrir `/admin/academic-programs` y `/admin/account-types` | tablas con los datos semilla | CA-02, CA-03 |
| 3 | `admin.sistema` | Recargar con el backend apagado | `ErrorAlert` con «Reintentar»; al encender y reintentar carga | CA-06 |
| 4 | `admin.sistema` | «Nueva moneda» con todo vacío | error bajo cada campo y `Alert`; el diálogo sigue abierto | CA-07, CA-10 |
| 5 | `admin.sistema` | Crear moneda `xyz` / «Prueba» / «X$» | se cierra, «Moneda creada.», aparece `XYZ` en mayúsculas | CA-08, C-01 |
| 6 | `admin.sistema` | Crear otra con código `xyz` | `Alert` 409 en el diálogo | CA-11 |
| 7 | `admin.sistema` | Crear con código `12a` | error de formato bajo `code` (400) | CA-10 |
| 8 | `admin.sistema` | Editar `XYZ`: el código aparece deshabilitado; cambiar nombre y símbolo | «Moneda actualizada.», tabla con los datos nuevos | CA-13 a CA-15 |
| 9 | `admin.sistema` | Crear programa «Programa Prueba»; renombrarlo; crear otro con el mismo nombre en otra capitalización | éxitos; 409 en el duplicado | CA-08, CA-11, CA-15 |
| 10 | `admin.sistema` | Crear y renombrar un tipo de cuenta «Tipo Prueba»; nombre en blanco | éxito; error de campo | CA-08, CA-10, CA-15 |
| 11 | `admin.sistema` | Eliminar `COP` | confirmación; al aceptar, notificación de error con el motivo; `COP` sigue en la tabla | CA-17, CA-19 |
| 12 | `admin.sistema` | Eliminar «Ingeniería de Sistemas» (asignado a usuarios semilla) | notificación 409; sigue en la tabla | CA-19 |
| 13 | `admin.sistema` | Eliminar un tipo de cuenta que usan las cuentas semilla | notificación 409; sigue en la tabla | CA-19 |
| 14 | `admin.sistema` | Cancelar la confirmación de eliminar | no pasa nada | CA-17 |
| 15 | `admin.sistema` | Eliminar `XYZ` | «Moneda eliminada.»; desaparece | CA-18 |
| 16 | `admin.sistema` | Eliminar «Programa Prueba» | «Programa eliminado.» | CA-18 |
| 17 | `admin.sistema` | Eliminar «Tipo Prueba» | «Tipo de cuenta eliminado.» | CA-18 |
| 18 | `admin.sistema` | En dos pestañas, eliminar el mismo registro en ambas | la segunda notifica error y recarga | CA-20 |
| 19 | `laura.perez` | Abrir `/admin/currencies` por URL | redirige a `/forbidden`; el menú no muestra «Administración» | CA-21 |
| 20 | `sin.permisos` | Abrir `/admin/account-types` | redirige a `/forbidden` | CA-21 |
| 21 | `admin.sistema` | Borrar el token en DevTools y pulsar «Nuevo»/guardar | `/login?expired=1` con el aviso | CA-22 |
| 22 | `admin.sistema` | Vista a 375 px | tabla desplazable, botón «Nuevo» debajo del título, diálogos legibles | requisito 8 |

Antes de cerrar la última tarea: `npm run lint` (0 errores, 0 warnings) y `npm run build`.

## 13. Riesgos y decisiones

- **Un `CatalogManager` configurable en vez de tres páginas copiadas** — la copia triplicaba ~150 líneas y chocaba con los límites de ESLint (250 por archivo). Descartado: un hook o componente genérico en `components/` (lo usa un solo feature) y un CRUD «declarativo» completo; el `config` es un objeto simple.
- **`catalogService` único con nombres prefijados** (`createCurrency`, `removeAccountType`…) — la convención pide un archivo por recurso con `create/update/remove`, pero el stub ya agrupa los tres catálogos y mantiene los listados públicos que usa `auth`. Descartado: tres servicios nuevos, que obligarían a mover los imports de `RegisterPage`.
- **Sin `hasRole` dentro de la pantalla** — la ruta ya es solo ADMIN (`conventions.md` pide `hasRole` para ocultar escritura en catálogos; aquí es redundante).
- **Sin validación del cliente** — los mensajes del backend ya llegan por campo; evitar duplicar reglas (RN-04). Solo `maxLength`.
- **Sin paginación, búsqueda ni orden** — fuera de alcance (listas cortas); las filas salen en el orden del API.
- **Moneda sin `GET /currencies`** — se lee con `/public/*`; si el backend añadiera una lectura autenticada no se cambiaría nada aquí.
- Sin cambios necesarios en el backend ni en `architecture.md` / `conventions.md`. Tras implementar, quitar la marca **(objetivo)** de lo que aplique (ninguna de este feature) y actualizar la fila de `AGENTS.md`.
