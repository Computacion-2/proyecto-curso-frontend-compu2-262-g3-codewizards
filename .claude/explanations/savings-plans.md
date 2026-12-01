# Explicación para la sustentación: `savings-plans`

> Documento de estudio. Cuenta **qué** se hizo en el feature `savings-plans` (Persona C), **cómo**, **por qué** y qué hace cada parte del código, ligado a los conceptos de clase S14, S15 y S16 (`.claude/memory/professor-s14-s16.md`).
> Fecha: 2026-11-29 · Rama: `feature/front-savings-plans` (worktree `finanzas-front-savings`).

---

## 1. La idea en una frase

La persona crea **metas de ahorro** individuales (`N`) o **compartidas** (`S`) y registra **aportes** desde sus cuentas. En un plan compartido el **propietario** invita a otras personas por correo; ellas aceptan o rechazan en «Invitaciones». El **backend** calcula todo (acumulado, porcentaje, cuánto falta y el aporte mensual sugerido) y nunca borra el historial: retirar es un cambio de estado. El frontend **muestra** esos datos y no los calcula.

Son tres pantallas:

| Ruta | Página | Qué tiene |
|------|--------|-----------|
| `/savings-plans` | `SavingsPlansPage` | Tabla de mis planes, «Nuevo plan» e «Invitaciones (n)» |
| `/savings-plans/invitations` | `InvitationsPage` | Invitaciones pendientes con «Aceptar» y «Rechazar» |
| `/savings-plans/:planId` | `SavingsPlanDetailPage` | Datos, progreso, participantes, aportes y acciones del plan |

`invitations` va **antes** de `:planId` en `router.jsx`. Si no, React Router tomaría «invitations» como si fuera un `planId`.

**Rúbrica que toca:**

| # | Requisito | Qué aporta |
|---|-----------|-----------|
| 2 | Páginas | 3 páginas y 10 componentes propios en `pages/savings-plans/components/` |
| 3 | Hooks | `useState`, `useFetch` (9 cargas), `useForm`, `useParams`, `useNavigate`, `useAuth`, `useNotification` |
| 4 | Enrutamiento | Ruta con parámetro `:planId`, `Link`, `navigate` después de crear, aceptar, salir y eliminar |
| 6 | Axios + JWT | `savingsPlanService` con 19 funciones; el token lo pone el interceptor |
| 7 | Rutas protegidas | `SAVINGS_MANAGE` en las rutas; botones según propietario y estado (el backend decide con 403) |
| 8 | Diseño | Chips con color, barra de progreso, `StatCard`, carga, vacío y error en cada sección, confirmaciones |

---

## 2. Qué se hizo (flujo SDD)

| Paso | Archivo | Resultado |
|------|---------|-----------|
| Specify | `.claude/specs/savings-plans.md` | 16 historias (núcleo, administración y secundarias), 67 criterios y 19 reglas, con el contrato real sacado del backend y de `curl` |
| Clarify | Misma spec, §10 | 18 decisiones del agente (C-01 a C-18), marcadas «revisar» |
| Plan | `.claude/plan/savings-plans.md` | Componentes, formularios, errores, permisos y 31 pasos de verificación |
| Tasks | `.claude/tasks/savings-plans.md` | T01–T16 (T02 = fusión de `dashboard-reports` para traer `formatPercent`) |
| Implement | `src/…` + `savings-plans-report.md` | T01–T15 con lint, build, `curl` y un commit cada una; T16 verificada por código |

---

## 3. Pieza por pieza

### 3.1 `services/savingsPlanService.js` (T01) — S16: instancia de Axios + interceptores

Hay una función `async` por endpoint. Todas usan `api`, la instancia de `axios.create` que pone `Authorization: Bearer <token>` en el interceptor, y devuelven `res.data`.

```js
/** Aportes del plan; con `{ mine: true }`, solo los míos (C-02). */
export async function getContributions(planId, params) {
  const res = await api.get(`/savings-plans/${planId}/contributions`, { params });
  return res.data;
}

/** Acepta la invitación a un plan. */
export async function acceptInvitation(planId) {
  const res = await api.patch(`/savings-plans/${planId}/participants/me/accept`);
  return res.data;
}
```

