# Tasks: Planes de ahorro (savings-plans)

| Campo | Valor |
|-------|-------|
| Slug | `savings-plans` |
| Plan | [`plan/savings-plans.md`](../plan/savings-plans.md) (Borrador — pendiente de aprobación; las tareas se generaron en la misma pasada por pedido del pipeline) |
| Responsable | C |
| Rama | `feature/front-savings-plans` (worktree `finanzas-front-savings`) |
| Estado | Pendiente |
| Bloqueos externos | Ninguno para el código (`data-display` y `ui-kit` ya están en la rama). `accountService` de B es stub: T01 implementa solo `getAll()` (C-12). T03 toca `FormDialog` de B (avisar a Juan José). T02 choca al fusionar con `dashboard-reports` (`formatPercent`, plan §13). Los recorridos necesitan el backend en `dev` con la base recién iniciada. |

**Nota de verificación:** los recorridos usan `laura.perez@icesi.edu.co` / `password123` salvo que se indique otro usuario. Datos de `data.sql` en el plan §12; «§12-n» es el paso n de esa tabla. Sin navegador en el pipeline: el agente verifica lint, build y el contrato con `curl` (bloque «Contrato con `curl`» del plan §12: solo `GET` y errores que no cambian datos, más el «Demo curl» que se crea y **se borra**); los recorridos en el navegador quedan ⏳ **pendientes para la persona**. **Nunca** se escribe sobre el plan semilla 1 ni sobre las cuentas semilla.

**Prioridad (spec §1, C-17):** T01–T11 son **núcleo**: al terminar T11 funciona la demo completa (§12-1 a §12-14: Laura crea un plan compartido → invita a Mateo → Mateo acepta → aporta → ambos ven el progreso). T12–T14 son **administración**; T15–T16, **secundarias**; T17, verificación final.

## Progreso

- [ ] T01 — `savingsPlanService` (19 funciones) y `accountService.getAll()` *(núcleo)*
- [ ] T02 — `formatPercent` en `utils/format.js` [P] *(núcleo)*
- [ ] T03 — Prop `submitDisabled` en `FormDialog` [P] *(núcleo)*
- [ ] T04 — Listado de planes y botón «Invitaciones (n)» *(núcleo)*
- [ ] T05 — Crear plan (`SavingsPlanFormDialog`) *(núcleo)*
- [ ] T06 — Detalle: datos, progreso y 404 *(núcleo)*
- [ ] T07 — Tabla de participantes (solo lectura) [P] *(núcleo)*
- [ ] T08 — Tabla de aportes (solo lectura, mis aportes) [P] *(núcleo)*
- [ ] T09 — Aportar (`ContributionFormDialog`) *(núcleo)*
- [ ] T10 — Invitar (`InviteParticipantDialog`) [P] *(núcleo)*
- [ ] T11 — Invitaciones: aceptar y rechazar (demo completa) *(núcleo)*
- [ ] T12 — Acciones del plan: cerrar, archivar y salir (`PlanActions`) *(administración)*
- [ ] T13 — Retirar participante [P] *(administración)*
- [ ] T14 — Retirar aporte [P] *(administración)*
- [ ] T15 — Editar y eliminar plan *(secundaria)*
- [ ] T16 — Meta individual (`ParticipantGoalDialog`) [P] *(secundaria)*
- [ ] T17 — Verificación final y explicación de estudio

Paralelas: T02 y T03 entre sí y con T01; T07 y T08 después de T06; T10 después de T07 (independiente de T09); T13 y T14 entre sí; T16 independiente de T15. Orden recomendado: T01 → T02 → T03 → T04 → T05 → T06 → T07 → T08 → T09 → T10 → T11 → T12 → T13 → T14 → T15 → T16 → T17.

**Reglas para todas las tareas (guía del profesor y ESLint):** hooks solo en el nivel superior y **antes** de cualquier `return` temprano; ningún `useEffect` nuevo (las cargas son `useFetch` y los datos derivados se calculan en el render); los POST/PUT/PATCH/DELETE en el manejador del evento con `try/catch` (S16); diálogos de formulario **montados solo mientras están abiertos** (`react-hooks/set-state-in-effect`); `key` estable (id del recurso), nunca el índice; no mutar (`[...rows].sort`); colores solo con tokens del tema; `complexity ≤ 10`, 120 líneas por función, 250 por archivo, `max-params ≤ 4`, sin ternarios anidados (piezas pequeñas en componentes del mismo archivo definidos fuera del padre); textos visibles en español con tildes; cada archivo con su JSDoc de encabezado («Responsable: Persona C» y props).

