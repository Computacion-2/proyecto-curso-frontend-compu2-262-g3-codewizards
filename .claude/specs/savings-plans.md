# Spec: Planes de ahorro (savings-plans)

| Campo | Valor |
|-------|-------|
| Slug | `savings-plans` |
| Responsable | C |
| Estado | Clarificada |
| Última actualización | 2026-11-29 |
| Fuentes | `.claude/memory/prd.md` (backlog), `architecture.md` (rutas, errores, contrato), `conventions.md` (formularios, autorización, diseño, códigos), `professor-s14-s16.md`. Backend (`Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards`): `specs/savings-plans.md` (HU-01…HU-07, RN-01…RN-15), `plan/savings-plans.md` (E1–E22), `specs/review-debts-savings.md` y `plan/review-debts-savings.md` (progreso ampliado RF25/RF28 y retiro propio RF30); DTOs (`dto/request/SavingsPlanRequest`, `PlanParticipantRequest`, `ParticipantGoalRequest`, `PlanContributionRequest`; `dto/response/SavingsPlanResponse`, `PlanParticipantResponse`, `PlanInvitationResponse`, `PlanContributionResponse`, `PlanProgressResponse`, `ParticipantProgressResponse`), controladores (`SavingsPlanRestController`, `PlanParticipantRestController`, `PlanContributionRestController`), mensajes (`SavingsPlanServiceImpl`, `PlanParticipantServiceImpl`, `PlanContributionServiceImpl`, `RestExceptionHandler`); semilla `data.sql`. Contrato real comprobado con `curl` (`GET` y un `PATCH` rechazado con 403, sin cambiar datos) el 2026-11-29 como `laura.perez`, `mateo.rios`, `admin.sistema` y `sin.permisos`; JWT de Laura y Mateo decodificados (C-01). |

## 1. Contexto y objetivo

La persona usuaria crea **metas de ahorro** individuales (`N`) o **compartidas** (`S`), ve cuánto lleva acumulado, cuánto falta y cuánto tendría que aportar al mes, y registra **aportes** desde sus cuentas financieras. En un plan compartido, el **propietario** invita a otras personas por correo; la persona invitada acepta o rechaza en **Invitaciones**. El propietario administra el ciclo de vida (cerrar al alcanzar la meta, archivar) y la composición (retirar participantes); cada participante puede retirar sus propios aportes y salirse del plan. El backend calcula todo (acumulado, porcentaje, restante, cuota mensual) y conserva el historial: retirar nunca borra.

En el frontend son tres pantallas: **Planes de ahorro** (`/savings-plans`: listado + crear), **Detalle del plan** (`/savings-plans/:planId`: datos, progreso, participantes, aportes y acciones) e **Invitaciones** (`/savings-plans/invitations`). Cubre los requisitos 2 (páginas), 3 (hooks), 6 (servicios con Axios), 7 (rutas protegidas por permiso) y 8 (diseño) de la rúbrica, y reutiliza las piezas de `data-display` y `ui-kit` como `debts`.

### Prioridad para la sustentación (2026-12-01)

| Prioridad | Historias | Por qué |
|-----------|-----------|---------|
| **Núcleo** | HU-01 listado, HU-02 crear plan, HU-03 detalle con progreso, HU-04 participantes y aportes (ver), HU-05 aportar, HU-06 invitar, HU-07 responder invitaciones, HU-15 acceso protegido | El recorrido completo de la demo (C-17): Laura crea un plan **compartido** (HU-02) y llega a su detalle; pulsa «Invitar» y escribe `mateo.rios@icesi.edu.co` (HU-06); Mateo inicia sesión, ve «Invitaciones (1)» en `/savings-plans`, acepta y llega al detalle (HU-07); aporta desde «Cuenta Ahorros Bancolombia» (HU-05) y el progreso se recarga (HU-03, HU-04); Laura abre el plan y ve el mismo avance. La semilla no trae invitaciones pendientes, por eso la demo crea su propio plan. |
| **Administración** | HU-08 cerrar, HU-09 archivar, HU-10 retirar participante, HU-11 retirarse del plan, HU-12 retirar aporte | Acciones de una sola petición (PATCH) con `ConfirmDialog`; se implementan después del núcleo. |
| **Secundarias** | HU-13 editar plan, HU-14 eliminar plan, HU-16 meta individual de un participante | Solo si queda tiempo; no bloquean la demo. |

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| Propietario (`laura.perez` en el plan semilla) | `SAVINGS_MANAGE` | Ve sus planes y su detalle. Crea planes; en los suyos invita, retira participantes, cierra, archiva, edita, elimina y asigna metas individuales. Aporta y retira sus aportes como cualquier participante. No puede salirse de su propio plan. |
| Participante aceptado (`mateo.rios` en el plan semilla) | `SAVINGS_MANAGE` | Ve el plan, su progreso, los participantes y todos los aportes. Aporta desde sus cuentas, retira **sus** aportes y puede salirse del plan. **No** ve los botones de administración (invitar, cerrar, archivar, retirar a otros, editar, eliminar). |
| Invitado (membresía `invited`) | `SAVINGS_MANAGE` | Ve la invitación en `/savings-plans/invitations` (plan, propietario) y la acepta o rechaza. No ve el plan en el listado ni su detalle hasta aceptar (backend `savings-plans` RN-12). |
| Participante retirado o que rechazó | `SAVINGS_MANAGE` | El plan deja de aparecer en su listado; su detalle responde 404 (ver C-08). |
| ADMIN (`admin.sistema`) | Todos los permisos | Igual que un USER sobre **sus** planes; no ve planes ajenos (verificado: `GET /savings-plans` → `[]`, `GET /savings-plans/1` → 404). |
| Sin permisos (`sin.permisos`) | — | Al abrir cualquier ruta `/savings-plans…` va a `/forbidden`; «Planes de ahorro» no aparece en el menú (el API responde 403, verificado). |

Para aportar también hace falta `FINANCE_READ`, porque el selector de cuentas usa `GET /accounts` (ver §7 y C-12).

**Quién es el propietario y cuáles son mis aportes (C-01, C-02).** Ninguna respuesta de planes trae un id comparable con el claim `accountId` del JWT: `participantId` (aportes, progreso, invitaciones) y `id` (participantes) son ids de la **membresía** (`plan_participants`), no de la cuenta de acceso (comprobado: Laura tiene `accountId` 2 y `participantId` 1; Mateo `accountId` 3 y `participantId` 2). Por eso: «soy el propietario» = `plan.ownerName === user.name` (único dato disponible; el backend valida igual con 403), y «mis aportes» = los ids que devuelve `GET /savings-plans/{id}/contributions?mine=true`, que el backend filtra con el token (robusto, sin comparar nombres).

## 3. Historias de usuario

### HU-01: Ver mis planes de ahorro *(núcleo)*
Como USER con `SAVINGS_MANAGE` quiero ver los planes en los que participo, para elegir cuál revisar.

**Criterios de aceptación**