- **No hay `try/catch`**: el error sube a quien llama, que decide cómo mostrarlo (`architecture.md`).
- `{ params }`: Axios arma `?mine=true` solo. Sin `params`, no agrega nada.
- Los `PATCH` (cerrar, archivar, aceptar, rechazar, salir, retirar) van **sin body**: el backend saca de la URL y del token todo lo que necesita.
- Los retiros usan las rutas `PATCH …/withdraw` y no los `DELETE`, porque devuelven el recurso actualizado (RN-15).

**`accountService.getAll()` (C-12).** El servicio de cuentas es de B y estaba vacío. Se implementó **solo** `GET /accounts` para llenar el selector de aportes. B debe conservarlo.

### 3.2 `SavingsPlansPage` (T03, T04) — S15: `useFetch` + tres estados

```jsx
const [createOpen, setCreateOpen] = useState(false);
const { data: plans, loading, error, reload } = useFetch(() => savingsPlanService.getAll(), []);
const invitations = useFetch(() => savingsPlanService.getInvitations(), []);

const invitationCount = countInvitations(invitations);
const hasNoPlans = !loading && !error && plans?.length === 0;
```

- **Dos cargas independientes**: si fallan las invitaciones, el botón queda como «Invitaciones», sin número, y la tabla se ve igual (CA-06).
- **Tres estados** (S16): error → `ErrorAlert` con «Reintentar»; vacío → `EmptyState` «Aún no tienes planes de ahorro» con «Nuevo plan»; si no → `DataTable` con `loading`.
- `invitationCount` y `hasNoPlans` son **datos derivados** (S15, «no todo necesita un efecto»): se calculan en cada render y no se guardan en un `useState`.
- `COLUMNS` es una constante fuera del componente. Cada columna con `render(row)` pinta un `Chip` (`getCodeInfo(SAVINGS_PLAN_STATUSES, row.status)`), así nunca se ven los códigos crudos (`S`, `A`).
- `onRowClick={(row) => navigate(\`/savings-plans/${row.id}\`)}` (S15, `useNavigate`).
- Al crear: `onSaved={(saved) => navigate(\`/savings-plans/${saved.id}\`)}`, que lleva al detalle del plan nuevo.

### 3.3 Diálogos de formulario (T04, T08, T09, T15) — S14 callbacks, S16 POST en el manejador

Son cuatro: `SavingsPlanFormDialog` (crear y editar), `ContributionFormDialog`, `InviteParticipantDialog` y `ParticipantGoalDialog`. Todos siguen los mismos pasos en `save`:

```js
const save = async (formValues) => {
  const clientErrors = validate(formValues);          // 1. solo lo obvio, con el mismo mensaje del backend
  if (Object.keys(clientErrors).length > 0) {
    setFieldErrors(clientErrors);
    return;                                           //    y no se llama al API
  }
  setSubmitting(true);                                // 2. botón con carga
  setFormError('');
  try {
    await savingsPlanService.createContribution(planId, toBody(formValues));  // 3. body exacto del DTO
    notify('Aporte registrado.', 'success');
    onSaved();                                        // 4. callback hijo → padre (S14)
  } catch (error) {
    const status = error.response?.status;
    if (status === 403 || status === 404) {
      notify(getErrorMessage(error), status === 403 ? 'warning' : 'error');
      if (status === 404) {                           // 5a. 404: el recurso ya no existe →
        onSaved();                                    //     cerrar y recargar, igual que al guardar
      } else {
        onClose();                                    // 5b. 403: solo cerrar
      }
    } else {                                          // 5c. 400: cada mensaje bajo su campo + Alert
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    }
  } finally {
    setSubmitting(false);                             // 6. pase lo que pase
  }
};
```

- **El POST va en el manejador del evento** (`onSubmit` → `handleSubmit(save)`, que hace `preventDefault()`), con `try/catch`. Nunca va en un efecto (S16).
- `toBody` arma **exactamente** los campos del DTO. Por ejemplo, el del aporte es `{ financialAccountId: Number(...), amount: Number(...), date }`. `Number` hace falta porque un `TextField` siempre entrega texto. Los opcionales vacíos van como `null` (`description`, `individualGoal`).
- Los errores por campo funcionan sin traducir nada porque cada `TextField` tiene `name` igual al campo del backend.
- **El 404 llama a `onSaved()`**: `architecture.md` pide «notificación `error` y `reload()`» cuando una acción da 404. El `onSaved` de quien abrió el diálogo ya hace justo eso (cierra y recarga), así que se reutiliza en vez de agregar otra prop. Por ejemplo, si el plan desapareció mientras se editaba, el detalle recarga y muestra «No encontramos este recurso». Así lo hacen `ContributionFormDialog`, `SavingsPlanFormDialog` (al crear no puede haber 404) y `ParticipantGoalDialog`.

