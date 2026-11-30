# Tasks: Planes de ahorro (savings-plans)

| Campo | Valor |
|-------|-------|
| Slug | `savings-plans` |
| Plan | [`plan/savings-plans.md`](../plan/savings-plans.md) (Aprobado — Aprobado por el agente controlador (2026-11-29) — la persona puede revisarlo) |
| Responsable | C |
| Rama | `feature/front-savings-plans` (worktree `finanzas-front-savings`) |
| Estado | Pendiente |
| Bloqueos externos | T02: el orquestador fusiona `feature/front-dashboard-reports` **antes** de que empiece el implementador (trae `formatPercent`). `accountService` de B es stub: T01 implementa solo `getAll()` (C-12). No se modifica ningún componente de B (C-18). Los recorridos necesitan el backend en `dev` con la base recién iniciada. |

**Nota de verificación:** los recorridos usan `laura.perez@icesi.edu.co` / `password123` salvo que se indique otro usuario. Datos de `data.sql` en el plan §12; «§12-n» es el paso n de esa tabla. Sin navegador en el pipeline: el agente verifica lint, build y el contrato con `curl` (bloque «Contrato con `curl`» del plan §12: solo `GET` y errores que no cambian datos, más el «Demo curl» que se crea y **se borra**); los recorridos en el navegador quedan ⏳ **pendientes para la persona**. **Nunca** se escribe sobre el plan semilla 1 ni sobre las cuentas semilla (plan §12, «Regla de datos»): antes de la primera escritura el agente toma la **línea base** con `curl` y la repite al final; los dos `curl` de error sobre el plan 1 (cerrar → 400, invitar a Mateo → 409) solo se corren si la línea base confirma su precondición.

**Prioridad (spec §1, C-17):** T01–T10 son **núcleo** (T02 es la fusión que hace el orquestador): al terminar T10 funciona la demo completa (§12-1 a §12-14: Laura crea un plan compartido → invita a Mateo → Mateo acepta → aporta → ambos ven el progreso). T11–T13 son **administración**; T14–T15, **secundarias**; T16, verificación final.

## Progreso

- [x] T01 — `savingsPlanService` (19 funciones) y `accountService.getAll()` *(núcleo)*
- [x] T02 — Fusionar `feature/front-dashboard-reports` (la hace el orquestador; aquí solo se comprueba) *(núcleo)*
- [x] T03 — Listado de planes y botón «Invitaciones (n)» *(núcleo)*
- [x] T04 — Crear plan (`SavingsPlanFormDialog`) *(núcleo)*
- [x] T05 — Detalle: datos, progreso y 404 *(núcleo)*
- [x] T06 — Tabla de participantes (solo lectura) [P] *(núcleo)*
- [x] T07 — Tabla de aportes (solo lectura) [P] *(núcleo)*
- [x] T08 — Aportar (`ContributionFormDialog`) *(núcleo)*
- [x] T09 — Invitar (`InviteParticipantDialog`) [P] *(núcleo)*
- [x] T10 — Invitaciones: aceptar y rechazar (demo completa) *(núcleo)*
- [x] T11 — Acciones del plan: cerrar, archivar y salir (`PlanActions`) *(administración)*
- [x] T12 — Retirar participante [P] *(administración)*
- [x] T13 — Retirar aporte [P] *(administración)*
- [x] T14 — Editar y eliminar plan *(secundaria)*
- [x] T15 — Meta individual (`ParticipantGoalDialog`) [P] *(secundaria)*
- [ ] T16 — Verificación final y explicación de estudio: código verificado (lint 0/0, build, contrato `GET` con `curl`, sin hallazgos bloqueantes ni importantes; explicación escrita); falta recorrido en navegador ⏳

Paralelas: T06 y T07 después de T05; T09 después de T06 (independiente de T08); T12 y T13 entre sí; T15 independiente de T14. T02 (fusión) ya está hecha cuando empieza el implementador: se comprueba primero. Orden recomendado: T02 (comprobar) → T01 → T03 → T04 → T05 → T06 → T07 → T08 → T09 → T10 → T11 → T12 → T13 → T14 → T15 → T16.

**Reglas para todas las tareas (guía del profesor y ESLint):** hooks solo en el nivel superior y **antes** de cualquier `return` temprano; ningún `useEffect` nuevo (las cargas son `useFetch` y los datos derivados se calculan en el render); los POST/PUT/PATCH/DELETE en el manejador del evento con `try/catch` (S16); diálogos de formulario **montados solo mientras están abiertos** (`react-hooks/set-state-in-effect`); `key` estable (id del recurso), nunca el índice; no mutar (`[...rows].sort`); colores solo con tokens del tema; `complexity ≤ 10`, 120 líneas por función, 250 por archivo, `max-params ≤ 4`, sin ternarios anidados (piezas pequeñas en componentes del mismo archivo definidos fuera del padre); textos visibles en español con tildes; cada archivo con su JSDoc de encabezado («Responsable: Persona C» y props); `curly: all` (llaves también en el `return` del 404). **Cada tarea compila sola y sin código muerto:** ESLint (`no-unused-vars`) marca también las props desestructuradas, estados y variables sin uso, así que cada tarea declara solo lo que ya usa y las tareas siguientes agregan el resto (plan §6, «Construcción incremental»). No se modifica ningún componente compartido (`components/`, `hooks/`, `utils/`).