- **CA-01** — Dado que abro `/savings-plans`, cuando carga el listado (E1 `GET /savings-plans`), entonces veo una fila por plan con: nombre, modalidad (chip «Compartido» `primary` / «Individual» `default`), propietario (`ownerName`), meta (`targetAmount`, con formato de moneda), fecha objetivo (`targetDate`) y estado (chip «Activo» / «Cerrado» / «Archivado»). Los códigos nunca se ven crudos (`S`, `A`). El listado no muestra el avance: está en el detalle (C-03). Sin filtros; orden del backend (C-14).
- **CA-02** — Dada una fila, cuando hago clic en ella, entonces navego a `/savings-plans/{id}`.
- **CA-03** — Dado `laura.perez` o `mateo.rios` con la base semilla, cuando abre `/savings-plans`, entonces ve una sola fila: «Viaje Brasil 2027», «Compartido», propietaria «Laura Pérez», meta «$ 2.500.000», fecha objetivo «15 de jun de 2027», estado «Activo».
- **CA-04** — Dado que no participo en ningún plan (por ejemplo `admin.sistema`), cuando carga, entonces veo `EmptyState` «Aún no tienes planes de ahorro» con el botón «Nuevo plan». *(estado)*
- **CA-05** — Dado que el listado carga, entonces la tabla muestra su estado de carga; si falla, `ErrorAlert` con «Reintentar» (403 como `warning` y sin «Reintentar»). *(estado / error)*
- **CA-06** — Dado el encabezado de la página, entonces veo los botones «Nuevo plan» e «Invitaciones»; «Invitaciones» muestra cuántas tengo pendientes cuando hay al menos una (por ejemplo «Invitaciones (1)», C-05) y lleva a `/savings-plans/invitations`. Si E7 falla, el botón se ve sin número y el listado no se bloquea. El menú lateral no cambia.

### HU-02: Crear un plan *(núcleo)*
Como USER con `SAVINGS_MANAGE` quiero crear una meta de ahorro individual o compartida, para empezar a ahorrar hacia ella.

**Criterios de aceptación**

- **CA-07** — Dado que pulso «Nuevo plan», cuando se abre el diálogo, entonces veo: nombre, descripción (opcional), meta, fecha objetivo y modalidad («Individual» / «Compartido», por defecto «Individual»). El selector de fecha no deja elegir días anteriores a hoy en Bogotá (C-11).
- **CA-08** — Dados datos válidos, cuando pulso «Guardar», entonces el botón muestra carga y bloquea el formulario; con 201 se cierra el diálogo, aparece «Plan creado.» y navego al detalle del plan nuevo (estado «Activo», con «<mi nombre>» como único participante «Aceptado», backend CA-02).
- **CA-09** — Dado un campo inválido, cuando el API responde 400 con `errors`, entonces cada mensaje del backend aparece bajo su campo («El nombre es obligatorio.», «El nombre admite hasta 100 caracteres.», «La descripción admite hasta 255 caracteres.», «El monto es obligatorio.», «El monto debe ser mayor que cero.», «El monto admite hasta 12 enteros y 2 decimales.», «La fecha objetivo es obligatoria.») y el `detail` («La solicitud tiene campos inválidos.») en un `Alert` arriba; el diálogo sigue abierto con lo escrito. *(error)*
- **CA-10** — Dada una fecha objetivo pasada escrita a mano, cuando guardo, entonces veo «La fecha objetivo no puede ser pasada.» en el `Alert` del formulario (400 sin `errors`). Hoy es válido. *(error)*

### HU-03: Ver el detalle y el progreso de un plan *(núcleo)*
Como participante aceptado quiero abrir un plan y ver cuánto llevamos, cuánto falta y cuánto hay que aportar al mes, para saber si vamos a llegar a la meta.

**Criterios de aceptación**

- **CA-11** — Dado que abro `/savings-plans/{id}`, cuando cargan los datos (E2 `GET /savings-plans/{id}`) y el progreso (E6 `GET /savings-plans/{id}/progress`), entonces veo un encabezado con el nombre del plan y «Volver» a `/savings-plans`; los datos del plan (modalidad, estado, propietario, fecha objetivo y descripción); una barra de avance (`LinearProgress`) con el porcentaje (`percentage`, formato de RN-17), y cuatro `StatCard` (C-10): «Meta» (`targetAmount`), «Acumulado» (`accumulatedAmount`), «Falta» (`remainingAmount`) y «Aporte mensual sugerido» (`monthlyRequired`).
- **CA-12** — Dado `laura.perez` o `mateo.rios` en «Viaje Brasil 2027» con la semilla, el 2026-11-29, cuando abre el detalle, entonces ve meta «$ 2.500.000», acumulado «$ 350.000», falta «$ 2.150.000», avance «14 %» y aporte mensual sugerido «$ 358.333» (el API da 358333.34; COP se muestra sin decimales, `formatMoney`). La cuota depende del día: el backend la recalcula con los meses completos que faltan, así que otro día puede variar.
- **CA-13** — Dado un plan cuyo acumulado supera la meta, cuando se muestra, entonces el porcentaje real se ve tal cual (por ejemplo «120 %»), la barra se ve llena, «Falta» es «$ 0» y el aporte mensual «$ 0» (backend CA-30; review CA-06).
- **CA-14** — Dado un plan con la fecha objetivo vencida, cuando `monthlyRequired` es `null`, entonces el indicador muestra «La fecha objetivo ya pasó» en lugar de un monto. *(estado)*
- **CA-15** — Dado un plan sin aportes activos, entonces acumulado «$ 0», avance «0 %» y falta igual a la meta (backend CA-08). *(estado)*
- **CA-16** — Dado un id inexistente, ajeno o de un plan del que me retiré (por ejemplo, `admin.sistema` abriendo `/savings-plans/1`), cuando carga, entonces veo `EmptyState` «No encontramos este recurso» con el botón «Volver a planes». *(error 404)*
- **CA-17** — Dado que carga o falla por otro motivo, entonces se ven `Skeleton` o `ErrorAlert` con «Reintentar». *(estado / error)*

### HU-04: Ver participantes y aportes del plan *(núcleo)*
Como participante aceptado quiero ver quién participa, cuánto ha aportado cada uno y el historial de aportes, para conocer el estado del ahorro compartido.

**Criterios de aceptación**

- **CA-18** — Dado el detalle de un plan, cuando cargan los participantes (E9 `GET /savings-plans/{id}/participants`) y el progreso, entonces veo una tabla «Participantes» con: nombre (`participantName`), estado (chip «Invitado» / «Aceptado» / «Rechazado» / «Retirado»), meta individual (o «—» si es `null`), acumulado individual y avance individual (barra y porcentaje solo si tiene meta individual; si `percentage` es `null`, «—»). El acumulado y el avance salen de `progress.participants` cruzados por `participantId` = `id` del participante; quien no aparece en el progreso tiene «$ 0». La fila cuyo `participantName` es igual a `plan.ownerName` lleva la marca «Propietario» (C-01). Se listan todas las membresías, también «Invitado», «Rechazado» y «Retirado» (historial).
- **CA-19** — Dado «Viaje Brasil 2027» con la semilla, entonces la tabla muestra «Laura Pérez» (Propietario, Aceptado, «—», «$ 200.000») y «Mateo Ríos» (Aceptado, «—», «$ 150.000»).
- **CA-20** — Dado el detalle de un plan, cuando cargan los aportes (E14 `GET /savings-plans/{id}/contributions`), entonces veo una tabla «Aportes» con: fecha, participante, monto y estado (chip «Activo» / «Retirado»), del más reciente al más antiguo. Los aportes retirados se ven en gris y no suman al acumulado (lo calcula el backend).
- **CA-21** — Dado «Viaje Brasil 2027» con la semilla, entonces la tabla de aportes muestra «4 de oct de 2026 · Mateo Ríos · $ 150.000 · Activo» y «3 de oct de 2026 · Laura Pérez · $ 200.000 · Activo».
- **CA-22** — Dado un plan sin aportes, entonces la tabla muestra `EmptyState` «Aún no hay aportes» con el botón «Aportar» si el plan está activo. *(estado)*

