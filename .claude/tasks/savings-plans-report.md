# Informe de implementación: Planes de ahorro (savings-plans)

| Campo | Valor |
|-------|-------|
| Slug | `savings-plans` |
| Rama | `feature/front-savings-plans` (worktree `finanzas-front-savings`) |
| Fecha de inicio | 2026-11-29 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `useFetch` | `hooks/` | Listado, contador de invitaciones, plan, progreso, participantes, aportes, mis aportes, invitaciones y cuentas |
| `useForm` (ui-kit, Juan José) | `hooks/` | Formularios de plan, aporte, invitación y meta (`values`, `errors`, `handleChange`, `setFieldErrors`, `handleSubmit`) |
| `DataTable` (ui-kit) | `components/` | Listado de planes (`onRowClick`), participantes, aportes e invitaciones (`getRowId`). Su `emptyMessage` no admite botón: donde el vacío lleva acción se usa `EmptyState` |
| `FormDialog` (ui-kit) | `components/` | Los cuatro diálogos; `submitLabel` («Invitar») y `error`. **Sin cambios** (C-18) |
| `ConfirmDialog` (ui-kit) | `components/` | Cerrar, archivar, salir, eliminar, rechazar, retirar participante y aporte (`confirmLabel`, `confirmColor`, `loading`) |
| `PageHeader` (`backTo`), `StatCard`, `MoneyText` | `components/` | Encabezados, cuatro indicadores del progreso, montos |
| `EmptyState`, `ErrorAlert` | `components/` | Vacíos con acción; errores de carga (403 en `warning` sin «Reintentar») |
| `formatDate`, `formatMoney`, `todayInBogota`, `formatPercent` | `utils/format.js` | Fechas, montos, `min`/`max` de fechas; porcentaje (llegó con la fusión de `dashboard-reports`, T02) |
| `SAVINGS_PLAN_SHARED`, `SAVINGS_PLAN_STATUSES`, `PARTICIPANT_STATUSES`, `CONTRIBUTION_STATUSES`, `getCodeInfo` | `constants/domainCodes.js` | Chips y selector de modalidad |
| `getErrorMessage`, `getFieldErrors` | `utils/apiError.js` | Mensajes de acciones y errores por campo |
| `useAuth` (`user.name` = claim `name` del JWT, `utils/session.js`), `useNotification` | `hooks/` | `isOwner` (C-01) y notificaciones |
| Rutas y menú | `router/router.jsx`, `layouts/navItems.js` | Ya registran `/savings-plans`, `/savings-plans/invitations` (antes de `:planId`) y `/savings-plans/:planId` con `SAVINGS_MANAGE` |
| Patrones de `debts` | `pages/debts/**` | Diálogos montados solo abiertos, `NotFound`/`DetailContent` en el mismo archivo, secciones con `onChanged`, `errorSeverity` |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `savingsPlanService` | `services/` | Stub → 19 funciones (T01) |
| `accountService` (de B) | `services/` | Solo `getAll()` (C-12); B debe conservarlo |
| `SavingsPlansPage`, `SavingsPlanDetailPage`, `InvitationsPage` | `pages/savings-plans/` | Stubs → páginas completas |

### Se crea nuevo (y por qué no existía nada reutilizable)

| Elemento | Motivo |
|----------|--------|
| Componentes en `pages/savings-plans/components/` (plan §6) | Propios del feature; dividen las páginas para cumplir los límites de ESLint (`complexity`, `max-lines`). |

### Contradicciones entre el código, la memoria y el backend

- `AGENTS.md` y `architecture.md` ubican el backend en `../finanzas-personales`; en esta máquina está en `Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards` (ya registrado en la spec).
- ESLint usa `eqeqeq: always`: la expresión del plan §8 `participant.individualGoal == null` se escribe con `=== null` (el backend siempre manda la clave, con `null` cuando no hay meta). Sin impacto en el plan.
- Contrato real (`curl`, 2026-11-29) igual al del plan §3: `monthlyRequired` llega con decimales (`358333.34`), `formatMoney` lo muestra como «$ 358.333».