**Se montan solo mientras están abiertos:**

```jsx
{createOpen ? (
  <SavingsPlanFormDialog onClose={() => setCreateOpen(false)} onSaved={...} />
) : null}
```

`useForm` usa `useState(initialValues)`, que solo lee el valor inicial **al montar**. Si el diálogo estuviera siempre montado, al abrirlo otra vez mostraría lo escrito antes. Reiniciarlo con un `useEffect` + `setState` está prohibido por ESLint (`react-hooks/set-state-in-effect`) y por la guía («no uses un efecto para responder a un clic»). Por eso cerrar = desmontar = se borra el estado, y abrir = montar = formulario limpio.

**Detalles por diálogo:**

- `SavingsPlanFormDialog`: `plan = null` crea y un plan edita (`editing = Boolean(plan)`). La fecha tiene `min: todayInBogota()` solo al crear (C-11); al editar un plan vencido no hay mínimo (CA-60).
- `ContributionFormDialog`: pide las cuentas **al montarse** (`useFetch(() => accountService.getAll(), [])`, C-13) y las filtra en el render:

  ```js
  const activeAccounts = (accountsFetch.data ?? []).filter((account) => account.status === 'A');
  ```

  La fecha arranca en hoy con `max` = hoy. Si no hay cuentas activas, se ve el aviso «No tienes cuentas activas para aportar.» y la validación del cliente («La cuenta financiera es obligatoria.») impide la petición. Así no hubo que cambiar `FormDialog`, que es de B (C-18).
- `InviteParticipantDialog`: el 404 aquí significa «correo no registrado», así que se muestra un mensaje propio en el `Alert` y el diálogo sigue abierto (C-07, la única excepción a la tabla de errores):

  ```js
  function inviteErrorMessage(error) {
    if (error.response?.status === 404) {
      return 'No encontramos una persona registrada con ese correo.';
    }
    return getErrorMessage(error);
  }
  ```

- `ParticipantGoalDialog`: dejar el campo vacío quita la meta (`individualGoal: null`).

### 3.4 `SavingsPlanDetailPage` (T05) — S15: reglas de los hooks y React Router

```jsx
// Todos los hooks antes del return del 404 (reglas de los hooks, S15). planId llega como texto.
const { planId } = useParams();
const { user } = useAuth();
const planFetch = useFetch(() => savingsPlanService.getById(planId), [planId]);
const progressFetch = useFetch(() => savingsPlanService.getProgress(planId), [planId]);
const plan = planFetch.data;
const isOwner = Boolean(plan) && plan.ownerName === user?.name;

// Un planId que no es número (`/savings-plans/abc`) da 400: se trata igual que un 404.
if ([400, 404].includes(planFetch.error?.response?.status)) {
  return <PlanNotFound />;
}
```

- **Reglas de los hooks**: todos se llaman arriba y en el mismo orden en cada render. Si un `useFetch` estuviera después del `return` del 404, en un render se llamarían dos hooks y en otro cuatro, y React se confunde.
- `useParams()` devuelve **texto** (`"1"`). Se manda tal cual a la URL del servicio.
- `[planId]` como dependencia: si cambia la URL, se vuelven a pedir los datos (S15, `useEffect` con dependencias, dentro de `useFetch`).
- **404**: plan inexistente, ajeno, de una invitación sin aceptar o del que me retiré → `PlanNotFound` («No encontramos este recurso» + «Volver a planes»). El backend responde 404 y no 403 para no revelar que el plan existe. Si alguien escribe a mano `/savings-plans/abc`, el backend responde **400** («El valor del parámetro 'planId' no es válido.») y se muestra la misma pantalla, porque para la persona es lo mismo: ese plan no existe.
- `reloadAll()` recarga plan y progreso. Las secciones lo reciben como `onChanged`, porque después de aportar, retirar, invitar o cerrar cambian el estado del plan y el progreso.
- `PlanNotFound` y `PlanDetailContent` son componentes **del mismo archivo, definidos fuera** del principal. Así se cumple `complexity ≤ 10` y React no los recrea en cada render.