---

## T01 — `savingsPlanService` (19 funciones) y `accountService.getAll()` *(núcleo)*

**Cubre:** plan §3, §4; RN-12, RN-15, C-02, C-12
**Depende de:** —

**Archivos**

- `[modificar]` `src/services/savingsPlanService.js`
- `[modificar]` `src/services/accountService.js`

**Cambios**

- `savingsPlanService`: borrar la línea `eslint-disable-next-line no-unused-vars` y el `TODO`; exportar `getAll`, `getById`, `create`, `update`, `remove`, `getProgress`, `close`, `archive`, `getInvitations`, `acceptInvitation`, `rejectInvitation`, `leave`, `getParticipants`, `inviteParticipant`, `updateParticipantGoal`, `withdrawParticipant`, `getContributions(planId, params)` (con `{ params }`), `createContribution`, `withdrawContribution`, con las rutas del plan §4. Cada una `async`, devuelve `res.data` (`remove` no devuelve nada), sin `try/catch`, con un JSDoc de una línea. Los `PATCH` (`close`, `archive`, `acceptInvitation`, `rejectInvitation`, `leave`, `withdrawParticipant`, `withdrawContribution`) van **sin body** (`api.patch(url)`); `getContributions(planId, params)` → `api.get(url, { params })`, llamado sin `params` (todos) o con `{ mine: true }` (T13).
- Comentario de encabezado con los endpoints usados (formato de `debtService`) y los que no se usan (E10, E15, E17, E19, E22).
- `accountService`: borrar la línea `eslint-disable`; exportar solo `getAll()` → `api.get('/accounts')`; encabezado: «Responsable: Persona B. `getAll()` lo agregó C para el selector de aportes de `savings-plans` (C-12); consérvalo al implementar el resto.».

**Validación**

- `npm run lint` y `npm run build` en verde.
- `curl` del plan §12 (bloque de `GET`, que también es la **línea base**): respuestas iguales a las de la spec («Hallazgos del contrato real»); `?mine=true` de Laura solo trae el aporte 1 y el de Mateo solo el 2. Guardar la salida de la línea base para compararla en T16.
- Recorrido: se valida en T03 y T05, primeras pantallas que llaman al servicio.

**Commit:** `feat(savings-plans): implement savings plan service and accounts getAll (savings-plans T01)`

---

## T02 — Fusionar `feature/front-dashboard-reports` *(núcleo)*

**Cubre:** plan §6.2; RN-17, C-15 (`formatPercent`)
**Depende de:** — (la hace el **orquestador** antes de que empiece el implementador)

**Archivos**

- Ninguno que escriba el implementador. La fusión trae de `dashboard-reports`: `utils/format.js` (`formatPercent`, `formatCompactMoney`, `MONTH_NAMES`, `shortMonth`), `constants/domainCodes.js` (`BUDGET_ALERT_LEVELS`), `services/reportService.js`, `pages/dashboard/**`, `pages/reports/**` y sus documentos (`.claude/…/dashboard-reports*`, `conventions.md`).

**Cambios**

- Ninguno. No se copia ni se reescribe `formatPercent`: el feature usa `formatPercent` de `utils/format.js` (de `dashboard-reports`).
- Si la fusión todavía no está hecha, **no** se hace aquí: se detiene y se avisa al orquestador. (Conflicto conocido al fusionar, comprobado con `git merge-tree`: solo `AGENTS.md`, porque las filas de `savings-plans` y `dashboard-reports` son contiguas; se resuelve conservando las dos filas, la de `savings-plans` de esta rama y la de `dashboard-reports` de la otra.)

**Validación**

