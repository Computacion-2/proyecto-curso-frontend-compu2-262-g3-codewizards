# Plan: Planes de ahorro (savings-plans)

| Campo | Valor |
|-------|-------|
| Slug | `savings-plans` |
| Spec | [`specs/savings-plans.md`](../specs/savings-plans.md) (Clarificada, C-01 a C-17) |
| Responsable | C |
| Rama | `feature/front-savings-plans` (worktree `finanzas-front-savings`), misma base que `debts` (`data-display` + `ui-kit`) |
| Estado | Borrador |
| Última actualización | 2026-11-29 |

## 1. Resumen y trazabilidad

Se completan `services/savingsPlanService.js` (stub), **solo** `getAll()` de `services/accountService.js` (stub de B, C-12) y las tres páginas stub (`SavingsPlansPage`, `SavingsPlanDetailPage`, `InvitationsPage`), que **ya tienen sus rutas y su ítem de menú**. Todo se arma con `data-display` (`PageHeader`, `StatCard`, `MoneyText`, `format`, `domainCodes`, `useFetch`), `ui-kit` (`DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`) y `front-foundation` (`EmptyState`, `ErrorAlert`, `useNotification`, `useAuth`). Piezas compartidas que se tocan: `formatPercent` en `utils/format.js` (idéntico al de `dashboard-reports`, §6.2 y §13) y una prop opcional `submitDisabled` en `FormDialog` (CA-29, §6.2). Los componentes nuevos son propios del feature (`pages/savings-plans/components/`) y siguen los patrones de `debts`: diálogos montados solo mientras están abiertos, secciones que cargan sus propios datos y avisan con `onChanged`, y componentes pequeños en el mismo archivo para `complexity ≤ 10`.

Orden de construcción: primero las **historias núcleo** (C-17), de modo que la demo completa (Laura crea un plan compartido → invita a Mateo → Mateo acepta → aporta → ambos ven el progreso) funcione al terminar la tarea T11; después la administración (HU-08 a HU-12) y al final las secundarias (HU-13, HU-14, HU-16).

| HU | Prioridad | Página | Componentes | Endpoints |
|----|-----------|--------|-------------|-----------|
| HU-01 Listado | Núcleo | `SavingsPlansPage` | `PageHeader` (botones «Invitaciones (n)» y «Nuevo plan»), `DataTable`, `EmptyState`, `ErrorAlert` | E1, E7 (contador) |
| HU-02 Crear plan | Núcleo | `SavingsPlansPage` | `SavingsPlanFormDialog` (`FormDialog` + `useForm`) | E3 |
| HU-03 Detalle y progreso | Núcleo | `SavingsPlanDetailPage` | `PageHeader` (`backTo`), `PlanInfoCard`, `PlanProgressCard` → `LinearProgress` + `StatCard` ×4, `PlanNotFound` | E2, E6 |
| HU-04 Participantes y aportes | Núcleo | `SavingsPlanDetailPage` | `ParticipantsSection` → `ParticipantsTable`; `ContributionsSection` → `DataTable` | E9, E6 (`participants[]`), E14, E14 `?mine=true` |
| HU-05 Aportar | Núcleo | `SavingsPlanDetailPage` | `ContributionFormDialog` (cuentas con `accountService.getAll()`) | `GET /accounts`, E16 |
| HU-06 Invitar | Núcleo | `SavingsPlanDetailPage` | `InviteParticipantDialog` | E8 |
| HU-07 Responder invitaciones | Núcleo | `InvitationsPage` | `PageHeader` (`backTo`), `DataTable` con `InvitationActions`, `ConfirmDialog`, `EmptyState` | E7, E12 (`accept` / `reject`) |
| HU-15 Acceso protegido | Núcleo | — | `ProtectedRoute` (ya existe), `ErrorAlert` (403 `warning`), interceptor de 401 | — |
| HU-08 Cerrar plan | Administración | `SavingsPlanDetailPage` | `PlanActions` + `ConfirmDialog` | E20 |
| HU-09 Archivar | Administración | `SavingsPlanDetailPage` | `PlanActions` + `ConfirmDialog` | E21 |
| HU-10 Retirar participante | Administración | `SavingsPlanDetailPage` | `ParticipantsTable` (acción de fila) + `ConfirmDialog` en `ParticipantsSection` | E13 |
| HU-11 Salir del plan | Administración | `SavingsPlanDetailPage` | `PlanActions` + `ConfirmDialog` | `PATCH …/participants/me/withdraw` (review RF30) |
| HU-12 Retirar aporte | Administración | `SavingsPlanDetailPage` | `ContributionsSection` (acción de fila) + `ConfirmDialog` | E18 |
| HU-13 Editar plan | Secundaria | `SavingsPlanDetailPage` | `PlanActions` → `SavingsPlanFormDialog plan={plan}` | E4 |
| HU-14 Eliminar plan | Secundaria | `SavingsPlanDetailPage` | `PlanActions` + `ConfirmDialog` | E5 |
| HU-16 Meta individual | Secundaria | `SavingsPlanDetailPage` | `ParticipantsTable` (acción de fila) → `ParticipantGoalDialog` | E11 |

Reglas y decisiones de la spec → dónde las cumple el plan → tarea:

| Regla / decisión | Plan | Tarea |
|------------------|------|-------|
| RN-01 (solo planes donde soy aceptado; sin dueño en los bodies) | §3, §4, §9 (404 → `PlanNotFound`) | T01, T06 |
| RN-02 (códigos con `getCodeInfo`) | §6, §11 | T04, T06, T07, T08, T11 |
| RN-03 / C-10 (progreso del backend; barra limitada a 100; recarga tras cada cambio) | §6 `PlanProgressCard`, §7 | T06, T09 |
| RN-04 (retirar no borra; retirar participante no retira aportes) | §7, §12 | T13, T14 |
| RN-05 / C-01 (propietario por `ownerName === user.name`) | §10, §13 | T06, T07, T10, T12 |
| RN-06 (el propietario no sale ni es retirado) | §10 | T12, T13 |
| RN-07 (acciones según el estado del plan) | §10 | T09, T10, T12–T16 |
| RN-08 / C-09 («Cerrar plan» solo con la meta alcanzada) | §10 | T12 |
| RN-09 («Invitar» solo en compartidos) | §10 | T10 |
| RN-10 / C-12 / C-13 (cuentas activas, pedidas al abrir el diálogo) | §6 `ContributionFormDialog`, §8 | T01, T09 |
| RN-11 / C-11 (`min`/`max` de fechas con `todayInBogota`) | §8 | T05, T09, T15 |
| RN-12 (bodies exactos del DTO; opcionales vacíos → `null`) | §4, §8 | T01, T05, T09, T10, T16 |
| RN-13 (validación del cliente con el mensaje del backend) | §8 | T05, T09, T10, T16 |
| RN-14 (confirmaciones) | §6, §11 | T11–T15 |
| RN-15 (retiros por `PATCH`, no por `DELETE`) | §3, §4 | T01 |
| RN-16 / C-07 (errores por código; 404 de invitar en el formulario) | §9 | todas las de acciones |
| RN-17 / C-15 (dinero sin decimales; porcentaje `es-CO` 0–2 decimales; `null` → «—») | §6.2 `formatPercent`, §6 | T02, T06, T07 |
| RN-18 (administración solo desde el detalle; la fila del listado navega) | §2, §6 | T04, T12, T15 |
| RN-19 / C-02 (mis aportes por `?mine=true`) | §6 `ContributionsSection`, §7 | T08, T14 |
| C-03 / C-14 (listado sin avance ni filtros, orden del backend) | §6 `SavingsPlansPage` | T04 |
| C-04 / C-08 (sin editar aporte; sin vista del retirado) | §3 (no se usan E15, E17) | — |
| C-05 (botón «Invitaciones (n)» en el encabezado) | §6, §11 | T04 |
| C-06 (aceptar → detalle) | §7 `InvitationsPage` | T11 |
| C-16 (tras invitar se recargan participantes y progreso) | §7 | T10 |
| C-17 (núcleo primero; guion de la demo) | §1, §12 (bloque A) | T01–T11 |

## 2. Rutas y navegación

Ya registradas; **no se cambian** (`architecture.md` → Rutas). `invitations` va antes de `:planId` en `router.jsx`, así que «invitations» nunca se toma como un id.