### HU-05: Registrar un aporte *(núcleo)*
Como participante aceptado quiero aportar desde una de mis cuentas financieras, para avanzar hacia la meta.

**Criterios de aceptación**

- **CA-23** — Dado un plan activo, cuando pulso «Aportar», entonces se abre un diálogo con: cuenta (selector con mis cuentas **activas** de `GET /accounts`, mostradas como «<nombre> (<tipo>)»), monto y fecha (por defecto hoy en Bogotá; el selector no deja elegir días futuros).
- **CA-24** — Dado `laura.perez`, cuando abre el selector de cuentas, entonces ve «Bolsillo Efectivo (Efectivo)» y «Nequi Personal (Billetera Digital)», y **no** ve «Cuenta Archivada». Dado `mateo.rios`, ve solo «Cuenta Ahorros Bancolombia (Cuenta Bancaria)».
- **CA-25** — Dado un aporte válido, cuando guardo (E16 `POST /savings-plans/{id}/contributions` con `{ financialAccountId, amount, date }`), entonces con 201 se cierra el diálogo, veo «Aporte registrado.», el aporte aparece en la tabla (con «Retirar», porque ahora está en mis aportes, C-02) y el progreso, el acumulado individual y el aporte mensual se recargan. Por ejemplo, Mateo aporta $ 50.000 al plan semilla: acumulado «$ 400.000», avance «16 %».
- **CA-26** — Dado un aporte que hace que el acumulado alcance o supere la meta, cuando se registra, entonces el plan **sigue «Activo»** (no se cierra solo, backend RN-10) y el propietario ve habilitado «Cerrar plan» (HU-08).
- **CA-27** — Dado un monto cero, negativo o con más de 2 decimales, cuenta sin elegir o fecha vacía, cuando el API responde 400 con `errors`, entonces cada mensaje aparece bajo su campo («El monto es obligatorio.», «El monto debe ser mayor que cero.», «El monto admite hasta 12 enteros y 2 decimales.», «La cuenta financiera es obligatoria.», «La fecha es obligatoria.») y el `detail` en el `Alert`; el diálogo sigue abierto. *(error)*
- **CA-28** — Dada una fecha futura escrita a mano, cuando guardo, entonces veo «La fecha del aporte no puede ser futura.» en el `Alert` del formulario. Dada una cuenta archivada (por ejemplo si se archivó mientras el diálogo estaba abierto), veo «La cuenta financiera debe estar activa.». *(error)*
- **CA-29** — Dado que no tengo cuentas activas, cuando abro el diálogo, entonces veo en él el aviso «No tienes cuentas activas para aportar.» y, si pulso «Guardar», no se hace ninguna petición: veo «La cuenta financiera es obligatoria.» bajo el selector (C-18). Las cuentas se piden al abrir el diálogo (C-13): mientras cargan, el selector muestra carga. Si `GET /accounts` falla (por ejemplo 403 por no tener `FINANCE_READ`), veo el mensaje del error (`getErrorMessage`) en el `Alert` del diálogo y «Guardar» tampoco hace la petición. *(estado / error)*
- **CA-30** — Dado un plan «Cerrado» o «Archivado», entonces no se ve «Aportar» (el backend lo rechazaría con «El plan debe estar activo.»).

### HU-06: Invitar a una persona a un plan compartido *(núcleo)*
Como propietario de un plan compartido quiero invitar a otra persona por su correo, para ahorrar juntos.

**Criterios de aceptación**

- **CA-31** — Dado un plan **compartido**, **activo** y **mío** (C-01), cuando pulso «Invitar» (en el encabezado de la tabla «Participantes»), entonces se abre un diálogo con: correo de la persona y meta individual (opcional, monto positivo).
- **CA-32** — Dado un correo de una persona registrada que no participa, cuando guardo (E8 `POST /savings-plans/{id}/participants` con `{ inviteeEmail, individualGoal }`), entonces el botón muestra carga; con 201 se cierra el diálogo, veo «Invitación enviada.» y se recargan participantes y progreso: la persona aparece en «Participantes» con estado «Invitado» (C-16). Si antes había rechazado o se había retirado, el backend reutiliza su fila y responde 200: la interfaz lo trata igual.
- **CA-33** — Dada una persona ya invitada o aceptada (por ejemplo, Laura invita a `mateo.rios@icesi.edu.co` en el plan semilla), cuando guardo, entonces veo en el formulario «La persona ya está invitada o participa en el plan.» (409). *(error)*
- **CA-34** — Dado un correo que no está registrado, cuando el API responde 404 («Recurso no encontrado.»), entonces veo en el `Alert` del formulario «No encontramos una persona registrada con ese correo.» y el diálogo sigue abierto con lo escrito (C-07). *(error)*
- **CA-35** — Dado un correo vacío o mal formado, o una meta cero o negativa, entonces veo bajo su campo «El correo del destinatario es obligatorio.», «El correo del destinatario debe ser válido.» o «El monto debe ser mayor que cero.». *(error)*
- **CA-36** — Dado un plan individual, cerrado o archivado, o un plan del que no soy propietario (`plan.ownerName !== user.name`, C-01), entonces no se ve «Invitar».

### HU-07: Responder mis invitaciones *(núcleo)*
Como USER invitado quiero ver mis invitaciones pendientes y aceptarlas o rechazarlas, para decidir si participo en un plan.

**Criterios de aceptación**

- **CA-37** — Dado que abro `/savings-plans/invitations`, cuando carga (E7 `GET /savings-plans/invitations`), entonces veo una lista con cada invitación pendiente: nombre del plan (`planName`), propietario (`ownerName`) y los botones «Aceptar» y «Rechazar»; el encabezado tiene «Volver» a `/savings-plans`.
- **CA-38** — Dada una invitación, cuando pulso «Aceptar» (E12 `PATCH /savings-plans/{planId}/participants/me/accept`), entonces el botón muestra carga (y los demás botones de la lista se deshabilitan); con 200 veo «Te uniste al plan <planName>.» y navego a `/savings-plans/{planId}` (C-06).
- **CA-39** — Dada una invitación, cuando pulso «Rechazar» y confirmo en `ConfirmDialog` («¿Rechazar la invitación a <planName>?»), entonces con 200 (E12 `…/me/reject`) veo «Invitación rechazada.» y desaparece de la lista.
- **CA-40** — Dada una invitación a un plan que se cerró o archivó, o que ya no está pendiente, cuando respondo, entonces veo la notificación `error` con el `detail` («El plan debe estar activo.» / «La invitación ya no está pendiente.») y la lista se recarga. Si el plan se eliminó (404 «Recurso no encontrado.»), igual: notificación `error` y recarga. *(error)*
- **CA-41** — Dado que no tengo invitaciones (caso de `laura.perez` y `mateo.rios` con la semilla), entonces veo `EmptyState` «No tienes invitaciones pendientes» con el botón «Ir a mis planes». *(estado)*
- **CA-42** — Dado que carga o falla, entonces `Skeleton`/estado de carga o `ErrorAlert` con «Reintentar». *(estado / error)*

### HU-08: Cerrar un plan que alcanzó la meta *(administración)*
Como propietario quiero cerrar un plan cuando ya juntamos la meta, para dar el ahorro por terminado.

**Criterios de aceptación**

