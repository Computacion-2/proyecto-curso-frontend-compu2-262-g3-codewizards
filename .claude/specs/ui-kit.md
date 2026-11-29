# Spec: Componentes de tabla, diálogos y formularios (ui-kit)

| Campo | Valor |
|-------|-------|
| Slug | `ui-kit` |
| Responsable | B — Juan José |
| Estado | Implementado |
| Última actualización | 2026-11-29 |
| Fuentes | `.claude/memory/prd.md`, `.claude/memory/architecture.md`, `.claude/memory/conventions.md`, `.claude/specs/front-foundation.md`, `.claude/specs/auth.md`, stubs en `src/components/` y `src/hooks/`, backend `SpringDataWebConfig` y `RestExceptionHandler` |

## 1. Contexto y objetivo

Provee los componentes reutilizables de interacción (`DataTable`, `FormDialog`, `ConfirmDialog`) y los hooks de formulario y espera (`useForm`, `useDebounce`) sobre los que se construyen las pantallas de administración, finanzas, deudas y planes de ahorro. Unifica cómo se listan datos con carga, vacío y paginación del servidor, cómo se envían formularios con errores de `ProblemDetail`, cómo se confirman acciones destructivas y cómo se retrasan cambios en filtros. Cubre los requisitos 1 (componentes reutilizables), 3 (hooks personalizados) y 8 (diseño y retroalimentación visual) del taller.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| Persona usuaria (`USER`, `ADMIN`) | Autenticada según la pantalla que use el kit | Visualiza listados en tablas (con carga, vacío, clic en fila y paginación), diligencia formularios en diálogos viendo errores por campo y confirma o cancela acciones destructivas. |
| Integrantes del equipo (A, B, C) | — | Consumen `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm` y `useDebounce` desde `profile`, `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts` y `savings-plans`. |

*Este feature no define rutas ni reglas propias de autorización; la visibilidad de botones y acciones la decide cada página.*

## 3. Historias de usuario

### HU-01: Listar datos en una tabla reutilizable (`DataTable`)
Como integrante del equipo quiero mostrar colecciones en una tabla con columnas configurables, estados de carga y vacío, clic opcional en fila y paginación del servidor, para reutilizarla en todos los módulos.

**Criterios de aceptación**

- **CA-01** — Dado un arreglo de columnas y filas sin estado de carga, cuando la tabla se renderiza, entonces muestra los encabezados y una fila por elemento usando el campo indicado o el render personalizado de cada columna (por ejemplo montos con `MoneyText`, etiquetas o botones de acción).
- **CA-02** — Dada una tabla con `loading` activo, cuando se renderiza, entonces muestra un `CircularProgress` centrado en el área de la tabla (sin mostrar «no hay registros» mientras carga). *(estado de carga)*
- **CA-03** — Dada una tabla sin carga y con lista vacía, cuando se renderiza, entonces muestra `EmptyState` con el mensaje configurado (`emptyMessage`) o uno por defecto en español. *(estado vacío)*
- **CA-04** — Dada una tabla con acción de clic en fila (`onRowClick`), cuando la persona pasa el cursor sobre una fila ve el resaltado (`hover`) y al hacer clic se ejecuta la acción con la fila seleccionada; sin `onRowClick` las filas no aparentan ser clicables.
- **CA-05** — Dada una tabla con paginación del servidor (página actual 0-indexed, tamaño fijo 20 por defecto y total de registros), cuando la persona cambia de página, entonces solicita la nueva página sin recargar la aplicación; cuando no se pasan datos de paginación (listados sin paginar), no muestra controles de paginación.
- **CA-06** — Dada una colección cuyos registros usan un identificador distinto de `id` (por ejemplo monedas por `code`), cuando se pasa `getRowId`, entonces cada fila conserva una clave única y estable sin advertencias de React (por defecto usa `row.id`).

### HU-02: Capturar datos en un diálogo de formulario (`FormDialog`)
Como persona usuaria quiero crear o editar registros en un diálogo claro que me permita enviar con el botón o con `Enter` y me indique cuando está guardando, para no enviar dos veces por error.

**Criterios de aceptación**