| Ruta | Página | Wrapper | Ítem de menú (`navItems.js`) |
|------|--------|---------|------------------------------|
| `/savings-plans` | `pages/savings-plans/SavingsPlansPage.jsx` | `<ProtectedRoute permissions={[SAVINGS_MANAGE]} />` (bloque «Planes de ahorro») | «Planes de ahorro», `SavingsIcon`, `permission: SAVINGS_MANAGE` (ya existe) |
| `/savings-plans/invitations` | `pages/savings-plans/InvitationsPage.jsx` | el mismo bloque | ninguno (botón «Invitaciones (n)» del listado, C-05) |
| `/savings-plans/:planId` | `pages/savings-plans/SavingsPlanDetailPage.jsx` | el mismo bloque | ninguno (clic en la fila, crear o aceptar) |

Navegación: fila del listado → `navigate(`/savings-plans/${row.id}`)`; crear plan → `navigate(`/savings-plans/${saved.id}`)` (CA-08); aceptar invitación → `navigate(`/savings-plans/${planId}`)` (C-06); salir del plan o eliminarlo → `navigate('/savings-plans')`. Detalle e Invitaciones → «Volver» (`PageHeader backTo="/savings-plans"`). Concepto de clase: S15 React Router (`useNavigate`, `useParams`, `Link`, ruta dinámica `:planId`).

## 3. Endpoints consumidos

Base: `VITE_API_URL`. Contrato: backend `plan/savings-plans.md` §2 (E1–E22) y `plan/review-debts-savings.md` (retiro propio). Rutas, cuerpos y respuestas leídos en los controladores (`SavingsPlanRestController`, `PlanParticipantRestController`, `PlanContributionRestController`) y los DTOs, y repetidos con `curl` (`GET`) el 2026-11-29. Todos pueden responder 401 (lo maneja el interceptor) y 403 (`sin.permisos`: «No tiene permiso para realizar esta acción.»). El backend responde **todo** 404 con «Recurso no encontrado.».

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| E1 | `GET /savings-plans` | — | `SavingsPlanResponse[]` = `{ id, name, description, targetAmount, targetDate, shared ('S'/'N'), status ('A'/'C'/'R'), ownerName }` | 200 | 403 |
| E2 | `GET /savings-plans/{planId}` | — | `SavingsPlanResponse` | 200 | 403, 404 |
| E3 | `POST /savings-plans` | `{ name, description, targetAmount, targetDate, shared }` | `SavingsPlanResponse` (estado `A`) | 201 | 400 (`errors`; «La fecha objetivo no puede ser pasada.»), 403 |
| E4 | `PUT /savings-plans/{planId}` | igual a E3 | `SavingsPlanResponse` | 200 | 400 (meta < acumulado, modalidad con aportes, individual con participantes, fecha pasada, plan no activo), 403, 404 |
| E5 | `DELETE /savings-plans/{planId}` | — | vacío | 204 | 403, 404, 409 «No se puede eliminar un plan con historial o participantes adicionales.» |
| E6 | `GET /savings-plans/{planId}/progress` | — | `{ planId, targetAmount, accumulatedAmount, percentage, remainingAmount, monthlyRequired (null si venció), participants: [{ participantId, participantName, individualGoal, accumulatedAmount, percentage }] }` | 200 | 403, 404 |
| E7 | `GET /savings-plans/invitations` | — | `[{ participantId, planId, planName, ownerName, status }]` (solo `invited`) | 200 | 403 |
| E8 | `POST /savings-plans/{planId}/participants` | `{ inviteeEmail, individualGoal }` | `PlanParticipantResponse` = `{ id, planId, participantName, status, individualGoal }` | 201 (nueva) / 200 (reutiliza la fila) | 400 (`errors`; «Un plan individual no admite invitaciones.», «El plan debe estar activo.»), 403, 404 (correo no registrado), 409 «La persona ya está invitada o participa en el plan.» |
| E9 | `GET /savings-plans/{planId}/participants` | — | `PlanParticipantResponse[]` | 200 | 403, 404 |
| E11 | `PUT /savings-plans/{planId}/participants/{id}` | `{ individualGoal }` (`null` quita la meta) | `PlanParticipantResponse` | 200 | 400, 403, 404 |
| E12 | `PATCH /savings-plans/{planId}/participants/me/accept` · `/me/reject` | — | `PlanParticipantResponse` | 200 | 400 («La invitación ya no está pendiente.», «El plan debe estar activo.»), 404 |
| R30 | `PATCH /savings-plans/{planId}/participants/me/withdraw` (review RF30) | — | `PlanParticipantResponse` | 200 | 400 («No se puede retirar al propietario.», «Solo un participante aceptado puede retirarse voluntariamente.», «El plan debe estar activo.»), 404 |
| E13 | `PATCH /savings-plans/{planId}/participants/{id}/withdraw` | — | `PlanParticipantResponse` | 200 | 400 («No se puede retirar al propietario.», plan no activo), 403, 404 |
| E14 | `GET /savings-plans/{planId}/contributions` (opcional `?mine=true`) | — | `PlanContributionResponse[]` = `{ id, planId, participantId, participantName, amount, date, status ('A'/'R') }` en orden de id ascendente (el cliente lo invierte, CA-20) | 200 | 403, 404 |
| E16 | `POST /savings-plans/{planId}/contributions` | `{ financialAccountId, amount, date }` | `PlanContributionResponse` | 201 | 400 (`errors`; «La fecha del aporte no puede ser futura.», «La cuenta financiera debe estar activa.», «El plan debe estar activo.»), 403, 404 |
| E18 | `PATCH /savings-plans/{planId}/contributions/{id}/withdraw` | — | `PlanContributionResponse` (estado `R`) | 200 (idempotente) | 403, 404 |
| E20 | `PATCH /savings-plans/{planId}/close` | — | `SavingsPlanResponse` (estado `C`) | 200 | 400 «La meta todavía no se ha alcanzado.», 403, 404 |
| E21 | `PATCH /savings-plans/{planId}/archive` | — | `SavingsPlanResponse` (estado `R`) | 200 | 400 «El plan ya está archivado.», 403, 404 |
| Cuentas | `GET /accounts` (backend `accounts-categories`) | — | `[{ id, name, initialBalance, status ('A'/'R'), accountTypeId, accountTypeName }]` | 200 | 403 (sin `FINANCE_READ`) |

No se usan: E10 y E15 (ya vienen en los listados), E17 (editar aporte, C-04), E19 y E22 (`DELETE` lógicos, RN-15). «R30» es una etiqueta de este plan para el retiro propio (el backend no le dio número).

## 4. Servicios

### `services/savingsPlanService.js`

Se borra la línea `eslint-disable-next-line no-unused-vars` y el `TODO` del stub (`conventions.md` → Calidad). Funciones `async`, exports con nombre, sin `try/catch`, devuelven `res.data` (las de `DELETE` no devuelven nada). Las páginas lo importan como `import * as savingsPlanService from '../../services/savingsPlanService';`. Concepto de clase: S16 instancia central de Axios con interceptores (la URL base y el token no se repiten).

