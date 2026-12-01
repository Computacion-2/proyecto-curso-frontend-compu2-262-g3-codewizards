# Explicación para la sustentación: `admin-catalogs`

> Documento de estudio. Cuenta **qué** se hizo en el feature `admin-catalogs` (Persona A), **cómo**, **por qué** y qué hace cada parte del código.
> Fecha: 2026-11-30 · Rama: `feature/front-admin-catalogs`.

---

## 1. La idea en una frase

Un **ADMIN** mantiene desde la interfaz tres catálogos que alimentan al resto de la app: **monedas**, **programas académicos** y **tipos de cuenta** (ver, crear, editar y eliminar). El **backend** valida todo (duplicados, formato, registros en uso); el frontend solo **muestra** el resultado.

| Ruta | Página | Catálogo |
|------|--------|----------|
| `/admin/currencies` | `CurrenciesPage` | Monedas (`code`, `name`, `symbol`) |
| `/admin/academic-programs` | `AcademicProgramsPage` | Programas académicos (`name`) |
| `/admin/account-types` | `AccountTypesPage` | Tipos de cuenta (`name`) |

**Rúbrica que toca:**

| # | Requisito | Peso | Qué aporta |
|---|-----------|------|-----------|
| 1 | Componentes reutilizables | 15 % | Reusa `DataTable`, `FormDialog`, `ConfirmDialog`, `EmptyState`, `ErrorAlert`, `PageHeader` |
| 2 | Páginas | 15 % | Tres páginas |
| 3 | Hooks | 10 % | `useState`, `useFetch`, `useForm`, `useNotification` |
| 6 | Axios + JWT | 15 % | 10 funciones nuevas en `catalogService`; el token lo pone el interceptor |
| 7 | Rutas protegidas | 15 % | Rol `ADMIN` en `router.jsx`; un USER va a `/forbidden` |
| 8 | Diseño | 10 % | Confirmación antes de borrar, estados de carga, vacío y error, todo botón con acción |

---

## 2. Qué se hizo (flujo SDD)

| Paso | Archivo | Resultado |
|------|---------|-----------|
| Specify | `.claude/specs/admin-catalogs.md` | 5 historias, 22 criterios, 7 reglas; contrato sacado de las specs del backend (`review-accounts`, `accounts-categories`) |
| Clarify | misma spec, §10 | 2 decisiones (C-01, C-02) |
| Plan | `.claude/plan/admin-catalogs.md` | Un componente configurable en vez de tres páginas copiadas, y 22 pasos de verificación |
| Tasks | `.claude/tasks/admin-catalogs.md` | T01…T06 |
| Implement | `src/…` + `admin-catalogs-report.md` | T01…T05, cada una con lint, build y commit |

**Decisiones, para poder defenderlas:**

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | El `code` de moneda se envía tal cual (máx. 3 caracteres) | El backend ya lo pasa a mayúsculas; no se duplica esa regla en el cliente |
| C-02 | Tres páginas, una por catálogo | Las rutas y el menú ya existían |
| Plan | Un solo `CatalogManager` configurable | Las tres pantallas hacen lo mismo; copiar el código triplicaba ~150 líneas y chocaba con el límite de 250 líneas por archivo |
| Plan | Sin validación en el cliente salvo `maxLength` | Los mensajes por campo vienen del backend (`errors`) |

---

## 3. Pieza por pieza

### 3.1 `services/catalogService.js` (T01)

Una función `async` por endpoint, todas con `api` y devolviendo `res.data`, sin `try/catch` (los errores suben a quien llama).

| Catálogo | Crear | Editar | Eliminar |
|----------|-------|--------|----------|
| Moneda | `createCurrency(body)` | `updateCurrency(code, body)` | `removeCurrency(code)` |
| Programa | `createAcademicProgram(body)` | `updateAcademicProgram(id, body)` | `removeAcademicProgram(id)` |
| Tipo de cuenta | `createAccountType(body)` | `updateAccountType(id, body)` | `removeAccountType(id)` |

Más `getAccountTypes()`. Para leer monedas y programas se siguen usando los listados públicos (`/public/*`), porque el backend no tiene `GET /currencies` ni `GET /academic-programs` (respondería 405).

**Para explicarlo:** *S16 — una instancia central de Axios con interceptores; los componentes no repiten URL ni token.*

### 3.2 Las tres páginas (`pages/admin/*Page.jsx`)

Cada una solo declara un objeto `CONFIG` y devuelve `<CatalogManager config={CONFIG} />`:

| Campo de `CONFIG` | Para qué |
|-------------------|----------|
| `title`, `subtitle`, `noun`, `nounLower`, `feminine` | Textos («Nueva moneda», «Moneda creada.», «Tipo de cuenta creado.») |
| `columns` | Columnas de la tabla |
| `fields` | Campos del formulario (`name` = campo del DTO, `label`, `maxLength`, `readOnlyOnEdit`) |
| `getAll`, `create`, `update`, `remove` | Funciones de `catalogService` |
| `getKey`, `getName` | Clave del registro (`code` o `id`) y texto para la confirmación |