- **CA-07** — Dado un `FormDialog` abierto, cuando se renderiza, entonces muestra el título, un `Alert` de error general arriba del contenido si recibe la prop opcional `error`, los campos recibidos como contenido y las acciones «Cancelar» y el botón de envío (etiqueta «Guardar» por defecto o configurable).
- **CA-08** — Dado el foco dentro de un campo del formulario, cuando la persona pulsa `Enter` o hace clic en el botón de envío, entonces se dispara `onSubmit` sin validación nativa del navegador ni recarga de la página.
- **CA-09** — Dado que el formulario se está enviando (`submitting`), cuando se espera respuesta del API, entonces el botón principal muestra spinner y queda deshabilitado (`LoadingButton`), el botón «Cancelar» queda deshabilitado, se bloquea el cierre por clic fuera o `Esc`, y no se dispara un segundo envío. *(carga)*
- **CA-10** — Dado que `submitting` es falso y la persona pulsa «Cancelar», hace clic fuera del diálogo o presiona `Esc`, entonces se ejecuta `onClose` sin enviar el formulario.

### HU-03: Confirmar acciones destructivas o irreversibles (`ConfirmDialog`)
Como persona usuaria quiero confirmar explícitamente acciones destructivas o irreversibles (eliminar, cerrar plan, retirar aporte, confirmar movimiento) en un diálogo de advertencia para evitar cambios accidentales.

**Criterios de aceptación**

- **CA-11** — Dado un `ConfirmDialog` abierto, cuando se renderiza, entonces muestra el título, el mensaje explicativo y los botones «Cancelar» y de confirmación (etiqueta «Confirmar» por defecto o configurable).
- **CA-12** — Dado un `ConfirmDialog`, cuando se muestra el botón de confirmación, entonces usa `confirmColor` (`'error'` por defecto, configurable si otra acción lo requiere) y responde al hover/foco del tema.
- **CA-13** — Dado que la acción confirmada está en curso (`loading`), cuando se espera respuesta del backend, entonces el botón de confirmación muestra spinner y queda deshabilitado (`LoadingButton`), «Cancelar» queda deshabilitado y el diálogo no se cierra por clic fuera ni `Esc`. *(carga)*
- **CA-14** — Dado que `loading` es falso, cuando la persona pulsa «Cancelar», entonces se ejecuta `onCancel` sin ejecutar la acción destructiva.

### HU-04: Gestionar estado y errores por campo en formularios (`useForm`)
Como integrante del equipo quiero un hook `useForm` que administre valores controlados, limpieza de errores al escribir, reinicio y errores por campo de `ProblemDetail.errors`, para no repetir esa lógica en cada diálogo o pantalla.

**Criterios de aceptación**

- **CA-15** — Dado un formulario inicializado con `useForm(initialValues)`, cuando el usuario cambia un campo con `handleChange`, entonces se actualiza su valor por `name` y se limpia el error previo de ese mismo campo sin afectar los demás.
- **CA-16** — Dado un error `400` con `errors` de `ProblemDetail` (`getFieldErrors(error)`), cuando se llama a `setFieldErrors`, entonces cada mensaje queda disponible en `errors[campo]` para mostrarse en el `helperText` del campo correspondiente. *(error 400)*
- **CA-17** — Dado un diálogo reutilizado entre «Crear» y «Editar», cuando se llama a `reset(nuevosValores)` o `reset()`, entonces los valores cambian a los indicados (o a los iniciales) y los errores de campos previos quedan limpios.
- **CA-18** — Dado un evento de envío de formulario conectado a `handleSubmit(onSubmit)`, cuando se dispara `onSubmit` del `<form>`, entonces se previene el envío HTML por defecto y se invoca `onSubmit(values)` sin imponer validaciones acopladas dentro del hook.

### HU-05: Retrasar cambios en filtros (`useDebounce`)
Como persona usuaria quiero que los filtros no disparen peticiones en cada pulsación de tecla o cambio inmediato, para que el listado de movimientos responda de forma fluida y sin parpadeos.

**Criterios de aceptación**