### Impacto en el plan

- Ninguno.

### Línea base de datos (antes de cualquier escritura, 2026-11-29)

```
GET savings-plans/1/progress     (Laura) 200 accumulatedAmount 350000.00, percentage 14.00, participantes 1 (200000.00) y 2 (150000.00)
GET savings-plans/1/participants (Laura) 200 ids 1 y 2 «accepted», individualGoal null
GET savings-plans/1/contributions(Laura) 200 ids 1 (Laura, 200000.00, 2026-10-03, A) y 2 (Mateo, 150000.00, 2026-10-04, A)
GET accounts/balance             (Laura) 200 totalBalance 316000.00; cuenta 1 activeContributions 0.00, cuenta 2 200000.00
GET accounts/balance             (Mateo) 200 totalBalance 1050000.00; cuenta 3 activeContributions 150000.00
```

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T02 | `97b7180` (fusión del orquestador) | merge | `git log --merges -1` muestra la fusión de `feature/front-dashboard-reports`; `grep -c "export function formatPercent"` → 1; `BUDGET_ALERT_LEVELS` presente una vez; `git ls-files -u` vacío; `AGENTS.md` con las dos filas; lint y build en verde | La hizo el orquestador antes de empezar; aquí solo se comprobó. |
| T01 | `70d18a7` | 2 | lint 0/0 + build. Línea base con `curl` (§1). Contrato `GET` igual al plan §3: listado de Laura (plan 1), `?mine=true` de Laura → solo aporte 1 y de Mateo → solo aporte 2, invitaciones de Laura `[]`, cuentas de Laura 1, 2 (`A`) y 4 (`R`), `admin.sistema` en `/savings-plans/1` → 404, `sin.permisos` → 403 | El informe (`savings-plans-report.md`, Paso 0) entra en este commit. `accountService` conserva un `TODO` para B con el resto de funciones. |
| T03 | `17ab62f` | 1 | lint 0/0 + build. `GET /savings-plans` de Laura con los campos de las columnas; `/savings-plans/invitations` de Laura → `[]` (botón sin número). Recorrido en navegador ⏳ (§12-1, §12-27, §12-28, CA-01 a CA-06) | Para `complexity ≤ 10` el número de invitaciones se calcula en una función pura del archivo (`countInvitations`). |
| T04 | `bd6bc8b` | 2 | lint 0/0 + build. `curl`: body vacío → 400 con `errors` (`name`, `targetAmount`, `targetDate` con los mensajes de `validate`); fecha pasada → 400 «La fecha objetivo no puede ser pasada.»; meta 0.001 → 400 «El monto admite hasta 12 enteros y 2 decimales.». «Demo curl» **id 2** creado (201, progreso 0 %) y borrado (204, luego 404). Recorrido en navegador ⏳ (§12-3, §12-27, CA-04, CA-07 a CA-10) | Ninguna. |
| T05 | `f8d9309` | 3 | lint 0/0 + build. `curl`: `/savings-plans/1` y `/1/progress` de Laura (2500000.00 / 350000.00 / 2150000.00 / 14.00 / 358333.34); `admin.sistema` en `/1` y `/99999` → 404; el plan nuevo de T04 (id 2) tenía progreso 0 % y `monthlyRequired` 100000.00. Recorrido en navegador ⏳ (§12-2, CA-11 a CA-17) | `monthlyRequired` ausente se trata como `null` (`?? null`) para mostrar «La fecha objetivo ya pasó». |
| T06 | `c47d154` | 3 | lint 0/0 + build. `curl`: `/1/participants` (Laura y Mateo) → ids 1 y 2 `accepted`, metas `null`; `progress.participants` con `participantId` 1 → 200000.00 y 2 → 150000.00, `percentage` `null` (→ «—»). Recorrido en navegador ⏳ (§12-2, CA-18, CA-19) | `emptyMessage` «Aún no hay participantes.» (no debería verse: el propietario siempre está). `ParticipantProgressCell` trata `undefined` como `null` (participante sin fila en el progreso). |
| T07 | `d7be421` | 2 | lint 0/0 + build. `curl` (línea base): `/1/contributions` llega por id ascendente (1 → 2026-10-03, 2 → 2026-10-04); el orden del cliente pone primero el 2 (Mateo). Recorrido en navegador ⏳ (§12-2, CA-20 a CA-22) | Para `complexity ≤ 10` el cuerpo (error / vacío / tabla) va en `ContributionsBody` del mismo archivo, como `PaymentsBody` de `debts`. El gris de las filas «Retirado» se aplica a cada celda con `cellSx` (el `DataTable` de B no admite estilo por fila). |
| T08 | `533349e` | 3 | lint 0/0 + build. `curl` `GET /accounts`: Laura 1 y 2 `A` + 4 `R` (se filtra), Mateo 3 `A`. CA-29 por código: con el selector vacío `validate` devuelve «La cuenta financiera es obligatoria.» y no se llama a `createContribution`. Recorrido en navegador ⏳ (§12-11, §12-12, §12-14, CA-13, CA-23 a CA-30) | El `curl` de error sobre el plan 1 (aporte con fecha futura → 400) **no se corrió**: el clasificador de permisos del entorno bloqueó el `POST` al plan semilla. Queda para la persona o para la verificación final. El selector va en `AccountSelect` (mismo archivo) para no pasar de `complexity 10`. |
| T09 | `3ff9b73` | 4 | lint 0/0 + build. `curl` sobre el plan propio «Demo agente» (**id 3**, compartido, de Laura): `nadie@icesi.edu.co` → 404; correo vacío → 400 con `errors.inviteeEmail` «El correo del destinatario es obligatorio.»; Mateo → 201 (participante **id 5**, `invited`); Mateo otra vez → 409 «La persona ya está invitada o participa en el plan.». Recorrido en navegador ⏳ (§12-5 a §12-7, CA-31 a CA-36) | Los `curl` de error sobre el plan 1 (404 y 409) se cambiaron por los mismos sobre «Demo agente» (el entorno bloquea escrituras sobre el plan semilla). Ficheros: 4 (el diálogo, la sección, la página; y el informe). `inviteErrorMessage` como función pura del archivo. |
| T10 | `de75a36` | 1 | lint 0/0 + build. Demo completa por `curl` sobre «Demo agente» (id 3): invitaciones de Mateo → `[{ participantId: 5, planId: 3, planName: "Demo agente", ownerName: "Laura Pérez" }]`; antes de aceptar, Mateo en `/savings-plans/3` → 404; `me/accept` → 200 `accepted` (repetir → 400 «La invitación ya no está pendiente.»); Mateo aporta 60000 desde la cuenta 3 (aporte **id 3**, 201); Laura ve 60 %, acumulado 60000.00, Mateo 60000.00. Errores de aporte sobre el demo (sin cambios): fecha futura → 400, cuenta 4 archivada → 400 «La cuenta financiera debe estar activa.», vacío → 400 con `errors` de los tres campos (mismos mensajes que `validate`). `sin.permisos` en invitaciones → 403. Recorrido en navegador ⏳ (§12-1 a §12-14, CA-37 a CA-42, CA-63 a CA-65) | El 400 de fecha futura de T08 se comprobó aquí sobre el plan demo. Para `complexity ≤ 10` se separaron `InvitationActions`, `buildColumns` e `InvitationsBody` en el mismo archivo. Al aceptar con éxito no se limpia `acceptingId` porque la página navega al detalle. |
| T11 | `74e9589` | 2 | lint 0/0 + build. `curl` sobre «Demo agente» (id 3): `close` como Mateo → 403; como Laura con 60 % → 400 «La meta todavía no se ha alcanzado.»; `me/withdraw` de Laura (propietaria) → 400 «No se puede retirar al propietario.»; Mateo `me/withdraw` → 200 `withdrawn`, después `GET /savings-plans/3` → 404 y el plan ya no está en su listado; Laura `archive` → 200 estado `R`, repetir → 400 «El plan ya está archivado.»; `DELETE` → 409 (historial). Recorrido en navegador ⏳ (§12-16, §12-18, §12-21, CA-43 a CA-48, CA-52 a CA-54) | Los `curl` de `close` sobre el plan 1 se cambiaron por los mismos sobre el plan demo (el entorno bloquea escrituras al plan semilla). Cada entrada de `ACTIONS` lleva también `label`, `icon` y `color` del botón. Botones con `flexWrap` para 375 px. |
| T12 | `03ef445` | 2 | lint 0/0 + build. `curl` sobre «Demo agente 2» (**id 4**, compartido, de Laura; participantes 6 Laura y 7 Mateo): Mateo invitado (201) y aceptado; retirar a la propietaria → 400 «No se puede retirar al propietario.»; Mateo intenta retirar → 403; Laura retira a Mateo → 200 `withdrawn` y Mateo en `/savings-plans/4` → 404; reinvitar a Mateo → **200** (reutiliza la fila 7) y Mateo `me/reject` → 200 `rejected`, sus invitaciones → `[]`. Recorrido en navegador ⏳ (§12-19, §12-20, §12-22, CA-49 a CA-51, CA-39) | Ninguna. |
| T13 | `a3cb332` | 1 | lint 0/0 + build. `curl`: `?mine=true` en el plan 1 → Laura solo el aporte 1, Mateo solo el 2. Sobre «Demo agente» (id 3, durante T11): Laura retira el aporte 3 de Mateo → 404 (no es suyo); Mateo lo retira → 200 estado `R`; `?mine=true` de Mateo lo sigue trayendo con `R` (por eso se exige `status === 'A'`); el progreso bajó a 0. Recorrido en navegador ⏳ (§12-15, §12-16, CA-55 a CA-57) | No hizo falta `ContributionRowActions.jsx`: la sección queda en 159 líneas. El botón «Retirar aporte» va dentro de `buildColumns` (función del archivo). |
| T14 | `950f6ac` | 1 | lint 0/0 + build. `curl` sobre «Demo agente 2» (id 4): `PUT` a individual → 200 (Mateo estaba `rejected`, no cuenta como participante; el 400 «Un plan individual no admite otros participantes.» necesita un participante activo, §12-23); `PUT` meta 120000 + descripción + compartido → 200; `PUT` como Mateo (ya no participa) → 404; `DELETE` → 409 «No se puede eliminar un plan con historial o participantes adicionales.». El `DELETE` 204 se comprobó en T04 («Demo curl», id 2). Recorrido en navegador ⏳ (§12-17, §12-23, §12-24, §12-26, CA-58 a CA-62) | «Editar» no está en `ACTIONS` (no pide confirmación): `ownerActions` devuelve la clave `edit` y `openAction` abre el formulario; su botón sale de `EDIT_BUTTON`. `PlanActions` queda en 173 líneas. |
| T15 | `9b0ebf3` | 3 | lint 0/0 + build. `curl` sobre «Demo agente 2» (id 4, participante 6 = Laura): meta 0 → 400 con `errors.individualGoal` «El monto debe ser mayor que cero.»; 50000 → 200 y el progreso trae `individualGoal` 50000.00 y `percentage` 0.00 (barra + «0 %»); `null` → 200 (vuelve a «—»). Recorrido en navegador ⏳ (§12-25, CA-66, CA-67) | «Meta» y «Retirar» comparten `ParticipantRowActions`; «Meta» también en la fila del propietario. `ParticipantGoalDialog` valida dentro de `save` (un solo campo) en vez de una función `validate` aparte. |