| Función | Endpoint | Devuelve |
|---------|----------|----------|
| `getAll()` | E1 `api.get('/savings-plans')` | `SavingsPlanResponse[]` |
| `getById(id)` | E2 `api.get(`/savings-plans/${id}`)` | `SavingsPlanResponse` |
| `create(body)` | E3 `api.post('/savings-plans', body)` | `SavingsPlanResponse` |
| `update(id, body)` | E4 `api.put(`/savings-plans/${id}`, body)` | `SavingsPlanResponse` |
| `remove(id)` | E5 `api.delete(`/savings-plans/${id}`)` | — |
| `getProgress(id)` | E6 `api.get(`/savings-plans/${id}/progress`)` | progreso |
| `close(id)` | E20 `api.patch(`/savings-plans/${id}/close`)` | `SavingsPlanResponse` |
| `archive(id)` | E21 `api.patch(`/savings-plans/${id}/archive`)` | `SavingsPlanResponse` |
| `getInvitations()` | E7 `api.get('/savings-plans/invitations')` | `PlanInvitationResponse[]` |
| `acceptInvitation(planId)` | E12 `api.patch(`/savings-plans/${planId}/participants/me/accept`)` | `PlanParticipantResponse` |
| `rejectInvitation(planId)` | E12 `api.patch(`/savings-plans/${planId}/participants/me/reject`)` | `PlanParticipantResponse` |
| `leave(planId)` | R30 `api.patch(`/savings-plans/${planId}/participants/me/withdraw`)` | `PlanParticipantResponse` |
| `getParticipants(planId)` | E9 `api.get(`/savings-plans/${planId}/participants`)` | `PlanParticipantResponse[]` |
| `inviteParticipant(planId, body)` | E8 `api.post(`/savings-plans/${planId}/participants`, body)` | `PlanParticipantResponse` |
| `updateParticipantGoal(planId, id, body)` | E11 `api.put(`/savings-plans/${planId}/participants/${id}`, body)` | `PlanParticipantResponse` |
| `withdrawParticipant(planId, id)` | E13 `api.patch(`/savings-plans/${planId}/participants/${id}/withdraw`)` | `PlanParticipantResponse` |
| `getContributions(planId, params)` | E14 `api.get(`/savings-plans/${planId}/contributions`, { params })` — se llama con `undefined` (todos) o `{ mine: true }` (mis aportes, C-02) | `PlanContributionResponse[]` |
| `createContribution(planId, body)` | E16 `api.post(`/savings-plans/${planId}/contributions`, body)` | `PlanContributionResponse` |
| `withdrawContribution(planId, id)` | E18 `api.patch(`/savings-plans/${planId}/contributions/${id}/withdraw`)` | `PlanContributionResponse` |

`getContributions` usa `{ params }` y no concatena `?mine=true` (`conventions.md` → Servicios). El comentario de encabezado lista los endpoints que de verdad se usan (como `debtService`).

### `services/accountService.js` (stub de B, C-12)

Se implementa **solo** `getAll()` → `api.get('/accounts')` → `res.data`, se borra la línea `eslint-disable` y el comentario de encabezado dice «Persona B; `getAll()` lo agregó C para el selector de aportes de `savings-plans` (C-12): consérvalo al implementar el resto». No se tocan las demás funciones ni páginas de cuentas.

## 5. Hooks

No se crean hooks nuevos: ninguna lógica con estado se repite fuera de este feature (igual que `debts`).

| Hook | Nuevo / existente | Firma | Uso | Concepto de clase |
|------|-------------------|-------|-----|-------------------|
| `useFetch` | existente (`data-display`) | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | listado, contador de invitaciones, plan, progreso, participantes, aportes, mis aportes, invitaciones, cuentas | S15 custom hook + `useEffect` con dependencias; S16 tres estados |
| `useForm` | existente (`ui-kit`) | `useForm(initialValues)` → `{ values, errors, handleChange, setFieldErrors, handleSubmit, … }` | formularios de plan, aporte, invitación y meta | S15 `useState` (formulario controlado, no mutar) |
| `useState` | React | — | diálogo abierto, fila seleccionada, acción por confirmar, `submitting`, `formError` | S15 `useState`, estado como foto |
| `useParams`, `useNavigate` | `react-router` | — | `planId` del detalle (texto); navegación | S15 React Router |
| `useAuth` | existente | `{ user }` (`user.name` para C-01) | detalle: `isOwner = plan.ownerName === user.name` | S16 Context API |
| `useNotification` | existente | `{ notify }` | éxito y error de las acciones | S16 Context API |

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| `PageHeader` | listado: `title="Planes de ahorro"`, `subtitle`, `actions` (`ListHeaderActions`). Detalle: `title={plan.name}`, `backTo="/savings-plans"`, `actions={<PlanActions … />}`. Invitaciones: `title="Invitaciones"`, `subtitle`, `backTo="/savings-plans"` |
| `StatCard` | `label`, `value` (`<MoneyText />` o texto), `icon`, `color`, `loading` |
| `MoneyText` | `value` (sin `type`: el ahorro no es ingreso ni gasto) |
| `DataTable` | `columns`, `rows`, `loading`, `emptyMessage`, `onRowClick` (solo el listado), `getRowId` (`(row) => row.participantId` en Invitaciones) |
| `FormDialog` | `open`, `title`, `onClose`, `onSubmit={handleSubmit(save)}`, `submitting`, `error`, `submitDisabled` (nueva, solo el aporte) |
| `ConfirmDialog` | `open`, `title`, `message`, `onConfirm`, `onCancel`, `loading`, `confirmLabel`, `confirmColor` (`error` para eliminar, retirar y rechazar; `primary` para cerrar, archivar) |
| `EmptyState` | `message`, `action` |
| `ErrorAlert` | `error`, `onRetry={reload}` |

**Nuevos, propios del feature** (`pages/savings-plans/components/`). No van a `components/` porque solo los usa este feature (`conventions.md` → Componentes). Los componentes auxiliares «del mismo archivo» se definen **fuera** del componente padre (no se anidan definiciones).

| Componente | Props | Qué hace | Concepto de clase |
|------------|-------|----------|-------------------|
| `SavingsPlanFormDialog.jsx` | `plan` (`null` = crear), `onClose`, `onSaved(savedPlan)` | `FormDialog` con los campos de §8 («Nuevo plan» / «Editar plan»). Dueño de su `useForm`, `submitting` y `formError`; llama a `create` o `update`. Montado solo mientras está abierto (sin `useEffect` para reiniciar). | S16 POST/PUT en el manejador con `try/catch`; S14 callback hijo → padre (`onSaved`) |
| `PlanInfoCard.jsx` | `plan`, `loading` | `Card` con chips de modalidad (`SAVINGS_PLAN_SHARED`) y estado (`SAVINGS_PLAN_STATUSES`), «Propietario», «Fecha objetivo» (`formatDate`) y «Descripción» (o «Sin descripción»); `Skeleton` mientras carga. `InfoField` en el mismo archivo (como `DebtInfoCard`). | S14 props de solo lectura |
| `PlanProgressCard.jsx` | `progress`, `loading` | `Card` «Progreso» con `LinearProgress variant="determinate" value={Math.min(Number(percentage), 100)}` y el texto `formatPercent(percentage)` a la derecha; debajo, cuatro `StatCard` (§11). `monthlyRequired === null` → valor «La fecha objetivo ya pasó» (CA-14). «Falta» `warning` si > 0, `success` si 0. Con `loading`, `Skeleton` en la barra y `loading` en las tarjetas. | S15 dato derivado en el render (`Math.min`, color) |
| `PlanActions.jsx` | `plan`, `progress`, `isOwner`, `onChanged()` | Botones del encabezado del detalle según §10 y **un solo** `ConfirmDialog` guiado por una tabla de módulo `ACTIONS = { close, archive, leave, remove }` (título, mensaje, etiqueta, color, función del servicio, mensaje de éxito y si navega a `/savings-plans`). Estado: `pending` (clave de la acción por confirmar o `null`), `running`, `editOpen`. «Editar» monta `SavingsPlanFormDialog plan={plan}`. Funciones puras del archivo: `visibleActions({ plan, progress, isOwner })` → arreglo de claves (owner/no owner por separado para `complexity ≤ 10`). Se construye en T12 (cerrar, archivar, salir) y se amplía en T15 (editar, eliminar). | S16 PATCH/DELETE en el manejador; S15 dato derivado (qué botones); S14 callback (`onChanged`) |
| `ParticipantsSection.jsx` | `plan`, `progress`, `isOwner`, `onChanged()` | Carga `getParticipants(plan.id)` con `useFetch`. Título `h6` «Participantes» + botón «Invitar» (§10) + `ParticipantsTable`. Monta `InviteParticipantDialog` (núcleo), el `ConfirmDialog` de retirar (T13) y `ParticipantGoalDialog` (T16). Tras cada cambio: `reload()` propio + `onChanged()` (la página recarga plan y progreso, C-16). Error → `ErrorAlert`. | S15 `useFetch` con `[plan.id]`; S14 callbacks |
| `ParticipantsTable.jsx` | `participants`, `progress`, `ownerName`, `loading`, `canManage`, `onEditGoal(participant)`, `onWithdraw(participant)` | Presentacional: `DataTable` con Nombre (+ `Chip` «Propietario» si `participantName === ownerName`), Estado (`PARTICIPANT_STATUSES`), Meta individual (`MoneyText` o «—»), Acumulado y Avance (de `progress.participants` cruzado por `participantId` = `id`; quien no aparece → «$ 0» y «—»). Columna «Acciones» solo si `canManage` (T13/T16). Celdas en componentes del mismo archivo (`ParticipantNameCell`, `ParticipantProgressCell`, `ParticipantRowActions`). El mapa `progressById` se calcula en el render. | S14 listas con `key` estable; S15 dato derivado (cruce por id) |
| `InviteParticipantDialog.jsx` | `planId`, `onClose`, `onSaved()` | `FormDialog` «Invitar participante» con `inviteeEmail` e `individualGoal` (§8). 404 → `Alert` «No encontramos una persona registrada con ese correo.» con el diálogo abierto (C-07); 409 y 400 → `Alert`/campos; 403 → notificación `warning` y cierra. | S16 POST en el manejador; manejo de errores HTTP |
| `ParticipantGoalDialog.jsx` | `planId`, `participant`, `onClose`, `onSaved()` | `FormDialog` «Meta individual de {nombre}» con `individualGoal` (vacío = sin meta). *(secundaria, T16)* | S16 PUT en el manejador |
| `ContributionsSection.jsx` | `plan`, `onChanged()` | Carga `getContributions(plan.id)` y `getContributions(plan.id, { mine: true })` con dos `useFetch` `[plan.id]`. Título `h6` «Aportes» + «Aportar» (`plan.status === 'A'`). `DataTable` con Fecha, Participante, Monto, Estado y Acciones («Retirar» solo si `myIds.has(row.id) && row.status === 'A'`, T14). Filas ordenadas en el render: `[...rows].sort(byNewest)` (fecha desc., luego id desc.; S14 copia antes de ordenar, no se muta `data`). Filas «Retirado» en gris (`text.disabled` en cada celda). Vacío → `EmptyState` «Aún no hay aportes» con «Aportar» si activo. Monta `ContributionFormDialog` y el `ConfirmDialog` de retirar. Tras cada cambio: recarga las dos listas + `onChanged()`. | S15 dato derivado (orden, `Set` de mis ids); S14 no mutar |
| `ContributionFormDialog.jsx` | `planId`, `onClose`, `onSaved()` | Al montarse carga `accountService.getAll()` con `useFetch` (C-13) y filtra `status === 'A'` en el render. `FormDialog` «Registrar aporte» con cuenta, monto y fecha (§8). Sin cuentas activas → `Alert` `info` «No tienes cuentas activas para aportar.» y `submitDisabled`. Error de cuentas → el `Alert` del formulario muestra `getErrorMessage(accountsError)` (se calcula en el render: `formError || accountsMessage`, sin `setState` en un efecto) y `submitDisabled`. | S15 `useFetch` al montar; S15 dato derivado; S16 POST en el manejador |