- **CA-43** — Dado un plan mío **activo** cuyo acumulado es mayor o igual a la meta, entonces veo «Cerrar plan» en el encabezado del detalle; si aún no llega a la meta, no lo veo (C-09).
- **CA-44** — Dado que pulso «Cerrar plan» y confirmo en `ConfirmDialog` («¿Cerrar el plan <nombre>? Ya no se podrán agregar aportes ni invitaciones.»), cuando el API responde 200 (E20 `PATCH /savings-plans/{id}/close`), entonces veo «Plan cerrado.», el estado pasa a «Cerrado» y desaparecen «Cerrar plan», «Aportar», «Invitar», «Editar», «Meta», «Retirar» participante y «Salir del plan»; siguen «Archivar», «Eliminar» y «Retirar» en mis aportes activos (backend RN-13, RN-07 de esta spec).
- **CA-45** — Dado que la meta no se alcanzó (por ejemplo, otro participante retiró un aporte mientras tanto), cuando confirmo, entonces veo la notificación `error` «La meta todavía no se ha alcanzado.» y se recargan los datos. *(error)*

### HU-09: Archivar un plan *(administración)*
Como propietario quiero archivar un plan que ya no uso, para conservar su historial sin seguir trabajando en él.

**Criterios de aceptación**

- **CA-46** — Dado un plan mío «Activo» o «Cerrado», entonces veo «Archivar» en el encabezado del detalle; en uno «Archivado» no.
- **CA-47** — Dado que pulso «Archivar» y confirmo en `ConfirmDialog` («¿Archivar el plan <nombre>? Los aportes se conservan.»), cuando el API responde 200 (E21 `PATCH /savings-plans/{id}/archive`), entonces veo «Plan archivado.», el estado pasa a «Archivado» y los aportes no cambian (backend CA-25).
- **CA-48** — Dado un 400 («El plan ya está archivado.»), entonces veo la notificación `error` con el `detail` y se recargan los datos. *(error)*

### HU-10: Retirar a un participante *(administración)*
Como propietario quiero retirar a una persona de mi plan o cancelar su invitación, para administrar quién participa.

**Criterios de aceptación**

- **CA-49** — Dado un plan mío activo, entonces en la tabla «Participantes» cada fila «Invitado» o «Aceptado» que **no** es la mía tiene el botón «Retirar»; mi fila (propietario) y las filas «Rechazado» o «Retirado» no lo tienen.
- **CA-50** — Dado que pulso «Retirar» en «Mateo Ríos» y confirmo en `ConfirmDialog` («¿Retirar a Mateo Ríos del plan? Sus aportes se conservan.»), cuando el API responde 200 (E13 `PATCH /savings-plans/{id}/participants/{participantId}/withdraw`), entonces veo «Participante retirado.», su estado pasa a «Retirado» y **el acumulado no cambia**: sus aportes siguen «Activo» (backend CA-23, RN-09).
- **CA-51** — Dado un 400 («No se puede retirar al propietario.» / «El plan debe estar activo.») o 403 («No tiene permiso para realizar esta acción.»), entonces veo la notificación (`error` / `warning`) con el `detail` y se recargan los datos. *(error)*

### HU-11: Salirme de un plan *(administración)*
Como participante aceptado que no es el propietario quiero salirme de un plan, para dejar de participar por decisión propia.

**Criterios de aceptación**

- **CA-52** — Dado un plan **activo** en el que soy participante aceptado y **no** propietario (por ejemplo `mateo.rios` en el plan semilla), entonces veo «Salir del plan» en el encabezado del detalle. El propietario no lo ve.
- **CA-53** — Dado que pulso «Salir del plan» y confirmo en `ConfirmDialog` («¿Salir del plan <nombre>? Tus aportes se conservan y seguirán contando en el acumulado.»), cuando el API responde 200 (`PATCH /savings-plans/{id}/participants/me/withdraw`, review RF30), entonces veo «Saliste del plan.» y navego a `/savings-plans`, donde el plan ya no aparece.
- **CA-54** — Dado un 400 («Solo un participante aceptado puede retirarse voluntariamente.», «El plan debe estar activo.»), entonces veo la notificación `error` con el `detail` y se recargan los datos. *(error)*

### HU-12: Retirar uno de mis aportes *(administración)*
Como participante quiero retirar un aporte mío, para corregir un error o recuperar ese dinero sin perder el historial.

**Criterios de aceptación**

- **CA-55** — Dada la tabla «Aportes», entonces solo **mis** aportes «Activo» (sus `id` están en la respuesta de `GET …/contributions?mine=true`, C-02) tienen el botón «Retirar» (también si el plan está «Cerrado» o «Archivado», backend RN-13); los ajenos y los ya retirados no lo tienen.
- **CA-56** — Dado que pulso «Retirar» en mi aporte de $ 200.000 (Laura, plan semilla) y confirmo en `ConfirmDialog` («¿Retirar el aporte de $ 200.000 del 3 de oct de 2026? Dejará de contar en el acumulado.»), cuando el API responde 200 (E18 `PATCH /savings-plans/{id}/contributions/{contributionId}/withdraw`), entonces veo «Aporte retirado.», la fila pasa a «Retirado» en gris y el progreso se recarga: acumulado «$ 150.000», avance «6 %».
- **CA-57** — Dado un 404 (el aporte ya no es visible), entonces veo la notificación `error` y se recargan los datos. *(error)*

### HU-13: Editar un plan *(secundaria)*
Como propietario quiero corregir los datos de mi plan, para ajustar la meta o la fecha.

**Criterios de aceptación**

- **CA-58** — Dado un plan mío **activo**, cuando pulso «Editar» en el encabezado del detalle, entonces se abre el formulario de HU-02 con sus datos; con 200 (E4 `PUT /savings-plans/{id}`) veo «Plan actualizado.» y se recargan los datos y el progreso.
- **CA-59** — Dado un plan con aportes, cuando intento cambiar la modalidad o bajar la meta por debajo del acumulado, entonces veo en el formulario «La modalidad no cambia después de registrar aportes.» o «La meta no puede ser menor que el acumulado activo.». Si paso a «Individual» un plan con invitados o aceptados, «Un plan individual no admite otros participantes.». *(error)*
- **CA-60** — Dado un plan vencido, cuando guardo sin cambiar la fecha objetivo, entonces se acepta; si la cambio a otra fecha pasada, veo «La fecha objetivo no puede ser pasada.» (backend CA-33). *(error)*

### HU-14: Eliminar un plan *(secundaria)*
Como propietario quiero eliminar un plan creado por error, para no ensuciar mi listado.

**Criterios de aceptación**

- **CA-61** — Dado un plan mío, cuando pulso «Eliminar» en el encabezado del detalle y confirmo en `ConfirmDialog` («¿Eliminar el plan <nombre>?»), entonces con 204 (E5 `DELETE /savings-plans/{id}`) veo «Plan eliminado.» y vuelvo a `/savings-plans`.
- **CA-62** — Dado un plan con aportes (aunque estén retirados) o con más participantes que el propietario (por ejemplo, el plan semilla), cuando confirmo, entonces veo la notificación `error` «No se puede eliminar un plan con historial o participantes adicionales.» (409) y el plan sigue ahí; la sugerencia es archivarlo. *(error)*

### HU-15: Acceso protegido *(núcleo)*
Como integrante del equipo quiero que las pantallas de ahorro respeten la sesión y los permisos, para cumplir los requisitos 6 y 7.