| T16 | `9314b95` | 2 | Verificación final independiente (§3): lint 0/0 + build, contrato con `curl` (solo `GET`), línea base intacta. Recorrido en navegador ⏳ | Sin hallazgos bloqueantes. Se agregó la explicación de estudio. |
| Control | ver §3 | 6 | lint 0/0 + build. Revisión del informe contra `git log 33a6840..HEAD`, de los fragmentos de la explicación contra `src/` y de los conceptos contra `professor-s14-s16.md` (coinciden). | Se corrigieron dos hallazgos menores de la verificación (§3). |

### Datos creados por el agente con `curl` y su estado final

| Recurso | Id | Qué se hizo | Estado final |
|---------|----|-------------|--------------|
| Plan «Demo curl» (individual, Laura) | 2 | T04: crear → borrar | Borrado (204; `GET` → 404) |
| Plan «Demo agente» (compartido, Laura) | 3 | T09–T13: invitar (404/400/201/409), Mateo acepta, aporta 60000 desde la cuenta 3 (aporte **3**), errores de `close`/`me/withdraw`, Mateo retira su aporte y sale, Laura archiva | **Archivado**, aporte 3 `R`, participantes 4 Laura `accepted` y 5 Mateo `withdrawn`. No se puede borrar (409) |
| Plan «Demo agente 2» (compartido, Laura) | 4 | T12–T15: invitar, aceptar, retirar a Mateo, reinvitar (200) y rechazar, editar, meta individual de Laura (50000 → `null`), Laura archiva | **Archivado**, sin aportes, participantes 6 Laura `accepted` y 7 Mateo `rejected`. No se puede borrar (409) |

