# Plan: Deudas y abonos (debts)

| Campo | Valor |
|-------|-------|
| Slug | `debts` |
| Spec | [`specs/debts.md`](../specs/debts.md) |
| Responsable | C |
| Rama | `feature/front-debts`, desde `feature/front-data-display` + merge de `origin/feature/front-ui-kit` (C-05) |
| Estado | Aprobado |
| Última actualización | 2026-11-29 |

## 1. Resumen y trazabilidad

Se completan `services/debtService.js` y las dos páginas stub (`DebtsPage`, `DebtDetailPage`), que **ya tienen sus rutas y su ítem de menú**. No se crean componentes reutilizables nuevos: todo se arma con `data-display` (`PageHeader`, `StatCard`, `MoneyText`, `format`, `domainCodes`, `useFetch`), `ui-kit` (`DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`) y `front-foundation` (`EmptyState`, `ErrorAlert`, `useNotification`, `hasPermission`). Para respetar los límites de ESLint (120 líneas por función, 250 por archivo), cada página se divide en componentes propios en `pages/debts/components/`.

| HU | Página | Componentes | Endpoints |
|----|--------|-------------|-----------|
| HU-01 Resumen | `DebtsPage` | `DebtSummary` → `StatCard` ×2, `UpcomingDebtList` ×2 | `GET /debts/summary` |
| HU-02 Listado + filtros | `DebtsPage` | `DebtFilters`, `DataTable`, `EmptyState` | E1 |
| HU-03 Crear deuda | `DebtsPage` | `DebtFormDialog` (`FormDialog` + `useForm`) | E3 |
| HU-04 Editar deuda | `DebtDetailPage` | `DebtFormDialog` | E4 |
| HU-05 Eliminar deuda | `DebtDetailPage` | `ConfirmDialog` | E5 |
| HU-06 Detalle y saldo | `DebtDetailPage` | `PageHeader` (`backTo`), `DebtInfoCard`, `DebtBalanceCards` → `StatCard` ×3 | E2, E6 |
| HU-07 Ver abonos | `DebtDetailPage` | `DebtPaymentsSection` → `DataTable` | E7 |
| HU-08 Registrar abono | `DebtDetailPage` | `DebtPaymentFormDialog` | E9 |
| HU-09 Corregir/eliminar abono | `DebtDetailPage` | `DebtPaymentFormDialog`, `ConfirmDialog` | E10, E11 |
| HU-10 Acceso | — | `ProtectedRoute` (ya existe), `hasPermission` | — |

## 2. Rutas y navegación

Ya registradas; **no se cambian** (`architecture.md` → Rutas).

| Ruta | Página | Wrapper | Ítem de menú (`navItems.js`) |
|------|--------|---------|------------------------------|
| `/debts` | `pages/debts/DebtsPage.jsx` | `<ProtectedRoute permissions={[FINANCE_READ]} />` (bloque Finanzas) | «Deudas», `CreditCardIcon`, `permission: FINANCE_READ` (ya existe) |
| `/debts/:debtId` | `pages/debts/DebtDetailPage.jsx` | el mismo bloque | ninguno (se llega desde el listado o «Por vencer») |

Navegación: fila del listado o ítem de «Por vencer» → `navigate(`/debts/${id}`)`. Detalle → «Volver» (`PageHeader backTo="/debts"`). Tras eliminar la deuda → `navigate('/debts')`.

## 3. Endpoints consumidos