---

## T01 — `savingsPlanService` (19 funciones) y `accountService.getAll()` *(núcleo)*

**Cubre:** plan §3, §4; RN-12, RN-15, C-02, C-12
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/savingsPlanService.js`
- `[modificar]` `src/services/accountService.js`

**Cambios**

- `savingsPlanService`: borrar la línea `eslint-disable-next-line no-unused-vars` y el `TODO`; exportar `getAll`, `getById`, `create`, `update`, `remove`, `getProgress`, `close`, `archive`, `getInvitations`, `acceptInvitation`, `rejectInvitation`, `leave`, `getParticipants`, `inviteParticipant`, `updateParticipantGoal`, `withdrawParticipant`, `getContributions(planId, params)` (con `{ params }`), `createContribution`, `withdrawContribution`, con las rutas del plan §4. Cada una `async`, devuelve `res.data` (`remove` no devuelve nada), sin `try/catch`, con un JSDoc de una línea.
- Comentario de encabezado con los endpoints usados (formato de `debtService`) y los que no se usan (E10, E15, E17, E19, E22).
- `accountService`: borrar la línea `eslint-disable`; exportar solo `getAll()` → `api.get('/accounts')`; encabezado: «Responsable: Persona B. `getAll()` lo agregó C para el selector de aportes de `savings-plans` (C-12); consérvalo al implementar el resto.».

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl` del plan §12 (bloque de `GET`): respuestas iguales a las de la spec («Hallazgos del contrato real»); `?mine=true` de Laura solo trae el aporte 1.
- Recorrido: se valida en T04 y T06, primeras pantallas que llaman al servicio.

**Commit:** `feat(savings-plans): implement savings plan service and accounts getAll (savings-plans T01)`

---

## T02 — `formatPercent` en `utils/format.js` [P] *(núcleo)*

**Cubre:** plan §6.2, §13 (riesgo de merge); RN-17, C-15
**Depende de:** — (paralela con T01 y T03)

**Archivos**

- `[modificar]` `src/utils/format.js`

**Cambios**

- Agregar, **copiado textualmente** de `feature/front-dashboard-reports` (`finanzas-personales-front/src/utils/format.js`, solo lectura), justo después de `formatMoney`:
  ```js
  /** Porcentaje del backend (0–100 o más) como «73,88 %»; hasta dos decimales. */
  export function formatPercent(value) {
    const formatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
    return `${formatter.format(Number(value ?? 0))} %`;
  }
  ```
- Agregar al comentario de encabezado la misma línea que `dashboard-reports`: ` * - formatPercent(73.88) → «73,88 %», formatPercent(100) → «100 %» (el porcentaje ya viene del backend).`
- No crear otro nombre ni cambiar el comportamiento con `null` (el «—» lo pone quien llama).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Comprobar en la consola de Node (o con el recorrido de T06) que `14` → «14 %», `14.5` → «14,5 %», `120` → «120 %».
- `git diff` del archivo: solo el bloque nuevo y la línea del encabezado, idénticos a los de `dashboard-reports`.

**Commit:** `feat(savings-plans): add formatPercent formatter shared with dashboard-reports (savings-plans T02)`

---

## T03 — Prop `submitDisabled` en `FormDialog` [P] *(núcleo)*

**Cubre:** plan §6.2, §13; CA-29
**Depende de:** — (paralela con T01 y T02)

**Archivos**

- `[modificar]` `src/components/FormDialog.jsx`

**Cambios**

- Nueva prop `submitDisabled = false` → `<LoadingButton type="submit" … disabled={submitDisabled}>`.
- Actualizar el JSDoc («Props: …, submitDisabled (false), …»). Ningún otro cambio.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: «Nueva deuda» en `/debts` sigue funcionando igual (crear y cancelar) — el valor por defecto no cambia nada.

**Commit:** `feat(ui-kit): allow disabling the submit button of FormDialog (savings-plans T03)`

---

## T04 — Listado de planes y botón «Invitaciones (n)» *(núcleo)*

**Cubre:** HU-01, HU-15, CA-01 a CA-06, CA-63, RN-02, RN-18, C-03, C-05, C-14; plan §6 (`SavingsPlansPage`), §7, §9 (listado, contador), §11
**Depende de:** T01

**Archivos**

- `[modificar]` `src/pages/savings-plans/SavingsPlansPage.jsx`

**Cambios**