Línea base repetida al terminar T15: plan 1 (progreso, participantes, aportes) y `accounts/balance` de Laura y Mateo **idénticos** a los del inicio (`diff` sin diferencias). Ningún `PUT`/`PATCH`/`DELETE`/`POST` se hizo sobre el plan 1 ni sobre `/accounts`. Los planes 3 y 4 archivados siguen en el listado de Laura con «Archivado»: **reiniciar el backend** antes de la sustentación para volver a `data.sql`.

Bloqueo del entorno: el clasificador de permisos rechazó un `POST` de error sobre el plan 1 (aporte con fecha futura); por eso los `curl` de error que el plan §12 corre sobre el plan 1 (400 de fecha futura, 400 de cerrar, 409 de invitar a Mateo) se hicieron sobre los planes demo, con las mismas respuestas.

## 3. Resultado

Verificación final (T16) hecha por un agente verificador independiente el 2026-11-29, sobre `a80335d`. El agente revisó todo el código del feature (`git diff 97b7180..HEAD -- src`, sin lo que trajo la fusión de `dashboard-reports`) contra la spec, el plan, `architecture.md`, `conventions.md` y `professor-s14-s16.md`, y repitió el contrato con `curl` (solo `GET`).

| Verificación | Resultado |
|--------------|-----------|
| `npm run lint` | 0 errores, 0 warnings |
| `npm run build` | OK (solo el aviso de Vite de chunk > 500 kB, igual que en las otras ramas) |
| Contrato con `curl` (`GET`) | OK. Laura y Mateo: `/savings-plans`, `/1`, `/1/progress`, `/1/participants`, `/1/contributions`, `?mine=true` (Laura → solo el aporte 1; Mateo → solo el 2), `/invitations` (`[]`), `/accounts` (Laura 1 y 2 `A` + 4 `R`; Mateo 3 `A`). `admin.sistema`: listado `[]`, `/1` y sus subrecursos → 404, `/accounts` → `[]`. `sin.permisos`: 403 en todo. Todos los campos que lee el código existen en las respuestas reales (`ownerName`, `shared`, `status`, `participants[].participantId`, `percentage`, `monthlyRequired`, `participantName`, `individualGoal`, `planName`, `accountTypeName`…). El claim `name` del JWT de Laura es «Laura Pérez», igual a `ownerName` (C-01). |
| Línea base del plan 1 y saldos | Idéntica a la de T01: progreso 350000.00 / 14.00, participantes 1 y 2 `accepted`, aportes 1 y 2 `A`; `accounts/balance` de Laura 316000.00 y de Mateo 1050000.00. La verificación no escribió nada. |
| Bodies contra los DTO | OK: `SavingsPlanRequest`, `PlanParticipantRequest`, `ParticipantGoalRequest` y `PlanContributionRequest` (mismos campos; opcionales vacíos como `null`; mensajes del cliente iguales a los de Bean Validation). |
| Reglas de la guía del profesor y de ESLint | OK: hooks en el nivel superior y antes del `return` del 404; ningún `useEffect` nuevo; datos derivados en el render; `[...rows].sort` sobre una copia; `key` con el id; colores solo del tema; textos con tildes; archivos de 173 líneas como máximo; escrituras en el manejador con `try/catch`. |
| Visibilidad de botones (RN-05 a RN-09) | OK por código: «Invitar» = propietario + compartido + activo; «Meta»/«Retirar» participante = propietario + activo (no en su fila ni en rechazados o retirados); «Cerrar plan» = propietario + activo + meta alcanzada; «Archivar» si no está archivado; «Editar» si está activo; «Eliminar» siempre para el propietario; «Salir del plan» = no propietario + activo; «Aportar» = plan activo; «Retirar aporte» = id en `?mine=true` y estado `A`. |
| Recorrido con USER (`laura.perez`, `mateo.rios`) | ⏳ Pendiente para la persona (plan §12, pasos 1–26) |
| Recorrido con ADMIN | ⏳ Pendiente (§12-27) |
| Recorrido con `sin.permisos` | ⏳ Pendiente (§12-28); el API responde 403 (comprobado) |
| Errores del API en pantalla (400/403/404/409) | Respuestas comprobadas con `curl` en T04–T15 (informe §2); en pantalla, ⏳ |
| Requisito 8 (diseño) | Por código: chips con `getCodeInfo`, botones con acción, carga/vacío/error en todas las cargas, «Volver» y `flexWrap` en las acciones; en pantalla y a 375 px, ⏳ |