### 3.5 `PlanInfoCard` y `PlanProgressCard` (T05) — S14 props de solo lectura

- `PlanInfoCard` muestra `Skeleton` mientras carga, chips de modalidad y estado, propietario, fecha y «Sin descripción» si viene vacía.
- `PlanProgressCard` tiene una barra (`LinearProgress`) y cuatro `StatCard`: «Meta», «Acumulado», «Falta» y «Aporte mensual sugerido» (C-10). Todo sale de `progress`; el frontend **no** calcula nada (RN-03).

```jsx
const value = Number(percentage ?? 0);
<LinearProgress variant="determinate" value={Math.min(value, 100)} color={value >= 100 ? 'success' : 'primary'} />
<Typography>{formatPercent(value)}</Typography>
```

El porcentaje se muestra real (puede ser «120 %»), pero la barra se limita a 100. Si `monthlyRequired` es `null` (la fecha ya pasó), se ve «La fecha objetivo ya pasó» (CA-14). `formatPercent` llegó con la fusión de `dashboard-reports` y no se copió (C-15).

### 3.6 `ParticipantsSection` + `ParticipantsTable` (T06, T09, T12, T15) — S14 callbacks, S15 dato derivado

La sección carga **sus propios** participantes y avisa a la página con `onChanged`:

```js
const { data: participants, loading, error, reload } = useFetch(
  () => savingsPlanService.getParticipants(plan.id),
  [plan.id],
);
const canInvite = isOwner && plan.status === 'A' && plan.shared === 'S';   // RN-05, RN-07, RN-09
const canManage = isOwner && plan.status === 'A';                          // RN-05, RN-07
```

La tabla **solo presenta**: recibe datos por props y sube las acciones con `onEditGoal` y `onWithdraw` (S14). El avance individual se busca en el render con `.find`:

```js
// Lista de avances calculada en el render (S15: sin efecto para datos derivados).
const progressList = progress?.participants ?? [];
function findProgress(progressList, participantId) {
  return progressList.find((p) => p.participantId === participantId);
}
```

`progress.participants[].participantId` es el mismo número que el `id` de la fila de participantes (es el id de la **membresía**). Si alguien no aparece en el progreso, se ve «$ 0».

La columna de acciones se agrega **sin mutar** el arreglo base:

```js
const columns = canManage ? [...baseColumns, actionsColumn] : baseColumns;
```

«Retirar» no aparece en la fila del propietario (RN-06) ni en filas «Rechazado» o «Retirado». Retirar a alguien **no borra** sus aportes (RN-04).

### 3.7 `ContributionsSection` (T07, T08, T13) — S14 no mutar, S15 dato derivado, C-02

```js
const contributionsFetch = useFetch(() => savingsPlanService.getContributions(plan.id), [plan.id]);
// Mis aportes con ?mine=true (C-02): si falla, simplemente no aparece «Retirar».
const mineFetch = useFetch(() => savingsPlanService.getContributions(plan.id, { mine: true }), [plan.id]);
const myIds = (mineFetch.data ?? []).map((contribution) => contribution.id);
// Copia antes de ordenar: `sort` muta el arreglo y `data` es estado de useFetch (S14/S15: no mutar).
const rows = [...(contributionsFetch.data ?? [])].sort(byNewest);
```

- El backend devuelve los aportes por id ascendente y la spec pide del más reciente al más antiguo (CA-20). `byNewest` ordena por fecha desc. y luego por id desc. sobre una **copia**. `data.sort(...)` mutaría el estado de `useFetch`.
- «Retirar aporte» solo aparece si `myIds.includes(row.id) && row.status === 'A'`. Se exige `'A'` porque `?mine=true` también trae mis aportes ya retirados (comprobado con `curl`).
- Las filas «Retirado» se pintan con `text.disabled` (color del tema).
- «Aportar» solo aparece si `plan.status === 'A'` (CA-30). El mismo botón sirve de acción en el `EmptyState` «Aún no hay aportes».
- Después de aportar o retirar: `contributionsFetch.reload()`, `mineFetch.reload()` y `onChanged()` (la página recarga el progreso).