- `git log --oneline --merges -1` muestra la fusión de `feature/front-dashboard-reports`; `git status` limpio.
- `grep -c "export function formatPercent" src/utils/format.js` → `1` (una sola definición) y `grep -n "BUDGET_ALERT_LEVELS" src/constants/domainCodes.js` la encuentra.
- `git ls-files -u` sin resultados (ningún archivo sin resolver) y `AGENTS.md` con las filas de `savings-plans` y `dashboard-reports`.
- `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde sobre la rama fusionada.

**Commit:** ninguno propio (el commit es el de la fusión que hace el orquestador). Se marca `[x]` en el progreso junto con el commit de T01.

---

## T03 — Listado de planes y botón «Invitaciones (n)» *(núcleo)*

**Cubre:** HU-01, HU-15, CA-01 a CA-03, CA-05, CA-06, CA-63, RN-02, RN-18, C-03, C-05, C-14 (CA-04 completo en T04); plan §6 (`SavingsPlansPage`), §7, §9 (listado, contador), §11
**Depende de:** T01, T02

**Archivos**

- `[modificar]` `src/pages/savings-plans/SavingsPlansPage.jsx`

**Cambios**

- `useFetch(() => savingsPlanService.getAll(), [])` y `useFetch(() => savingsPlanService.getInvitations(), [])`.
- `PageHeader` «Planes de ahorro», subtítulo «Metas de ahorro individuales y compartidas», acciones `ListHeaderActions` (mismo archivo): «Invitaciones» / «Invitaciones (n)» (`MailIcon`, `outlined`, `component={Link} to="/savings-plans/invitations"`; número solo si hay ≥ 1 y E7 no falló). «Nuevo plan» **no** se pone aquí: llega en T04 junto con su diálogo y su estado `createOpen` (un `useState` sin usar rompe el lint y un botón sin acción incumple el requisito 8).
- Columnas del plan §11 con `renderCodeChip(SAVINGS_PLAN_SHARED | SAVINGS_PLAN_STATUSES, …)`, `MoneyText` y `formatDate`; `onRowClick={(row) => navigate(`/savings-plans/${row.id}`)}`. Sin avance ni filtros (C-03, C-14).
- Todos los hooks (`useNavigate`, los dos `useFetch`) al inicio del componente, antes de cualquier `return`. Error → `ErrorAlert` con `onRetry={reload}`. Sin planes (cargado y vacío) → `EmptyState` «Aún no tienes planes de ahorro» en lugar de la tabla (el `emptyMessage` de `DataTable` no admite botón; la acción «Nuevo plan» se agrega en T04).
- Reemplazar el JSDoc del stub (quitar el `TODO` del avance en la lista).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-1: una fila «Viaje Brasil 2027», «Compartido», «Laura Pérez», «$ 2.500.000», «15 de jun de 2027», «Activo»; «Invitaciones» sin número (CA-01, CA-03, CA-06). Igual con `mateo.rios`.
- Clic en la fila → `/savings-plans/1` (todavía stub) (CA-02). «Invitaciones» → `/savings-plans/invitations` (stub).
- §12-27: `admin.sistema` → `EmptyState` «Aún no tienes planes de ahorro» (el botón llega en T04). §12-28: `sin.permisos` → `/forbidden`, sin «Planes de ahorro» en el menú (CA-63).
- «Slow 3G» → carga de la tabla; backend caído → `ErrorAlert` y «Reintentar» (CA-05).

**Commit:** `feat(savings-plans): list savings plans with invitations shortcut (savings-plans T03)`

---

## T04 — Crear plan (`SavingsPlanFormDialog`) *(núcleo)*

**Cubre:** HU-02, CA-04 (botón del vacío), CA-07 a CA-10, RN-11, RN-12, RN-13, C-11; plan §6 (`SavingsPlanFormDialog`), §8 (plan), §9 (crear)
**Depende de:** T03

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/SavingsPlanFormDialog.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlansPage.jsx`

**Cambios**

- `SavingsPlanFormDialog` (`plan = null`, `onClose`, `onSaved`): `useForm(toFormValues(plan))`, `submitting`, `formError`; campos del plan §8 con `name` = campo del DTO; `targetDate` con `min: todayInBogota()` solo si `!plan`; `shared` con `TextField select` desde `SAVINGS_PLAN_SHARED` (por defecto `'N'`).
- `validate(values)` con los mensajes del backend; `toBody(values)` con los 5 campos (`description` vacía → `null`, `Number(targetAmount)`).
- Envío: `create` o `update`; éxito → «Plan creado.» / «Plan actualizado.» y `onSaved(saved)`. Error: 403 → `warning` y `onClose()`; 404 → `error` y `onClose()`; resto → `setFieldErrors` + `setFormError`.
- `SavingsPlansPage`: `const [createOpen, setCreateOpen] = useState(false)` (junto a los demás hooks, antes de cualquier `return`); botón «Nuevo plan» (`AddIcon`, `contained`) en `ListHeaderActions` y como `action` del `EmptyState` (CA-04), ambos con `onClick={() => setCreateOpen(true)}`; `{createOpen ? <SavingsPlanFormDialog onClose={() => setCreateOpen(false)} onSaved={(saved) => navigate(`/savings-plans/${saved.id}`)} /> : null}` (montado solo mientras está abierto).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-3: guardar vacío → errores bajo nombre, meta y fecha, sin petición (pestaña Red); el calendario no deja días pasados (CA-07, CA-09).
- Fecha pasada escrita a mano → `Alert` «La fecha objetivo no puede ser pasada.» (CA-10). Meta `0.001` → «El monto admite hasta 12 enteros y 2 decimales.» bajo «Meta».
- Crear «Demo T04» individual → «Plan creado.» y navega a `/savings-plans/{id}` (stub hasta T05) (CA-08). **Limpieza:** borrarlo con `curl` `DELETE /savings-plans/{id}` → 204 (no tiene historial) y anotar el id. El agente, sin navegador, prueba lo mismo con el «Demo curl» del plan §12 (crear → 201, borrar → 204, `GET` → 404).
- `admin.sistema` sin planes → `EmptyState` con «Nuevo plan», que abre el diálogo (CA-04).

