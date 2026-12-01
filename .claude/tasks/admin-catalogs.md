# Tasks: Administración de catálogos

| Campo | Valor |
|-------|-------|
| Slug | `admin-catalogs` |
| Plan | [`plan/admin-catalogs.md`](../plan/admin-catalogs.md) |
| Responsable | A — Jhostin |
| Rama | `feature/front-admin-catalogs` (desde `dev`) |
| Estado | Implementado |
| Bloqueos externos | Ninguno (`ui-kit`, `auth` y `data-display` ya están implementados) |

## Progreso

- [x] T01 — Servicio de catálogos (escritura)
- [x] T02 — `CatalogManager` y las tres páginas: listado
- [x] T03 — Crear (`CatalogFormDialog`)
- [x] T04 — Editar
- [x] T05 — Eliminar
- [x] T06 — Verificación final y cierre documental

Todas dependen de la anterior; no hay tareas paralelas. Antes de empezar: `git switch dev && git switch -c feature/front-admin-catalogs`.

---

## T01 — Servicio de catálogos (escritura)

**Cubre:** plan §3 y §4; E3–E5, E7–E9 (monedas, programas) y E1, E3–E5 (tipos de cuenta)
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/catalogService.js`

**Cambios**

- Agregar `createCurrency(body)`, `updateCurrency(code, body)`, `removeCurrency(code)`.
- Agregar `createAcademicProgram(body)`, `updateAcademicProgram(id, body)`, `removeAcademicProgram(id)`.
- Agregar `getAccountTypes()`, `createAccountType(body)`, `updateAccountType(id, body)`, `removeAccountType(id)`.
- Todas `async`, usando `api`, devolviendo `res.data` y sin `try/catch`. Rutas sin `/rest`.
- Actualizar el comentario de cabecera (quitar «El resto lo implementa `admin-catalogs`»). Conservar `getPublicCurrencies` y `getPublicAcademicPrograms`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Con la app corriendo, desde la consola del navegador o `curl` con el token de `admin.sistema`: `GET /account-types` → 200 con una lista; `POST /currencies` con `{ "code": "xyz", "name": "Prueba", "symbol": "X$" }` → 201 y `code` `XYZ`; `DELETE /currencies/XYZ` → 204 (limpieza). Sin dejar datos.

**Commit:** `feat(admin-catalogs): add catalog write services (admin-catalogs T01)`

---

## T02 — `CatalogManager` y las tres páginas: listado

**Cubre:** HU-01, CA-01 a CA-06; plan §6, §7 (carga), §9 (carga), §11
**Depende de:** T01

**Archivos**

- `[nuevo]` `src/pages/admin/components/CatalogManager.jsx`
- `[modificar]` `src/pages/admin/CurrenciesPage.jsx`
- `[modificar]` `src/pages/admin/AcademicProgramsPage.jsx`
- `[modificar]` `src/pages/admin/AccountTypesPage.jsx`

**Cambios**

- `CatalogManager({ config })`: `useFetch(config.getAll, [])`; `PageHeader` con `config.title` y `config.subtitle`; `ErrorAlert` con `onRetry={reload}`; `EmptyState` «No hay <nounLower>s registrados.» cuando la lista viene vacía; `DataTable` con `config.columns`, `loading` y `getRowId={config.getKey}`.
- Cada página define su `config` como constante de módulo (título, columnas, `getAll`) y devuelve `<CatalogManager config={config} />`:
  - Monedas: `getAll = getPublicCurrencies`; columnas Código, Nombre, Símbolo; `getKey = row.code`.
  - Programas: `getPublicAcademicPrograms`; columna Nombre; `getKey = row.id`.
  - Tipos de cuenta: `getAccountTypes`; columna Nombre; `getKey = row.id`.
- Sin botones todavía (no se dejan botones sin acción, requisito 8); llegan en T03 a T05. Encabezado JSDoc con responsable en cada archivo.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `admin.sistema` → `/admin/currencies` → tabla con `COP` y las demás semilla (CA-01); `/admin/academic-programs` y `/admin/account-types` → tablas con datos semilla (CA-02, CA-03); recarga → indicador de carga (CA-04); backend apagado → `ErrorAlert` con «Reintentar», que funciona al encenderlo (CA-06). `laura.perez` → `/admin/currencies` → `/forbidden` (CA-21).

**Commit:** `feat(admin-catalogs): list currencies, programs and account types (admin-catalogs T02)`

---

## T03 — Crear (`CatalogFormDialog`)

**Cubre:** HU-02, CA-07 a CA-12; plan §6, §8, §9 (crear), §11; C-01
**Depende de:** T02

**Archivos**

- `[nuevo]` `src/pages/admin/components/CatalogFormDialog.jsx`
- `[modificar]` `src/pages/admin/components/CatalogManager.jsx`
- `[modificar]` las tres páginas (agregar a `config`: `noun`, `nounLower`, `feminine`, `fields`, `create`)

**Cambios**

- `CatalogFormDialog({ config, editing, onClose, onSaved })`: `FormDialog` con un `TextField` por cada `config.fields` (`name` = campo del DTO, `maxLength`, `helperText` desde `errors[name]`, `disabled={submitting}`), `useForm` con valores iniciales de `fields`. En el envío: `config.create(values)`; éxito → `onSaved()`; error → `setFieldErrors(getFieldErrors(error))`, y `formError` con `getErrorMessage(error)`; si el estado es 403, `notify` `warning` en lugar del `Alert`.
- `CatalogManager`: botón «Nueva moneda / Nuevo programa / Nuevo tipo de cuenta» (`AddIcon`, `variant="contained"`) en `PageHeader` y en el `EmptyState`; estado `formOpen`; el diálogo se monta solo si está abierto; `onSaved` → cierra, `notify` «Moneda creada.» (texto según `noun` y `feminine`) y `reload()`.
- Campos: monedas `code` (3), `name` (50), `symbol` (5); programa `name` (100); tipo `name` (50).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (`admin.sistema`): «Nueva moneda» vacía → errores por campo + `Alert`, el diálogo sigue abierto (CA-10); crear `xyz` / «Prueba» / «X$» → «Moneda creada.» y aparece `XYZ` (CA-08, C-01); repetir `xyz` → `Alert` 409 (CA-11); código `12a` → error bajo `code`; crear «Programa Prueba» y «Tipo Prueba» (CA-08); durante el envío el botón muestra carga (CA-09). Los datos creados quedan para T04 y T05.

**Commit:** `feat(admin-catalogs): create catalog entries (admin-catalogs T03)`

---

## T04 — Editar

**Cubre:** HU-03, CA-13 a CA-16; plan §6 (columna Acciones), §7, §9 (editar), §8 (`code` de solo lectura)
**Depende de:** T03

**Archivos**

- `[modificar]` `src/pages/admin/components/CatalogManager.jsx`
- `[modificar]` `src/pages/admin/components/CatalogFormDialog.jsx`
- `[modificar]` las tres páginas (agregar a `config`: `update`; en moneda, `code` con `readOnlyOnEdit`)

**Cambios**

- `CatalogManager`: columna «Acciones» con `IconButton` «Editar» (`EditIcon`, `aria-label`, `Tooltip`) por fila; estado `editing`; `onSaved` distingue «creada» de «actualizada».
- `CatalogFormDialog`: con `editing`, título «Editar <nounLower>», valores iniciales de la fila, campo `readOnlyOnEdit` deshabilitado y excluido del body; envía `config.update(config.getKey(editing), body)`. Ante 404: `notify` `error`, cierra el diálogo y `reload()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (`admin.sistema`): editar `XYZ` → el código aparece deshabilitado; cambiar nombre y símbolo → «Moneda actualizada.» y la tabla muestra los nuevos (CA-13 a CA-15); renombrar «Programa Prueba» → «Programa actualizado.»; renombrar con el nombre de otro programa → `Alert` 409 (CA-16); en dos pestañas, eliminar el registro en una y guardar la edición en la otra → notificación de error, el diálogo se cierra y la tabla se recarga (CA-16).