### 3.8 `PlanActions` (T11, T14) — tabla de acciones + un solo `ConfirmDialog`

```js
const ACTIONS = {
  close:   { label: 'Cerrar plan', ..., run: (plan) => savingsPlanService.close(plan.id),   navigates: false },
  archive: { label: 'Archivar',    ..., run: (plan) => savingsPlanService.archive(plan.id), navigates: false },
  leave:   { label: 'Salir del plan', ..., run: (plan) => savingsPlanService.leave(plan.id), navigates: true },
  remove:  { label: 'Eliminar',    ..., run: (plan) => savingsPlanService.remove(plan.id),  navigates: true },
};
```

Con un `if` por cada confirmación se pasaría de `complexity 10`. Con la tabla, `pending` guarda la **clave** de la acción y un solo `ConfirmDialog` lee de `ACTIONS[pending]` el título, el mensaje y la función a ejecutar.

Qué botones se ven es una **función pura** calculada en el render:

```js
function ownerActions(plan, progress) {
  const active = plan.status === 'A';
  const goalReached = Number(progress?.accumulatedAmount) >= Number(plan.targetAmount);
  const keys = [];
  if (active && goalReached) { keys.push('close'); }   // C-09: no se ofrece algo que va a fallar
  if (plan.status !== 'R') { keys.push('archive'); }
  if (active) { keys.push('edit'); }
  keys.push('remove');                                 // el backend responde 409 si hay historial
  return keys;
}

function memberActions(plan) {
  return plan.status === 'A' ? ['leave'] : [];
}
```

(`keys` es un arreglo local nuevo, no estado: hacer `push` sobre él no muta nada de React.)

«Editar» no pide confirmación: abre `SavingsPlanFormDialog` con el plan. Salir y eliminar navegan a `/savings-plans`; cerrar y archivar recargan el detalle.

### 3.9 `InvitationsPage` (T10)

```js
const handleAccept = async (invitation) => {
  setAcceptingId(invitation.planId);
  try {
    await savingsPlanService.acceptInvitation(invitation.planId);
    notify(`Te uniste al plan ${invitation.planName}.`, 'success');
    navigate(`/savings-plans/${invitation.planId}`);       // C-06: ir directo al plan
  } catch (error) {
    notify(getErrorMessage(error), errorSeverity(error));
    setAcceptingId(null);
    invitationsFetch.reload();
  }
};
```

- `acceptingId` dice qué fila muestra carga. Mientras tanto, **todos** los botones se deshabilitan (CA-38).
- «Rechazar» pasa por `ConfirmDialog` (RN-14). «Aceptar» no, porque se puede deshacer saliéndose del plan.
- Las filas usan `getRowId={(row) => row.participantId}` como `key`: las invitaciones no traen `id`, y su id estable es el de la membresía (S14, nunca el índice).
- Si no hay invitaciones, se ve `EmptyState` «No tienes invitaciones pendientes» con «Ir a mis planes».

### 3.10 Permisos — S16 guardas

- La **ruta** exige `SAVINGS_MANAGE` (`ProtectedRoute` en `router.jsx`): `sin.permisos` va a `/forbidden` y no ve «Planes de ahorro» en el menú.
- Los **botones** se muestran según propietario y estado (§3.6–§3.8). Ocultarlos es comodidad; **quien decide es el backend**: un 403 se muestra como notificación `warning` (`errorSeverity`).
- Para aportar también hace falta `FINANCE_READ` (lo pide `GET /accounts`). Si no se tiene, el error aparece dentro del diálogo.

---

## 4. Quién es el propietario (C-01) y cuáles son «mis aportes» (C-02)

**El problema.** El JWT trae `accountId` y `name`. Ninguna respuesta de planes trae un id comparable con `accountId`: `SavingsPlanResponse` solo tiene `ownerName`, y `participantId`/`id` son ids de la **membresía** (`plan_participants`). Comprobado: Laura tiene `accountId` 2 y su membresía es la 1.

**Propietario (C-01): se compara por nombre.**

```js
const isOwner = Boolean(plan) && plan.ownerName === user?.name;   // «Laura Pérez» === «Laura Pérez»
```