- `useFetch(() => savingsPlanService.getAll(), [])` y `useFetch(() => savingsPlanService.getInvitations(), [])`.
- `PageHeader` «Planes de ahorro», subtítulo «Metas de ahorro individuales y compartidas», acciones `ListHeaderActions` (mismo archivo): «Invitaciones» / «Invitaciones (n)» (`MailIcon`, `outlined`, `component={Link} to="/savings-plans/invitations"`; número solo si hay ≥ 1 y E7 no falló) y «Nuevo plan» (`AddIcon`, `contained`; abre `createOpen`, el diálogo llega en T05).
- Columnas del plan §11 con `renderCodeChip(SAVINGS_PLAN_SHARED | SAVINGS_PLAN_STATUSES, …)`, `MoneyText` y `formatDate`; `onRowClick={(row) => navigate(`/savings-plans/${row.id}`)}`. Sin avance ni filtros (C-03, C-14).
- Error → `ErrorAlert` con `onRetry={reload}`. Sin planes → `EmptyState` «Aún no tienes planes de ahorro» con «Nuevo plan».
- Reemplazar el JSDoc del stub (quitar el `TODO` del avance en la lista).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-1: una fila «Viaje Brasil 2027», «Compartido», «Laura Pérez», «$ 2.500.000», «15 de jun de 2027», «Activo»; «Invitaciones» sin número (CA-01, CA-03, CA-06). Igual con `mateo.rios`.
- Clic en la fila → `/savings-plans/1` (todavía stub) (CA-02). «Invitaciones» → `/savings-plans/invitations` (stub).
- §12-27: `admin.sistema` → `EmptyState` con «Nuevo plan» (CA-04). §12-28: `sin.permisos` → `/forbidden`, sin «Planes de ahorro» en el menú (CA-63).
- «Slow 3G» → carga de la tabla; backend caído → `ErrorAlert` y «Reintentar» (CA-05).

**Commit:** `feat(savings-plans): list savings plans with invitations shortcut (savings-plans T04)`

---

## T05 — Crear plan (`SavingsPlanFormDialog`) *(núcleo)*

**Cubre:** HU-02, CA-07 a CA-10, RN-11, RN-12, RN-13, C-11; plan §6 (`SavingsPlanFormDialog`), §8 (plan), §9 (crear)
**Depende de:** T04

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/SavingsPlanFormDialog.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlansPage.jsx`

**Cambios**

- `SavingsPlanFormDialog` (`plan = null`, `onClose`, `onSaved`): `useForm(toFormValues(plan))`, `submitting`, `formError`; campos del plan §8 con `name` = campo del DTO; `targetDate` con `min: todayInBogota()` solo si `!plan`; `shared` con `TextField select` desde `SAVINGS_PLAN_SHARED` (por defecto `'N'`).
- `validate(values)` con los mensajes del backend; `toBody(values)` con los 5 campos (`description` vacía → `null`, `Number(targetAmount)`).
- Envío: `create` o `update`; éxito → «Plan creado.» / «Plan actualizado.» y `onSaved(saved)`. Error: 403 → `warning` y `onClose()`; 404 → `error` y `onClose()`; resto → `setFieldErrors` + `setFormError`.
- `SavingsPlansPage`: `{createOpen ? <SavingsPlanFormDialog onClose=… onSaved={(saved) => navigate(`/savings-plans/${saved.id}`)} /> : null}`; «Nuevo plan» del `EmptyState` también lo abre.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-3: guardar vacío → errores bajo nombre, meta y fecha, sin petición (pestaña Red); el calendario no deja días pasados (CA-07, CA-09).
- Fecha pasada escrita a mano → `Alert` «La fecha objetivo no puede ser pasada.» (CA-10). Meta `0.001` → «El monto admite hasta 12 enteros y 2 decimales.» bajo «Meta».
- Crear «Demo T05» individual → «Plan creado.» y navega a `/savings-plans/{id}` (stub hasta T06) (CA-08). **Limpieza:** borrarlo con `curl` `DELETE /savings-plans/{id}` → 204 (no tiene historial) y anotar el id.

**Commit:** `feat(savings-plans): create savings plans from a form dialog (savings-plans T05)`

---

## T06 — Detalle: datos, progreso y 404 *(núcleo)*

**Cubre:** HU-03, CA-11 a CA-17, RN-01, RN-03, RN-05, RN-17, C-10, C-15; plan §6 (`PlanInfoCard`, `PlanProgressCard`), §6.1, §7, §9 (detalle), §11
**Depende de:** T02, T05

**Archivos**

- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`
- `[nuevo]` `src/pages/savings-plans/components/PlanInfoCard.jsx`
- `[nuevo]` `src/pages/savings-plans/components/PlanProgressCard.jsx`