**Commit:** `feat(savings-plans): create savings plans from a form dialog (savings-plans T04)`

---

## T05 — Detalle: datos, progreso y 404 *(núcleo)*

**Cubre:** HU-03, CA-11 a CA-17, RN-01, RN-03, RN-17, C-10, C-15; plan §6 (`PlanInfoCard`, `PlanProgressCard`), §6.1, §7, §9 (detalle), §11
**Depende de:** T02, T04

**Archivos**

- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`
- `[nuevo]` `src/pages/savings-plans/components/PlanInfoCard.jsx`
- `[nuevo]` `src/pages/savings-plans/components/PlanProgressCard.jsx`

**Cambios**

- Página según el plan §6.1, **sin** `useAuth` ni `isOwner` todavía (llegan en T09, su primer uso): `useParams`, `useFetch` de `getById` y `getProgress` con `[planId]`, `reloadAll`; todos los hooks antes del `return` del 404 (con llaves, `curly`). `PlanNotFound` (mismo archivo): `PageHeader` «Detalle del plan» con `backTo` + `EmptyState` «No encontramos este recurso» con «Volver a planes» (`component={Link} to="/savings-plans"`). `PlanDetailContent` (mismo archivo): error → `ErrorAlert` con `onRetry={reloadAll}`; si no, `PlanInfoCard` y `PlanProgressCard`.
- `PageHeader title={plan?.name ?? 'Detalle del plan'} backTo="/savings-plans"` (las acciones llegan en T11).
- `PlanInfoCard`: chips de modalidad y estado, «Propietario», «Fecha objetivo», «Descripción» o «Sin descripción»; `Skeleton` al cargar.
- `PlanProgressCard`: barra `LinearProgress` (`Math.min(Number(percentage), 100)`, `success` si ≥ 100) + `formatPercent(percentage)` (importado de `utils/format.js`, llegó con T02; no se crea otro); cuatro `StatCard` del plan §11; `monthlyRequired === null` → «La fecha objetivo ya pasó»; `loading` → `Skeleton`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2 (parte de progreso): `/savings-plans/1` → «$ 2.500.000», «$ 350.000», «$ 2.150.000», «14 %», «$ 358.333»; «Volver» → `/savings-plans` (CA-11, CA-12).
- `admin.sistema` en `/savings-plans/1` y `/savings-plans/99999` → «No encontramos este recurso» + «Volver a planes» (CA-16).
- Crear un plan individual nuevo → «0 %», acumulado «$ 0», falta = meta (CA-15); **borrarlo** con `curl` al terminar.
- «Slow 3G» → `Skeleton`; backend caído → `ErrorAlert` (CA-17). CA-13 y CA-14 se ven en §12-14 (T08) y por código (`monthlyRequired === null`).

**Commit:** `feat(savings-plans): show plan detail with progress cards and not found state (savings-plans T05)`

---

## T06 — Tabla de participantes (solo lectura) [P] *(núcleo)*

**Cubre:** HU-04 (participantes), CA-18, CA-19, RN-02, RN-05 (marca «Propietario»), RN-17, C-01; plan §6 (`ParticipantsSection`, `ParticipantsTable`), §7
**Depende de:** T05 (paralela con T07)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ParticipantsSection.jsx`
- `[nuevo]` `src/pages/savings-plans/components/ParticipantsTable.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `ParticipantsSection` (`plan`, `progress`; `isOwner` y `onChanged` llegan en T09): `useFetch(() => savingsPlanService.getParticipants(plan.id), [plan.id])`; título `h6` «Participantes» (el botón «Invitar» llega en T09); error → `ErrorAlert`; `ParticipantsTable`.
- `ParticipantsTable` (`participants`, `progress`, `ownerName`, `loading`; `canManage` y `onWithdraw` llegan en T12, `onEditGoal` en T15): `progressById` en el render; columnas Nombre (+ «Propietario» si `participantName === ownerName`), Estado, Meta individual («—» si `null`), Acumulado («$ 0» si no está en el progreso), Avance (barra + `formatPercent` o «—» si `percentage` es `null`). Sin columna de acciones hasta T12. Celdas en componentes del mismo archivo definidos fuera del padre.
- Página: renderizar la sección debajo de `PlanProgressCard` cuando `plan` cargó, con `plan` y `progress={progressFetch.data}` (`isOwner` y `onChanged={reloadAll}` se pasan desde T09).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2 (participantes): «Laura Pérez» (Propietario, Aceptado, «—», «$ 200.000») y «Mateo Ríos» (Aceptado, «—», «$ 150.000») (CA-18, CA-19). Igual con `mateo.rios`.

**Commit:** `feat(savings-plans): show plan participants with individual progress (savings-plans T06)`

---

## T07 — Tabla de aportes (solo lectura) [P] *(núcleo)*

**Cubre:** HU-04 (aportes), CA-20 a CA-22 (el botón «Aportar» del vacío llega en T08); plan §6 (`ContributionsSection`), §7 (datos derivados), §9 (aportes)
**Depende de:** T05 (paralela con T06)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ContributionsSection.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `ContributionsSection` (`plan`; `onChanged` llega en T08): `useFetch(() => savingsPlanService.getContributions(plan.id), [plan.id])`; `rows` ordenadas en el render sobre una **copia** (`[...(data ?? [])].sort(…)`, fecha desc. y luego id desc.; nunca `data.sort`); columnas Fecha, Participante, Monto, Estado (`CONTRIBUTION_STATUSES`), con `text.disabled` en las filas «Retirado». «Mis aportes» (`?mine=true`) y `myIds` **no** van aquí: llegan en T13, donde se usan.
- Título `h6` «Aportes» (el botón «Aportar» llega en T08). Vacío (cargado y sin filas) → `EmptyState` «Aún no hay aportes» en lugar de la tabla. Error → `ErrorAlert` con `onRetry={reload}`.
- Página: renderizarla debajo de `ParticipantsSection` con `plan` (`onChanged={reloadAll}` desde T08).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-2 (aportes): «4 de oct de 2026 · Mateo Ríos · $ 150.000 · Activo» arriba y «3 de oct de 2026 · Laura Pérez · $ 200.000 · Activo» (CA-20, CA-21).

**Commit:** `feat(savings-plans): list plan contributions newest first (savings-plans T07)`

---

## T08 — Aportar (`ContributionFormDialog`) *(núcleo)*

**Cubre:** HU-05, CA-13, CA-22 (botón del vacío), CA-23 a CA-30, RN-03, RN-07, RN-10, RN-11, C-12, C-13, C-18; plan §6 (`ContributionFormDialog`), §8 (aporte), §9 (aportar), §10
**Depende de:** T07

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ContributionFormDialog.jsx`
- `[modificar]` `src/pages/savings-plans/components/ContributionsSection.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx` (pasa `onChanged`)

