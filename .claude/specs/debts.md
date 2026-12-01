# Spec: Deudas y abonos (debts)

| Campo | Valor |
|-------|-------|
| Slug | `debts` |
| Responsable | C |
| Estado | Clarificada |
| Última actualización | 2026-11-29 |
| Fuentes | `.claude/memory/prd.md` (backlog), `architecture.md` (rutas, errores, contrato), `conventions.md` (formularios, autorización, diseño, códigos). Backend (`Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards`): `specs/debts.md`, `plan/debts.md` (E1–E11), `specs/review-debts-savings.md` y `plan/review-debts-savings.md` (resumen, RF22); DTOs y mensajes leídos del código (`dto/request/Debt*`, `dto/response/Debt*`, `UpcomingDebtResponse`, `DebtServiceImpl`, `DebtPaymentServiceImpl`); semilla `data.sql`. |

## 1. Contexto y objetivo

La persona usuaria lleva el registro de lo que **debe** (`D`, «Yo debo») y de lo que **le deben** (`A`, «Me deben»), y de los **abonos** que reducen cada deuda. La contraparte es texto libre (no es otra cuenta de la plataforma). El backend calcula el saldo pendiente y cierra la deuda (`C`) cuando llega a cero, o la reabre (`P`) si se corrige un abono.

En el frontend son dos pantallas: **Deudas** (`/debts`: resumen + listado + CRUD) y **Detalle de deuda** (`/debts/:debtId`: datos, saldo y CRUD de abonos). Cubre los requisitos 2 (páginas), 3 (hooks), 6 (servicios con Axios), 7 (rutas protegidas por permiso) y 8 (diseño) de la rúbrica, y usa las piezas de `data-display` y `ui-kit`.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| USER (`laura.perez`, `mateo.rios`) | `FINANCE_READ` + `FINANCE_WRITE` | Ve el resumen, sus deudas, saldos y abonos. Crea, edita y elimina deudas y abonos. Solo ve los suyos. |
| Usuario con solo `FINANCE_READ` | `FINANCE_READ` | Ve todo, pero **no** ve los botones de crear, editar ni eliminar (RN-11). |
| ADMIN (`admin.sistema`) | Todos los permisos | Lo mismo que un USER sobre **sus propias** deudas. Ser ADMIN no le deja ver deudas ajenas (backend `debts` §2). |
| Sin permisos (`sin.permisos`) | — | Al abrir `/debts` o `/debts/:id` va a `/forbidden`. El ítem «Deudas» no aparece en el menú. |

## 3. Historias de usuario

### HU-01: Ver el resumen de mis deudas
Como USER quiero ver cuánto debo, cuánto me deben y qué deudas están vencidas o por vencer, para saber qué tengo que pagar o cobrar primero.

**Criterios de aceptación**

- **CA-01** — Dado que abro `/debts`, cuando carga el resumen (`GET /debts/summary`), entonces veo dos indicadores: «Total que debo» (`totalOwed`, en color `error`) y «Total que me deben» (`totalReceivable`, en `success`), con formato de moneda. Son saldos **pendientes** de deudas abiertas (no los montos originales).
- **CA-02** — Dado que el resumen trae deudas en `overdueDebts` o `upcomingDebts`, cuando se muestra, entonces debajo de los dos indicadores veo una tarjeta «Por vencer» con dos listas cortas: «Vencidas» (vencimiento antes de hoy, marcadas en `error`) y «Próximos 30 días» (marcadas en `warning`). Cada ítem muestra contraparte, chip de tipo («Yo debo» / «Me deben»), fecha de vencimiento y saldo pendiente; al hacer clic en uno, voy a su detalle (C-02).
- **CA-03** — Dado que no tengo deudas abiertas o ninguna vence en los próximos 30 días, cuando carga el resumen, entonces los indicadores muestran «$ 0» si corresponde y cada lista vacía de «Por vencer» muestra «No hay deudas vencidas.» / «No hay deudas por vencer en los próximos 30 días.».
- **CA-04** — Dado que el resumen está cargando, entonces los indicadores muestran `Skeleton` del mismo tamaño. *(estado)*
- **CA-05** — Dado que el resumen falla al cargar, entonces veo `ErrorAlert` con «Reintentar» (403 como `warning` y sin «Reintentar»), sin tapar el listado. *(error)*