**Criterios de aceptación**

- **CA-63** — Dado `sin.permisos`, cuando abre `/savings-plans`, `/savings-plans/invitations` o `/savings-plans/1`, entonces va a `/forbidden`, y «Planes de ahorro» no aparece en su menú.
- **CA-64** — Dado un participante aceptado que no es propietario, entonces no ve «Invitar», «Cerrar plan», «Archivar», «Editar», «Eliminar» ni «Retirar» en otros participantes. Si una acción de propietario responde 403 (por ejemplo, un homónimo del propietario que sí ve los botones, C-01), ve la notificación `warning` con el `detail` («No tiene permiso para realizar esta acción.»). Verificable con `curl`: `PATCH /savings-plans/1/close` como `mateo.rios` → 403 con ese `detail` (comprobado el 2026-11-29).
- **CA-65** — Dado que el token vence mientras está en estas pantallas, cuando hace cualquier petición, entonces el interceptor lo lleva a `/login?expired=1` (no lo maneja la página). Verificable sin esperar: borrar o alterar el token en `localStorage` y pulsar «Aportar» → «Guardar».

### HU-16: Asignar la meta individual de un participante *(secundaria)*
Como propietario quiero fijar o quitar cuánto debe aportar cada participante, para repartir la meta.

**Criterios de aceptación**

- **CA-66** — Dado un plan mío activo, cuando pulso «Meta» en la fila de un participante, entonces se abre un diálogo con su meta individual (vacía = sin meta); con 200 (E11 `PUT /savings-plans/{id}/participants/{participantId}` con `{ individualGoal }`) veo «Meta individual actualizada.» y se recargan participantes y progreso (aparece su avance individual).
- **CA-67** — Dada una meta cero o negativa, entonces veo «El monto debe ser mayor que cero.» bajo el campo. Dejar el campo vacío quita la meta (`individualGoal: null`). *(error)*

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Solo se ven los planes donde soy participante **aceptado**; uno ajeno, de una invitación sin aceptar o del que me retiré responde 404. La interfaz no envía dueño ni participante: el backend los toma del token. | backend `savings-plans` RN-01, RN-12; `architecture.md` → Contrato |
| RN-02 | Modalidad `S` «Compartido» (`primary`) / `N` «Individual» (`default`); estado del plan `A` «Activo» / `C` «Cerrado» / `R` «Archivado»; participante `invited` / `accepted` / `rejected` / `withdrawn`; aporte `A` «Activo» / `R` «Retirado». Siempre con `getCodeInfo` y las tablas de `domainCodes`. | `conventions.md` → Códigos; `domainCodes.js` |
| RN-03 | Acumulado, porcentaje, restante, aporte mensual y avance individual los calcula el backend (`progress`); la interfaz no los calcula ni los guarda, y los recarga después de cada cambio. El porcentaje puede pasar de 100 y se muestra real; la barra se limita visualmente a 100. | backend `savings-plans` §5, RN-08, RN-11; review RN-03, CA-05/06 |
| RN-04 | Solo aportes «Activo» cuentan; retirar un aporte o a un participante nunca borra filas. Retirar a un participante **no** retira sus aportes. | backend RN-06, RN-09 |
| RN-05 | Las acciones de propietario (invitar, retirar participante, meta individual, cerrar, archivar, editar, eliminar) solo se muestran si soy el propietario: `plan.ownerName === user.name` (claim `name` del JWT), porque el API no expone un id comparable con `accountId` (C-01). El backend las valida igual (403 para un participante aceptado). Riesgo aceptado: dos personas con el mismo nombre completo en un plan verían los botones del otro (el backend responde 403 → `warning`) y el no propietario homónimo no vería «Salir del plan». | backend RN-07; `conventions.md` → Autorización; C-01 |
| RN-06 | El propietario no puede salirse de su plan ni ser retirado: no ve «Salir del plan» y su fila no tiene «Retirar». | backend CA-31; review CA-12 |
| RN-07 | Plan «Cerrado» o «Archivado»: sin «Aportar», «Invitar», «Editar», «Meta», «Retirar» participante ni «Salir del plan»; sí «Retirar» en mis aportes activos. «Archivar» se ofrece desde «Activo» o «Cerrado». | backend RN-13, CA-25; `SavingsPlanServiceImpl.archive` |
| RN-08 | No hay cierre automático: «Cerrar plan» solo se ofrece al propietario cuando `accumulatedAmount ≥ targetAmount` y el plan está activo. | backend RN-10, CA-24 |
| RN-09 | Solo un plan **compartido** admite invitaciones; en uno individual no se ve «Invitar». | backend RN-14, CA-10 |
| RN-10 | Para aportar se elige una cuenta financiera **propia y activa** (`status` `A` de `GET /accounts`); no se valida si tiene fondos (el backend tampoco). | backend RN-04, RN-11, CA-15 |
| RN-11 | Fechas: meta ≥ hoy al crear (`min` en el selector); aporte ≤ hoy (`max`). «Hoy» = `todayInBogota()`. Es ayuda visual; el backend valida igual. | backend RN-15, CA-33; `conventions.md` → Fechas |
| RN-12 | Los bodies llevan exactamente los campos del DTO: plan `{ name, description, targetAmount, targetDate, shared }`; invitación `{ inviteeEmail, individualGoal }`; meta `{ individualGoal }`; aporte `{ financialAccountId, amount, date }`. Campos opcionales vacíos se envían como `null`. | backend `plan/savings-plans.md` §3; `conventions.md` → Servicios |
| RN-13 | Validación en el cliente solo de lo obvio (obligatorio, monto positivo), con el **mismo mensaje** del backend. | `conventions.md` → Formularios |
| RN-14 | Cerrar, archivar, eliminar, rechazar invitación, retirar participante, salir del plan y retirar aporte pasan por `ConfirmDialog`. Aceptar invitación no (es reversible saliéndose). | `conventions.md` → Formularios; decisión |
| RN-15 | Retiros por las rutas PATCH (E13, E18, retiro propio), no por los DELETE equivalentes (E19, E22): devuelven el recurso actualizado y el efecto es el mismo (retiro lógico). | backend `plan/savings-plans.md` §2, §6 |
| RN-16 | Errores: 400 en formulario → campos + `Alert`; 400 en acción → notificación `error` con `detail`; 403 → `warning`; 404 al cargar el detalle → `EmptyState`; 404 en una acción → notificación `error` y recarga, **salvo** el 404 de invitar (correo no registrado, CA-34); 409 → `detail` tal cual. El backend responde 404 siempre con «Recurso no encontrado.». | `architecture.md` → Errores; `RestExceptionHandler` |
| RN-17 | Montos con `MoneyText`/`formatMoney` (`COP`, sin decimales: 358333.34 → «$ 358.333»), fechas con `formatDate`. Porcentajes: el valor del backend con formato `es-CO` de 0 a 2 decimales, seguido de « %» (14.00 → «14 %», 14.5 → «14,5 %», 120.00 → «120 %»); `null` → «—». | `data-display` C-01, C-03; C-15 |
| RN-19 | «Mis aportes» se identifican con `GET /savings-plans/{id}/contributions?mine=true` (el backend filtra por el token): solo esos `id` pueden tener «Retirar». Se recarga junto con la tabla de aportes después de aportar o retirar. | backend `PlanContributionRestController` (`mine`); C-02 |
| RN-18 | Editar y eliminar un plan, y todas las acciones de administración, se hacen desde el detalle; el clic en una fila del listado siempre navega (igual que `debts` C-03). | `debts` C-03; decisión |