- Es el único dato disponible sin cambiar el backend antes del martes.
- **Riesgo**: dos personas con el mismo nombre completo en un plan. El no propietario vería botones de administración (el backend respondería 403 → `warning`) y no vería «Salir del plan». Es un riesgo aceptado y documentado (RN-05).
- La marca «Propietario» de la tabla usa la misma comparación (`participantName === ownerName`).
- **Mejora propuesta** al backend, después de la sustentación: agregar `ownerId` o `isOwner` a `SavingsPlanResponse`.

**Mis aportes (C-02): `?mine=true`.** Comparar nombres tendría el mismo problema de homónimos, así que se pregunta al backend, que filtra con el **token**:

```
GET /savings-plans/1/contributions?mine=true   (Laura) → [aporte 1]
GET /savings-plans/1/contributions?mine=true   (Mateo) → [aporte 2]
```

Cuesta una petición más en el detalle, pero es robusto. Si esa petición falla, simplemente no aparece «Retirar» y la tabla se ve igual.

---

## 5. La demo paso a paso por el código

Guion del plan §12, bloque A (C-17). La semilla no trae invitaciones pendientes, por eso la demo crea su propio plan.

1. **Laura crea un plan compartido.** En `/savings-plans` pulsa «Nuevo plan» → `setCreateOpen(true)` → se monta `SavingsPlanFormDialog`. Escribe «Demo sustentación», meta 100000, fecha en dos meses y «Compartido» → `handleSubmit(save)` → `validate` → `savingsPlanService.create({ name, description: null, targetAmount: 100000, targetDate, shared: 'S' })` → el interceptor agrega el token → `POST /savings-plans` → 201. El backend la hace propietaria y participante «Aceptado». Después: `notify('Plan creado.')` → `onSaved(saved)` → `navigate('/savings-plans/' + saved.id)`.
2. **El detalle carga.** `useParams` da el id; los `useFetch` piden el plan y el progreso (0 %), y cada sección pide participantes, aportes y mis aportes. `isOwner` es verdadero (`ownerName === user.name`), así que `canInvite` también: el plan es compartido y activo.
3. **Laura invita a Mateo.** «Invitar» → `InviteParticipantDialog` → `inviteParticipant(planId, { inviteeEmail: 'mateo.rios@icesi.edu.co', individualGoal: null })` → 201 → «Invitación enviada.» → `handleInvited` cierra, hace `reload()` de participantes y llama a `onChanged()`. Mateo aparece «Invitado». (Con `nadie@icesi.edu.co` → 404 → mensaje propio, C-07. Si se invita otra vez a Mateo → 409 con su `detail`.)
4. **Mateo ve la invitación.** En `/savings-plans`, `useFetch(getInvitations)` trae una fila → `countInvitations` = 1 → el botón dice «Invitaciones (1)». El plan todavía no está en su listado (RN-01).
5. **Mateo acepta.** En `/savings-plans/invitations`, «Aceptar» → `handleAccept` → `PATCH …/participants/me/accept` → 200 → «Te uniste al plan Demo sustentación.» → `navigate` al detalle. Allí `isOwner` es falso: no ve «Invitar» ni las acciones del propietario, pero sí «Aportar» y «Salir del plan».
6. **Mateo aporta.** «Aportar» → se monta `ContributionFormDialog` → `GET /accounts` → `activeAccounts` = «Cuenta Ahorros Bancolombia (Cuenta Bancaria)». Monto 60000 y fecha de hoy → `createContribution(planId, { financialAccountId: 3, amount: 60000, date })` → 201 → «Aporte registrado.» → `handleSaved` → recarga aportes y mis aportes (la fila nueva trae «Retirar») → `onChanged()` → la página recarga el progreso.
7. **Ambos ven el progreso.** `PlanProgressCard` muestra «60 %», acumulado «$ 60.000» y falta «$ 40.000». `ParticipantsTable` cruza `progress.participants` y muestra «$ 60.000» para Mateo. Laura abre el mismo plan y ve el mismo avance; el aporte de Mateo **no** tiene «Retirar» para ella (no está en su `?mine=true`).
8. (Extra) Si Laura aporta 50000, el acumulado pasa la meta («110 %», barra llena). El plan **sigue activo** (no hay cierre automático) y `ownerActions` agrega «Cerrar plan» (C-09).