### HU-02: Ver el listado de mis deudas
Como USER quiero ver todas mis deudas en una tabla, para tener a la vista con quién y cuánto.

**Criterios de aceptación**

- **CA-06** — Dado que tengo deudas, cuando carga el listado (`GET /debts`), entonces veo una fila por deuda con: contraparte, tipo (chip «Yo debo» rojo / «Me deben» verde), monto total (en el color del tipo), fecha de origen, fecha de vencimiento y estado (chip «Pendiente» / «Cerrada»). Los códigos nunca se ven crudos (`D`, `P`). El listado **no** muestra el saldo pendiente: ese dato está en el detalle y, para las deudas que vencen pronto, en «Por vencer» (C-01).
- **CA-07** — Dada una fila, cuando hago clic en ella, entonces navego a `/debts/{id}`. Las filas no tienen botones de editar ni eliminar (C-03).
- **CA-43** — Dados los filtros «Tipo» (Todas / Yo debo / Me deben) y «Estado» (Todas / Pendiente / Cerrada) arriba de la tabla, cuando elijo un valor, entonces la tabla muestra solo las deudas que cumplen ambos filtros, sin volver a llamar al API; ambos arrancan en «Todas» (C-06).
- **CA-44** — Dado que tengo deudas pero ninguna cumple los filtros, entonces la tabla muestra «No hay deudas con estos filtros.» (distinto del `EmptyState` de CA-08, que es para cuando no hay ninguna deuda). *(estado)*
- **CA-08** — Dado que no tengo deudas, cuando carga, entonces veo `EmptyState` «Aún no tienes deudas registradas» con el botón «Nueva deuda» (si tengo `FINANCE_WRITE`). *(estado)*
- **CA-09** — Dado que el listado está cargando, entonces la tabla muestra su estado de carga; si falla, `ErrorAlert` con «Reintentar». *(estado / error)*
- **CA-10** — Dado `laura.perez` con la base semilla, cuando abre `/debts`, entonces ve la deuda con «Carlos Ruiz», «Yo debo», «$ 80.000», vencimiento «15 de oct de 2026», «Pendiente», y **no** ve la de `mateo.rios` («Andrés López»).

### HU-03: Crear una deuda
Como USER con `FINANCE_WRITE` quiero registrar una deuda nueva, para empezar a llevar su control.

**Criterios de aceptación**

- **CA-11** — Dado que pulso «Nueva deuda» en el encabezado, cuando se abre el diálogo, entonces veo los campos: contraparte, tipo (`Yo debo` / `Me deben`), monto total, fecha de origen (por defecto hoy en Bogotá), fecha de vencimiento y descripción (opcional). El selector del vencimiento no deja elegir días anteriores al origen (C-04).
- **CA-12** — Dados datos válidos, cuando pulso «Guardar», entonces el botón muestra carga y bloquea el formulario; al recibir 201 se cierra el diálogo, aparece «Deuda creada.» y la deuda nueva aparece en el listado con estado «Pendiente» y el resumen se actualiza.
- **CA-13** — Dado un campo inválido (contraparte vacía o de más de 150 caracteres, monto cero o negativo o con más de 2 decimales, fecha vacía, descripción de más de 255), cuando el API responde 400 con `errors`, entonces cada mensaje del backend aparece bajo su campo («La contraparte es obligatoria.», «El monto debe ser mayor que cero.», «La fecha es obligatoria.»…) y el `detail` en un `Alert` arriba; el diálogo sigue abierto con lo escrito. *(error)*
- **CA-14** — Dado un vencimiento anterior al origen, cuando guardo, entonces veo en el `Alert` del formulario «Las fechas son obligatorias y el vencimiento no puede ser anterior al origen.» (400 sin `errors`). Fechas iguales son válidas. *(error)*