### Hallazgos de la verificación

| Gravedad | Archivo:línea | Qué | Cómo quedó |
|----------|---------------|-----|------------|
| Menor | `ContributionFormDialog.jsx:86`, `SavingsPlanFormDialog.jsx:84`, `ParticipantGoalDialog.jsx:42` | Un 404 al guardar un formulario notifica `error` y cierra el diálogo, pero no recarga (la tabla de `architecture.md` dice «notificación `error` y `reload()`» para las acciones). Solo pasa si el recurso desapareció mientras el diálogo estaba abierto. | **Corregido en el control**: en el 404 el diálogo llama a `onSaved()`, el mismo callback del éxito, que en quien lo abrió cierra y recarga (`handleSaved`, `handleGoalSaved`, `handleEdited`). El 403 sigue con `onClose()`. En `SavingsPlanFormDialog` el 404 solo puede pasar al editar. |
| Menor | `SavingsPlanDetailPage.jsx:68` | Un `planId` no numérico (`/savings-plans/abc`) da 400 «El valor del parámetro 'planId' no es válido.» y se ve como `ErrorAlert` con «Reintentar», no como «No encontramos este recurso». Solo pasa si se escribe la URL a mano. | **Corregido en el control**: la carga del plan trata 400 y 404 igual (`[400, 404].includes(status)` → `PlanNotFound`). |
| Menor | `PlanActions.jsx:146` | Tras «Salir» o «Eliminar» la página navega y el `finally` llama a `setRunning`/`setPending` sobre un componente que se desmonta. React 19 lo ignora sin aviso. | Sin cambio. |
| Menor (riesgo aceptado, C-01) | `SavingsPlanDetailPage.jsx:60`, `ParticipantsTable.jsx:83` y `:124` | El propietario se decide por nombre (`ownerName === user.name`). Si dos personas con el mismo nombre completo están en un plan, el no propietario vería los botones de administración (el backend responde 403 → `warning`). | Documentado (RN-05, CA-64). Mejora del backend en §5. |