**Cambios**

- Página según el plan §6.1: `useParams`, `useAuth`, `useFetch` de `getById` y `getProgress` con `[planId]`, `isOwner` (C-01), `reloadAll`; todos los hooks antes del `return` del 404. `PlanNotFound` (mismo archivo): `PageHeader` «Detalle del plan» con `backTo` + `EmptyState` «No encontramos este recurso» con «Volver a planes» (`component={Link} to="/savings-plans"`). `PlanDetailContent` (mismo archivo): error → `ErrorAlert` con `onRetry={reloadAll}`; si no, `PlanInfoCard` y `PlanProgressCard`.
- `PageHeader title={plan?.name ?? 'Detalle del plan'} backTo="/savings-plans"` (las acciones llegan en T12).
- `PlanInfoCard`: chips de modalidad y estado, «Propietario», «Fecha objetivo», «Descripción» o «Sin descripción»; `Skeleton` al cargar.
- `PlanProgressCard`: barra `LinearProgress` (`Math.min(Number(percentage), 100)`, `success` si ≥ 100) + `formatPercent(percentage)`; cuatro `StatCard` del plan §11; `monthlyRequired === null` → «La fecha objetivo ya pasó»; `loading` → `Skeleton`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2 (parte de progreso): `/savings-plans/1` → «$ 2.500.000», «$ 350.000», «$ 2.150.000», «14 %», «$ 358.333»; «Volver» → `/savings-plans` (CA-11, CA-12).
- `admin.sistema` en `/savings-plans/1` y `/savings-plans/99999` → «No encontramos este recurso» + «Volver a planes» (CA-16).
- Crear un plan individual nuevo → «0 %», acumulado «$ 0», falta = meta (CA-15); **borrarlo** con `curl` al terminar.
- «Slow 3G» → `Skeleton`; backend caído → `ErrorAlert` (CA-17). CA-13 y CA-14 se ven en §12-14 (T09) y por código (`monthlyRequired === null`).

**Commit:** `feat(savings-plans): show plan detail with progress cards and not found state (savings-plans T06)`

---

## T07 — Tabla de participantes (solo lectura) [P] *(núcleo)*

**Cubre:** HU-04 (participantes), CA-18, CA-19, RN-02, RN-05, C-01; plan §6 (`ParticipantsSection`, `ParticipantsTable`), §7
**Depende de:** T06 (paralela con T08)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ParticipantsSection.jsx`
- `[nuevo]` `src/pages/savings-plans/components/ParticipantsTable.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `ParticipantsSection` (`plan`, `progress`, `isOwner`, `onChanged`): `useFetch(() => savingsPlanService.getParticipants(plan.id), [plan.id])`; título `h6` «Participantes» (el botón «Invitar» llega en T10); error → `ErrorAlert`; `ParticipantsTable`.
- `ParticipantsTable` (`participants`, `progress`, `ownerName`, `loading`, `canManage`, `onEditGoal`, `onWithdraw`): `progressById` en el render; columnas Nombre (+ «Propietario»), Estado, Meta individual («—» si `null`), Acumulado («$ 0» si no está en el progreso), Avance (barra + `formatPercent` o «—»). `canManage` queda en `false` hasta T13/T16 (sin columna de acciones).
- Página: renderizar la sección debajo de `PlanProgressCard` cuando `plan` cargó, con `progress={progressFetch.data}` y `onChanged={reloadAll}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2 (participantes): «Laura Pérez» (Propietario, Aceptado, «—», «$ 200.000») y «Mateo Ríos» (Aceptado, «—», «$ 150.000») (CA-18, CA-19). Igual con `mateo.rios`.

**Commit:** `feat(savings-plans): show plan participants with individual progress (savings-plans T07)`

---

## T08 — Tabla de aportes (solo lectura, mis aportes) [P] *(núcleo)*

**Cubre:** HU-04 (aportes), CA-20 a CA-22, RN-19, C-02; plan §6 (`ContributionsSection`), §7 (datos derivados), §9 (aportes)
**Depende de:** T06 (paralela con T07)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ContributionsSection.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `ContributionsSection` (`plan`, `onChanged`): dos `useFetch` con `[plan.id]` (`getContributions(plan.id)` y `getContributions(plan.id, { mine: true })`); `rows` ordenadas en el render (copia, fecha desc. y luego id desc.); `myIds` como `Set` (se usa en T14); columnas Fecha, Participante, Monto, Estado (`CONTRIBUTION_STATUSES`), con `text.disabled` en las filas «Retirado».
- Título `h6` «Aportes» (el botón «Aportar» llega en T09). Vacío → `EmptyState` «Aún no hay aportes». Error de la lista completa → `ErrorAlert`; error de `mine` → se ignora (sin «Retirar»).
- Página: renderizarla debajo de `ParticipantsSection` con `onChanged={reloadAll}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2 (aportes): «4 de oct de 2026 · Mateo Ríos · $ 150.000 · Activo» arriba y «3 de oct de 2026 · Laura Pérez · $ 200.000 · Activo» (CA-20, CA-21).
- Pestaña Red: dos peticiones a `contributions` (una con `mine=true`) (C-02).

