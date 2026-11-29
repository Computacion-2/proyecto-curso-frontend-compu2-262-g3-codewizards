# Tasks: Deudas y abonos (debts)

| Campo | Valor |
|-------|-------|
| Slug | `debts` |
| Plan | [`plan/debts.md`](../plan/debts.md) |
| Responsable | C |
| Rama | `feature/front-debts` (desde `feature/front-data-display` + merge de `origin/feature/front-ui-kit`, C-05) |
| Estado | Pendiente |
| Bloqueos externos | `ui-kit` completo solo en `origin/feature/front-ui-kit` (se fusiona en T00). Recomendado antes: `data-display` T08 (borra `/data-display-demo`). Los recorridos necesitan el backend en `dev` con la base recién iniciada. |

**Nota de verificación:** los recorridos usan `laura.perez@icesi.edu.co` / `password123` salvo que se indique otro usuario. Datos de `data.sql` en plan §12. Cada paso «§12-n» se refiere a la tabla de verificación del plan.

## Progreso

- [ ] T00 — Preparar la rama con `data-display` y `ui-kit`
- [ ] T01 — `debtService` con los 11 endpoints
- [ ] T02 — Listado de deudas (carga, vacío, error, clic en fila)
- [ ] T03 — Resumen: totales y «Por vencer» [P]
- [ ] T04 — Filtros de tipo y estado [P]
- [ ] T05 — Crear deuda (`DebtFormDialog`)
- [ ] T06 — Detalle: datos, saldo y 404
- [ ] T07 — Editar y eliminar la deuda desde el detalle [P]
- [ ] T08 — Sección de abonos (listado) [P]
- [ ] T09 — Registrar y corregir abonos (`DebtPaymentFormDialog`)
- [ ] T10 — Eliminar abonos
- [ ] T11 — Verificación final y explicación de estudio

---

## T00 — Preparar la rama con `data-display` y `ui-kit`

**Cubre:** C-05, spec §7, plan §13 (rama)
**Depende de:** — (recomendado: `data-display` T08 hecha)

**Archivos**

- `[modificar]` `AGENTS.md` (solo si hay conflicto)

**Cambios**

- `git fetch` y `git switch -c feature/front-debts feature/front-data-display`.
- `git merge origin/feature/front-ui-kit`. Si `AGENTS.md` choca en la tabla de estado, conservar las filas de ambas ramas (`ui-kit` de Juan José y `data-display`/`debts`).
- Comprobar que `DataTable`, `FormDialog`, `ConfirmDialog` y `useForm` tienen las props del plan §6.

**Validación**

- `npm run lint` y `npm run build` en verde tras el merge.
- Recorrido: iniciar sesión y abrir `/debts` (todavía stub) → se ve el título «Deudas» sin errores en consola.

**Commit:** el merge commit (`Merge remote-tracking branch 'origin/feature/front-ui-kit' into feature/front-debts`).

---

## T01 — `debtService` con los 11 endpoints

**Cubre:** plan §3, §4; RN-08
**Depende de:** T00

**Archivos**

- `[modificar]` `src/services/debtService.js`

**Cambios**

- Borrar la línea `eslint-disable-next-line no-unused-vars` y el `TODO`.
- Exportar `getSummary`, `getAll`, `getById`, `create`, `update`, `remove`, `getBalance`, `getPayments`, `createPayment`, `updatePayment`, `removePayment` con las rutas del plan §4; cada una `async` y devuelve `res.data`, sin `try/catch`.
- Comentario de encabezado con los endpoints y «Responsable: Persona C».

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: se valida en T02 y T03, que son las primeras pantallas que llaman al servicio (en esta tarea no hay nada visible).

**Commit:** `feat(debts): implement debt service for debts, balance, summary and payments (debts T01)`

---

## T02 — Listado de deudas (carga, vacío, error, clic en fila)

**Cubre:** HU-02, CA-06 a CA-10, RN-02, RN-12, RN-16, C-01, C-03; plan §6 (`DataTable`, `PageHeader`), §7 (`DebtsPage`), §9 (listado), §11 (columnas)
**Depende de:** T01

**Archivos**

- `[modificar]` `src/pages/debts/DebtsPage.jsx`