No hubo hallazgos bloqueantes ni importantes. En el control final se corrigieron los dos primeros hallazgos menores en un solo commit (`fix(savings-plans): reload after not found and treat invalid plan id as not found (savings-plans control)`), con lint 0/0 y build en verde.

## 4. Trazabilidad final

| HU / RN | Página / componente | Endpoint(s) | Paso de verificación |
|---------|---------------------|-------------|----------------------|
| HU-01 | `SavingsPlansPage` | E1, E7 (contador) | §12-1, §12-8, §12-27 |
| HU-02 | `SavingsPlanFormDialog` (crear) | E3 | §12-3, §12-4 |
| HU-03 | `SavingsPlanDetailPage`, `PlanInfoCard`, `PlanProgressCard` | E2, E6 | §12-2, §12-4, §12-14, §12-20 |
| HU-04 | `ParticipantsSection` + `ParticipantsTable`, `ContributionsSection` | E9, E6, E14 | §12-2 |
| HU-05 | `ContributionFormDialog` | `GET /accounts`, E16 | §12-11, §12-12, §12-14 |
| HU-06 | `InviteParticipantDialog` | E8 | §12-5 a §12-7 |
| HU-07 | `InvitationsPage` | E7, E12 (`me/accept`, `me/reject`) | §12-9, §12-10, §12-22 |
| HU-08 | `PlanActions` (`close`) | E20 | §12-16 |
| HU-09 | `PlanActions` (`archive`) | E21 | §12-18 |
| HU-10 | `ParticipantsSection` (retirar) | E13 | §12-19 |
| HU-11 | `PlanActions` (`leave`) | `me/withdraw` | §12-21 |
| HU-12 | `ContributionsSection` (retirar aporte) | E14 `?mine=true`, E18 | §12-15 |
| HU-13 | `PlanActions` (editar) + `SavingsPlanFormDialog` | E4 | §12-23, §12-24 |
| HU-14 | `PlanActions` (`remove`) | E5 | §12-17, §12-26 |
| HU-15 | Rutas con `SAVINGS_MANAGE` (`router.jsx`, ya existían) | — | §12-28, §12-30 |
| HU-16 | `ParticipantGoalDialog` | E11 | §12-25 |
| RN-05 a RN-09 | `PlanActions` (`ownerActions`, `memberActions`), `ParticipantsSection` (`canInvite`, `canManage`), `ContributionsSection` | — | Revisión de código (§3) + §12-10, §12-13, §12-16 |
| RN-12 | `toBody` de los cuatro diálogos | E3, E4, E8, E11, E16 | DTO del backend (§3) |
| RN-19 / C-02 | `ContributionsSection` (`myIds`) | E14 `?mine=true` | `curl` (§3) + §12-12, §12-13 |