**Commit:** `feat(savings-plans): list plan contributions newest first (savings-plans T08)`

---

## T09 — Aportar (`ContributionFormDialog`) *(núcleo)*

**Cubre:** HU-05, CA-13, CA-23 a CA-30, RN-03, RN-07, RN-10, RN-11, C-12, C-13; plan §6 (`ContributionFormDialog`), §8 (aporte), §9 (aportar), §10
**Depende de:** T03, T08

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ContributionFormDialog.jsx`
- `[modificar]` `src/pages/savings-plans/components/ContributionsSection.jsx`

**Cambios**

- `ContributionFormDialog` (`planId`, `onClose`, `onSaved`): `useFetch(() => accountService.getAll(), [])` al montarse; `activeAccounts` filtradas en el render; campos del plan §8 (cuenta «{name} ({accountTypeName})», monto, fecha con `max: todayInBogota()`); sin cuentas activas → `Alert` `info` «No tienes cuentas activas para aportar.»; mensaje del `Alert` del formulario = `formError || accountsMessage`; `submitDisabled` según el plan §8.
- Envío: `createContribution(planId, { financialAccountId: Number(…), amount: Number(…), date })`; éxito «Aporte registrado.» y `onSaved()`; 403 → `warning` y cerrar; 404 → `error` y cerrar; resto → campos + `Alert`.
- `ContributionsSection`: botón «Aportar» (`AddIcon`, `contained`, `size="small"`) si `plan.status === 'A'`, también en el `EmptyState`; `formOpen` monta el diálogo; `onSaved` → cerrar, recargar las dos listas y `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl` (plan §12): aporte con fecha futura al plan 1 → 400 «La fecha del aporte no puede ser futura.» (no crea nada).
- Recorrido (sobre un plan demo propio, **nunca** el plan 1): selector de Laura con «Bolsillo Efectivo (Efectivo)» y «Nequi Personal (Billetera Digital)», sin «Cuenta Archivada»; fecha = hoy sin días futuros (CA-23, CA-24). Monto 0 → mensaje bajo «Monto» (CA-27). Aporte válido → «Aporte registrado.», la fila aparece y el progreso se recarga (CA-25). Aporte que supera la meta → barra llena, «Falta» «$ 0», el plan sigue «Activo» (CA-13, CA-26).
- En un plan cerrado o archivado no hay «Aportar» (CA-30; se ve en T12).
- CA-29 (sin cuentas activas / 403 de cuentas): revisión de código; no hay usuario semilla sin cuentas activas.
- Limpieza: el plan demo con aportes no se puede borrar (409); retirarle los aportes cuando exista T14 o anotarlo para el reinicio del backend (plan §12, Limpieza).

**Commit:** `feat(savings-plans): register contributions from active financial accounts (savings-plans T09)`

---

## T10 — Invitar (`InviteParticipantDialog`) [P] *(núcleo)*

**Cubre:** HU-06, CA-31 a CA-36, RN-05, RN-09, RN-16, C-07, C-16; plan §6 (`InviteParticipantDialog`), §8 (invitar), §9 (invitar), §10
**Depende de:** T07 (independiente de T09)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/InviteParticipantDialog.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsSection.jsx`

**Cambios**