- **CA-19** — Dado un valor que cambia varias veces seguidas antes de cumplirse el tiempo de espera (`400 ms` por defecto), cuando se usa `useDebounce`, entonces el valor devuelto solo se actualiza una vez transcurrido ese tiempo tras el último cambio.
- **CA-20** — Dado que el componente se desmonta o el valor vuelve a cambiar antes de cumplirse el tiempo, cuando ocurre la limpieza, entonces se cancela el temporizador anterior sin generar actualizaciones sobre un componente desmontado.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | `DataTable`, `FormDialog` y `ConfirmDialog` son presentacionales: no importan servicios, Axios ni `useAuth`; todo dato y callback entra por props. | `conventions.md`; `front-foundation` RN-12 |
| RN-02 | `DataTable` reutiliza `EmptyState` cuando no hay datos y no está cargando; `FormDialog` y `ConfirmDialog` reutilizan `LoadingButton` para los envíos y confirmaciones. | `front-foundation` §7, `conventions.md` |
| RN-03 | La paginación de `DataTable` sigue el contrato de Spring (`Page` serializada con `VIA_DTO`): índice base `0`, `size` por defecto `20` y máximo `100`. | `architecture.md`, backend `SpringDataWebConfig` |
| RN-04 | Todo color, espaciado y estado visual (`hover`, foco, `disabled`, `loading`) sale del tema MUI (`theme.js`); no se usan colores hex/`rgb()` sueltos ni atributo `style`. | `conventions.md` |
| RN-05 | Los formularios que usen `useForm` mantienen los `name` de campo idénticos a los DTOs del backend para mapear `ProblemDetail.errors` directamente en `helperText`. | `conventions.md`, `architecture.md` |
| RN-06 | Los valores por defecto en props de componentes no usan objetos ni arreglos literales (`= []`, `= {}`) para cumplir `@eslint-react/no-unstable-default-props`. | `conventions.md`, `eslint.config.js` |
| RN-07 | Textos visibles por defecto en español con tildes; código en inglés; JSDoc corto con responsable y props en cada archivo; `npm run lint` con 0 warnings. | `conventions.md` |

## 5. Datos que se muestran

*No aplica a datos propios de negocio: `DataTable` renderiza las columnas y filas recibidas por props desde cada pantalla (cuyos datos vienen de `useFetch` contra los endpoints del backend), y `useForm` expone `errors[campo]` provenientes de `ProblemDetail.errors`.*

## 6. Pantallas y acciones

*Este feature no registra rutas propias ni llama endpoints directamente. Los componentes y hooks se muestran y verifican dentro de las páginas que los consumen:*

| Pieza | Quién la consume | Protección de la ruta consumidora | HU |
|-------|------------------|-----------------------------------|----|
| `DataTable` | `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts`, `savings-plans` | Según módulo (`FINANCE_READ`, `SAVINGS_MANAGE` o `ADMIN`) | HU-01 |
| `FormDialog` | `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts`, `savings-plans` | `FINANCE_WRITE`, `SAVINGS_MANAGE` o `ADMIN` | HU-02 |
| `ConfirmDialog` | `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts`, `savings-plans` | `FINANCE_WRITE`, `SAVINGS_MANAGE` o `ADMIN` | HU-03 |
| `useForm` | `profile`, `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts`, `savings-plans` (y opcionalmente `auth`) | Según pantalla | HU-04 |
| `useDebounce` | `transactions` (filtros de movimientos) y futuras búsquedas | `FINANCE_READ` | HU-05 |

## 7. Dependencias

- **Necesita de `front-foundation`:** `LoadingButton` (`FormDialog`, `ConfirmDialog`), `EmptyState` (`DataTable`), `theme.js` y `getFieldErrors` (`utils/apiError.js`) como referencia del formato `ProblemDetail.errors`.
- **Ofrece a:**
  - Persona A (`profile`, `admin-catalogs`): `useForm`, `DataTable`, `FormDialog`, `ConfirmDialog`.
  - Persona B (`accounts-categories`, `transactions`, `budgets`): todo el kit.
  - Persona C (`debts`, `savings-plans`): `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`.