**Cambios**

- `ContributionFormDialog` (`planId`, `onClose`, `onSaved`): `useFetch(() => accountService.getAll(), [])` al montarse; `activeAccounts` filtradas en el render; campos del plan §8 (cuenta «{name} ({accountTypeName})», monto, fecha con `max: todayInBogota()`); sin cuentas activas (ya cargadas) → `Alert` `info` «No tienes cuentas activas para aportar.»; mensaje del `Alert` del formulario = `formError || accountsMessage` (calculado en el render, sin efecto). **Sin `submitDisabled` y sin tocar `FormDialog`** (C-18): con el selector vacío, `validate` devuelve «La cuenta financiera es obligatoria.» y no se llama al API.
- Envío: `createContribution(planId, { financialAccountId: Number(…), amount: Number(…), date })`; éxito «Aporte registrado.» y `onSaved()`; 403 → `warning` y cerrar; 404 → `error` y cerrar; resto → campos + `Alert`.
- `ContributionsSection`: nueva prop `onChanged`; estado `formOpen`; botón «Aportar» (`AddIcon`, `contained`, `size="small"`) si `plan.status === 'A'`, también como `action` del `EmptyState` (CA-22); `{formOpen ? <ContributionFormDialog … /> : null}`; `onSaved` → cerrar, `reload()` y `onChanged()`. La página pasa `onChanged={reloadAll}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl` (plan §12): aporte con fecha futura al plan 1 → 400 «La fecha del aporte no puede ser futura.» (no crea nada).
- Recorrido (sobre un plan demo propio, **nunca** el plan 1): selector de Laura con «Bolsillo Efectivo (Efectivo)» y «Nequi Personal (Billetera Digital)», sin «Cuenta Archivada»; fecha = hoy sin días futuros (CA-23, CA-24). Monto 0 → mensaje bajo «Monto» (CA-27). Aporte válido → «Aporte registrado.», la fila aparece y el progreso se recarga (CA-25). Aporte que supera la meta → barra llena, «Falta» «$ 0», el plan sigue «Activo» (CA-13, CA-26).
- En un plan cerrado o archivado no hay «Aportar» (CA-30; se ve en T11).
- CA-29 (sin cuentas activas / 403 de cuentas): revisión de código — con el selector vacío «Guardar» muestra «La cuenta financiera es obligatoria.» y la pestaña Red no registra el `POST`; no hay usuario semilla sin cuentas activas.
- Limpieza: el plan demo con aportes no se puede borrar (409); sus aportes restan del saldo de la cuenta semilla de origen mientras estén activos, así que se retiran en T13 (o con `curl` `PATCH …/contributions/{id}/withdraw` sobre el plan demo, nunca sobre el plan 1) y se anota todo para el reinicio del backend (plan §12, Limpieza).

**Commit:** `feat(savings-plans): register contributions from active financial accounts (savings-plans T08)`

---

## T09 — Invitar (`InviteParticipantDialog`) [P] *(núcleo)*