- `InviteParticipantDialog` (`planId`, `onClose`, `onSaved`): campos `inviteeEmail` (`type="email"`) e `individualGoal` (opcional); `validate` y body del plan §8; botón «Invitar» (`submitLabel`). Errores: 404 → `Alert` «No encontramos una persona registrada con ese correo.» con el diálogo abierto (C-07); 403 → `warning` y cerrar; resto (400, 409) → campos + `Alert` con `detail`. Si `save` pasa de `complexity 10`, extraer `inviteErrorMessage(error)` (función pura del archivo).
- `ParticipantsSection`: botón «Invitar» (`PersonAddIcon`, `size="small"`) si `isOwner && plan.status === 'A' && plan.shared === 'S'`; `inviteOpen` monta el diálogo; `onSaved` → cerrar, `reload()` y `onChanged()` (C-16).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl`: invitar a Mateo en el plan 1 → 409; invitar `nadie@icesi.edu.co` → 404 (ninguno cambia datos).
- Recorrido §12-5 a §12-7 sobre «Demo sustentación» (compartido, creado con «Nuevo plan»): 404 en el `Alert` con lo escrito; Mateo → «Invitación enviada.» y fila «Invitado»; repetir → «La persona ya está invitada o participa en el plan.» (CA-32 a CA-34). Correo vacío → mensaje bajo el campo (CA-35).
- Mateo en el plan 1 no ve «Invitar»; un plan individual tampoco (CA-36).

**Commit:** `feat(savings-plans): invite participants to shared plans (savings-plans T10)`

---

## T11 — Invitaciones: aceptar y rechazar (demo completa) *(núcleo)*

**Cubre:** HU-07, HU-15, CA-37 a CA-42, CA-64, CA-65, RN-14, C-06, C-17; plan §6 (`InvitationsPage`), §7, §9 (invitaciones), §11, §12 bloque A
**Depende de:** T09, T10

**Archivos**

- `[modificar]` `src/pages/savings-plans/InvitationsPage.jsx`

**Cambios**

- `useFetch(() => savingsPlanService.getInvitations(), [])`; `PageHeader` «Invitaciones», subtítulo «Planes compartidos a los que te invitaron», `backTo="/savings-plans"`.
- `DataTable` con `getRowId={(row) => row.participantId}` y columnas Plan, Propietario, Acciones (`InvitationActions`, mismo archivo: «Aceptar» con `loading` en la fila `acceptingId` y todos los botones `disabled` mientras haya uno en curso; «Rechazar» abre la confirmación).
- Aceptar → `acceptInvitation(planId)` → «Te uniste al plan {planName}.» y `navigate(`/savings-plans/${planId}`)` (C-06). Rechazar → `ConfirmDialog` «¿Rechazar la invitación a {planName}?» (`confirmLabel="Rechazar"`) → «Invitación rechazada.» y `reload()`. Error en ambos → notificación (`warning` si 403, si no `error`) con `getErrorMessage` y `reload()` (CA-40).
- Vacío → `EmptyState` «No tienes invitaciones pendientes» con «Ir a mis planes» (`Link`). Error de carga → `ErrorAlert`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-8 a §12-10: Mateo ve «Invitaciones (1)», la fila «Demo sustentación · Laura Pérez», acepta → navega al detalle sin botones de propietario (CA-37, CA-38, CA-64).
- **Demo completa** §12-1 a §12-14 de principio a fin con Laura y Mateo (C-17): crear → invitar → aceptar → aportar → ambos ven el mismo avance.
- Laura sin invitaciones → `EmptyState` y «Ir a mis planes» (CA-41). Rechazo y CA-40 se ven en T13/§12-22.
- `sin.permisos` en `/savings-plans/invitations` → `/forbidden` (CA-63). Token borrado → `/login?expired=1` (CA-65).

**Commit:** `feat(savings-plans): accept and reject plan invitations (savings-plans T11)`

---

## T12 — Acciones del plan: cerrar, archivar y salir (`PlanActions`) *(administración)*

**Cubre:** HU-08, HU-09, HU-11, CA-43 a CA-48, CA-52 a CA-54, RN-06, RN-07, RN-08, RN-14, C-09; plan §6 (`PlanActions`), §7, §9, §10, §11
**Depende de:** T11

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/PlanActions.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `PlanActions` (`plan`, `progress`, `isOwner`, `onChanged`): tabla de módulo `ACTIONS` con `close`, `archive`, `leave` (título, `message(plan)`, `confirmLabel`, `confirmColor`, `run`, `success`, `navigates`); `visibleActions` con `ownerActions` / `memberActions` (plan §10); botones `outlined` del plan §11; un `ConfirmDialog` con `pending`/`running`.
- Éxito: notificar; `leave` → `navigate('/savings-plans')`; el resto → cerrar y `onChanged()`. Error: notificación (`warning`/`error`), cerrar y `onChanged()`.
- Página: `actions={plan ? <PlanActions plan={plan} progress={progressFetch.data} isOwner={isOwner} onChanged={reloadAll} /> : null}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl`: `PATCH /savings-plans/1/close` como Mateo → 403; como Laura → 400 «La meta todavía no se ha alcanzado.» (sin cambios).
- Recorrido §12-16 y §12-18 sobre «Demo sustentación»: «Cerrar plan» solo con la meta alcanzada → «Plan cerrado.» y desaparecen las acciones de RN-07 (CA-43, CA-44); «Archivar» → «Plan archivado.» (CA-46, CA-47). §12-21: Mateo «Salir del plan» en «Demo 3» → «Saliste del plan.» y el plan ya no está en su listado (CA-52, CA-53).
- Laura no ve «Salir del plan»; Mateo no ve «Cerrar plan» ni «Archivar» (CA-52, CA-64). Plan 1 de Laura: sin «Cerrar plan» (CA-43).

**Commit:** `feat(savings-plans): close, archive and leave plans with confirmation (savings-plans T12)`

---

## T13 — Retirar participante [P] *(administración)*

**Cubre:** HU-10, CA-49 a CA-51, RN-04, RN-06, RN-14; plan §6 (`ParticipantsTable`, `ParticipantsSection`), §9, §10
**Depende de:** T12 (paralela con T14)

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/ParticipantsTable.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsSection.jsx`