### HU-04: Editar una deuda
Como USER con `FINANCE_WRITE` quiero corregir los datos de una deuda, para arreglar errores o cambiar el monto acordado.

**Criterios de aceptación**

- **CA-15** — Dada una deuda, cuando pulso «Editar» en el encabezado de su detalle (C-03), entonces se abre el mismo formulario con sus datos cargados; al guardar con éxito (200) veo «Deuda actualizada.» y los datos y el saldo se recargan.
- **CA-16** — Dada una deuda con 60.000 abonados, cuando bajo el total por debajo de lo abonado, entonces veo el `detail` del 400 en el formulario y la deuda no cambia. Si lo subo, el estado pasa a «Pendiente»; si lo igualo a lo abonado, a «Cerrada» (lo decide el backend, la pantalla lo refleja tras recargar). *(error / RN-04)*
- **CA-17** — Dado que muevo la fecha de origen después de un abono existente, cuando guardo, entonces veo «El origen no puede ser posterior a un abono existente.» en el formulario. *(error)*
- **CA-18** — Dada una deuda que ya no existe o es ajena, cuando guardo, entonces recibo 404: notificación `error` y vuelvo a cargar los datos. *(error)*

### HU-05: Eliminar una deuda
Como USER con `FINANCE_WRITE` quiero eliminar una deuda que registré por error, para no ensuciar mi listado.

**Criterios de aceptación**

- **CA-19** — Dado que pulso «Eliminar» en el encabezado del detalle (C-03), cuando aparece `ConfirmDialog` («¿Eliminar la deuda con <contraparte>?») y confirmo, entonces el botón muestra carga; con 204 veo «Deuda eliminada.» y vuelvo a `/debts`, donde ya no aparece.
- **CA-20** — Dada una deuda con abonos, cuando confirmo eliminarla, entonces el API responde 409 y veo la notificación `error` «No se puede eliminar una deuda que tiene abonos.»; la deuda sigue ahí. *(error)*
- **CA-21** — Dado que cancelo el `ConfirmDialog`, entonces no se llama al API y no cambia nada.

### HU-06: Ver el detalle y el saldo de una deuda
Como USER quiero abrir una deuda y ver cuánto llevo abonado y cuánto falta, para saber en qué va.

**Criterios de aceptación**

- **CA-22** — Dado que abro `/debts/{id}`, cuando cargan los datos (`GET /debts/{id}`) y el saldo (`GET /debts/{id}/balance`), entonces veo un encabezado con la contraparte y el botón «Volver» a `/debts`; los datos de la deuda (tipo, estado, fechas, descripción) y tres indicadores: «Monto total» (`totalAmount`), «Abonado» (`paidAmount`) y «Pendiente» (`pendingAmount`).
- **CA-23** — Dado `laura.perez` en la deuda semilla con Carlos Ruiz, cuando abre su detalle, entonces ve total «$ 80.000», abonado «$ 30.000», pendiente «$ 50.000» y estado «Pendiente».
- **CA-24** — Dada una deuda cerrada, cuando se muestra, entonces el pendiente es «$ 0» y el estado «Cerrada».
- **CA-25** — Dado un id inexistente o de otro usuario (por ejemplo, `mateo.rios` abriendo la deuda de Laura), cuando carga, entonces veo `EmptyState` «No encontramos este recurso» con el botón «Volver a deudas». *(error 404)*
- **CA-26** — Dado que carga o falla por otro motivo, entonces se ven `Skeleton` o `ErrorAlert` con «Reintentar». *(estado / error)*

### HU-07: Ver los abonos de una deuda
Como USER quiero ver los abonos que he hecho a una deuda, para revisar el historial de pagos.

**Criterios de aceptación**