## 5. Datos que se muestran

| Dato | Origen (endpoint y campo) | Formato | HU |
|------|---------------------------|---------|----|
| Planes | E1 `GET /savings-plans` → `[{ id, name, description, targetAmount, targetDate, shared, status, ownerName }]` | Chips de modalidad y estado, `MoneyText`, `formatDate` | HU-01 |
| Plan | E2 `GET /savings-plans/{id}` → mismo objeto | Igual | HU-03 |
| Progreso global | E6 `GET /savings-plans/{id}/progress` → `{ planId, targetAmount, accumulatedAmount, percentage, remainingAmount, monthlyRequired, participants[] }` | Barra de avance + 4 `StatCard`; `monthlyRequired: null` → «La fecha objetivo ya pasó» | HU-03 |
| Progreso por participante | E6 → `participants[]: { participantId, participantName, individualGoal, accumulatedAmount, percentage }` (`percentage` e `individualGoal` pueden ser `null`) | `MoneyText`, barra pequeña si hay meta | HU-04 |
| Participantes | E9 `GET /savings-plans/{id}/participants` → `[{ id, planId, participantName, status, individualGoal }]` | Chip de estado, marca «Propietario» | HU-04 |
| Aportes | E14 `GET /savings-plans/{id}/contributions` → `[{ id, planId, participantId, participantName, amount, date, status }]` (sin cuenta de origen; `participantId` es la membresía, no la cuenta de acceso) | `formatDate`, `MoneyText`, chip de estado | HU-04 |
| Mis aportes | E14 `GET /savings-plans/{id}/contributions?mine=true` → mismo formato, solo los del actor | Solo sus `id`, para decidir dónde va «Retirar» (C-02) | HU-12 |
| Invitaciones | E7 `GET /savings-plans/invitations` → `[{ participantId, planId, planName, ownerName, status }]` (solo `invited`) | Lista con botones | HU-07, CA-06 |
| Cuentas para aportar | `GET /accounts` (backend `accounts-categories`) → `[{ id, name, initialBalance, status, accountTypeId, accountTypeName }]`, filtradas por `status === 'A'` | «<name> (<accountTypeName>)» | HU-05 |
| Usuario actual | Claim `name` del JWT (`useAuth().user.name`); `accountId` no se usa porque ninguna respuesta lo trae | Solo para decidir si soy el propietario (C-01) | HU-06, HU-08…HU-11, HU-13, HU-14, HU-16 |

## 6. Pantallas y acciones

Las rutas ya existen en `router.jsx` dentro del bloque `SAVINGS_MANAGE` (`invitations` va antes de `:planId`), y el menú ya tiene «Planes de ahorro» con `SAVINGS_MANAGE`.

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| Listado | `/savings-plans` | `SAVINGS_MANAGE` | E1 `GET /savings-plans` | HU-01 |
| Contador de invitaciones | `/savings-plans` (botón del encabezado) | `SAVINGS_MANAGE` | E7 `GET /savings-plans/invitations` | HU-01 |
| Crear plan | (diálogo en el listado) | `SAVINGS_MANAGE` | E3 `POST /savings-plans` | HU-02 |
| Detalle | `/savings-plans/:planId` | `SAVINGS_MANAGE` | E2 `GET /savings-plans/{id}` | HU-03 |
| Progreso | `/savings-plans/:planId` | `SAVINGS_MANAGE` | E6 `GET /savings-plans/{id}/progress` | HU-03, HU-04 |
| Participantes | `/savings-plans/:planId` | `SAVINGS_MANAGE` | E9 `GET /savings-plans/{id}/participants` | HU-04 |
| Aportes | `/savings-plans/:planId` | `SAVINGS_MANAGE` | E14 `GET /savings-plans/{id}/contributions` | HU-04 |
| Mis aportes | `/savings-plans/:planId` | `SAVINGS_MANAGE` | E14 `GET /savings-plans/{id}/contributions?mine=true` | HU-12 |
| Aportar | (diálogo en el detalle) | `SAVINGS_MANAGE` (+ `FINANCE_READ` para las cuentas) | `GET /accounts`; E16 `POST /savings-plans/{id}/contributions` | HU-05 |
| Invitar | (diálogo en el detalle; propietario) | `SAVINGS_MANAGE` | E8 `POST /savings-plans/{id}/participants` | HU-06 |
| Invitaciones | `/savings-plans/invitations` | `SAVINGS_MANAGE` | E7 `GET /savings-plans/invitations` | HU-07 |
| Aceptar / rechazar | (botones en Invitaciones) | `SAVINGS_MANAGE` | E12 `PATCH /savings-plans/{planId}/participants/me/accept` · `/me/reject` | HU-07 |
| Cerrar plan | (confirmación en el detalle; propietario) | `SAVINGS_MANAGE` | E20 `PATCH /savings-plans/{id}/close` | HU-08 |
| Archivar | (confirmación en el detalle; propietario) | `SAVINGS_MANAGE` | E21 `PATCH /savings-plans/{id}/archive` | HU-09 |
| Retirar participante | (confirmación en la fila; propietario) | `SAVINGS_MANAGE` | E13 `PATCH /savings-plans/{id}/participants/{participantId}/withdraw` | HU-10 |
| Salir del plan | (confirmación en el detalle; no propietario) | `SAVINGS_MANAGE` | `PATCH /savings-plans/{id}/participants/me/withdraw` (review RF30) | HU-11 |
| Retirar aporte | (confirmación en la fila; autor) | `SAVINGS_MANAGE` | E18 `PATCH /savings-plans/{id}/contributions/{contributionId}/withdraw` | HU-12 |
| Editar plan | (diálogo en el detalle; propietario) | `SAVINGS_MANAGE` | E4 `PUT /savings-plans/{id}` | HU-13 |
| Eliminar plan | (confirmación en el detalle; propietario) | `SAVINGS_MANAGE` | E5 `DELETE /savings-plans/{id}` | HU-14 |
| Meta individual | (diálogo en la fila; propietario) | `SAVINGS_MANAGE` | E11 `PUT /savings-plans/{id}/participants/{participantId}` | HU-16 |

No se usan: E10 y E15 (`GET` de un participante o aporte: ya vienen en los listados), E17 (`PUT` de aporte, ver C-04) ni E19 y E22 (`DELETE` lógicos, RN-15). `?mine=true` de E14 sí se usa, pero solo dentro del detalle (C-02); el acceso de un retirado sigue fuera de alcance (C-08).

## 7. Dependencias

- **Necesita de:**
  - `auth` / `front-foundation` — `ProtectedRoute`, `useAuth` (claims `accountId` y `name` del JWT), `hasPermission`, `useNotification`, `apiError` (`getErrorMessage`, `getFieldErrors`), `ErrorAlert`, `EmptyState`, `api`.
  - `data-display` — `PageHeader` (con `backTo`), `StatCard`, `MoneyText`, `formatMoney`, `formatDate`, `todayInBogota`, `SAVINGS_PLAN_SHARED`, `SAVINGS_PLAN_STATUSES`, `PARTICIPANT_STATUSES`, `CONTRIBUTION_STATUSES`, `getCodeInfo`, `useFetch`.
  - `ui-kit` — `DataTable` (clic en fila, carga, vacío), `FormDialog` (envío con carga, `error`), `ConfirmDialog` (carga), `useForm`. Patrón de `debts`: diálogos montados solo cuando están abiertos.
  - **`accounts-categories` (Persona B) — `accountService.getAll()`**. En esta rama `src/services/accountService.js` es un **stub** (solo el comentario de endpoints). Este feature implementa **solo** `getAll()` (`GET /accounts` → `res.data`) para llenar el selector de cuentas, con el mismo estilo de `debtService`, y lo anota en el informe para que B lo conserve o lo amplíe al implementar su feature. No toca páginas ni otras funciones de cuentas. Si B publica antes su servicio, se usa el suyo.