**Cambios**

- `ParticipantsTable`: columna «Acciones» si `canManage`; `ParticipantRowActions` (mismo archivo) con «Retirar» (`PersonRemoveIcon`, `error`, `Tooltip`, `aria-label="Retirar participante"`) solo en filas `invited`/`accepted` que no son del propietario.
- `ParticipantsSection`: `canManage = isOwner && plan.status === 'A'`; `toWithdraw`, `withdrawing`; `ConfirmDialog` «¿Retirar a {participantName} del plan? Sus aportes se conservan.» (`confirmLabel="Retirar"`); éxito «Participante retirado.»; error → notificación (`warning`/`error`); siempre `reload()` + `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-19 y §12-20 sobre «Demo 2»: «Participante retirado.», Mateo «Retirado», acumulado sin cambios; la fila de Laura y las «Retirado» sin botón; Mateo ya no abre el plan (404) (CA-49, CA-50, CA-16).
- §12-22: reinvitar a Mateo en «Demo 3» (200, reutiliza la fila) y Mateo rechaza → «Invitación rechazada.» (CA-32, CA-39).

**Commit:** `feat(savings-plans): withdraw participants from a plan (savings-plans T13)`

---

## T14 — Retirar aporte [P] *(administración)*

**Cubre:** HU-12, CA-55 a CA-57, RN-04, RN-07, RN-19, C-02; plan §6 (`ContributionsSection`), §9, §10
**Depende de:** T12 (paralela con T13)

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/ContributionsSection.jsx`
- `[nuevo]` `src/pages/savings-plans/components/ContributionRowActions.jsx` (solo si la sección pasa de 250 líneas; anotarlo en el informe)

**Cambios**

- Columna «Acciones» con «Retirar aporte» (`UndoIcon`, `error`, `Tooltip`, `aria-label`) solo si `myIds.has(row.id) && row.status === 'A'` (en cualquier estado del plan).
- `ConfirmDialog` «¿Retirar el aporte de {formatMoney(amount)} del {formatDate(date)}? Dejará de contar en el acumulado.» (`confirmLabel="Retirar"`); éxito «Aporte retirado.»; error → notificación; siempre recargar las dos listas + `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-15 sobre «Demo sustentación»: «Cancelar» no hace nada; confirmar → «Aporte retirado.», fila gris «Retirado» sin botón, el acumulado y el porcentaje bajan (CA-55, CA-56). Laura no ve «Retirar» en el aporte de Mateo (CA-55).
- En un plan «Cerrado» sigue «Retirar» en los aportes activos propios (RN-07, §12-16).

**Commit:** `feat(savings-plans): withdraw own contributions with confirmation (savings-plans T14)`

---

## T15 — Editar y eliminar plan *(secundaria)*

**Cubre:** HU-13, HU-14, CA-58 a CA-62, RN-11, C-11; plan §6 (`PlanActions`, `SavingsPlanFormDialog`), §8, §9, §10
**Depende de:** T12

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/PlanActions.jsx`

**Cambios**