- **CA-27** — Dado el detalle de una deuda, cuando cargan los abonos (`GET /debts/{debtId}/payments`), entonces veo una tabla con fecha y monto de cada abono.
- **CA-28** — Dada una deuda sin abonos, entonces veo `EmptyState` «Aún no hay abonos» con el botón «Registrar abono» (si tengo `FINANCE_WRITE` y la deuda está «Pendiente»). *(estado)*

### HU-08: Registrar un abono
Como USER con `FINANCE_WRITE` quiero registrar un abono, para reducir el saldo y que la deuda se cierre cuando la pague completa.

**Criterios de aceptación**

- **CA-29** — Dado una deuda pendiente, cuando pulso «Registrar abono», entonces se abre un diálogo con monto y fecha (por defecto hoy en Bogotá). El selector de fecha solo deja elegir entre el origen de la deuda y hoy (C-04); lo mismo al editar un abono.
- **CA-30** — Dado un abono válido menor al pendiente, cuando guardo, entonces con 201 veo «Abono registrado.», el abono aparece en la tabla y el saldo se actualiza (pendiente menor, estado «Pendiente»).
- **CA-31** — Dado un abono igual al pendiente, cuando guardo, entonces el pendiente queda en «$ 0» y el estado cambia a «Cerrada» (RF21).
- **CA-32** — Dado un abono mayor al pendiente, cuando guardo, entonces veo «El abono no puede superar el saldo pendiente de la deuda.» en el formulario y nada cambia. *(error)*
- **CA-33** — Dada una fecha anterior al origen o posterior a hoy, cuando guardo, entonces veo «La fecha del abono debe estar entre el origen de la deuda y hoy.» en el formulario (puede pasar si la fecha se escribe a mano; el backend sigue validando). *(error)*
- **CA-34** — Dado un monto cero, negativo o con más de 2 decimales, o la fecha vacía, entonces el mensaje del backend aparece bajo su campo. *(error)*
- **CA-35** — Dada una deuda «Cerrada», entonces no se ve el botón «Registrar abono» (no queda saldo que abonar; el backend lo rechazaría como sobrepago).

### HU-09: Corregir o eliminar un abono
Como USER con `FINANCE_WRITE` quiero editar o borrar un abono mal registrado, para que el saldo sea correcto.

**Criterios de aceptación**

- **CA-36** — Dado un abono, cuando pulso «Editar» en su fila, entonces se abre el diálogo con su monto y fecha; con 200 veo «Abono actualizado.» y se recargan los abonos y el saldo.
- **CA-37** — Dada una deuda cerrada de 100.000 con un abono de 100.000, cuando bajo el abono a 80.000, entonces el pendiente pasa a «$ 20.000» y el estado vuelve a «Pendiente» (reapertura, backend C-01).
- **CA-38** — Dado que pulso «Eliminar» en un abono y confirmo en `ConfirmDialog`, entonces con 204 veo «Abono eliminado.» y se recargan abonos y saldo (si la deuda estaba cerrada, vuelve a «Pendiente»).
- **CA-39** — Dada una corrección que haría el abonado mayor que el total, entonces veo el `detail` del 400 en el formulario y nada cambia. *(error)*

### HU-10: Acceso protegido
Como integrante del equipo quiero que las pantallas de deudas respeten la sesión y los permisos, para cumplir los requisitos 6 y 7.

**Criterios de aceptación**