`InvitationsPage` y `SavingsPlansPage` llevan en el mismo archivo sus piezas pequeñas (`InvitationActions`, `ListHeaderActions`, `renderCodeChip`), como `DebtsPage`.

### 6.1 Página de detalle (`SavingsPlanDetailPage`)

```jsx
const { planId } = useParams();
const { user } = useAuth();
const planFetch = useFetch(() => savingsPlanService.getById(planId), [planId]);
const progressFetch = useFetch(() => savingsPlanService.getProgress(planId), [planId]);
const plan = planFetch.data;
const isOwner = Boolean(plan) && plan.ownerName === user?.name; // C-01, RN-05
const reloadAll = () => { planFetch.reload(); progressFetch.reload(); };
if (planFetch.error?.response?.status === 404) return <PlanNotFound />; // después de todos los hooks
```

`PlanNotFound` y `PlanDetailContent` (error de carga → `ErrorAlert` con `onRetry={reloadAll}`; si no, `PlanInfoCard`, `PlanProgressCard`, y con `plan` cargado `ParticipantsSection` y `ContributionsSection`) van en el mismo archivo, como `DebtNotFound`/`DebtDetailContent`. La página queda alrededor de 60 líneas.

### 6.2 Piezas compartidas que se tocan

| Pieza | Cambio | Ejemplos | Riesgo |
|-------|--------|----------|--------|
| `utils/format.js` → `formatPercent(value)` | Nuevo export, **misma firma, cuerpo, JSDoc y línea del comentario de encabezado** que en `dashboard-reports` (`feature/front-dashboard-reports`): `Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 })` + `' %'`; `null` → «0 %» (`Number(value ?? 0)`). Se ubica justo después de `formatMoney` (en `dashboard-reports` va después de `formatCompactMoney`). | `14.00` → «14 %», `14.5` → «14,5 %», `120` → «120 %» | Conflicto de merge en `format.js` (§13). El «—» de `null` (RN-17) lo pone quien llama: `value === null ? '—' : formatPercent(value)`; **no** se cambia el comportamiento de `formatPercent`. |
| `components/FormDialog.jsx` (de B) | Prop opcional `submitDisabled = false` → `<LoadingButton … disabled={submitDisabled}>`; JSDoc actualizado. Compatible con todos los usos actuales. | `ContributionFormDialog` sin cuentas activas | Toca una pieza de Juan José: avisarle en el informe (CA-29 pide «Guardar» deshabilitado y `FormDialog` no lo permite). |

`constants/domainCodes.js` ya tiene `SAVINGS_PLAN_SHARED`, `SAVINGS_PLAN_STATUSES`, `PARTICIPANT_STATUSES` y `CONTRIBUTION_STATUSES`: no se cambia. `navItems.js` y `router.jsx` tampoco.

## 7. Estado y flujo de datos

| Página / componente | Carga (`useFetch`) y dependencias | Estado local | Después de cada acción |
|---------------------|-----------------------------------|--------------|------------------------|
| `SavingsPlansPage` | `getAll()`, `[]` · `getInvitations()`, `[]` (solo para el número; si falla, el botón queda sin número y no se muestra error, CA-06) | `createOpen` | Crear → el diálogo notifica «Plan creado.»; la página cierra y hace `navigate(`/savings-plans/${saved.id}`)` (CA-08) |
| `SavingsPlanDetailPage` | `getById(planId)`, `[planId]` · `getProgress(planId)`, `[planId]` | — (los diálogos viven en las secciones y en `PlanActions`) | `onChanged` = `reloadAll()` (plan + progreso) |
| `PlanActions` | — | `pending`, `running`, `editOpen` | Cerrar, archivar → notificar, cerrar confirmación, `onChanged()`. Salir, eliminar → notificar y `navigate('/savings-plans')`. Editar → «Plan actualizado.», cerrar, `onChanged()`. Error → notificación (`warning` si 403, si no `error`), cerrar confirmación y `onChanged()` (CA-45, CA-48, CA-54, CA-62) |
| `ParticipantsSection` | `getParticipants(plan.id)`, `[plan.id]` | `inviteOpen`, `toWithdraw`, `withdrawing`, `goalParticipant` | Invitar, retirar, meta → cerrar, notificar, `reload()` + `onChanged()` (C-16) |
| `ContributionsSection` | `getContributions(plan.id)`, `[plan.id]` · `getContributions(plan.id, { mine: true })`, `[plan.id]` | `formOpen`, `toWithdraw`, `withdrawing` | Aportar, retirar → cerrar, notificar, recargar las dos listas + `onChanged()` (progreso, acumulado individual y aporte mensual, CA-25) |
| `ContributionFormDialog` | `accountService.getAll()`, `[]` (al montarse, C-13) | `submitting`, `formError` | Éxito → «Aporte registrado.» y `onSaved()` |
| `InvitationsPage` | `getInvitations()`, `[]` | `acceptingId` (planId en curso), `toReject`, `rejecting` | Aceptar → «Te uniste al plan {planName}.» y `navigate(`/savings-plans/${planId}`)`. Rechazar (confirmado) → «Invitación rechazada.» y `reload()`. Error → notificación `error` (403 `warning`) y `reload()` (CA-40) |

Datos derivados (en el render, sin efectos — S15 «no todo necesita un efecto»):

```js
const progressById = new Map((progress?.participants ?? []).map((p) => [p.participantId, p]));
const myIds = new Set((mine ?? []).map((c) => c.id));
const rows = [...(contributions ?? [])].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
const activeAccounts = (accounts ?? []).filter((account) => account.status === 'A');
const goalReached = Number(progress?.accumulatedAmount) >= Number(plan.targetAmount);
```

## 8. Formularios