---

## 6. Decisiones (C-01 a C-18)

Todas las tomó el agente con la opción recomendada y están marcadas «revisar» en la spec.

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | Propietario = `plan.ownerName === user.name` | El API no expone un id comparable con `accountId`; el backend valida igual con 403 |
| C-02 | Mis aportes = ids de `?mine=true` | El backend filtra por el token: no depende de nombres |
| C-03 | El listado no muestra el avance | Pedir el progreso de cada plan serían N peticiones; el avance está en el detalle |
| C-04 | No se editan aportes | La respuesta no trae la cuenta de origen; se corrige retirando y aportando de nuevo |
| C-05 | Botón «Invitaciones (n)» en el encabezado del listado | No toca el menú y el número guía a Mateo en la demo |
| C-06 | Aceptar lleva al detalle del plan | Es lo siguiente que la persona quiere ver |
| C-07 | El 404 de invitar se queda en el formulario con un mensaje propio | Casi siempre es el correo; perder lo escrito sería peor |
| C-08 | Un retirado no ve sus aportes antiguos | No hay endpoint para eso; fuera de alcance |
| C-09 | «Cerrar plan» solo con la meta alcanzada | No ofrecer una acción que va a fallar |
| C-10 | `LinearProgress` + 4 `StatCard` | Piezas ya hechas, sin dependencias nuevas |
| C-11 | Meta `min` = hoy al crear; aporte `max` = hoy | Ayuda visual igual que en `debts`; el backend valida igual |
| C-12 | Solo `accountService.getAll()` de B | Lo mínimo para el selector; se avisa a B |
| C-13 | Las cuentas se piden al abrir «Aportar» | No se pide algo que quizá no se use, y el error queda dentro del diálogo |
| C-14 | Listado sin filtros, en el orden del backend | Pocos planes por persona |
| C-15 | Porcentaje del backend con 0 a 2 decimales + « %» | «14 %», «14,5 %», «120 %»; `null` → «—» |
| C-16 | Tras invitar se recargan participantes y progreso | El backend puede reutilizar una fila (200) |
| C-17 | El núcleo (HU-01 a HU-07 y HU-15) cubre la demo completa | La administración va después |
| C-18 | Sin cuentas activas, «Guardar» sigue activo y la validación del cliente frena la petición | No hay que cambiar `FormDialog`, que es de B |

**Problemas resueltos en el camino:**

| Situación | Qué se hizo | Por qué |
|-----------|-------------|---------|
| Reiniciar formularios con `useEffect` | Diálogos montados solo abiertos | ESLint `set-state-in-effect` y la guía S15 |
| `complexity > 10` en varias piezas | Componentes y funciones puras en el mismo archivo (`ContributionsBody`, `InvitationActions`, `ownerActions`…) | Regla `complexity` de ESLint |
| Cuatro confirmaciones distintas | Tabla `ACTIONS` y un solo `ConfirmDialog` | Menos ramas y menos código repetido |
| `DataTable` no admite estilo por fila | `cellSx(row)` en cada celda de aportes | No se cambian piezas de B |
| El entorno bloqueó `POST` de error sobre el plan semilla | Los mismos `curl` se hicieron sobre planes demo (3 y 4) | Nunca tocar la semilla; reiniciar el backend antes de la sustentación |

---

## 7. Preguntas probables en la sustentación

**¿Por qué comparas `ownerName` con el nombre del usuario y no un id?**
Porque el backend no manda ningún id de la cuenta del propietario: `SavingsPlanResponse` solo trae `ownerName`, y los `participantId` son ids de la membresía, no de la cuenta (Laura: cuenta 2, membresía 1). Es una comodidad visual: el backend valida con el token y responde 403 si no soy el propietario. El riesgo son los homónimos; la mejora es pedir `ownerId` al backend.

**¿Por qué `?mine=true` y no comparar `participantName`?**
Porque el backend filtra con el token y no se equivoca con homónimos. Cuesta una petición más, pero es la fuente de verdad.

**¿Por qué los diálogos se montan solo cuando están abiertos?**
`useForm` guarda los valores en un `useState`, que solo usa el valor inicial al montar. Montar y desmontar reinicia el formulario sin un `useEffect` que llame a `setState` (lo prohíben ESLint y la guía S15).