## 5. Hallazgos y pendientes

- ⏳ **Recorrido en el navegador** (plan §12, pasos 1–31) con `laura.perez`, `mateo.rios`, `admin.sistema` y `sin.permisos`, incluidos los errores en pantalla y el ancho de 375 px. Después se marcan T16 y los documentos (spec, plan y tasks) como `Implementado`.
- **Reiniciar el backend antes de la sustentación**: los planes de prueba 3 («Demo agente») y 4 («Demo agente 2») quedaron **archivados** en el listado de Laura y el API no deja borrarlos (409). La base es H2 en memoria, así que el reinicio vuelve a `data.sql`. El plan 1 y las cuentas semilla están intactos (línea base idéntica).
- **Avisar a B (Juan José)**: `src/services/accountService.js` tiene `getAll()`, que agregó C para el selector de aportes (C-12). B debe conservarlo al implementar su servicio. Ningún componente de B cambió (C-18).
- **Mejora opcional del backend** (después de la sustentación): agregar `ownerId` (o `isOwner`) a `SavingsPlanResponse` y un id de cuenta de acceso a participantes y aportes, para dejar de comparar nombres (C-01).
- Las 18 decisiones del agente (C-01 a C-18) siguen marcadas «revisar» en la spec.
- **Hallazgo de `debts` (para la persona; no se cambió aquí porque está en otra rama)**: `DebtFormDialog.jsx` (línea 90) y `DebtPaymentFormDialog.jsx` (línea 64) tienen el mismo problema que se corrigió en este feature: un 404 al guardar notifica y cierra, pero no recarga. La corrección es la misma: en el 404 llamar a `onSaved()` en vez de `onClose()`.
- `AGENTS.md` y `architecture.md` siguen citando el backend en `../finanzas-personales`.

## 6. Cambios en la memoria

- Ninguno. Se agregó la explicación de estudio `.claude/explanations/savings-plans.md`.