**Cubre:** HU-06, CA-31 a CA-36, RN-05, RN-09, RN-16, C-07, C-16; plan §6 (`InviteParticipantDialog`), §8 (invitar), §9 (invitar), §10
**Depende de:** T06 (independiente de T08)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/InviteParticipantDialog.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsSection.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `InviteParticipantDialog` (`planId`, `onClose`, `onSaved`): campos `inviteeEmail` (`type="email"`) e `individualGoal` (opcional); `validate` y body del plan §8; botón «Invitar» (`submitLabel`). Errores: 404 → `Alert` «No encontramos una persona registrada con ese correo.» con el diálogo abierto (C-07); 403 → `warning` y cerrar; resto (400, 409) → campos + `Alert` con `detail`. Si `save` pasa de `complexity 10`, extraer `inviteErrorMessage(error)` (función pura del archivo).
- `ParticipantsSection`: nuevas props `isOwner` y `onChanged`; botón «Invitar» (`PersonAddIcon`, `size="small"`) si `isOwner && plan.status === 'A' && plan.shared === 'S'`; `inviteOpen` monta el diálogo (`{inviteOpen ? <InviteParticipantDialog … /> : null}`); `onSaved` → cerrar, `reload()` y `onChanged()` (C-16).
- Página: `const { user } = useAuth();` junto a los demás hooks (antes del `return` del 404) e `isOwner = Boolean(plan) && plan.ownerName === user?.name` (C-01, plan §6.1); pasa `isOwner` y `onChanged={reloadAll}` a `ParticipantsSection`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl`: invitar `nadie@icesi.edu.co` en el plan 1 → 404; invitar a Mateo en el plan 1 → 409, **solo si** antes `GET savings-plans/1/participants` muestra a Mateo `accepted` (si no, el backend lo reinvitaría y cambiaría la semilla: no se corre y se avisa). Ninguno cambia datos.
- Recorrido §12-5 a §12-7 sobre «Demo sustentación» (compartido, creado con «Nuevo plan»): 404 en el `Alert` con lo escrito; Mateo → «Invitación enviada.» y fila «Invitado»; repetir → «La persona ya está invitada o participa en el plan.» (CA-32 a CA-34). Correo vacío → mensaje bajo el campo (CA-35).
- Mateo en el plan 1 no ve «Invitar»; un plan individual tampoco (CA-36).

**Commit:** `feat(savings-plans): invite participants to shared plans (savings-plans T09)`

---

## T10 — Invitaciones: aceptar y rechazar (demo completa) *(núcleo)*

**Cubre:** HU-07, HU-15, CA-37 a CA-42, CA-64, CA-65, RN-14, C-06, C-17; plan §6 (`InvitationsPage`), §7, §9 (invitaciones), §11, §12 bloque A
**Depende de:** T08, T09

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
- Laura sin invitaciones → `EmptyState` y «Ir a mis planes» (CA-41). Rechazo y CA-40 se ven en T12/§12-22.
- `sin.permisos` en `/savings-plans/invitations` → `/forbidden` (CA-63). Token borrado → `/login?expired=1` (CA-65).

**Commit:** `feat(savings-plans): accept and reject plan invitations (savings-plans T10)`

---

## T11 — Acciones del plan: cerrar, archivar y salir (`PlanActions`) *(administración)*

**Cubre:** HU-08, HU-09, HU-11, CA-43 a CA-48, CA-52 a CA-54, RN-06, RN-07, RN-08, RN-14, C-09; plan §6 (`PlanActions`), §7, §9, §10, §11
**Depende de:** T10

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/PlanActions.jsx`
- `[modificar]` `src/pages/savings-plans/SavingsPlanDetailPage.jsx`

**Cambios**

- `PlanActions` (`plan`, `progress`, `isOwner`, `onChanged`): tabla de módulo `ACTIONS` con `close`, `archive`, `leave` (título, `message(plan)`, `confirmLabel`, `confirmColor`, `run`, `success`, `navigates`); `visibleActions` con `ownerActions` / `memberActions` (plan §10); botones `outlined` del plan §11; un `ConfirmDialog` con `pending`/`running`.
- Éxito: notificar; `leave` → `navigate('/savings-plans')`; el resto → cerrar y `onChanged()`. Error: notificación (`warning`/`error`), cerrar y `onChanged()`.
- Página: `actions={plan ? <PlanActions plan={plan} progress={progressFetch.data} isOwner={isOwner} onChanged={reloadAll} /> : null}`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl`: `PATCH /savings-plans/1/close` como Mateo → 403; como Laura → 400 «La meta todavía no se ha alcanzado.», **solo si** `GET savings-plans/1/progress` da acumulado 350000.00 (< meta). Sin cambios. Ninguna otra acción de administración se prueba sobre el plan 1.
- Recorrido §12-16 y §12-18 sobre «Demo sustentación»: «Cerrar plan» solo con la meta alcanzada → «Plan cerrado.» y desaparecen las acciones de RN-07 (CA-43, CA-44); «Archivar» → «Plan archivado.» (CA-46, CA-47). §12-21: Mateo «Salir del plan» en «Demo 3» → «Saliste del plan.» y el plan ya no está en su listado (CA-52, CA-53).
- Laura no ve «Salir del plan»; Mateo no ve «Cerrar plan» ni «Archivar» (CA-52, CA-64). Plan 1 de Laura: sin «Cerrar plan» (CA-43).

**Commit:** `feat(savings-plans): close, archive and leave plans with confirmation (savings-plans T11)`

---

## T12 — Retirar participante [P] *(administración)*

**Cubre:** HU-10, CA-49 a CA-51, RN-04, RN-06, RN-14; plan §6 (`ParticipantsTable`, `ParticipantsSection`), §9, §10
**Depende de:** T11 (paralela con T13)

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/ParticipantsTable.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsSection.jsx`