- «Editar» (`EditIcon`) si `isOwner && active`: `editOpen` monta `SavingsPlanFormDialog plan={plan}`; `onSaved` → cerrar y `onChanged()` (el diálogo ya notifica «Plan actualizado.»).
- «Eliminar» (`DeleteIcon`, `error`) si `isOwner`: nueva entrada `remove` en `ACTIONS` («¿Eliminar el plan {nombre}?», `confirmLabel="Eliminar"`, éxito «Plan eliminado.», `navigates: true`). 409 → notificación `error` con el `detail` (CA-62).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-23, §12-24 y §12-26: pasar «Demo 3» a individual → `Alert` «Un plan individual no admite otros participantes.»; editar meta y descripción → «Plan actualizado.» (CA-58, CA-59); «Demo 4» individual sin aportes → «Plan eliminado.» y vuelve al listado (CA-61). §12-17: «Eliminar» en «Demo sustentación» → 409 (CA-62).
- CA-60 (plan vencido): revisión de código (sin `min` al editar); no hay plan vencido en la semilla.

**Commit:** `feat(savings-plans): edit and delete plans from the detail page (savings-plans T15)`

---

## T16 — Meta individual (`ParticipantGoalDialog`) [P] *(secundaria)*

**Cubre:** HU-16, CA-66, CA-67, RN-12; plan §6 (`ParticipantGoalDialog`, `ParticipantsTable`), §8 (meta), §10
**Depende de:** T13 (independiente de T15)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ParticipantGoalDialog.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsTable.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsSection.jsx`

**Cambios**

- `ParticipantGoalDialog` (`planId`, `participant`, `onClose`, `onSaved`): campo `individualGoal` (vacío = `null`); validación «El monto debe ser mayor que cero.» si se llena; `updateParticipantGoal`; éxito «Meta individual actualizada.».
- `ParticipantRowActions`: «Meta» (`FlagIcon`, `Tooltip`, `aria-label="Meta individual"`) en filas `invited`/`accepted`.
- `ParticipantsSection`: `goalParticipant` monta el diálogo; `onSaved` → cerrar, `reload()` y `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-25: 0 → mensaje bajo el campo; 50000 → «Meta individual actualizada.» con barra y porcentaje individual; vaciar → «—» (CA-66, CA-67).

**Commit:** `feat(savings-plans): set individual goals for participants (savings-plans T16)`

---

## T17 — Verificación final y explicación de estudio

**Cubre:** todo el feature

**Archivos**

- `[nuevo]` `.claude/explanations/savings-plans.md`
- `[nuevo]` `.claude/tasks/savings-plans-report.md` (informe de `sdd-implement`, si no se creó antes)
- `[modificar]` `.claude/specs/savings-plans.md`, `.claude/plan/savings-plans.md`, `.claude/tasks/savings-plans.md`, `AGENTS.md`

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] Contrato con `curl` del plan §12 repetido; ids creados y borrados anotados.
- [ ] Recorrido completo del plan (§12-1 a §12-31) sobre una base recién iniciada del backend, con `laura.perez` y `mateo.rios` (demo completa, bloque A), `admin.sistema` (sin planes) y `sin.permisos` (`/forbidden`). ⏳ pendiente para la persona si no hay navegador.
- [ ] Errores del API vistos en pantalla según `architecture.md` (400 por campo y sin campo, 403, 404 —incluido el de invitar en el formulario—, 409).
- [ ] Requisito 8 en las tres pantallas: colores semánticos, todo botón con acción, hover/foco/deshabilitado/carga, «Volver», responsive a 375 px.
- [ ] Revisión de código de RN-05 a RN-09 (visibilidad de cada botón, plan §10).
- [ ] Toda HU, CA y RN de la spec cubierta (tablas de trazabilidad del plan §1).
- [ ] **Limpieza de datos** (plan §12): archivar los planes demo activos, retirar sus aportes activos, borrar los que lo permitan y pedir a la persona reiniciar el backend antes de la sustentación; el plan 1 y las cuentas semilla sin cambios (comprobar con `curl` `GET /savings-plans/1/progress` → acumulado 350000.00).
- [ ] Avisos en el informe: a B (`accountService.getAll()` y `FormDialog.submitDisabled`) y del conflicto de `formatPercent` con `dashboard-reports`.
- [ ] `.claude/explanations/savings-plans.md`: qué se hizo, cómo y por qué (C-01 a C-17 y las decisiones del plan §13), el código de cada pieza ligado a los conceptos de clase (`professor-s14-s16.md`: `useState`, `useFetch`/`useEffect`, datos derivados, React Router, Axios, guardas, Context, props y callbacks), el guion de la demo y preguntas probables de sustentación.
- [ ] Estados actualizados: spec, plan y tasks → `Implementado`; fila de `savings-plans` en `AGENTS.md`.

**Commit:** `docs(savings-plans): verify feature and add study explanation (savings-plans T17)`