Base: `VITE_API_URL`. Contrato: backend `plan/debts.md` §2–3 y `plan/review-debts-savings.md` §2. Todos pueden responder 401 (lo maneja el interceptor) y 403.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| Resumen | `GET /debts/summary` | — | `{ totalOwed, totalReceivable, overdueDebts: Upcoming[], upcomingDebts: Upcoming[] }`; `Upcoming = { debtId, counterparty, type, dueDate, pendingAmount }` | 200 | 403 |
| E1 | `GET /debts` | — | `DebtResponse[]` = `{ id, counterparty, type, totalAmount, originDate, dueDate, description, status }` | 200 | 403 |
| E2 | `GET /debts/{id}` | — | `DebtResponse` | 200 | 403, 404 |
| E3 | `POST /debts` | `{ counterparty, type, totalAmount, originDate, dueDate, description }` | `DebtResponse` (estado `P`) | 201 | 400 (con `errors` o de fechas), 403 |
| E4 | `PUT /debts/{id}` | igual a E3 | `DebtResponse` | 200 | 400 (total < abonado, origen > abono, fechas), 403, 404 |
| E5 | `DELETE /debts/{id}` | — | vacío | 204 | 403, 404, 409 (tiene abonos) |
| E6 | `GET /debts/{id}/balance` | — | `{ debtId, totalAmount, paidAmount, pendingAmount, status }` | 200 | 403, 404 |
| E7 | `GET /debts/{debtId}/payments` | — | `DebtPaymentResponse[]` = `{ id, debtId, amount, date }` | 200 | 403, 404 |
| E9 | `POST /debts/{debtId}/payments` | `{ amount, date }` | `DebtPaymentResponse` | 201 | 400 (sobrepago, fecha fuera de rango, `errors`), 403, 404 |
| E10 | `PUT /debts/{debtId}/payments/{id}` | `{ amount, date }` | `DebtPaymentResponse` | 200 | 400, 403, 404 |
| E11 | `DELETE /debts/{debtId}/payments/{id}` | — | vacío | 204 | 403, 404 |

E8 no se usa (spec §6).

## 4. Servicios (`services/debtService.js`)

Se borra la línea `eslint-disable-next-line no-unused-vars` del stub (`conventions.md` → Calidad). Funciones `async`, exports con nombre, sin `try/catch`, devuelven `res.data`.

| Función | Endpoint | Devuelve |
|---------|----------|----------|
| `getSummary()` | `api.get('/debts/summary')` | resumen |
| `getAll()` | `api.get('/debts')` | `DebtResponse[]` |
| `getById(id)` | `api.get(`/debts/${id}`)` | `DebtResponse` |
| `create(body)` | `api.post('/debts', body)` | `DebtResponse` |
| `update(id, body)` | `api.put(`/debts/${id}`, body)` | `DebtResponse` |
| `remove(id)` | `api.delete(`/debts/${id}`)` | — |
| `getBalance(id)` | `api.get(`/debts/${id}/balance`)` | balance |
| `getPayments(debtId)` | `api.get(`/debts/${debtId}/payments`)` | `DebtPaymentResponse[]` |
| `createPayment(debtId, body)` | `api.post(`/debts/${debtId}/payments`, body)` | `DebtPaymentResponse` |
| `updatePayment(debtId, id, body)` | `api.put(`/debts/${debtId}/payments/${id}`, body)` | `DebtPaymentResponse` |
| `removePayment(debtId, id)` | `api.delete(`/debts/${debtId}/payments/${id}`)` | — |

Las páginas lo importan como `import * as debtService from '../../services/debtService';`.

## 5. Hooks