- **Rama:** `feature/front-savings-plans` (worktree `finanzas-front-savings`), con la misma base de `debts` (`data-display` + `ui-kit`).
- **Ofrece a:** `dashboard-reports` — nada obligatorio (sus reportes de ahorro usan `/reports/savings-evolution`); `savingsPlanService` queda disponible si el inicio quiere mostrar planes.
- **Backend:** `savings-plans` (E1–E22) y `review-debts-savings` (progreso ampliado y retiro propio). Implementados y verificados con `curl`; no requiere cambios.

## 8. Fuera de alcance

- Editar un aporte (E17): la respuesta no trae la cuenta de origen; se corrige retirando y registrando otro (C-04).
- Acceso de un participante retirado a sus aportes antiguos desde la interfaz (C-08).
- Identificar al propietario por id: requiere que el backend exponga un id de cuenta de acceso (C-01); queda como mejora del SDD del backend.
- Validar fondos de la cuenta al aportar y mostrar el saldo de la cuenta en el selector (el backend no lo valida, RN-11).
- Notificaciones o correos al invitar; transferencias; conversión de moneda; moneda por usuario (se usa `COP`, como en `debts`).
- Avance en cada fila del listado (C-03) y filtros del listado (C-14).
- Gráficas de ahorro en el tiempo: son de `dashboard-reports`.
- Gestión de cuentas financieras (crear, editar, archivar): es de `accounts-categories` (B).

## 9. Preguntas abiertas

Ninguna.

## 10. Clarificaciones

### Ronda 1 — 2026-11-29

Resuelta por el agente controlador del pipeline sin preguntar a la persona (pedido de la estudiante). Las preguntas P-01 a P-13 del borrador pasan a C-01 a C-14 (P-01 se dividió en C-01 y C-02); C-15 a C-17 son nuevas. Cada fila: **Decidido por el agente (recomendación) — revisar**.

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Cómo sabe la interfaz si soy el **propietario** del plan? (P-01) | A) `plan.ownerName === user.name` · B) Pedir `ownerId` al backend · C) Mostrar las acciones a todos y dejar que responda 403 | A. Se revisaron los DTOs y se comprobó con `curl` y el JWT: no hay id comparable con `accountId` (`SavingsPlanResponse` solo trae `ownerName`; `participantId`/`id` son ids de membresía: Laura `accountId` 2 ↔ `participantId` 1). B no cabe antes del martes y C ofrece botones que fallan. Riesgo documentado en RN-05 (homónimos → 403 `warning`); la marca «Propietario» de la tabla usa la misma comparación con `participantName`. **Decidido por el agente (recomendación) — revisar.** | §2, CA-18, CA-31, CA-36, CA-64, RN-05, §5, §8 |
| C-02 | ¿Cómo sabe la interfaz cuáles son **mis aportes**? (P-01) | A) Comparar `participantName` con `user.name` · B) `GET …/contributions?mine=true` y usar sus `id` · C) Mostrar «Retirar» en todos y dejar el 404 | B (cambia la recomendación del borrador). El backend filtra con el token: es robusto frente a homónimos, sin cambiar el backend, a costa de una petición más en el detalle. Comprobado: Laura → solo el aporte 1; Mateo → solo el aporte 2. **Decidido por el agente (recomendación) — revisar.** | CA-25, CA-55, RN-19, §5, §6 |
| C-03 | ¿El listado muestra el avance de cada plan? (P-02) | A) Sin avance; avance en el detalle · B) E6 por cada plan (N+1) · C) Porcentaje en E1 (backend) | A. Una petición, sin cambios al backend, igual que `debts` C-01; el comentario TODO del stub se reemplaza al implementar. **Decidido por el agente (recomendación) — revisar.** | CA-01, §8 |
| C-04 | ¿Se ofrece editar un aporte (E17)? (P-03) | A) No; corregir = retirar + aportar · B) Editar eligiendo de nuevo la cuenta | A. La respuesta no trae la cuenta de origen y el backend ya modela el retiro como corrección; menos código. **Decidido por el agente (recomendación) — revisar.** | §6, §8 |
| C-05 | ¿Cómo se llega a Invitaciones? (P-04) | A) Botón «Invitaciones (n)» en el encabezado de `/savings-plans` · B) Ítem en el menú · C) Ambos | A. No toca `navItems.js` y el número es la pista que Mateo necesita en la demo; si E7 falla, el botón queda sin número. **Decidido por el agente (recomendación) — revisar.** | CA-06, §6 |
| C-06 | ¿Qué pasa al aceptar una invitación? (P-05) | A) Navegar al detalle del plan · B) Quedarse y quitarla de la lista | A. Es lo siguiente que la persona quiere ver y une los pasos de la demo. **Decidido por el agente (recomendación) — revisar.** | CA-38 |
| C-07 | ¿Cómo se muestra el 404 de invitar un correo no registrado? (P-06) | A) Mensaje propio en el `Alert` del formulario, diálogo abierto · B) Regla general (notificación + recarga) | A. El 404 aquí casi siempre es el correo y perder lo escrito es peor; es la única excepción a la tabla de errores. **Decidido por el agente (recomendación) — revisar.** | CA-34, RN-16 |
| C-08 | ¿Un participante retirado puede retirar sus aportes desde la interfaz? (P-07) | A) Fuera de alcance · B) Vista «Mis aportes en planes anteriores» | A. No hay endpoint que liste esos planes y no aporta a la demo. **Decidido por el agente (recomendación) — revisar.** | §2, §8 |
| C-09 | ¿«Cerrar plan» siempre visible para el propietario? (P-08) | A) Solo si activo y `accumulatedAmount ≥ targetAmount` · B) Siempre en activo; el backend responde 400 | A. No ofrece una acción que va a fallar; el 400 se maneja igual (CA-45). **Decidido por el agente (recomendación) — revisar.** | CA-43, RN-08 |
| C-10 | ¿Cómo se ve el progreso? (P-09) | A) `LinearProgress` + 4 `StatCard`; barra pequeña por participante con meta · B) `Gauge` de MUI X Charts · C) Solo números | A. Usa piezas ya hechas (`StatCard`) y MUI base; sin dependencias nuevas. **Decidido por el agente (recomendación) — revisar.** | CA-11, CA-18 |
| C-11 | ¿Los selectores de fecha limitan los valores? (P-10) | A) Meta `min` = hoy al crear (sin `min` al editar un plan vencido); aporte `max` = hoy · B) Libres | A. Igual que `debts` C-04; el backend valida igual. **Decidido por el agente (recomendación) — revisar.** | CA-07, CA-23, CA-60, RN-11 |
| C-12 | ¿Qué se hace con la dependencia de `accountService` (B)? (P-11) | A) Implementar solo `getAll()` y filtrar `status === 'A'` · B) Esperar a B · C) Id de cuenta a mano | A. Mínimo y sin bloquear la demo; se avisa a B en el informe. **Decidido por el agente (recomendación) — revisar.** | CA-23, CA-24, CA-29, §7 |
| C-13 | ¿Cuándo se piden las cuentas? (P-12) | A) Al abrir «Aportar» (diálogo montado solo abierto) · B) Con la página | A. No hace una petición que puede no usarse y el error queda dentro del diálogo. **Decidido por el agente (recomendación) — revisar.** | CA-29 |
| C-14 | ¿El listado se ordena o filtra? (P-13) | A) Sin filtros; orden del backend · B) Filtros de estado y modalidad | A. Pocos planes por persona y el feature es grande para el martes; B queda como mejora. **Decidido por el agente (recomendación) — revisar.** | CA-01, §8 |
| C-15 | ¿Con qué formato se muestran los porcentajes? (nueva) | A) Valor del backend en `es-CO` con 0 a 2 decimales + « %» · B) Redondeado a entero · C) Siempre 2 decimales | A. Coincide con los ejemplos de los criterios («14 %», «120 %») sin perder precisión; `null` → «—». **Decidido por el agente (recomendación) — revisar.** | CA-11 a CA-13, CA-18, RN-17 |
| C-16 | ¿Qué pasa en el detalle después de invitar? (nueva) | A) Cerrar el diálogo y recargar participantes y progreso · B) Agregar la fila a mano | A. El backend puede reutilizar una fila (200) y el progreso incluye a todas las membresías; recargar evita estados inconsistentes. **Decidido por el agente (recomendación) — revisar.** | CA-32 |
| C-17 | ¿Las historias núcleo bastan para la demo completa? (nueva) | A) Sí, con el guion de §1 (Laura crea plan compartido → invita → Mateo acepta → aporta → ambos ven el progreso) · B) Agregar administración al núcleo | A. HU-01 a HU-07 y HU-15 cubren el recorrido; la administración (PATCH + `ConfirmDialog`) va después. La semilla no tiene invitaciones, así que la demo crea su propio plan (en H2 desaparece al reiniciar el backend). **Decidido por el agente (recomendación) — revisar.** | §1 |