- **CA-40** — Dado `sin.permisos`, cuando abre `/debts` o `/debts/1`, entonces va a `/forbidden`, y «Deudas» no aparece en su menú.
- **CA-41** — Dado un usuario sin `FINANCE_WRITE`, entonces no ve «Nueva deuda», «Editar», «Eliminar» ni «Registrar abono». Si de todos modos una acción responde 403, ve la notificación `warning` con el `detail` o «No tienes permiso para realizar esta acción.».
- **CA-42** — Dado que el token vence mientras está en estas pantallas, cuando hace cualquier petición, entonces el interceptor lo lleva a `/login?expired=1` (no lo maneja la página).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Solo se ven y modifican deudas y abonos propios; uno ajeno se comporta como inexistente (404). La interfaz no envía dueño ni `accessAccountId`. | backend `debts` RN-01; `architecture.md` → Contrato |
| RN-02 | Tipo `D` «Yo debo» (`error`) / `A` «Me deben» (`success`); estado `P` «Pendiente» (`warning`) / `C` «Cerrada» (`success`). Siempre traducidos con `domainCodes`. | backend `debts` RN-02; `conventions.md` → Códigos |
| RN-03 | El saldo (abonado y pendiente) lo calcula el backend; la interfaz no lo calcula ni lo guarda: lo pide a `balance` o `summary` y lo recarga después de cada cambio. | backend `debts` RN-03, RN-04, §5 |
| RN-04 | El estado `P`/`C` lo decide el backend (cierre automático al llegar a cero, reapertura al corregir). El formulario de deuda **no** tiene campo de estado. | backend `debts` RN-05, RN-08, RN-09; RF21 |
| RN-05 | No se puede abonar más que el pendiente, ni bajar el total por debajo de lo abonado; la interfaz muestra el `detail` del 400. | backend `debts` RN-04, RN-09 |
| RN-06 | Una deuda con abonos no se elimina (409); se muestra el `detail`. | backend `debts` RN-06 |
| RN-07 | Fechas: vencimiento ≥ origen; abono entre origen y hoy (Bogotá), ambos incluidos. «Hoy» se calcula con `todayInBogota()`. | backend `debts` RN-10; `conventions.md` → Fechas |
| RN-08 | El body lleva exactamente los campos del DTO: deuda `{ counterparty, type, totalAmount, originDate, dueDate, description }`; abono `{ amount, date }`. | backend `plan/debts.md` §3; `conventions.md` → Servicios |
| RN-09 | Validación en el cliente solo de lo obvio (obligatorio, monto positivo), con el **mismo mensaje** del backend; la que cuenta es la del servidor. | `conventions.md` → Formularios |
| RN-10 | Eliminar deuda y eliminar abono pasan por `ConfirmDialog`. | `conventions.md` → Formularios |
| RN-11 | Los botones de escritura solo se muestran con `FINANCE_WRITE`; se ocultan, no se deshabilitan. | `conventions.md` → Autorización |
| RN-12 | Montos con `MoneyText`/`formatMoney` en la moneda que pase la página (`COP` por defecto) y fechas con `formatDate`. | `data-display` C-01, C-03 |
| RN-13 | Vencidas = vencimiento antes de hoy; próximas = de hoy a hoy + 30 días inclusive; solo deudas abiertas. Lo calcula el backend en `summary`. | backend `review-debts-savings` RN-02 |
| RN-14 | Los filtros de tipo y estado se aplican en el cliente sobre el arreglo ya cargado; no se piden datos de nuevo ni se inventan parámetros para `GET /debts`. | C-06; backend `plan/debts.md` E1 (sin parámetros) |
| RN-15 | Los selectores de fecha limitan lo que el backend acepta: vencimiento `min` = origen; abono `min` = origen de la deuda y `max` = hoy en Bogotá. Es solo una ayuda: el backend valida igual. | C-04; backend `debts` RN-10 |
| RN-16 | Editar y eliminar una deuda solo desde su detalle; el clic en una fila del listado siempre navega. | C-03 |

## 5. Datos que se muestran

| Dato | Origen (endpoint y campo) | Formato | HU |
|------|---------------------------|---------|----|
| Total que debo | `GET /debts/summary` → `totalOwed` | `MoneyText` en `error` | HU-01 |
| Total que me deben | `GET /debts/summary` → `totalReceivable` | `MoneyText` en `success` | HU-01 |
| Vencidas / próximas | `summary` → `overdueDebts[]`, `upcomingDebts[]`: `{ debtId, counterparty, type, dueDate, pendingAmount }` | Contraparte, chip de tipo, `formatDate`, `MoneyText` | HU-01 |
| Deudas | `GET /debts` → `[{ id, counterparty, type, totalAmount, originDate, dueDate, description, status }]` | Chips de tipo y estado, `MoneyText`, `formatDate` | HU-02 |
| Deuda | `GET /debts/{id}` → mismo objeto | Igual | HU-06 |
| Saldo | `GET /debts/{id}/balance` → `{ debtId, totalAmount, paidAmount, pendingAmount, status }` | Tres `StatCard` con `MoneyText` | HU-06 |
| Abonos | `GET /debts/{debtId}/payments` → `[{ id, debtId, amount, date }]` | `formatDate`, `MoneyText` | HU-07 |