**Para explicarlo:** *S14 — props de padre a hijo; el componente no sabe nada del catálogo concreto.*

### 3.3 `CatalogManager.jsx` (T02, T03, T04, T05)

Orquesta la pantalla:

- **Carga:** `useFetch(() => config.getAll(), [])`. Tres estados: cargando (`DataTable` con `loading`), vacío (`EmptyState` con el botón de crear) y error (`ErrorAlert` con «Reintentar»; un 403 sale como advertencia).
- **Estado local:** `dialog` (`null` = cerrado, `{ editing: null }` = crear, `{ editing: fila }` = editar), `toDelete` y `deleting`.
- **Columna «Acciones»:** la agrega `buildColumns` con dos `IconButton` (editar y eliminar) con `aria-label` y `Tooltip`.
- **Después de cada acción:** `notify(...)` y `reload()`. La lista se vuelve a pedir; no se parchea localmente.
- **Eliminar:** `ConfirmDialog` → `config.remove(...)` dentro de un `try/catch`. Un 409 («en uso», `COP`, tipo con cuentas) se muestra con el `detail` del backend, tal cual.
- **Funciones auxiliares** (`successMessage`, `getNewLabel`, `getDeleteMessage`, `notifyActionError`): existen para respetar la regla de ESLint de complejidad ≤ 10.

**Para explicarlo:** *S15 — `useState` con estado como «foto»; `useFetch` (custom hook + `useEffect` con dependencias). S16 — los POST/PUT/DELETE van en el manejador del evento, nunca en un efecto.*

### 3.4 `CatalogFormDialog.jsx` (T03, T04)

- Un `TextField` por cada `config.fields`; su `name` es el del DTO, así `errors[name]` de `ProblemDetail` cae en su `helperText` sin traducir.
- `useForm(valores iniciales)`: vacíos al crear; los de la fila al editar. El diálogo se **monta solo cuando está abierto**, así cada apertura empieza con un formulario nuevo, sin `useEffect` que lo reinicie.
- Al editar una moneda, `code` aparece deshabilitado y **no se envía** en el `PUT` (el código sale de la ruta).
- `save`: `setSubmitting(true)` → llamada → éxito: `onSaved()`; error: 403 → notificación `warning`; 404 → notificación `error` y se cierra y recarga (`onMissing`); 400 o 409 → `helperText` por campo y `Alert` con el `detail`, el diálogo sigue abierto.

**Para explicarlo:** *S16 — `onSubmit` con `try/catch` y luego recargar. S14 — callbacks de hijo a padre (`onSaved`, `onMissing`, `onClose`).*

---

## 4. Errores y qué se ve

| Acción | Código | Cómo se ve |
|--------|--------|------------|
| Crear / editar | 400 | Mensaje bajo cada campo + `Alert` con el `detail` |
| Crear / editar | 409 | `Alert` en el diálogo (duplicado) |
| Crear / editar / eliminar | 403 | Notificación `warning` |
| Editar / eliminar | 404 | Notificación `error` y recarga |
| Eliminar | 409 | Notificación `error` con el motivo; el registro sigue |
| Cualquiera | 401 | El interceptor lleva a `/login?expired=1` |

---

## 5. Banco de preguntas para la sustentación

1. **¿Por qué un solo `CatalogManager` y no tres componentes?** Las tres pantallas hacen lo mismo; solo cambian la configuración y los textos. Así hay una sola lógica que probar y mantener.
2. **¿Por qué no hay `GET /currencies`?** El backend deja la lectura en `/public/*` (el registro la necesita sin sesión). La escritura vive en rutas aparte solo para ADMIN.
3. **¿Quién impide que un USER cree una moneda?** El backend (403). La UI solo oculta: `ProtectedRoute` manda a `/forbidden` y el menú no muestra «Administración».
4. **¿Por qué no se valida en el cliente?** Para no duplicar reglas: el backend devuelve los mensajes por campo y la interfaz los muestra. Solo se limita la longitud (`maxLength`).
5. **¿Por qué se recarga la lista en vez de modificarla en el estado?** El backend es la fuente de verdad (normaliza mayúsculas y recorta espacios); recargar muestra exactamente lo guardado.
6. **¿Por qué el diálogo se monta solo cuando está abierto?** Para que cada apertura empiece limpia sin usar `useEffect` para reiniciar el formulario (S15: «no todo necesita un efecto»).
7. **¿Por qué `code` no se puede editar?** Es la llave natural de la moneda; el backend lo ignora y el `PUT` toma el código de la ruta.