**Cambios**

- `PageHeader` «Deudas», subtítulo «Lo que debes y lo que te deben» y botón «Nueva deuda» (`AddIcon`, solo si `canWrite`; abre el diálogo en T05, por ahora `createOpen` en `useState`).
- `useFetch(() => debtService.getAll(), [])`.
- Columnas: Contraparte · Tipo (`Chip` con `getCodeInfo(DEBT_TYPES, …)`) · Monto (`MoneyText type`) · Origen · Vencimiento (`formatDate`) · Estado (`Chip` de `DEBT_STATUSES`). Sin saldo pendiente (C-01) ni botones por fila (C-03).
- `onRowClick={(row) => navigate(`/debts/${row.id}`)}`.
- Error → `ErrorAlert` con `onRetry={reload}`. Sin deudas (`data` vacío y sin cargar) → `EmptyState` «Aún no tienes deudas registradas» con «Nueva deuda» si `canWrite`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2: una fila Carlos Ruiz, «Yo debo» rojo, «$ 80.000», «15 de oct de 2026», «Pendiente»; no aparece Andrés López (CA-06, CA-10).
- Clic en la fila → `/debts/1` (aún stub) (CA-07).
- Red en «Slow 3G» → indicador de carga; backend apagado → `ErrorAlert` y «Reintentar» funciona al encenderlo (CA-09).
- Con un usuario sin deudas (`admin.sistema`) → `EmptyState` (CA-08).

**Commit:** `feat(debts): add debts list with loading, empty and error states (debts T02)`

---

## T03 — Resumen: totales y «Por vencer» [P]

**Cubre:** HU-01, CA-01 a CA-05, RN-13, C-02; plan §6 (`DebtSummary`, `UpcomingDebtList`), §9 (resumen), §11 (iconos y colores)
**Depende de:** T02 (paralela con T04)

**Archivos**

- `[nuevo]` `src/pages/debts/components/DebtSummary.jsx`
- `[nuevo]` `src/pages/debts/components/UpcomingDebtList.jsx`
- `[modificar]` `src/pages/debts/DebtsPage.jsx`

**Cambios**

- `DebtsPage`: `useFetch(() => debtService.getSummary(), [])` y `<DebtSummary … onSelect={(id) => navigate(`/debts/${id}`)} />` entre el encabezado y la tabla.
- `DebtSummary`: `Grid` con `StatCard` «Total que debo» (`TrendingDownIcon`, `error`, `MoneyText type="D"`) y «Total que me deben» (`TrendingUpIcon`, `success`, `type="A"`), `loading` en ambos; `Card` «Por vencer» con dos `UpcomingDebtList` (`md: 6`). Si hay `error` → `ErrorAlert` con `onRetry` en lugar del resumen.
- `UpcomingDebtList`: título con icono (`EventBusyIcon` / `EventIcon`) y `color`; `List` de `ListItemButton` (`key={debt.debtId}`) con contraparte, `Chip` del tipo, «Vence el {formatDate}» y `MoneyText` del pendiente; lista vacía → `Typography` con `emptyMessage`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-1: «$ 50.000» / «$ 0»; Carlos Ruiz en «Vencidas»; «No hay deudas por vencer en los próximos 30 días.» (CA-01 a CA-03).
- Clic en Carlos Ruiz → `/debts/1` (CA-02).
- «Slow 3G» → `Skeleton` en las tarjetas (CA-04). Error del resumen → `ErrorAlert` sin ocultar la tabla (CA-05).

**Commit:** `feat(debts): add debt summary with totals and upcoming debts (debts T03)`

---

## T04 — Filtros de tipo y estado [P]

**Cubre:** CA-43, CA-44, RN-14, C-06; plan §6 (`DebtFilters`), §7 (filas filtradas)
**Depende de:** T02 (paralela con T03)

**Archivos**

- `[nuevo]` `src/pages/debts/components/DebtFilters.jsx`
- `[modificar]` `src/pages/debts/DebtsPage.jsx`

**Cambios**