Valores como texto en el formulario. Al enviar se arma el body con exactamente los campos del DTO (RN-12): montos con `Number(value)`, opcionales vacíos como `null`, ids de cuenta con `Number`. La validación del cliente es solo de lo obvio y usa el mensaje del backend (RN-13); si falla, `setFieldErrors` y no se llama al API. Los diálogos se montan solo mientras están abiertos, así que `useForm(toFormValues(…))` arranca con los valores correctos sin `reset` en un efecto (`react-hooks/set-state-in-effect`).

**Crear / editar plan** (`SavingsPlanFormDialog`; título «Nuevo plan» / «Editar plan»)

| Campo (`name`) | Input | Inicial (crear / editar) | Validación del cliente (mensaje del backend) | Opciones / límites |
|----------------|-------|--------------------------|----------------------------------------------|--------------------|
| `name` | `TextField` | `''` / `plan.name` | obligatorio — «El nombre es obligatorio.» | `maxLength: 100` |
| `description` | `TextField multiline` | `''` / `plan.description ?? ''` | — | `maxLength: 255` |
| `targetAmount` | `TextField type="number"` | `''` / `String(plan.targetAmount)` | > 0 — «El monto debe ser mayor que cero.» | `min: 0, step: '0.01'` |
| `targetDate` | `TextField type="date"` | `''` / `plan.targetDate` | obligatorio — «La fecha objetivo es obligatoria.» | `min: todayInBogota()` **solo al crear** (C-11; al editar un plan vencido no hay `min`, CA-60) |
| `shared` | `TextField select` | `'N'` / `plan.shared` | — | `SAVINGS_PLAN_SHARED`: «Individual» (`N`), «Compartido» (`S`) |

Body: `{ name: name.trim(), description: description.trim() || null, targetAmount: Number(targetAmount), targetDate, shared }`. Éxitos «Plan creado.» / «Plan actualizado.».

**Registrar aporte** (`ContributionFormDialog`; título «Registrar aporte»)

| Campo (`name`) | Input | Inicial | Validación del cliente | Opciones / límites |
|----------------|-------|---------|------------------------|--------------------|
| `financialAccountId` | `TextField select` | `''` | obligatorio — «La cuenta financiera es obligatoria.» | `activeAccounts` como «{name} ({accountTypeName})», `value={String(account.id)}`; deshabilitado mientras cargan (`helperText` «Cargando cuentas…») |
| `amount` | `TextField type="number"` | `''` | > 0 — «El monto debe ser mayor que cero.» | `min: 0, step: '0.01'` |
| `date` | `TextField type="date"` | `todayInBogota()` | obligatorio — «La fecha es obligatoria.» | `max: todayInBogota()` (RN-11) |

Body: `{ financialAccountId: Number(financialAccountId), amount: Number(amount), date }`. `submitDisabled = accountsLoading || Boolean(accountsError) || activeAccounts.length === 0`.

**Invitar** (`InviteParticipantDialog`; título «Invitar participante», botón «Invitar»)

| Campo (`name`) | Input | Inicial | Validación del cliente | Límites |
|----------------|-------|---------|------------------------|---------|
| `inviteeEmail` | `TextField type="email"` | `''` | obligatorio — «El correo del destinatario es obligatorio.» (el formato lo valida el backend: «El correo del destinatario debe ser válido.») | `autoComplete="off"` |
| `individualGoal` | `TextField type="number"` (opcional, `helperText` «Opcional») | `''` | si se llena, > 0 — «El monto debe ser mayor que cero.» | `min: 0, step: '0.01'` |

Body: `{ inviteeEmail: inviteeEmail.trim(), individualGoal: individualGoal === '' ? null : Number(individualGoal) }`. Éxito «Invitación enviada.» (201 y 200 igual).

**Meta individual** (`ParticipantGoalDialog`; título «Meta individual de {participantName}») *(secundaria)*

| Campo (`name`) | Input | Inicial | Validación del cliente | Límites |
|----------------|-------|---------|------------------------|---------|
| `individualGoal` | `TextField type="number"` (`helperText` «Déjalo vacío para quitar la meta.») | `participant.individualGoal == null ? '' : String(…)` | si se llena, > 0 — «El monto debe ser mayor que cero.» | `min: 0, step: '0.01'` |

Body: `{ individualGoal: value === '' ? null : Number(value) }`. Éxito «Meta individual actualizada.».

Flujo de envío (los cuatro diálogos), según `conventions.md` → Errores (concepto S16: POST en el manejador, `try/catch`, luego recargar o navegar):

```jsx
setSubmitting(true); setFormError('');
try { const saved = await savingsPlanService.create(toBody(values)); notify('Plan creado.', 'success'); onSaved(saved); }
catch (error) { /* §9: 403 → warning y cerrar; 404 → según el diálogo; resto → campos + Alert */ }
finally { setSubmitting(false); }
```

La decisión por código va en el `catch` con un `if` por código, como `DebtFormDialog` (403 → `notify(…, 'warning')` y `onClose()`; 404 → según §9; resto → `setFieldErrors(getFieldErrors(error))` + `setFormError(getErrorMessage(error))`). Si el `catch` de `InviteParticipantDialog` (que suma el 404 propio) sube la complejidad de `save` por encima de 10, se extrae a una función pura del archivo que devuelve el mensaje del `Alert` (`inviteErrorMessage(error)`), sin pasar más de 4 parámetros (`max-params`).

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Listado (E1) | cargando / vacío / error | `DataTable loading` / `EmptyState` «Aún no tienes planes de ahorro» + «Nuevo plan» / `ErrorAlert` con «Reintentar» (403 `warning` sin «Reintentar») (CA-04, CA-05) |
| Contador (E7) | error | botón «Invitaciones» sin número; sin mensaje (CA-06) |
| Detalle (E2) | 404 | `PageHeader` «Detalle del plan» con `backTo` + `EmptyState` «No encontramos este recurso» + «Volver a planes» (CA-16) |
| Detalle (E2 / E6) | cargando / otro error | `Skeleton` en `PlanInfoCard` y `PlanProgressCard` / `ErrorAlert` con «Reintentar» (`reloadAll`) (CA-17) |
| Progreso | `monthlyRequired: null` | «La fecha objetivo ya pasó» en la tarjeta (CA-14) |
| Participantes (E9), aportes (E14) | cargando / vacío / error | `DataTable loading` / aportes: `EmptyState` «Aún no hay aportes» + «Aportar» si activo (CA-22) / `ErrorAlert` con «Reintentar» |
| Mis aportes (E14 `mine`) | error | sin «Retirar» en ninguna fila (no se bloquea la tabla) |
| Crear / editar plan, aportar, invitar, meta | 400 con `errors` | `helperText` por campo + `Alert` con `detail` («La solicitud tiene campos inválidos.»); diálogo abierto (CA-09, CA-27, CA-35, CA-67) |
| Crear / editar plan, aportar, invitar | 400 sin `errors` | `Alert` del formulario con `detail` (CA-10, CA-28, CA-59, CA-60) |
| Invitar | 409 | `Alert` «La persona ya está invitada o participa en el plan.» (CA-33) |
| Invitar | 404 | `Alert` «No encontramos una persona registrada con ese correo.»; diálogo abierto (C-07, CA-34) |
| Aportar | cuentas cargando / sin cuentas activas / error de `GET /accounts` | selector deshabilitado con «Cargando cuentas…» / `Alert` `info` «No tienes cuentas activas para aportar.» / `Alert` con `getErrorMessage`; en los tres, «Guardar» deshabilitado (CA-29) |
| Editar plan, aportar, meta | 404 | notificación `error`, cerrar el diálogo y `onChanged()` / `reload()` |
| Cerrar, archivar, salir, retirar participante, retirar aporte | 400 | notificación `error` con `detail`, cerrar confirmación y recargar (CA-45, CA-48, CA-51, CA-54) |
| Eliminar plan | 409 | notificación `error` «No se puede eliminar un plan con historial o participantes adicionales.»; el plan sigue (CA-62) |
| Aceptar / rechazar invitación | 400 / 404 | notificación `error` con `detail` y `reload()` de la lista (CA-40) |
| Cualquier acción | 403 | notificación `warning` con `getErrorMessage` (CA-51, CA-64) |
| Cualquier acción de retiro o administración | 404 | notificación `error` y recarga (CA-57) |
| Cualquiera | 401 | `axiosClient` → `/login?expired=1` (CA-65) |
| Cualquiera | 500 / red | notificación `error` con el mensaje genérico de `getErrorMessage` |