**Cambios aplicados a la spec**

- Estado `Clarificada`; §1: guion de la demo con las historias núcleo.
- §2: párrafo de cómo se identifica al propietario y a mis aportes (C-01, C-02).
- CA-01: sin avance ni filtros. CA-06: formato «Invitaciones (n)» y fallo de E7 sin bloquear.
- CA-09 y CA-27: se agregan «El monto es obligatorio.» y «El monto admite hasta 12 enteros y 2 decimales.» (`@NotNull`/`@Digits` de los DTO).
- CA-11: `LinearProgress` + 4 `StatCard`. CA-12: aporte mensual corregido a «$ 358.333» (COP sin decimales; antes decía «$ 358.333,34»).
- CA-18: marca «Propietario» por `ownerName` y listado de todas las membresías. CA-25: el aporte nuevo trae «Retirar».
- CA-29: carga y error de cuentas dentro del diálogo. CA-31/CA-32: «Invitar» en la tabla de participantes; cierre del diálogo y recarga tras invitar.
- CA-34: mensaje en el `Alert`. CA-38: los demás botones se deshabilitan mientras se acepta. CA-40: 404 de un plan eliminado.
- CA-44: lista exacta de acciones que desaparecen y las que siguen tras cerrar. CA-55: mis aportes por `?mine=true`.
- CA-64: verificación con `curl` del 403 (Mateo cierra el plan 1). CA-65: cómo verificarlo sin esperar el vencimiento.
- RN-05 (regla y riesgo de C-01), RN-17 (formato de dinero y porcentajes) y RN-19 nueva (mis aportes).
- §5 y §6: fila «Mis aportes» (`?mine=true`); «Usuario actual» solo usa `name`. §8: identificar al propietario por id queda como mejora del backend.
- Las referencias P-xx de los criterios pasan a C-xx; §9 queda en «Ninguna».

**Cambios pendientes fuera de la spec** (requieren confirmación)

- SDD del backend (mejora opcional, después de la sustentación): agregar `ownerId` (o `isOwner`) a `SavingsPlanResponse` y `accessAccountId` a participantes y aportes, para dejar de comparar nombres (C-01).
- `accounts-categories` (B): este feature implementa `accountService.getAll()`; B debe conservarlo al implementar su servicio (C-12).
- `AGENTS.md` y `architecture.md` citan el backend en `../finanzas-personales`; en esta máquina está en `Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards` (igual que en `debts`).

### Ronda 2 — 2026-11-29 (revisión del plan por el agente controlador)

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-18 | ¿Cómo se cumple «Guardar» bloqueado sin cuentas activas (CA-29) sin cambiar `FormDialog` (pieza de B)? | A) Prop nueva `submitDisabled` en `FormDialog` · B) No abrir el diálogo sin cuentas · C) Dejar «Guardar» activo: la validación del cliente («La cuenta financiera es obligatoria.») impide la petición y el `Alert` explica el motivo | C. B no sirve porque las cuentas se piden al abrir el diálogo (C-13); A toca un componente de otra persona solo por un caso borde que ningún usuario semilla produce. C no manda nada al API, usa el mismo mensaje del backend (RN-13) y no cambia piezas compartidas. **Decidido por el agente (recomendación) — revisar.** | CA-29 |

### Hallazgos del contrato real (2026-11-29, `curl`: `GET` y un `PATCH` rechazado con 403)

- `laura.perez` y `mateo.rios` ven el mismo plan: `{"id":1,"name":"Viaje Brasil 2027","description":"Ahorro para Misión Académica","targetAmount":2500000.00,"targetDate":"2027-06-15","shared":"S","status":"A","ownerName":"Laura Pérez"}`.
- Progreso: `accumulatedAmount` 350000.00, `percentage` 14.00, `remainingAmount` 2150000.00, `monthlyRequired` 358333.34; participantes «Laura Pérez» (id 1, 200000.00) y «Mateo Ríos» (id 2, 150000.00), ambos con `individualGoal` y `percentage` `null`.
- Participantes: ids 1 y 2, ambos `accepted`. Aportes: id 1 (Laura, 200000.00, 2026-10-03, `A`) e id 2 (Mateo, 150000.00, 2026-10-04, `A`); **sin cuenta de origen**. `?mine=true` devuelve solo los del actor.
- Invitaciones: `[]` para ambos (no hay `invited` en la semilla: para la demo, Laura crea un plan compartido e invita a Mateo).
- Mateo (no propietario) puede leer `GET …/participants/2` y `GET …/contributions/2` (200).
- `admin.sistema`: `GET /savings-plans` → `[]`; `GET /savings-plans/1` → 404. `sin.permisos`: 403 «No tiene permiso para realizar esta acción.». Id inexistente en `progress` → 404 «Recurso no encontrado.».
- `GET /accounts` (Laura): «Bolsillo Efectivo» (id 1, `A`), «Cuenta Archivada» (id 4, `R`), «Nequi Personal» (id 2, `A`). Mateo: «Cuenta Ahorros Bancolombia» (id 3, `A`).
- El JWT trae `accountId` y `name`; ninguna respuesta de planes trae ids de cuenta de acceso (de ahí C-01). `participantId` es el id de la membresía: Laura `accountId` 2 ↔ `participantId` 1; Mateo `accountId` 3 ↔ `participantId` 2.
- `PATCH /savings-plans/1/close` como `mateo.rios` (no propietario) → 403 «No tiene permiso para realizar esta acción.» (sin cambios en los datos).