**Cambios**

- `ParticipantsTable`: nuevas props `canManage` y `onWithdraw`; columna «Acciones» (`field: 'actions'`) solo si `canManage` (el arreglo de columnas se arma en el render con una copia: `canManage ? [...BASE_COLUMNS, actionsColumn] : BASE_COLUMNS`); `ParticipantRowActions` (mismo archivo, fuera del padre) con «Retirar» (`PersonRemoveIcon`, `error`, `Tooltip`, `aria-label="Retirar participante"`) solo en filas `invited`/`accepted` que no son del propietario.
- `ParticipantsSection`: `canManage = isOwner && plan.status === 'A'`; `toWithdraw`, `withdrawing`; `ConfirmDialog` «¿Retirar a {participantName} del plan? Sus aportes se conservan.» (`confirmLabel="Retirar"`); éxito «Participante retirado.»; error → notificación (`warning`/`error`); siempre `reload()` + `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-19 y §12-20 sobre «Demo 2»: «Participante retirado.», Mateo «Retirado», acumulado sin cambios; la fila de Laura y las «Retirado» sin botón; Mateo ya no abre el plan (404) (CA-49, CA-50, CA-16).
- §12-22: reinvitar a Mateo en «Demo 3» (200, reutiliza la fila) y Mateo rechaza → «Invitación rechazada.» (CA-32, CA-39).

**Commit:** `feat(savings-plans): withdraw participants from a plan (savings-plans T12)`

---

## T13 — Retirar aporte [P] *(administración)*

**Cubre:** HU-12, CA-25 («Retirar» en el aporte nuevo), CA-55 a CA-57, RN-04, RN-07, RN-19, C-02; plan §4 (`?mine=true`), §6 (`ContributionsSection`), §7, §9, §10
**Depende de:** T11 (paralela con T12)

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/ContributionsSection.jsx`
- `[nuevo]` `src/pages/savings-plans/components/ContributionRowActions.jsx` (solo si la sección pasa de 250 líneas; anotarlo en el informe)

**Cambios**

- Segundo `useFetch(() => savingsPlanService.getContributions(plan.id, { mine: true }), [plan.id])` (C-02) junto al primero, al inicio del componente; `myIds = new Set((mine ?? []).map((c) => c.id))` en el render. Si `mine` falla, no aparece «Retirar» y la tabla sigue (sin `ErrorAlert` propio).
- Columna «Acciones» con «Retirar aporte» (`UndoIcon`, `error`, `Tooltip`, `aria-label="Retirar aporte"`) solo si `myIds.has(row.id) && row.status === 'A'` (en cualquier estado del plan; `mine` también trae los retirados del actor, por eso se exige `'A'`).
- `ConfirmDialog` «¿Retirar el aporte de {formatMoney(amount)} del {formatDate(date)}? Dejará de contar en el acumulado.» (`confirmLabel="Retirar"`); éxito «Aporte retirado.»; error → notificación (`warning` si 403, si no `error`); siempre recargar las dos listas + `onChanged()`. Tras aportar (T08) también se recarga `mine`, para que el aporte nuevo traiga «Retirar» (CA-25).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Contrato con `curl`: `?mine=true` de Laura en el plan 1 → solo el aporte 1; de Mateo → solo el 2 (solo lectura).
- Pestaña Red: dos peticiones a `contributions` (una con `mine=true`) (C-02).
- Recorrido §12-15 sobre «Demo sustentación»: «Cancelar» no hace nada; confirmar → «Aporte retirado.», fila gris «Retirado» sin botón, el acumulado y el porcentaje bajan (CA-55, CA-56). Laura no ve «Retirar» en el aporte de Mateo (CA-55).
- En un plan «Cerrado» sigue «Retirar» en los aportes activos propios (RN-07, §12-16).

**Commit:** `feat(savings-plans): withdraw own contributions with confirmation (savings-plans T13)`

---

## T14 — Editar y eliminar plan *(secundaria)*

**Cubre:** HU-13, HU-14, CA-58 a CA-62, RN-11, C-11; plan §6 (`PlanActions`, `SavingsPlanFormDialog`), §8, §9, §10
**Depende de:** T11

**Archivos**

- `[modificar]` `src/pages/savings-plans/components/PlanActions.jsx`

**Cambios**