Para distinguir códigos se lee `error.response?.status`. Una función pura `errorSeverity(error)` (403 → `warning`, si no `error`) se repite en `PlanActions`, `ParticipantsSection`, `ContributionsSection` e `InvitationsPage` como en `DebtDetailPage`; si el implementador la quiere compartir, el sitio es `utils/apiError.js` (pieza de A) y se anota como mejora, no en este feature.

## 10. Permisos en la interfaz

La ruta ya exige `SAVINGS_MANAGE`; dentro del detalle, todo el que ve el plan es participante **aceptado** (el backend da 404 a los demás). Lo que no aplica se **oculta** (RN-05 a RN-09). `isOwner = plan.ownerName === user.name` (C-01); `active = plan.status === 'A'`; `goalReached` de §7.

| Elemento | Condición | HU |
|----------|-----------|----|
| «Nuevo plan» (encabezado y `EmptyState`), «Invitaciones (n)» | siempre (la ruta ya exige `SAVINGS_MANAGE`) | HU-01, HU-02 |
| «Aportar» (encabezado de «Aportes» y `EmptyState`) | `active` (CA-30) | HU-05 |
| «Invitar» (encabezado de «Participantes») | `isOwner && active && plan.shared === 'S'` (CA-36, RN-09) | HU-06 |
| «Cerrar plan» | `isOwner && active && goalReached` (C-09) | HU-08 |
| «Archivar» | `isOwner && plan.status !== 'R'` (CA-46) | HU-09 |
| «Retirar» en una fila de participante | `isOwner && active && ['invited', 'accepted'].includes(row.status) && row.participantName !== plan.ownerName` (CA-49, RN-06) | HU-10 |
| «Salir del plan» | `!isOwner && active` (CA-52) | HU-11 |
| «Retirar» en una fila de aporte | `myIds.has(row.id) && row.status === 'A'`, en cualquier estado del plan (CA-55, RN-07) | HU-12 |
| «Editar» | `isOwner && active` (CA-58) | HU-13 |
| «Eliminar» | `isOwner` (CA-61; el 409 lo decide el backend) | HU-14 |
| «Meta» en una fila de participante | `isOwner && active && ['invited', 'accepted'].includes(row.status)` (CA-66) | HU-16 |
| Selector de cuentas | usa `GET /accounts` (`FINANCE_READ`); sin ese permiso, `Alert` con el 403 dentro del diálogo (CA-29) | HU-05 |
| Acceso a las tres páginas | `ProtectedRoute permissions={[SAVINGS_MANAGE]}` (ya existe) | HU-15 |

Concepto de clase: S16 guardas de ruta; la interfaz oculta y el backend decide (un 403 siempre se maneja).

## 11. Diseño

- **`/savings-plans`:** `PageHeader` «Planes de ahorro», subtítulo «Metas de ahorro individuales y compartidas», acciones (`Stack` horizontal): `Button variant="outlined"` «Invitaciones» / «Invitaciones (n)» con `MailIcon` (`component={Link} to="/savings-plans/invitations"`) y `Button variant="contained"` «Nuevo plan» con `AddIcon`. Debajo, la `DataTable`.
- **Columnas del listado:** Nombre · Modalidad (`Chip` de `SAVINGS_PLAN_SHARED`) · Propietario · Meta (`MoneyText`) · Fecha objetivo (`formatDate`) · Estado (`Chip` de `SAVINGS_PLAN_STATUSES`). Clic en la fila → detalle.
- **`/savings-plans/:planId`:** `PageHeader` con «Volver», título = nombre del plan y `PlanActions` (botones `outlined`: «Cerrar plan» `TaskAltIcon` `success`, «Archivar» `ArchiveIcon`, «Salir del plan» `LogoutIcon` `warning`, «Editar» `EditIcon`, «Eliminar» `DeleteIcon` `error`). Debajo, en una columna con `mb: 3` entre bloques: `PlanInfoCard`, `PlanProgressCard` (barra de 10 px con el porcentaje a la derecha y cuatro `StatCard` en `grid` `xs: 1fr`, `sm: 1fr 1fr`, `md: repeat(4, 1fr)`), sección «Participantes» y sección «Aportes» (título `h6` + botón a la derecha + tabla).
- **`StatCard` del progreso:** «Meta» (`FlagIcon`, `primary`), «Acumulado» (`SavingsIcon`, `success`), «Falta» (`HourglassBottomIcon`, `warning` si > 0, `success` si 0), «Aporte mensual sugerido» (`CalendarMonthIcon`, `primary`; texto «La fecha objetivo ya pasó» en `body1` si `null`).
- **Tablas del detalle:** Participantes: Nombre (+ `Chip` «Propietario» `variant="outlined" color="primary"`) · Estado · Meta individual · Acumulado · Avance (barra pequeña de 6 px + porcentaje, o «—») · Acciones (`IconButton` «Meta» `FlagIcon` y «Retirar» `PersonRemoveIcon` `error`, cada uno con `Tooltip` y `aria-label`). Aportes: Fecha · Participante · Monto · Estado · Acciones («Retirar aporte» `UndoIcon` `error`).
- **`/savings-plans/invitations`:** `PageHeader` «Invitaciones», subtítulo «Planes compartidos a los que te invitaron», «Volver»; `DataTable` con Plan · Propietario · Acciones (`Button` `contained` «Aceptar» con `CheckIcon` y `loading` en la fila que se acepta; `Button` `outlined color="error"` «Rechazar» con `CloseIcon`; todos `disabled` mientras se acepta otra).
- **Color (`conventions.md`):** «Compartido» `primary`; «Activo»/«Aceptado» `success`; «Invitado» `warning`; «Rechazado» `error`; cerrado, archivado, retirado e individual `default`; barra de progreso `success` si `percentage >= 100`, si no `primary`. Solo tokens del tema.
- **Textos de éxito:** «Plan creado.», «Plan actualizado.», «Plan eliminado.», «Plan cerrado.», «Plan archivado.», «Saliste del plan.», «Invitación enviada.», «Te uniste al plan {planName}.», «Invitación rechazada.», «Participante retirado.», «Meta individual actualizada.», «Aporte registrado.», «Aporte retirado.».
- **Confirmaciones (spec):** «¿Cerrar el plan {nombre}? Ya no se podrán agregar aportes ni invitaciones.» · «¿Archivar el plan {nombre}? Los aportes se conservan.» · «¿Salir del plan {nombre}? Tus aportes se conservan y seguirán contando en el acumulado.» · «¿Eliminar el plan {nombre}?» · «¿Rechazar la invitación a {planName}?» · «¿Retirar a {participantName} del plan? Sus aportes se conservan.» · «¿Retirar el aporte de {formatMoney(amount)} del {formatDate(date)}? Dejará de contar en el acumulado.».

## 12. Verificación manual

Backend en `dev` (H2 en memoria) con la base recién iniciada; frontend en `http://localhost:5173`. Hoy es 29/11/2026 (en la sustentación, 01/12/2026: el aporte mensual sugerido puede cambiar, CA-12). Datos de `data.sql`:

- Plan 1 «Viaje Brasil 2027» (compartido, activo, propietaria **Laura Pérez**, meta $ 2.500.000, objetivo 15/06/2027): participantes 1 Laura y 2 Mateo (`accepted`); aportes 1 (Laura, $ 200.000, 03/10/2026) y 2 (Mateo, $ 150.000, 04/10/2026). Sin invitaciones pendientes.
- Cuentas: Laura 1 «Bolsillo Efectivo» (Efectivo, `A`), 2 «Nequi Personal» (Billetera Digital, `A`), 4 «Cuenta Archivada» (`R`); Mateo 3 «Cuenta Ahorros Bancolombia» (Cuenta Bancaria, `A`).
- `admin.sistema`: sin planes. `sin.permisos`: sin `SAVINGS_MANAGE`.

**Regla de datos:** el plan semilla **no se modifica** (no se aporta, retira, cierra ni archiva en él); se usa solo para lecturas y para errores que el backend rechaza sin cambiar nada (403, 409, 400). Todo lo que escribe la verificación va sobre planes creados para la prueba («Demo …»).

### Contrato con `curl` (Git Bash; lo corre el agente en cada tarea)