- `DebtFilters`: dos `TextField select` («Tipo», «Estado»), opción «Todas» (`''`) más `Object.entries(DEBT_TYPES)` / `Object.entries(DEBT_STATUSES)`; `onChange({ ...filters, [name]: value })`.
- `DebtsPage`: `const [filters, setFilters] = useState(EMPTY_FILTERS)` (constante de módulo) y `rows` filtradas como en el plan §7; `emptyMessage="No hay deudas con estos filtros."`. Los filtros solo se muestran si hay deudas.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-3: «Me deben» → «No hay deudas con estos filtros.»; volver a «Todas» → reaparece Carlos Ruiz; en la pestaña Red no hay peticiones nuevas (CA-43, CA-44).

**Commit:** `feat(debts): filter debts by type and status on the client (debts T04)`

---

## T05 — Crear deuda (`DebtFormDialog`)

**Cubre:** HU-03, CA-11 a CA-14, RN-08, RN-09, RN-15 (vencimiento), C-04; plan §6 (`DebtFormDialog`), §8 (formulario de deuda), §9 (crear)
**Depende de:** T03, T04

**Archivos**

- `[nuevo]` `src/pages/debts/components/DebtFormDialog.jsx`
- `[modificar]` `src/pages/debts/DebtsPage.jsx`

**Cambios**

- `DebtFormDialog` (`open`, `debt`, `onClose`, `onSaved`): `useForm`, `submitting`, `formError`; al abrir, `reset(debt ? toFormValues(debt) : emptyValues())` (`originDate = todayInBogota()`, `type = 'D'`).
- Campos del plan §8 con `name` = campo del DTO; `dueDate` con `inputProps={{ min: values.originDate }}`; `select` de tipo desde `DEBT_TYPES`.
- `validate(values)` con los mensajes del backend; `toBody(values)` con los 6 campos, `Number(totalAmount)` y `description` vacía → `null`.
- Envío: `create` o `update` según `debt`; éxito → `notify('Deuda creada.' | 'Deuda actualizada.', 'success')` y `onSaved(saved)`. Error: 403 → `notify(…, 'warning')`; 404 → `notify(…, 'error')` y `onClose()`; resto → `setFieldErrors` + `setFormError`.
- `DebtsPage`: botón «Nueva deuda» (encabezado y `EmptyState`) abre el diálogo; `onSaved` → cerrar, `reloadSummary()` y `reloadDebts()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-4, §12-5: guardar vacío → errores bajo los campos sin petición; monto `0.001` → mensaje de decimales; vencimiento escrito antes del origen → `Alert` de fechas (CA-13, CA-14).
- §12-6: crear «Ana Gómez», «Me deben», 100000, vence en 10 días → «Deuda creada.», fila nueva «Pendiente», «Total que me deben» «$ 100.000» y aparece en «Próximos 30 días» (CA-11, CA-12).
- El calendario del vencimiento no deja elegir antes del origen (C-04).

**Commit:** `feat(debts): create debts from a form dialog (debts T05)`

---

## T06 — Detalle: datos, saldo y 404

**Cubre:** HU-06, CA-22 a CA-26, RN-03; plan §6 (`DebtInfoCard`, `DebtBalanceCards`), §7 (`DebtDetailPage`), §9 (detalle)
**Depende de:** T05

**Archivos**

- `[modificar]` `src/pages/debts/DebtDetailPage.jsx`
- `[nuevo]` `src/pages/debts/components/DebtInfoCard.jsx`
- `[nuevo]` `src/pages/debts/components/DebtBalanceCards.jsx`

**Cambios**

- `DebtDetailPage`: `const { debtId } = useParams()`; `useFetch(() => debtService.getById(debtId), [debtId])` y `useFetch(() => debtService.getBalance(debtId), [debtId])`.
- Error 404 en la deuda → `PageHeader` «Detalle de deuda» con `backTo` + `EmptyState` «No encontramos este recurso» con botón «Volver a deudas» (`component={Link} to="/debts"`). Otro error → `ErrorAlert` con «Reintentar».
- Con datos: `PageHeader title={debt.counterparty} backTo="/debts"`, `DebtBalanceCards`, `DebtInfoCard`.
- `DebtBalanceCards`: tres `StatCard` (plan §11; «Pendiente» `warning` si > 0, `success` si 0) con `loading`.
- `DebtInfoCard`: chips de tipo y estado, «Origen», «Vencimiento», descripción o «Sin descripción»; `Skeleton` mientras carga.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-17: `/debts/1` → «$ 80.000», «$ 30.000», «$ 50.000», «Pendiente», botón «Volver» lleva a `/debts` (CA-22, CA-23).
- §12-7 (parcial): la deuda de Ana Gómez muestra abonado «$ 0» y pendiente «$ 100.000».
- §12-18: `mateo.rios` en `/debts/1` → «No encontramos este recurso» + «Volver a deudas» (CA-25). `/debts/99999` igual.
- «Slow 3G» → `Skeleton` (CA-26).

**Commit:** `feat(debts): show debt detail with balance cards and not found state (debts T06)`

---

## T07 — Editar y eliminar la deuda desde el detalle [P]

**Cubre:** HU-04, HU-05, CA-15 a CA-21, RN-04, RN-06, RN-10, RN-11, RN-16, C-03; plan §7 (detalle), §9 (editar, eliminar), §10
**Depende de:** T06 (paralela con T08)

**Archivos**

- `[modificar]` `src/pages/debts/DebtDetailPage.jsx`

**Cambios**

- Acciones del `PageHeader` (solo `canWrite`): «Editar» (`outlined`, `EditIcon`) y «Eliminar» (`outlined`, `color="error"`, `DeleteIcon`).
- «Editar» abre `DebtFormDialog debt={debt}`; `onSaved` → cerrar, `reloadDebt()` y `reloadBalance()`.
- «Eliminar» abre `ConfirmDialog` «¿Eliminar la deuda con {contraparte}? Esta acción no se puede deshacer.», `confirmLabel="Eliminar"`, `loading={deleting}`. Éxito → «Deuda eliminada.» y `navigate('/debts')`. 409 → `notify(detail, 'error')` y cerrar; 403 → `warning`; 404 → `error` y `reloadDebt()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: editar la descripción de Ana Gómez → «Deuda actualizada.» y se ve el cambio (CA-15).
- Eliminar → «Cancelar» no hace nada (CA-21).
- Eliminar la deuda 1 (tiene abono) → «No se puede eliminar una deuda que tiene abonos.» (CA-20, §12-15).
- (CA-16, CA-17 y CA-19 completos se ven en T09/T10, cuando ya se pueden crear abonos: §12-13, §12-14, §12-16.)