- «Editar» (`EditIcon`) si `isOwner && active`: `editOpen` monta `SavingsPlanFormDialog plan={plan}`; `onSaved` → cerrar y `onChanged()` (el diálogo ya notifica «Plan actualizado.»).
- «Eliminar» (`DeleteIcon`, `error`) si `isOwner`: nueva entrada `remove` en `ACTIONS` («¿Eliminar el plan {nombre}?», `confirmLabel="Eliminar"`, éxito «Plan eliminado.», `navigates: true`). 409 → notificación `error` con el `detail` (CA-62).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-23, §12-24 y §12-26: pasar «Demo 3» a individual → `Alert` «Un plan individual no admite otros participantes.»; editar meta y descripción → «Plan actualizado.» (CA-58, CA-59); «Demo 4» individual sin aportes → «Plan eliminado.» y vuelve al listado (CA-61). §12-17: «Eliminar» en «Demo sustentación» → 409 (CA-62).
- CA-60 (plan vencido): revisión de código (sin `min` al editar); no hay plan vencido en la semilla.

**Commit:** `feat(savings-plans): edit and delete plans from the detail page (savings-plans T14)`

---

## T15 — Meta individual (`ParticipantGoalDialog`) [P] *(secundaria)*

**Cubre:** HU-16, CA-66, CA-67, RN-12; plan §6 (`ParticipantGoalDialog`, `ParticipantsTable`), §8 (meta), §10
**Depende de:** T12 (independiente de T14)

**Archivos**

- `[nuevo]` `src/pages/savings-plans/components/ParticipantGoalDialog.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsTable.jsx`
- `[modificar]` `src/pages/savings-plans/components/ParticipantsSection.jsx`

**Cambios**

- `ParticipantGoalDialog` (`planId`, `participant`, `onClose`, `onSaved`): campo `individualGoal` (vacío = `null`); validación «El monto debe ser mayor que cero.» si se llena; `updateParticipantGoal`; éxito «Meta individual actualizada.».
- `ParticipantsTable`: nueva prop `onEditGoal`; `ParticipantRowActions`: «Meta» (`FlagIcon`, `Tooltip`, `aria-label="Meta individual"`) en filas `invited`/`accepted` (también la del propietario).
- `ParticipantsSection`: `goalParticipant` monta el diálogo; `onSaved` → cerrar, `reload()` y `onChanged()`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido §12-25: 0 → mensaje bajo el campo; 50000 → «Meta individual actualizada.» con barra y porcentaje individual; vaciar → «—» (CA-66, CA-67).

**Commit:** `feat(savings-plans): set individual goals for participants (savings-plans T15)`

---

## T16 — Verificación final y explicación de estudio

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
- [ ] **Limpieza de datos** (plan §12): retirar los aportes activos de los planes demo (devuelven el saldo de las cuentas semilla), archivar los planes demo activos, borrar los que lo permitan y pedir a la persona reiniciar el backend antes de la sustentación. Repetir la **línea base** de T01 con `curl` y comprobar que es idéntica: plan 1 (progreso con acumulado 350000.00 y 14.00 %, participantes 1 y 2 `accepted`, aportes 1 y 2 `A`) y `accounts/balance` de Laura y Mateo. Ningún `PUT`/`PATCH`/`DELETE` se hizo sobre el plan 1 ni sobre `/accounts`.
- [ ] Avisos en el informe: a B, que `accountService.getAll()` lo agregó C y debe conservarse (C-12). Ningún componente de B cambió (C-18).
- [ ] `.claude/explanations/savings-plans.md` (memoria de la persona: qué, cómo, por qué y código): qué se hizo, cómo y por qué (C-01 a C-18 y las decisiones del plan §13), el código de cada pieza ligado explícitamente a S14–S16 con la tabla «Cómo citarlo» de `professor-s14-s16.md` — S14: props de solo lectura y callbacks (`onSaved`, `onChanged`), listas con `key` estable, copia antes de ordenar (`[...rows].sort`); S15: `useState` (diálogos y confirmaciones), reglas de los hooks (todos antes del `return` del 404), `useFetch` = custom hook + `useEffect` con dependencias, datos derivados en el render (orden, `Set` de mis aportes, `goalReached`, botones visibles), React Router (`useParams` devuelve texto, `useNavigate`, `Link`, `:planId`); S16: servicios con la instancia de Axios e interceptores, POST/PUT/PATCH/DELETE en el manejador con `try/catch`, tres estados de carga, guardas (`ProtectedRoute` + botones ocultos; el backend decide con 403), Context (`useAuth`, `useNotification`) —, el guion de la demo (plan §12 bloque A) y preguntas probables de sustentación (por qué `ownerName` y no un id, por qué `?mine=true`, por qué los diálogos se montan solo abiertos, por qué no se usa `useEffect` para los datos derivados).
- [ ] Estados actualizados: spec, plan y tasks → `Implementado`; fila de `savings-plans` en `AGENTS.md` y fila nueva de `explanations/savings-plans.md` si el índice las lista.

**Commit:** `docs(savings-plans): verify feature and add study explanation (savings-plans T16)`