No se crean hooks nuevos: la lógica con estado no se repite fuera de este feature.

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useFetch` | existente (`data-display`) | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | resumen, listado, deuda, saldo, abonos |
| `useForm` | existente (`ui-kit`) | `useForm(initialValues)` → `{ values, errors, handleChange, setFieldErrors, reset, handleSubmit }` | formularios de deuda y abono |
| `useState` | React | — | filtros, diálogos abiertos, elemento seleccionado, `submitting`, `formError` |
| `useParams`, `useNavigate` | `react-router` | — | `debtId` del detalle; navegación |
| `useAuth` | existente | `{ user }` | `canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE)` |
| `useNotification` | existente | `{ notify }` | mensajes de éxito y error de las acciones |

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| `PageHeader` | listado: `title="Deudas"`, `subtitle`, `actions` (botón «Nueva deuda» si `canWrite`). Detalle: `title={debt.counterparty}`, `backTo="/debts"`, `actions` («Editar», «Eliminar» si `canWrite`) |
| `StatCard` | `label`, `value={<MoneyText … />}`, `icon`, `color`, `loading` |
| `MoneyText` | `value`, `type` (`D`/`A`) cuando el color depende del tipo |
| `DataTable` | `columns`, `rows`, `loading`, `emptyMessage`, `onRowClick` (solo el listado de deudas) |
| `FormDialog` | `open`, `title`, `onClose`, `onSubmit={handleSubmit(save)}`, `submitting`, `error` |
| `ConfirmDialog` | `open`, `title`, `message`, `onConfirm`, `onCancel`, `loading`, `confirmLabel="Eliminar"` |
| `EmptyState` | `message`, `action` |
| `ErrorAlert` | `error`, `onRetry={reload}` |

**Nuevos, propios de la página** (`pages/debts/components/`). No van a `components/` porque solo los usa este feature (`conventions.md` → Componentes).

| Componente | Props | Qué hace |
|------------|-------|----------|
| `DebtSummary.jsx` | `summary`, `loading`, `error`, `onRetry`, `onSelect(debtId)` | Dos `StatCard` («Total que debo» `error`, «Total que me deben» `success`) y una `Card` «Por vencer» con dos `UpcomingDebtList`. Con error: `ErrorAlert`. |
| `UpcomingDebtList.jsx` | `title`, `debts`, `color` (`error`/`warning`), `emptyMessage`, `onSelect` | `List` de `ListItemButton`: contraparte, `Chip` del tipo, «Vence el …» y `MoneyText` del pendiente. Se usa dos veces (vencidas y próximas). |
| `DebtFilters.jsx` | `filters` (`{ type, status }`), `onChange` | Dos `TextField select` («Tipo», «Estado») con «Todas» (`''`) y las opciones de `DEBT_TYPES` / `DEBT_STATUSES`. |
| `DebtFormDialog.jsx` | `open`, `debt` (`null` = crear), `onClose`, `onSaved(savedDebt)` | `FormDialog` con los campos de §8. Tiene su `useForm`, `submitting` y `formError`; llama a `create` o `update`. |
| `DebtInfoCard.jsx` | `debt` | `Card` con chips de tipo y estado, origen, vencimiento y descripción («Sin descripción» si viene vacía). |
| `DebtBalanceCards.jsx` | `balance`, `loading` | Tres `StatCard`: «Monto total» (`primary`), «Abonado» (`success`), «Pendiente» (`warning` si > 0, `success` si 0). |
| `DebtPaymentsSection.jsx` | `debt`, `canWrite`, `onChanged()` | Carga los abonos con `useFetch`. Muestra el título «Abonos» con el botón «Registrar abono» (si `canWrite` y `debt.status === 'P'`), la `DataTable` (fecha, monto, acciones), `DebtPaymentFormDialog` y el `ConfirmDialog` de eliminar. Después de cada cambio hace su `reload()` y llama a `onChanged()`. |
| `DebtPaymentFormDialog.jsx` | `open`, `debt`, `payment` (`null` = crear), `onClose`, `onSaved()` | `FormDialog` con monto y fecha; llama a `createPayment` o `updatePayment`. |

Decisión: los diálogos de formulario son dueños de su `useForm` y de la llamada al servicio (ver §13).

## 7. Estado y flujo de datos

| Página / componente | Carga (`useFetch`) y dependencias | Estado local | Después de cada acción |
|---------------------|-----------------------------------|--------------|------------------------|
| `DebtsPage` | `debtService.getSummary()`, `[]` · `debtService.getAll()`, `[]` | `filters` (`{ type: '', status: '' }`), `createOpen` | Crear → cerrar diálogo, «Deuda creada.», `reloadSummary()` y `reloadDebts()`. Filtro → solo cambia `filters`; las filas se calculan con `debts.filter(...)` (RN-14). |
| `DebtDetailPage` | `debtService.getById(debtId)`, `[debtId]` · `debtService.getBalance(debtId)`, `[debtId]` | `editOpen`, `deleteOpen`, `deleting` | Editar → «Deuda actualizada.», `reloadDebt()` + `reloadBalance()`. Eliminar → «Deuda eliminada.» y `navigate('/debts')`; con 409, notificación `error` y se cierra la confirmación. Cambio de abonos (`onChanged`) → `reloadDebt()` + `reloadBalance()` (el estado `P`/`C` puede cambiar). |
| `DebtPaymentsSection` | `debtService.getPayments(debt.id)`, `[debt.id]` | `formOpen`, `selectedPayment`, `toDelete`, `deleting` | Crear, editar o eliminar → cerrar, notificar, `reload()` + `onChanged()`. |

Filas filtradas (en `DebtsPage`):

```js
const rows = (debts ?? []).filter(
  (d) => (!filters.type || d.type === filters.type) && (!filters.status || d.status === filters.status),
);
```

Cuando hay deudas pero el filtro no deja ninguna, `emptyMessage = 'No hay deudas con estos filtros.'` (CA-44). Cuando no hay ninguna deuda, la página muestra `EmptyState` con «Nueva deuda» en lugar de la tabla (CA-08).

## 8. Formularios

Valores como texto en el formulario. Al enviar se arma el body con exactamente los campos del DTO (RN-08). Los montos se envían con `Number(value)` y la descripción vacía como `null`. La validación del cliente es solo de lo obvio y usa el mensaje del backend (RN-09); si falla, `setFieldErrors` y no se llama al API.

**Crear / editar deuda** (`DebtFormDialog`; título «Nueva deuda» / «Editar deuda»)

| Campo (`name`) | Input | Inicial (crear / editar) | Validación del cliente (mensaje del backend) | Opciones / límites |
|----------------|-------|--------------------------|----------------------------------------------|--------------------|
| `counterparty` | `TextField` | `''` / `debt.counterparty` | obligatorio — «La contraparte es obligatoria.» | `inputProps={{ maxLength: 150 }}` |
| `type` | `TextField select` | `'D'` / `debt.type` | — | `DEBT_TYPES`: «Yo debo», «Me deben» |
| `totalAmount` | `TextField type="number"` | `''` / `String(debt.totalAmount)` | > 0 — «El monto debe ser mayor que cero.» | `min: 0, step: '0.01'` |
| `originDate` | `TextField type="date"` | `todayInBogota()` / `debt.originDate` | obligatorio — «La fecha es obligatoria.» | — |
| `dueDate` | `TextField type="date"` | `''` / `debt.dueDate` | obligatorio — «La fecha es obligatoria.» | `min: values.originDate` (C-04) |
| `description` | `TextField multiline` | `''` / `debt.description ?? ''` | — | `maxLength: 255` |

Al abrir, `reset(debt ? toFormValues(debt) : emptyValues())`, porque el inicial depende del día y de la deuda. No hay campo de estado (RN-04).

**Registrar / corregir abono** (`DebtPaymentFormDialog`; título «Registrar abono» / «Editar abono»)

| Campo (`name`) | Input | Inicial (crear / editar) | Validación del cliente | Límites |
|----------------|-------|--------------------------|------------------------|---------|
| `amount` | `TextField type="number"` | `''` / `String(payment.amount)` | > 0 — «El monto debe ser mayor que cero.» | `min: 0, step: '0.01'` |
| `date` | `TextField type="date"` | `todayInBogota()` / `payment.date` | obligatorio — «La fecha es obligatoria.» | `min: debt.originDate`, `max: todayInBogota()` (C-04, RN-15) |

Flujo de envío (los dos diálogos), según `conventions.md` → Errores:

```jsx
setSubmitting(true); setFormError('');
try { const saved = await debtService.create(toBody(values)); notify('Deuda creada.', 'success'); onSaved(saved); }
catch (error) { setFieldErrors(getFieldErrors(error)); setFormError(getErrorMessage(error)); }
finally { setSubmitting(false); }
```

Un 403 o un 404 en el envío se muestran con notificación (§9), no en el `Alert`.

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Resumen | cargando / error | `StatCard loading` (Skeleton) y la tarjeta «Por vencer» con `CircularProgress` / `ErrorAlert` con «Reintentar» en lugar del resumen; el listado sigue visible (CA-04, CA-05) |
| Resumen | listas vacías | «No hay deudas vencidas.» / «No hay deudas por vencer en los próximos 30 días.» (CA-03) |
| Listado | cargando / vacío / error | `DataTable loading` / `EmptyState` «Aún no tienes deudas registradas» + «Nueva deuda» / `ErrorAlert` con «Reintentar» (CA-08, CA-09) |
| Listado filtrado sin resultados | — | `DataTable emptyMessage="No hay deudas con estos filtros."` (CA-44) |
| Detalle (E2) | 404 | `EmptyState` «No encontramos este recurso» + botón «Volver a deudas» (CA-25) |
| Detalle (E2 / E6) | cargando / otro error | `Skeleton` en la tarjeta de datos y `StatCard loading` / `ErrorAlert` con «Reintentar» (CA-26) |
| Abonos (E7) | cargando / vacío / error | `DataTable loading` / `EmptyState` «Aún no hay abonos» + «Registrar abono» si aplica / `ErrorAlert` (CA-28) |
| Crear / editar deuda, abono | 400 con `errors` | `helperText` por campo + `Alert` con `detail`; el diálogo sigue abierto (CA-13, CA-34) |
| Crear / editar deuda, abono | 400 sin `errors` | `Alert` en el formulario con `detail`: fechas, total < abonado, origen > abono, sobrepago, fecha del abono (CA-14, CA-16, CA-17, CA-32, CA-33, CA-39) |
| Cualquier acción | 403 | notificación `warning` con `getErrorMessage` (CA-41) |
| Editar deuda / abono, eliminar abono | 404 | notificación `error`, se cierra el diálogo y `reload()` (CA-18) |
| Eliminar deuda | 409 | notificación `error` «No se puede eliminar una deuda que tiene abonos.», se cierra la confirmación (CA-20) |
| Cualquiera | 401 | lo maneja `axiosClient` → `/login?expired=1` (CA-42) |
| Cualquiera | 500 / red | notificación `error` con el mensaje genérico de `getErrorMessage` |

Para distinguir códigos en las acciones se lee `error.response?.status`. 403 y 404 van a notificación; el resto, al formulario.

## 10. Permisos en la interfaz

`const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);` en cada página. Lo que no aplica se **oculta** (RN-11).

| Elemento | Condición |
|----------|-----------|
| «Nueva deuda» (encabezado y `EmptyState`) | `canWrite` |
| «Editar» y «Eliminar» del detalle | `canWrite` |
| «Registrar abono» | `canWrite && debt.status === 'P'` (CA-35) |
| Iconos de editar y eliminar en cada abono | `canWrite` (también en deudas cerradas: corregir un abono puede reabrirla, CA-37) |
| Acceso a las páginas | `ProtectedRoute permissions={[FINANCE_READ]}` (ya existe) |

## 11. Diseño

- **`/debts`:** `PageHeader` «Deudas», subtítulo «Lo que debes y lo que te deben», acción `Button variant="contained"` «Nueva deuda» con `AddIcon`. Debajo, un `Grid` con los dos `StatCard` (`md: 6` cada uno) y, en otra fila, la `Card` «Por vencer» con las dos listas lado a lado en escritorio (`md: 6`) y una debajo de otra en móvil. Luego `DebtFilters` (fila de dos selectores, `mb: 2`) y la `DataTable`.
- **Columnas del listado:** Contraparte · Tipo (`Chip` de `DEBT_TYPES`) · Monto (`MoneyText type`) · Origen · Vencimiento (`formatDate`) · Estado (`Chip` de `DEBT_STATUSES`).
- **`/debts/:debtId`:** `PageHeader` con «Volver», título = contraparte, acciones «Editar» (`outlined`, `EditIcon`) y «Eliminar» (`outlined`, `color="error"`, `DeleteIcon`). Debajo, `DebtBalanceCards` (tres columnas `md: 4`), `DebtInfoCard` y la sección «Abonos» (título `h6` + botón «Registrar abono» a la derecha + `DataTable` con Fecha, Monto y Acciones con `IconButton` de editar y eliminar, cada uno con `aria-label` y `Tooltip`).
- **Color (RN-02, `conventions.md`):** «Yo debo» y «Total que debo» → `error`; «Me deben» y «Total que me deben» → `success`; vencidas → `error`; próximas → `warning`; «Pendiente» → `warning`; acción principal → `primary`. Solo tokens del tema.
- **Iconos:** `TrendingDownIcon` (debo), `TrendingUpIcon` (me deben), `EventBusyIcon` (vencidas), `EventIcon` (próximas), `AccountBalanceWalletIcon` (monto total), `PaymentsIcon` (abonado), `HourglassBottomIcon` (pendiente).
- **Textos de éxito:** «Deuda creada.», «Deuda actualizada.», «Deuda eliminada.», «Abono registrado.», «Abono actualizado.», «Abono eliminado.».
- **Confirmaciones:** «¿Eliminar la deuda con {contraparte}? Esta acción no se puede deshacer.» · «¿Eliminar el abono de {monto} del {fecha}? El saldo se recalculará.».

## 12. Verificación manual

Backend en `dev` con la base recién iniciada; frontend en `http://localhost:5173`. Datos de `data.sql`: Laura tiene la deuda 1 con «Carlos Ruiz» (`D`, $ 80.000, origen 15/09/2026, vence 15/10/2026, abono de $ 30.000 el 01/10/2026). Mateo tiene la deuda 2 con «Andrés López» (`A`, $ 150.000, vence 30/10/2026). Hoy es 29/11/2026, así que las dos están vencidas.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Abrir `/debts` | Total que debo «$ 50.000», me deben «$ 0»; en «Vencidas» aparece Carlos Ruiz con «$ 50.000»; «Próximos 30 días» está vacío | CA-01–03 |
| 2 | `laura.perez` | Mirar la tabla | Una fila: Carlos Ruiz, «Yo debo» rojo, «$ 80.000», vence «15 de oct de 2026», «Pendiente»; no aparece Andrés López | CA-06, CA-10 |
| 3 | `laura.perez` | Filtrar Tipo = «Me deben» y luego Estado = «Cerrada» | «No hay deudas con estos filtros.» sin nuevas peticiones (pestaña Red); volver a «Todas» | CA-43, CA-44 |
| 4 | `laura.perez` | «Nueva deuda» → guardar vacío | Errores bajo contraparte, monto y vencimiento; no hay petición | CA-13 |
| 5 | `laura.perez` | Monto `0.001` y vencimiento escrito a mano antes del origen | 400: mensaje de decimales bajo «Monto» / `Alert` de fechas | CA-13, CA-14 |
| 6 | `laura.perez` | Crear «Ana Gómez», «Me deben», 100000, vence en 10 días | «Deuda creada.»; aparece en la tabla «Pendiente»; «Total que me deben» = «$ 100.000» y está en «Próximos 30 días» | CA-11, CA-12, CA-02 |
| 7 | `laura.perez` | Clic en la fila de Ana Gómez | `/debts/{id}`: «Volver», total «$ 100.000», abonado «$ 0», pendiente «$ 100.000»; «Aún no hay abonos» | CA-07, CA-22, CA-28 |
| 8 | `laura.perez` | «Registrar abono» 40000 hoy | «Abono registrado.»; pendiente «$ 60.000», sigue «Pendiente» | CA-29, CA-30 |
| 9 | `laura.perez` | Registrar 60000.01 | `Alert` «El abono no puede superar el saldo pendiente de la deuda.» | CA-32 |
| 10 | `laura.perez` | Mirar el calendario de la fecha | No deja elegir antes del origen ni después de hoy | CA-29, RN-15 |
| 11 | `laura.perez` | Registrar 60000 | Pendiente «$ 0», estado «Cerrada», desaparece «Registrar abono» | CA-31, CA-24, CA-35 |
| 12 | `laura.perez` | Editar el abono de 60000 a 50000 | «Abono actualizado.»; pendiente «$ 10.000», estado «Pendiente» | CA-36, CA-37 |
| 13 | `laura.perez` | «Editar» deuda: total 30000 (menor que lo abonado, 90000) | `Alert` con el `detail` del 400; no cambia | CA-16 |
| 14 | `laura.perez` | «Editar» deuda: origen después de la fecha del abono | `Alert` «El origen no puede ser posterior a un abono existente.» | CA-17 |
| 15 | `laura.perez` | «Eliminar» deuda → confirmar | 409: «No se puede eliminar una deuda que tiene abonos.»; sigue ahí | CA-20 |
| 16 | `laura.perez` | Eliminar los dos abonos (confirmando) y luego la deuda; probar también «Cancelar» | «Abono eliminado.» ×2; cancelar no hace nada; «Deuda eliminada.» y vuelve a `/debts` sin Ana Gómez | CA-38, CA-19, CA-21 |
| 17 | `laura.perez` | Abrir la deuda 1 | total «$ 80.000», abonado «$ 30.000», pendiente «$ 50.000» | CA-23 |
| 18 | `mateo.rios` | Abrir `/debts/1` (deuda de Laura) | `EmptyState` «No encontramos este recurso» + «Volver a deudas» | CA-25 |
| 19 | `sin.permisos` | Abrir `/debts` y `/debts/1` | `/forbidden`; sin «Deudas» en el menú | CA-40 |
| 20 | `laura.perez` | Borrar el token en DevTools y crear una deuda | Va a `/login?expired=1` | CA-42 |
| 21 | — | Revisar el código | Los botones de escritura dependen de `canWrite` (ningún usuario semilla tiene solo `FINANCE_READ`) | CA-41 |