**Commit:** `feat(debts): edit and delete a debt from its detail page (debts T07)`

---

## T08 — Sección de abonos (listado) [P]

**Cubre:** HU-07, CA-27, CA-28; plan §6 (`DebtPaymentsSection`), §7, §9 (abonos)
**Depende de:** T06 (paralela con T07)

**Archivos**

- `[nuevo]` `src/pages/debts/components/DebtPaymentsSection.jsx`
- `[modificar]` `src/pages/debts/DebtDetailPage.jsx`

**Cambios**

- `DebtPaymentsSection` (`debt`, `canWrite`, `onChanged`): `useFetch(() => debtService.getPayments(debt.id), [debt.id])`; título `h6` «Abonos»; `DataTable` con Fecha (`formatDate`) y Monto (`MoneyText`). La columna Acciones y el botón «Registrar abono» se agregan en T09/T10.
- Sin abonos → `EmptyState` «Aún no hay abonos». Error → `ErrorAlert` con «Reintentar».
- `DebtDetailPage`: renderizarla debajo de `DebtInfoCard` con `onChanged={() => { reloadDebt(); reloadBalance(); }}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `/debts/1` → un abono «1 de oct de 2026», «$ 30.000» (CA-27). Ana Gómez → «Aún no hay abonos» (CA-28).

**Commit:** `feat(debts): list debt payments in the detail page (debts T08)`

---

## T09 — Registrar y corregir abonos (`DebtPaymentFormDialog`)

**Cubre:** HU-08, HU-09 (editar), CA-29 a CA-37, CA-39, RN-05, RN-15, C-04; plan §6 (`DebtPaymentFormDialog`), §8 (formulario de abono), §9, §10
**Depende de:** T07, T08

**Archivos**

- `[nuevo]` `src/pages/debts/components/DebtPaymentFormDialog.jsx`
- `[modificar]` `src/pages/debts/components/DebtPaymentsSection.jsx`

**Cambios**

- `DebtPaymentFormDialog` (`open`, `debt`, `payment`, `onClose`, `onSaved`): campos `amount` y `date` (`min: debt.originDate`, `max: todayInBogota()`); misma estructura de envío y errores que `DebtFormDialog`; éxitos «Abono registrado.» / «Abono actualizado.».
- `DebtPaymentsSection`: botón «Registrar abono» (`canWrite && debt.status === 'P'`, también en el `EmptyState`); columna Acciones con `IconButton` editar (`Tooltip` «Editar», `aria-label`) si `canWrite`; `onSaved` → cerrar, `reload()` y `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-8 a §12-12: abono 40000 → pendiente «$ 60.000» (CA-30); 60000.01 → `Alert` de sobrepago (CA-32); calendario limitado (CA-29); 60000 → «$ 0», «Cerrada», sin «Registrar abono» (CA-31, CA-35); editar 60000 → 50000 → «$ 10.000» y «Pendiente» (CA-36, CA-37).
- Monto `0` → mensaje bajo «Monto» (CA-34). Fecha escrita a mano después de hoy → `Alert` de fecha (CA-33).
- §12-13 y §12-14 (editar la deuda, ahora con abonos): total 30000 → `Alert`; origen después del abono → `Alert` (CA-16, CA-17).