- **Backend:** contrato de paginación (`SpringDataWebConfig`: `page`, `size`, `totalElements`) y errores de validación (`RestExceptionHandler`: `ProblemDetail.errors`).

## 8. Fuera de alcance

- Servicios HTTP, contextos globales y páginas de negocio (`profile`, `admin-catalogs`, `accounts-categories`, `transactions`, `budgets`, `debts`, `savings-plans`).
- Migrar `LoginPage` y `RegisterPage` a `useForm` dentro de este feature (pertenece a `auth` o a un ajuste posterior de Persona A, salvo que se acuerde).
- Ordenamiento complejo multi-columna dentro de `DataTable` o edición inline en celdas (si un módulo necesita ordenar, la página pasa el selector o headers).
- Librerías externas de formularios o tablas (`react-hook-form`, `@tanstack/react-table`, `zod`).
- Pruebas automatizadas en el frontend (`prd.md`).

## 9. Preguntas abiertas

Ninguna. Resueltas en las Rondas 1 y 2 (C-01 a C-07).

## 10. Clarificaciones

### Ronda 2 — 2026-11-28

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-06 | En `FormDialog`, cómo debe comportarse el cierre al hacer clic fuera o presionar `Esc`. | A) Permitirlo cuando `submitting` es `false` y bloquearlo mientras sea `true` · B) Solo cerrar con botones | A: se permite clic fuera/`Esc` si `submitting` es `false` y se bloquea mientras esté enviando. | CA-09, CA-10 |
| C-07 | En `ConfirmDialog`, si el color del botón de confirmación es configurable o siempre `'error'`. | A) Prop opcional `confirmColor` (defecto `'error'`) · B) Siempre `'error'` | A: prop opcional `confirmColor` con valor por defecto `'error'`. | CA-12 |

**Cambios aplicados a la spec**

- CA-09, CA-10, CA-12 y CA-13 actualizados con el comportamiento de cierre y `confirmColor`.
- §9 sin preguntas abiertas; estado cambiado a `Clarificada`.

**Cambios pendientes fuera de la spec**

- Ninguno.

### Ronda 1 — 2026-11-28

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | En `DataTable`, cómo identificar filas sin campo `id` (ej. monedas por `code`). | A) Prop `getRowId` (defecto `(row) => row.id`) · B) Prop `rowKey` string | A: prop opcional `getRowId` con defecto `(row) => row.id`. | CA-06, §6 |
| C-02 | En `DataTable`, cómo mostrar el estado `loading`. | A) `CircularProgress` centrado · B) Filas `Skeleton` | A: `CircularProgress` centrado dentro del área de la tabla. | CA-02 |
| C-03 | En `DataTable`, qué controles incluir en `TablePagination`. | A) Solo cambio de página con `size` fijo (20 por defecto) · B) Cambio de página + selector de filas por página | A: solo cambio de página (`onPageChange`) con `size` fijo (20 por defecto). | CA-05, RN-03 |
| C-04 | En `FormDialog`, dónde se muestra el `Alert` de error general (`formError`). | A) Cada página dentro de `children` · B) Prop opcional `error` en `FormDialog` | B: prop opcional `error` en `FormDialog` para pintar el `Alert` arriba del contenido. | CA-07, §3 HU-02 |
| C-05 | En `useForm`, qué debe hacer `handleSubmit(onSubmit)`. | A) Solo `preventDefault` + `onSubmit(values)` · B) Aceptar además `validate(values)` opcional | A: solo `preventDefault` y llamada a `onSubmit(values)` (validación local en la página si hace falta). | CA-18, §3 HU-04 |

**Cambios aplicados a la spec**

- CA-02 precisa `CircularProgress` centrado; CA-05 precisa cambio de página con `size` fijo (20 por defecto); CA-06 precisa `getRowId` por defecto `(row) => row.id`.
- CA-07 precisa soporte de error general opcional (`Alert` arriba del formulario en `FormDialog`).
- CA-18 confirma que `handleSubmit(onSubmit)` previene el envío HTML y pasa `values` sin acoplar reglas de validación al hook.
- Preguntas abiertas reducidas a 2 puntos finales en §9.

**Cambios pendientes fuera de la spec**

- Ninguno.