```bash
cd /tmp; B=http://localhost:8080/finanzas-personales/rest
login() { curl -s -m 30 -o "l_$1.json" -X POST "$B/public/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$1@icesi.edu.co\",\"password\":\"password123\"}"; grep -o '"accessToken":"[^"]*"' "l_$1.json" | cut -d'"' -f4; }
L=$(login laura.perez); M=$(login mateo.rios)
get() { curl -s -m 15 -o r.json -w '%{http_code} ' -H "Authorization: Bearer $1" "$B/$2"; cat r.json; echo; }
get $L savings-plans; get $L savings-plans/1/progress; get $L savings-plans/1/participants
get $L savings-plans/1/contributions; get $L 'savings-plans/1/contributions?mine=true'; get $L savings-plans/invitations; get $L accounts
get $(login admin.sistema) savings-plans/1            # 404 (CA-16)
get $(login sin.permisos) savings-plans               # 403 (CA-63)
# Errores sin cambios en los datos:
curl -s -m 15 -o r.json -w '%{http_code} ' -X PATCH -H "Authorization: Bearer $M" "$B/savings-plans/1/close"; cat r.json   # 403 (CA-64)
curl -s -m 15 -o r.json -w '%{http_code} ' -X PATCH -H "Authorization: Bearer $L" "$B/savings-plans/1/close"; cat r.json   # 400 meta no alcanzada (CA-45)
curl -s -m 15 -o r.json -w '%{http_code} ' -X POST -H "Authorization: Bearer $L" -H 'Content-Type: application/json' -d '{"inviteeEmail":"mateo.rios@icesi.edu.co","individualGoal":null}' "$B/savings-plans/1/participants"; cat r.json   # 409 (CA-33)
curl -s -m 15 -o r.json -w '%{http_code} ' -X POST -H "Authorization: Bearer $L" -H 'Content-Type: application/json' -d '{"inviteeEmail":"nadie@icesi.edu.co","individualGoal":null}' "$B/savings-plans/1/participants"; cat r.json   # 404 (CA-34)
curl -s -m 15 -o r.json -w '%{http_code} ' -X POST -H "Authorization: Bearer $L" -H 'Content-Type: application/json' -d '{"financialAccountId":1,"amount":1000,"date":"2099-01-01"}' "$B/savings-plans/1/contributions"; cat r.json   # 400 fecha futura (CA-28)
curl -s -m 15 -o r.json -w '%{http_code} ' -X POST -H "Authorization: Bearer $L" -H 'Content-Type: application/json' -d '{"name":"","description":null,"targetAmount":0,"targetDate":null,"shared":"N"}' "$B/savings-plans"; cat r.json   # 400 con errors (CA-09)
```

Escritura que sí se puede deshacer por completo (crear y borrar un plan individual sin historial): `POST /savings-plans` `{"name":"Demo curl","description":null,"targetAmount":100000,"targetDate":"<hoy+30>","shared":"N"}` → 201 (guardar `id`), `GET` → 200, `DELETE /savings-plans/{id}` → 204, `GET` → 404. Anotar el id en el informe.

### Recorrido en el navegador (pendiente para la persona, ⏳)

**A. Demo completa (núcleo, C-17) — se puede ensayar al terminar T11**

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Abrir «Planes de ahorro» | Una fila «Viaje Brasil 2027», «Compartido», «Laura Pérez», «$ 2.500.000», «15 de jun de 2027», «Activo»; botones «Invitaciones» (sin número) y «Nuevo plan» | CA-01, CA-03, CA-06 |
| 2 | `laura.perez` | Clic en la fila | Detalle: meta «$ 2.500.000», acumulado «$ 350.000», falta «$ 2.150.000», «14 %», mensual «$ 358.333»; participantes Laura (Propietario, Aceptado, «—», «$ 200.000») y Mateo (Aceptado, «—», «$ 150.000»); aportes «4 de oct de 2026 · Mateo Ríos · $ 150.000» arriba y «3 de oct de 2026 · Laura Pérez · $ 200.000»; Laura no ve «Cerrar plan» (meta no alcanzada) | CA-11, CA-12, CA-18, CA-19, CA-20, CA-21, CA-43 |
| 3 | `laura.perez` | Volver → «Nuevo plan» → guardar vacío | Errores bajo nombre, meta y fecha objetivo; sin petición. El calendario no deja elegir días pasados | CA-07, CA-09, C-11 |
| 4 | `laura.perez` | Crear «Demo sustentación», meta 100000, fecha en 2 meses, «Compartido» | «Plan creado.» y navega al detalle: «Activo», 0 %, acumulado «$ 0», falta «$ 100.000»; participante único «Laura Pérez» (Propietario, Aceptado); «Aún no hay aportes» con «Aportar» | CA-08, CA-15, CA-22 |
| 5 | `laura.perez` | «Invitar» con `nadie@icesi.edu.co` | `Alert` «No encontramos una persona registrada con ese correo.»; el diálogo sigue con lo escrito | CA-34 |
| 6 | `laura.perez` | Corregir a `mateo.rios@icesi.edu.co` → «Invitar» | «Invitación enviada.»; Mateo aparece «Invitado» | CA-31, CA-32 |
| 7 | `laura.perez` | Invitar otra vez a Mateo | `Alert` «La persona ya está invitada o participa en el plan.» | CA-33 |
| 8 | `mateo.rios` | Iniciar sesión → «Planes de ahorro» | Botón «Invitaciones (1)»; el plan nuevo no está en el listado | CA-06, RN-01 |
| 9 | `mateo.rios` | «Invitaciones (1)» | Fila «Demo sustentación · Laura Pérez» con «Aceptar» y «Rechazar»; «Volver» | CA-37 |
| 10 | `mateo.rios` | «Aceptar» | Carga en el botón y los demás deshabilitados; «Te uniste al plan Demo sustentación.» y navega al detalle; no ve «Invitar», «Cerrar plan», «Archivar», «Editar», «Eliminar» ni «Retirar» en otros; sí «Salir del plan» y «Aportar» | CA-38, CA-52, CA-64 |
| 11 | `mateo.rios` | «Aportar» | Selector con «Cuenta Ahorros Bancolombia (Cuenta Bancaria)»; fecha = hoy y el calendario no deja días futuros | CA-23, CA-24 |
| 12 | `mateo.rios` | Monto 0 → guardar; luego 60000 | «El monto debe ser mayor que cero.»; luego «Aporte registrado.», fila nueva con «Retirar», acumulado «$ 60.000», «60 %», su acumulado individual «$ 60.000» | CA-25, CA-27, CA-55 |
| 13 | `laura.perez` | Abrir «Demo sustentación» | Mismo avance «60 %»; el aporte de Mateo **sin** «Retirar» para Laura | CA-25, CA-55 |
| 14 | `laura.perez` | «Aportar» | Ve «Bolsillo Efectivo (Efectivo)» y «Nequi Personal (Billetera Digital)», no «Cuenta Archivada»; aporta 50000 → «110 %», barra llena, falta «$ 0», mensual «$ 0»; el plan sigue «Activo» y aparece «Cerrar plan» | CA-13, CA-24, CA-26, CA-43 |

**B. Administración (después de T12–T14), sobre «Demo sustentación»**

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 15 | `laura.perez` | «Retirar» en su aporte de $ 50.000 → «Cancelar»; luego confirmar | Cancelar no hace nada; «Aporte retirado.», fila en gris «Retirado» sin «Retirar»; acumulado «$ 60.000», «60 %»; desaparece «Cerrar plan» | CA-55, CA-56, RN-04 |
| 16 | `laura.perez` | Aportar 40000 → «Cerrar plan» → confirmar | «Plan cerrado.»; estado «Cerrado»; desaparecen «Cerrar plan», «Aportar», «Invitar», «Editar», «Salir», «Meta» y «Retirar» participante; siguen «Archivar», «Eliminar» y «Retirar» en sus aportes activos | CA-44, RN-07 |
| 17 | `laura.perez` | «Eliminar» → confirmar | 409 «No se puede eliminar un plan con historial o participantes adicionales.»; el plan sigue | CA-62 |
| 18 | `laura.perez` | «Archivar» → confirmar | «Plan archivado.»; estado «Archivado»; aportes iguales; sin «Archivar» | CA-46, CA-47 |
| 19 | `laura.perez` | Crear «Demo 2» compartido; invitar a Mateo; Mateo acepta; Laura «Retirar» a Mateo → confirmar | «Participante retirado.»; Mateo «Retirado»; sin «Retirar» en la fila de Laura ni en las de «Retirado» | CA-49, CA-50, RN-06 |
| 20 | `mateo.rios` | Abrir `/savings-plans/{id de Demo 2}` | `EmptyState` «No encontramos este recurso» + «Volver a planes» | CA-16, C-08 |
| 21 | `laura.perez` | Crear «Demo 3» compartido; invitar a Mateo; Mateo acepta y pulsa «Salir del plan» → confirmar | «Saliste del plan.», vuelve a `/savings-plans` y «Demo 3» no está | CA-52, CA-53 |
| 22 | `laura.perez` | Invitar de nuevo a Mateo en «Demo 3»; Mateo «Rechazar» → confirmar | «Invitación rechazada.» y la lista queda vacía: «No tienes invitaciones pendientes» + «Ir a mis planes» | CA-39, CA-41, CA-32 (reinvitación 200) |