**Commit:** `feat(admin-catalogs): edit catalog entries (admin-catalogs T04)`

---

## T05 — Eliminar

**Cubre:** HU-04, CA-17 a CA-20; plan §6 (`ConfirmDialog`), §9 (eliminar), §11
**Depende de:** T04

**Archivos**

- `[modificar]` `src/pages/admin/components/CatalogManager.jsx`
- `[modificar]` las tres páginas (agregar a `config`: `remove`, `getName`)

**Cambios**

- Columna «Acciones»: `IconButton` «Eliminar» (`DeleteIcon`, `color="error"`, `aria-label`, `Tooltip`).
- Estados `toDelete` y `deleting`; `ConfirmDialog` con título «Eliminar <nounLower>», mensaje «¿Eliminar <nombre>? Esta acción no se puede deshacer.», `confirmLabel="Eliminar"`.
- Al confirmar: `config.remove(config.getKey(toDelete))`; éxito → cierra, `notify` «Moneda eliminada.» (según `noun`), `reload()`. Error → cierra la confirmación y `notifyActionError` (403 `warning`; resto `error` con `detail`); si fue 404, también `reload()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido (`admin.sistema`): cancelar la confirmación → no pasa nada (CA-17); eliminar `COP` → notificación de error con el motivo y `COP` sigue en la tabla (CA-19); eliminar «Ingeniería de Sistemas» → 409, sigue; eliminar un tipo de cuenta con cuentas semilla → 409, sigue (CA-19); eliminar `XYZ`, «Programa Prueba» y «Tipo Prueba» → éxito, desaparecen (CA-18); eliminar en dos pestañas el mismo registro → la segunda notifica el error y recarga (CA-20).

**Commit:** `feat(admin-catalogs): delete catalog entries with confirmation (admin-catalogs T05)`

---

## T06 — Verificación final y cierre documental

**Cubre:** todo el feature
**Depende de:** T05

**Archivos**

- `[nuevo]` `.claude/explanations/admin-catalogs.md`
- `[modificar]` `AGENTS.md` (fila de `admin-catalogs`)
- `[modificar]` `.claude/specs/admin-catalogs.md`, `.claude/plan/admin-catalogs.md`, este archivo (estados)
- `[nuevo]` `.claude/tasks/admin-catalogs-report.md` (informe, con la plantilla de `sdd-implement`)

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Recorrido completo del plan §12 (pasos 1 a 22) sobre una base recién iniciada del backend, con `admin.sistema`, `laura.perez` y `sin.permisos`; la base queda sin registros de prueba.
- [ ] Errores del API vistos en pantalla según `architecture.md` (400 por campo, 403, 404, 409).
- [ ] Requisito 8 en las tres pantallas: estilos del tema, colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, 375 px.
- [ ] Toda HU y RN de la spec cubierta (tabla de trazabilidad del plan §1).
- [ ] Explicación de estudio escrita en `.claude/explanations/admin-catalogs.md` (qué se hizo, cómo y por qué, citando `professor-s14-s16.md`).
- [ ] `AGENTS.md` actualizado: fila `admin-catalogs` con spec, plan y tareas en `Implementado`; estados de los tres documentos → `Implementado`.

**Commit:** `docs(admin-catalogs): close feature and add study notes (admin-catalogs T06)`