**¿Por qué no usas `useEffect` para ordenar los aportes o calcular qué botones se ven?**
Porque son **datos derivados**: salen de props o estado que ya tengo. Se calculan en el render (`rows`, `myIds`, `progressList`, `visibleActions`). Un efecto haría un render de más y podría mostrar datos desfasados (S15, «no todo necesita un efecto»).

**¿Por qué `[...rows].sort` y no `rows.sort`?**
`sort` cambia el arreglo original, que es estado de `useFetch`. Mutar el estado está prohibido (S14/S15): se ordena una copia.

**¿Dónde está el `useEffect` que pide los datos?**
Dentro de `useFetch` (custom hook, S15): `useEffect` con dependencias (`[planId]`, `[plan.id]`), una función async adentro y `AbortController` en el cleanup para descartar respuestas viejas. Expone los tres estados: `data`, `loading` y `error` (S16).

**¿Por qué todos los hooks van antes del `return` del 404?**
Por las reglas de los hooks: React los identifica por su orden. Si un `return` temprano saltara algunos, el orden cambiaría entre renders.

**¿Por qué el frontend no calcula el porcentaje ni el aporte mensual?**
Porque el backend es la fuente de verdad: solo cuenta aportes activos y calcula la cuota con los meses que faltan. El frontend solo muestra y recarga después de cada cambio.

**¿Qué pasa si Mateo intenta cerrar el plan de Laura?**
No ve el botón. Si igual llamara al API, el backend responde 403 «No tiene permiso para realizar esta acción.» (comprobado con `curl`) y se mostraría como notificación `warning`.

**¿Por qué no se puede eliminar el plan semilla?**
Tiene aportes y más participantes que el propietario: el backend responde 409 y se muestra su `detail`. Lo correcto es archivarlo.

**¿Por qué retirar no borra?**
Para conservar el historial (RN-04): el aporte queda «Retirado» (en gris) y deja de sumar. Retirar a un participante no retira sus aportes.

**¿Qué pasa si el token vence?**
El interceptor de respuesta de Axios ve el 401, borra la sesión y lleva a `/login?expired=1` (S16). La página no lo maneja.

**¿Por qué `useParams` y luego mandas `planId` como texto?**
`useParams` siempre devuelve texto; en una URL da igual `"1"` que `1`.

---

## 8. Estado del feature

| Tarea | Código | Lint/Build | Recorrido en navegador |
|-------|--------|------------|------------------------|
| T01 Servicios | ✅ (contrato con `curl`) | ✅ | — |
| T02 Fusión de `dashboard-reports` | ✅ | ✅ | — |
| T03 Listado + «Invitaciones (n)» | ✅ | ✅ | ⏳ |
| T04 Crear plan | ✅ (400 con `curl`) | ✅ | ⏳ |
| T05 Detalle + progreso + 404 | ✅ | ✅ | ⏳ |
| T06 Participantes | ✅ | ✅ | ⏳ |
| T07 Aportes | ✅ | ✅ | ⏳ |
| T08 Aportar | ✅ | ✅ | ⏳ |
| T09 Invitar | ✅ (404/409 con `curl`) | ✅ | ⏳ |
| T10 Aceptar/rechazar (demo completa) | ✅ (demo por `curl`) | ✅ | ⏳ |
| T11 Cerrar, archivar, salir | ✅ | ✅ | ⏳ |
| T12 Retirar participante | ✅ | ✅ | ⏳ |
| T13 Retirar aporte | ✅ | ✅ | ⏳ |
| T14 Editar y eliminar | ✅ | ✅ | ⏳ |
| T15 Meta individual | ✅ | ✅ | ⏳ |
| T16 Verificación final | ✅ código verificado, sin hallazgos bloqueantes ni importantes | ✅ | ⏳ |

**Para cerrar:**

1. Reiniciar el backend (perfil `dev`) para borrar los planes de prueba 3 y 4.
2. Con `npm run dev`, seguir los pasos 1–31 del plan §12 con `laura.perez`, `mateo.rios`, `admin.sistema` y `sin.permisos`.
3. Volver a reiniciar el backend antes de la sustentación.
4. Marcar T16 y pasar spec, plan y tasks a `Implementado`.
5. Avisar a Juan José (B) que conserve `accountService.getAll()`.