**Commit:** `feat(debts): register and edit debt payments (debts T09)`

---

## T10 — Eliminar abonos

**Cubre:** HU-09 (eliminar), CA-38, RN-08 (backend: reapertura), RN-10; plan §7, §9, §11 (confirmación)
**Depende de:** T09

**Archivos**

- `[modificar]` `src/pages/debts/components/DebtPaymentsSection.jsx`

**Cambios**

- `IconButton` eliminar (`DeleteIcon`, `Tooltip` «Eliminar») si `canWrite`; `ConfirmDialog` «¿Eliminar el abono de {monto} del {fecha}? El saldo se recalculará.», `loading={deleting}`.
- Éxito → «Abono eliminado.», `reload()` y `onChanged()`. 403 → `warning`; 404 → `error` y `reload()`.
- Si el archivo pasa de 250 líneas, separar la columna de acciones en `DebtPaymentActions.jsx` (mismo directorio) y anotarlo en el informe.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-16: eliminar los dos abonos de Ana Gómez → «Abono eliminado.» ×2 y el saldo vuelve a «$ 100.000» (CA-38); luego eliminar la deuda → «Deuda eliminada.» y vuelve a `/debts` sin Ana Gómez (CA-19).

**Commit:** `feat(debts): delete debt payments with confirmation (debts T10)`

---

## T11 — Verificación final y explicación de estudio

**Cubre:** todo el feature

**Archivos**

- `[nuevo]` `.claude/explanations/debts.md`
- `[modificar]` `.claude/specs/debts.md`, `.claude/plan/debts.md`, `.claude/tasks/debts.md`, `AGENTS.md`

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Recorrido completo del plan (§12-1 a §12-21) sobre una base recién iniciada del backend, con `laura.perez`, `mateo.rios`, `admin.sistema` (sin deudas: `EmptyState`) y `sin.permisos` (CA-40).
- [ ] Sesión vencida: borrar el token y hacer una acción → `/login?expired=1` (CA-42).
- [ ] Errores del API vistos en pantalla según `architecture.md` (400 por campo y sin campo, 403, 404, 409).
- [ ] Requisito 8 en `/debts` y `/debts/:id`: colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, «Volver», responsive a 375 px.
- [ ] Revisión de código de CA-41: todo botón de escritura depende de `canWrite`.
- [ ] Toda HU, CA y RN de la spec cubierta (tabla de trazabilidad del plan §1).
- [ ] `.claude/explanations/debts.md`: qué se hizo, cómo, por qué (decisiones C-01 a C-06 y las del plan §13), el código de cada pieza ligado a los conceptos de clase y preguntas probables de sustentación.
- [ ] Estados actualizados: spec, plan y tasks → `Implementado`; fila de `debts` en `AGENTS.md`.

**Commit:** `docs(debts): verify feature and add study explanation (debts T11)`