## 6. Pantallas y acciones

Las rutas ya existen en `router.jsx` dentro del bloque `FINANCE_READ` (`architecture.md` → Rutas).

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| Resumen | `/debts` | `FINANCE_READ` | `GET /debts/summary` (review-debts-savings) | HU-01 |
| Listado | `/debts` | `FINANCE_READ` | E1 `GET /debts` | HU-02 |
| Crear deuda | (diálogo en `/debts`) | `FINANCE_WRITE` | E3 `POST /debts` | HU-03 |
| Filtrar por tipo y estado | `/debts` (en el cliente) | `FINANCE_READ` | — (sobre la respuesta de E1) | HU-02 |
| Editar deuda | (diálogo en el detalle) | `FINANCE_WRITE` | E4 `PUT /debts/{id}` | HU-04 |
| Eliminar deuda | (confirmación en el detalle) | `FINANCE_WRITE` | E5 `DELETE /debts/{id}` | HU-05 |
| Detalle | `/debts/:debtId` | `FINANCE_READ` | E2 `GET /debts/{id}` | HU-06 |
| Saldo | `/debts/:debtId` | `FINANCE_READ` | E6 `GET /debts/{id}/balance` | HU-06 |
| Abonos | `/debts/:debtId` | `FINANCE_READ` | E7 `GET /debts/{debtId}/payments` | HU-07 |
| Registrar abono | (diálogo en el detalle) | `FINANCE_WRITE` | E9 `POST /debts/{debtId}/payments` | HU-08 |
| Editar abono | (diálogo en el detalle) | `FINANCE_WRITE` | E10 `PUT /debts/{debtId}/payments/{id}` | HU-09 |
| Eliminar abono | (confirmación en el detalle) | `FINANCE_WRITE` | E11 `DELETE /debts/{debtId}/payments/{id}` | HU-09 |

E8 (`GET /debts/{debtId}/payments/{id}`) no hace falta: el abono a editar ya viene en el listado de E7.

## 7. Dependencias

- **Necesita de:**
  - `auth` / `front-foundation` — `ProtectedRoute`, `hasPermission`, `useNotification`, `apiError` (`getErrorMessage`, `getFieldErrors`), `ErrorAlert`, `EmptyState`, `api` (ya en `dev`).
  - `data-display` — `PageHeader` (con «Volver»), `StatCard`, `MoneyText`, `formatDate`, `todayInBogota`, `DEBT_TYPES`, `DEBT_STATUSES`, `useFetch` (rama `feature/front-data-display`, sin PR todavía).
  - `ui-kit` — `DataTable` (clic en fila, carga, vacío), `FormDialog` (envío con carga), `ConfirmDialog` (carga), `useForm` (`setFieldErrors`, `reset`). **En `dev` son stubs**; se usa la versión completa de `origin/feature/front-ui-kit` (Juan José), fusionada en la rama de este feature (C-05).
- **Rama:** `feature/front-debts` sale de `feature/front-data-display` y se le fusiona `origin/feature/front-ui-kit` (C-05). Cuando ambas lleguen a `dev`, la PR de deudas solo mostrará lo propio.
- **Ofrece a:** `dashboard-reports` — `debtService.getSummary` si el inicio quiere mostrar deudas.
- **Backend:** `debts` (E1–E11) y `review-debts-savings` (`GET /debts/summary`). Ambos implementados; no requiere cambios.

## 8. Fuera de alcance