**C. Secundarias (después de T15–T16)**

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 23 | `laura.perez` | En «Demo 3» (activo, con participantes, sin aportes) «Editar»: cambiar a «Individual» | `Alert` «Un plan individual no admite otros participantes.» | CA-59 |
| 24 | `laura.perez` | «Editar»: meta 120000 y descripción | «Plan actualizado.» y se recargan datos y progreso | CA-58 |
| 25 | `laura.perez` | «Meta» en su fila: 0 → error; 50000 → guardar; luego vaciar → guardar | «El monto debe ser mayor que cero.»; «Meta individual actualizada.» con avance individual; luego «—» | CA-66, CA-67 |
| 26 | `laura.perez` | Crear «Demo 4» individual sin aportes → «Eliminar» → confirmar | «Plan eliminado.» y vuelve a `/savings-plans` sin «Demo 4»; un plan individual no muestra «Invitar» | CA-61, CA-36 |

**D. Acceso y estados**

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 27 | `admin.sistema` | Abrir «Planes de ahorro» y `/savings-plans/1` | `EmptyState` «Aún no tienes planes de ahorro» + «Nuevo plan»; `/savings-plans/1` → «No encontramos este recurso» | CA-04, CA-16 |
| 28 | `sin.permisos` | Abrir `/savings-plans`, `/savings-plans/invitations`, `/savings-plans/1` | `/forbidden`; sin «Planes de ahorro» en el menú | CA-63 |
| 29 | `laura.perez` | DevTools «Slow 3G» en el listado y el detalle; backend caído y «Reintentar» | Indicadores de carga / `Skeleton`; `ErrorAlert` con «Reintentar» | CA-05, CA-17, CA-42 |
| 30 | `laura.perez` | Borrar el token en DevTools → «Aportar» → «Guardar» | `/login?expired=1` | CA-65 |
| 31 | — | Ancho 375 px | Acciones bajo el título, tarjetas en una columna, sin scroll horizontal de la página | Req. 8 |

**Limpieza (obligatoria):** el backend no permite borrar un plan con aportes (aunque estén retirados) o con participantes además del propietario (409, CA-62), y los retiros son lógicos; por eso «Demo sustentación», «Demo 2» y «Demo 3» **no se pueden borrar por el API**. Al terminar: (1) archivar los planes demo que sigan activos y retirar los aportes activos que queden (así no suman a ningún reporte, `dashboard-reports` R4 incluido); (2) borrar con `DELETE` los planes que sí lo permitan («Demo 4» ya se borra en el paso 26; el «Demo curl» del contrato); (3) **reiniciar el backend** (H2 en memoria, perfil `dev`) antes de la sustentación para volver exactamente a `data.sql` — lo hace la persona, los agentes no inician ni detienen el backend. Anotar en el informe los ids creados y su estado final. El plan semilla y las cuentas semilla no se tocan en ningún paso.

## 13. Riesgos y decisiones

- **`formatPercent` duplicado entre ramas (riesgo de merge).** `dashboard-reports` (otra rama) agrega a `utils/format.js` `formatCompactMoney`, `formatPercent`, `MONTH_NAMES`, `shortMonth` y tres líneas del comentario de encabezado. Esta rama agrega **solo** `formatPercent` con exactamente el mismo texto (firma, cuerpo, JSDoc y su línea del encabezado). No se crea otro nombre (`formatPercentage`, `percentText`). Al fusionar, git marcará conflicto en `format.js` porque los bloques de alrededor difieren: se resuelve **quedándose con la versión de `dashboard-reports`** (superconjunto) y comprobando que hay un solo `formatPercent`. Recomendación: fusionar primero `dashboard-reports`. El «—» de `null` (RN-17) lo resuelve quien llama, para no cambiar el comportamiento de la función compartida.
- **`submitDisabled` en `FormDialog` (pieza de B).** CA-29 exige «Guardar» deshabilitado sin cuentas activas y `FormDialog` no lo permite. Se descartó (a) validar al enviar con «La cuenta financiera es obligatoria.» (no cumple el criterio) y (b) un diálogo propio sin `FormDialog` (duplica la pieza). Cambio de una prop opcional con valor por defecto `false`, sin efecto en los usos existentes. Avisar a Juan José. **Decidido por el agente (recomendación) — revisar.**
- **Propietario por nombre (C-01).** `isOwner = plan.ownerName === user.name`; con homónimos, el backend responde 403 y se ve la notificación `warning` (CA-64). La marca «Propietario» de la tabla usa la misma comparación. Mejora fuera de alcance: `ownerId` en el backend.
- **Dos peticiones de aportes (C-02).** `ContributionsSection` pide la lista completa y `?mine=true` en paralelo; si `mine` falla, simplemente no aparece «Retirar» (no se bloquea la tabla). Se descartó comparar `participantName` (homónimos).
- **Orden de aportes en el cliente.** El backend los devuelve por id ascendente (comprobado con `curl`); CA-20 pide del más reciente al más antiguo. Se ordena una **copia** en el render (`[...rows].sort(...)`, fecha desc. y luego id desc.), sin mutar `data` (S14 copias; S15 dato derivado).
- **Secciones que cargan sus propios datos** (`ParticipantsSection`, `ContributionsSection`), como `DebtPaymentsSection`: avisan con `onChanged` para que la página recargue plan y progreso. Se descartó subir todo a la página por el límite de 120 líneas por función. `progress` baja como prop a `ParticipantsSection`, así el acumulado individual se actualiza cuando la página recarga el progreso tras un aporte.
- **`ParticipantsTable` separado de `ParticipantsSection`**: la sección tiene tres diálogos (invitar, retirar, meta) y la tabla cinco columnas con celdas propias; juntas pasarían de 250 líneas. Las demás piezas quedan por debajo de ~180 líneas; si `ContributionsSection` pasa de 250 al agregar «Retirar» (T14), su columna de acciones se separa en `ContributionRowActions.jsx` y se anota en el informe.
- **`PlanActions` con una tabla de acciones** y un solo `ConfirmDialog`: cuatro confirmaciones con un `if` cada una romperían `complexity ≤ 10`. La visibilidad se calcula en funciones puras (`ownerActions`, `memberActions`).
- **El 404 de invitar se queda en el formulario (C-07)**: única excepción a la tabla de errores de `architecture.md`; el mensaje es propio porque el backend responde «Recurso no encontrado.» sin decir qué faltó.
- **Cuentas al abrir el diálogo (C-13)**: el error de `GET /accounts` se muestra en el `Alert` del diálogo calculando `formError || accountsMessage` en el render (no se copia a estado con un efecto).
- **Cuota mensual variable**: `monthlyRequired` depende del día; los valores del §12 son del 29/11/2026.
- **Limpieza de datos**: los planes de la demo no se pueden borrar por el API (409 por historial); la base vuelve a `data.sql` al reiniciar el backend (H2 en memoria). Se documenta en §12 y en el informe.
- **`sdd-tasks` sobre un plan en `Borrador`**: el pipeline pidió las tareas en la misma pasada; quedan sujetas a la aprobación del plan por el agente controlador o la persona.
- **Dependencia con B (C-12)**: `accountService.getAll()` lo implementa C; B debe conservarlo. Si B publica antes su servicio, se usa el suyo.
- **Sin cambios al backend.** Propuestas fuera de alcance (spec §10): `ownerId`/`isOwner` en `SavingsPlanResponse` y `accessAccountId` en participantes y aportes.
- **Pendiente sin confirmar (de la clarificación):** la ruta del backend en `AGENTS.md` / `architecture.md` (`../finanzas-personales`).