Los estados de carga se ven con la red en «Slow 3G» (DevTools). El error de carga se ve apagando el backend y pulsando «Reintentar».

## 13. Riesgos y decisiones

- **Diálogos dueños de su formulario** (`DebtFormDialog` y `DebtPaymentFormDialog` llaman al servicio). Con todo el estado en la página, `DebtDetailPage` pasaría de 120 líneas por función. `conventions.md` permite dividir en `pages/<feature>/components/`, y siguen siendo componentes de página, no de `components/`. Se descartó un hook `useDebtForm`: solo se usaría en un sitio.
- **`DebtPaymentsSection` hace su propia carga** con `useFetch` y avisa con `onChanged` para que la página recargue saldo y estado. Se descartó subir todo a la página por el mismo límite de líneas.
- **Montos enviados con `Number(value)`**: los `TextField type="number"` dan texto. Un valor como `0.001` llega al backend, que lo rechaza con su mensaje de decimales (RN-09: no se duplica esa validación).
- **Deuda con origen en el futuro:** el backend lo permite, pero entonces ninguna fecha de abono es válida (`min` > `max`). No se agrega una regla nueva: si se intenta, se ve el mensaje del backend.
- **Rama (C-05):** `feature/front-debts` sale de `feature/front-data-display`, que todavía tiene la página temporal `/data-display-demo` (se borra en `data-display` T08). Al fusionar `origin/feature/front-ui-kit` puede haber conflicto en `AGENTS.md` (las dos ramas editan la tabla de estado); se resuelve conservando ambas filas. Recomendación: hacer `data-display` T08 antes de empezar.
- **Pendiente sin confirmar (de la clarificación):** la excepción a «ramas desde `dev`» en `conventions.md` y la ruta del backend en `AGENTS.md` / `architecture.md`.
- **Sin cambios al backend.** El saldo por fila (C-01) queda fuera de alcance.