- Cobros, recordatorios o notificaciones a la contraparte, intereses (backend `debts` §8).
- Relacionar abonos con cuentas o movimientos: el modelo no lo tiene; un abono no cambia el saldo de las cuentas.
- Paginación y filtros del lado del servidor: `GET /debts` devuelve un arreglo sin parámetros (los filtros de C-06 son del cliente).
- Saldo pendiente por fila en el listado (C-01) y cambios al backend para obtenerlo.
- Moneda por usuario: se usa `COP` hasta que `profile` exponga la preferencia (`data-display` C-01).
- Reportes con deudas: son de `dashboard-reports`.

## 9. Preguntas abiertas

Ninguna. Resueltas en la Ronda 1 (C-01 a C-06).

## 10. Clarificaciones

### Ronda 1 — 2026-11-29

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿El listado muestra el saldo pendiente de cada deuda? (P-01) | A) Total y estado; pendiente en detalle y «Por vencer» · B) `GET /debts/{id}/balance` por fila · C) Pedir `pendingAmount` al backend | A: una sola petición al cargar, sin cambios al backend; el pendiente se ve donde el API lo da. | CA-06, §8 |
| C-02 | ¿Cómo se muestra el resumen? (P-02) | A) 2 `StatCard` + tarjeta «Por vencer» con vencidas y próximas · B) 4 `StatCard` con cantidades · C) Solo 2 totales | A: usa todo lo que da `/debts/summary` (RF22) y cada ítem lleva al detalle. | CA-02, CA-03 |
| C-03 | ¿Dónde van «Editar» y «Eliminar» de una deuda? (P-03) | A) Solo en el detalle · B) En cada fila y en el detalle | A: tabla limpia (clic = ver), menos lógica duplicada. | CA-07, CA-15, CA-19, RN-16, §6 |
| C-04 | ¿El selector de fecha limita los valores? (P-04) | A) Sí, `min`/`max` · B) Fechas libres | A: abono entre origen y hoy, vencimiento ≥ origen; el backend sigue validando. | CA-11, CA-29, CA-33, RN-15 |
| C-05 | ¿De qué rama sale `feature/front-debts`? (P-05) | A) Esperar a `dev` · B) Desde `feature/front-data-display` + fusionar `origin/feature/front-ui-kit` · C) Usar los stubs | B: permite empezar ya con todas las piezas; se verificó que `DataTable` (`loading`, `emptyMessage`, `onRowClick`), `FormDialog` (`submitting`, `error`), `ConfirmDialog` (`loading`) y `useForm` existen en esa rama. | §7 |
| C-06 | ¿Filtros en el listado? (P-06) | A) Sin filtros · B) Tipo y estado en el cliente | B: dos selectores que filtran el arreglo cargado, sin pedir de nuevo al API. | HU-02, CA-43, CA-44, RN-14, §6 |

**Cambios aplicados a la spec**

- CA-02 y CA-03: tarjeta «Por vencer» con dos listas y sus mensajes de vacío.
- CA-06 y CA-07: sin saldo pendiente ni botones en las filas.
- CA-43 y CA-44 (nuevos, en HU-02): filtros de tipo y estado y su estado vacío.
- CA-11, CA-29 y CA-33: límites `min`/`max` en los selectores de fecha.
- CA-15 y CA-19: editar y eliminar desde el encabezado del detalle; tras eliminar se vuelve a `/debts`.
- RN-14, RN-15 y RN-16 nuevas.
- §6: acción de filtro; editar y eliminar en el detalle. §7: rama y origen de `ui-kit`. §8: saldo por fila fuera de alcance.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` → Git dice «Ramas `feature/front-<slug>` desde `dev`». C-05 es una excepción para este feature mientras `data-display` y `ui-kit` no estén en `dev`; conviene anotarla allí.
- `AGENTS.md` y `architecture.md` citan el backend en `../finanzas-personales`; en esta máquina está en `Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards`. Se puede anotar como nota local o dejarlo así, si en los equipos de los demás sí está en esa ruta.
