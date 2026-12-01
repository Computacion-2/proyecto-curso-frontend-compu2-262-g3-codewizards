# Spec: Inicio y reportes (dashboard-reports)

| Campo | Valor |
|-------|-------|
| Slug | `dashboard-reports` |
| Responsable | C |
| Estado | Clarificada |
| Última actualización | 2026-11-29 |
| Fuentes | `.claude/memory/prd.md` (backlog), `architecture.md` (rutas, errores, contrato: fila `dashboard-reports`), `conventions.md` (autorización, diseño, códigos), `professor-s14-s16.md`. Backend (`Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards`): `specs/reports.md` (HU-01 a HU-04, RN-01 a RN-13), `plan/reports.md` (R1–R4); código leído: `ReportRestController`, `dto/response/MonthlySummaryResponse`, `BudgetExecutionResponse`, `UpcomingDebtResponse`, `ExpenseDistributionResponse`, `CategoryExpenseResponse`, `IncomeExpenseComparisonResponse`, `MonthlyIncomeExpenseResponse`, `SavingsEvolutionResponse`, `MonthlySavingsResponse`, `BudgetServiceImpl` (niveles de alerta; regla en `specs/review-transactions-budgets.md` RN-07, CA-21 a CA-23), `PeriodPolicy` (mensajes de validación); semilla `data.sql`. Contrato probado con `curl` el 2026-11-29 (§11). |

## 1. Contexto y objetivo

La persona usuaria abre la aplicación y en **Inicio** (`/`) ve de un vistazo cómo va su mes: cuánto entró, cuánto salió, el balance, cómo van sus presupuestos del mes y qué deudas ya vencieron o vencen en los próximos 30 días. En **Reportes** (`/reports`) ve tres gráficas de un periodo que elige: en qué categorías gastó en un mes, ingresos contra gastos mes a mes en un año y cómo creció lo que ha aportado a sus planes de ahorro. Todo es de solo lectura: el backend calcula cada valor en cada consulta (backend `reports` RN-02) y la interfaz solo lo presenta.

Cubre los requisitos 2 (páginas), 3 (hooks), 6 (servicios con Axios), 7 (rutas protegidas por permiso) y 8 (diseño: gráficas dentro de `ChartCard`, colores del tema) de la rúbrica, y usa las piezas de `data-display`.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué ve y qué puede hacer |
|-------|---------------|--------------------------|
| USER (`laura.perez`, `mateo.rios`) | `FINANCE_READ` | Ve Inicio y Reportes con **sus** datos. No hay acciones de escritura en este feature: no necesita `FINANCE_WRITE`. |
| ADMIN (`admin.sistema`) | Todos los permisos | Lo mismo que un USER, solo con sus propios datos (en la semilla no tiene movimientos, presupuestos, deudas ni aportes: todo sale en `$ 0` y vacío). No ve datos de otros usuarios (backend `reports` §2). |
| Sin permisos (`sin.permisos`) | — | Tras el login va a `/profile` (ruta de inicio sin `FINANCE_READ`). Si abre `/` o `/reports` a mano, va a `/forbidden`. «Inicio» y «Reportes» no aparecen en su menú. |

## 3. Historias de usuario

### HU-01: Ver los totales del mes en Inicio
Como USER quiero ver en Inicio los ingresos, los gastos y el balance del mes en curso, para saber de un vistazo cómo voy.

**Criterios de aceptación**

- **CA-01** — Dado que abro `/`, cuando carga el resumen (`GET /reports/monthly-summary`), entonces veo el encabezado «Inicio» con el subtítulo del periodo que devuelve el backend («Resumen de noviembre de 2026», armado con `month` y `year` de la respuesta, no con el reloj del navegador) y tres indicadores: «Ingresos del mes» (`totalIncome`, en `success`), «Gastos del mes» (`totalExpense`, en `error`) y «Balance del mes» (`balance`), con formato de moneda.
- **CA-02** — Dado el balance del mes, cuando se muestra, entonces va en `success` si es positivo, en `error` si es negativo y en color neutro si es cero (C-11).
- **CA-03** — Dado `laura.perez` con la base semilla en noviembre de 2026 (o diciembre el día de la sustentación), cuando abre `/`, entonces ve «Ingresos del mes» «$ 0», «Gastos del mes» «$ 0» y «Balance del mes» «$ 0», la tarjeta de presupuestos vacía (CA-09) y la deuda con Carlos Ruiz (CA-13): los movimientos y presupuestos semilla son de septiembre y octubre (verificado con `curl`, §11). Es una limitación conocida del backend, no un error de la pantalla (RN-03, C-15).
- **CA-04** — Dado que registro un ingreso con fecha de hoy (en la pantalla de `transactions` cuando B la entregue; mientras sea stub, con `POST /transactions` en Swagger) y vuelvo a `/` o recargo la página, entonces «Ingresos del mes» y «Balance del mes» aumentan en ese monto (el resumen se pide de nuevo al montar la página; backend `plan/reports.md` §10, pasos 5 a 7).
- **CA-05** — Dado que el resumen está cargando, entonces los tres indicadores muestran `Skeleton` en el valor (`StatCard` con `loading`) y las tarjetas «Presupuestos del mes» y «Deudas por vencer» muestran su título y tres filas `Skeleton` (C-16). *(estado)*
- **CA-06** — Dado que el resumen falla al cargar (500 o sin red), entonces veo `ErrorAlert` con «Reintentar» en lugar de los indicadores y las dos tarjetas; al pulsarlo se vuelve a pedir. Con 403 el `ErrorAlert` es `warning` y sin «Reintentar». *(error)*

### HU-02: Ver el estado de mis presupuestos del mes en Inicio
Como USER quiero ver cuánto llevo consumido de cada presupuesto del mes, para saber si me estoy pasando.

**Criterios de aceptación**

- **CA-07** — Dado que el resumen trae `budgets`, cuando se muestra, entonces veo una tarjeta «Presupuestos del mes» con una fila por presupuesto: nombre de la categoría (`categoryName`), «consumido de tope» (`consumedAmount` de `capAmount`, con formato de moneda), una barra de progreso con `percentage` (la barra se llena hasta 100 % aunque el porcentaje sea mayor; el texto muestra el valor real con coma decimal, p. ej. «82,5 %» o «125 %»; RN-15) y un chip con el nivel de alerta traducido (`alertLevel`: `OK` «En rango» `success`, `NEAR` «Cerca del tope» `warning`, `EXCEEDED` «Excedido» `error`; C-13). Se muestran todas las filas, sin paginación (hay a lo sumo un presupuesto por categoría y mes; C-17).
- **CA-08** — Dado un presupuesto con `alertLevel` `EXCEEDED`, cuando se muestra, entonces además del chip veo «Excedido por $ X» (`exceededAmount`) en `error`; si no está excedido (`OK` o `NEAR`), veo «Disponible: $ X» (`availableAmount`). Un consumo exactamente igual al tope es `NEAR` con «Disponible: $ 0» (backend `review-transactions-budgets` CA-23).
- **CA-09** — Dado que no tengo presupuestos en el mes en curso (caso de `laura.perez` con la semilla: sus presupuestos son de octubre de 2026), cuando carga, entonces la tarjeta muestra «No tienes presupuestos para este mes.» y el enlace «Ver presupuestos» a `/budgets` (C-02). *(estado)*
- **CA-10** — Dado un presupuesto creado para el mes en curso (en la pantalla de `budgets` cuando B la entregue; mientras sea stub, con `POST /budgets` en Swagger), cuando vuelvo a `/` o recargo la página, entonces aparece en la tarjeta con el consumo que calcula el backend (mismo cálculo que la ejecución de `budgets`, backend `reports` RN-07).

### HU-03: Ver las deudas vencidas y por vencer en Inicio
Como USER quiero ver qué deudas ya vencieron o vencen en los próximos 30 días, para pagar o cobrar a tiempo.

**Criterios de aceptación**

- **CA-11** — Dado que el resumen trae `upcomingDebts`, cuando se muestra, entonces veo una tarjeta «Deudas por vencer» con una fila por deuda, en el orden que manda el backend (por vencimiento): contraparte, chip de tipo («Yo debo» `error` / «Me deben» `success`), fecha de vencimiento con `formatDate` y saldo pendiente (`pendingAmount`) con el color del tipo. Las que vencen antes de hoy en Bogotá (`dueDate` < `todayInBogota()`) llevan además el chip «Vencida» (`error`); las demás, incluida la que vence hoy, «Por vencer» (`warning`) (C-12). Se muestran todas las filas, sin paginación (C-17).
- **CA-12** — Dada una fila, cuando hago clic en ella, entonces navego a `/debts/{debtId}`. La tarjeta tiene también el enlace «Ver deudas» a `/debts`.
- **CA-13** — Dado `laura.perez` con la semilla, cuando abre `/`, entonces ve una sola deuda: «Carlos Ruiz», «Yo debo», vence «15 de oct de 2026», «Vencida», pendiente «$ 50.000». **No** ve la de `mateo.rios` («Andrés López»).
- **CA-14** — Dado `mateo.rios` con la semilla, cuando abre `/`, entonces ve «Andrés López», «Me deben», vence «30 de oct de 2026», «Vencida», pendiente «$ 150.000», y no ve la de Laura.
- **CA-15** — Dado que no tengo deudas pendientes vencidas ni que venzan en los próximos 30 días (caso de `admin.sistema`), cuando carga, entonces la tarjeta muestra «No tienes deudas vencidas ni por vencer en los próximos 30 días.». *(estado)*

### HU-04: Elegir el periodo de los reportes
Como USER quiero elegir el mes y el año de los reportes, para revisar periodos pasados.

**Criterios de aceptación**

- **CA-16** — Dado que abro `/reports`, cuando se muestra, entonces veo el encabezado «Reportes» y, arriba de las gráficas, dos selectores: «Mes» (enero a diciembre, en español) y «Año» (del año en curso menos 4 al año en curso, p. ej. 2022 a 2026; C-04). Ambos arrancan en el mes y el año en curso en Bogotá (`currentMonthInBogota`; C-05). El periodo elegido vive en el estado de la página: no se guarda en la URL y al salir y volver arranca otra vez en el mes en curso (C-18).
- **CA-17** — Dado que cambio el **mes**, cuando lo elijo, entonces solo se vuelve a pedir la distribución de gastos (`GET /reports/expenses-by-category?month=&year=`); las otras dos gráficas no se recargan.
- **CA-18** — Dado que cambio el **año**, cuando lo elijo, entonces se vuelven a pedir las tres gráficas: la distribución con el mes y el año elegidos, y las dos series con `?year=` (C-03).
- **CA-19** — Dado que la página siempre envía `month` y `year` explícitos (nunca depende del valor por defecto del backend), cuando se pide un reporte, entonces el periodo mostrado en cada tarjeta coincide con el de los selectores.

### HU-05: Ver la distribución de mis gastos por categoría
Como USER quiero ver en qué categorías gasté en un mes, para saber en qué se va mi dinero.

**Criterios de aceptación**

- **CA-20** — Dado un mes con gastos, cuando carga `GET /reports/expenses-by-category`, entonces veo un `ChartCard` «Gastos por categoría» con el total del mes arriba («Total de gastos: $ X», `totalExpense`) y una gráfica de dona (`PieChart`) con una porción por categoría (`categories[]`) en el orden del backend (mayor gasto primero), con leyenda por nombre de categoría. Al pasar el mouse por una porción veo el nombre, el monto con formato de moneda y el porcentaje que trae el backend (`percentage`, con coma decimal: «73,88 %»; RN-15) (C-06).
- **CA-21** — Dado `laura.perez` con mes «Octubre» y año «2026», cuando carga, entonces ve «Total de gastos: $ 134.000» y dos porciones: «Gimnasio y Deporte» $ 99.000 (73,88 %) y «Alimentación» $ 35.000 (26,12 %).
- **CA-22** — Dado `laura.perez` con «Septiembre» de 2026, entonces ve una sola porción «Transporte» $ 10.000 (100 %): el gasto es de una cuenta archivada y cuenta igual (backend `reports` RN-12).
- **CA-23** — Dado un mes sin gastos (`totalExpense` 0 y `categories` vacío: Laura en noviembre de 2026, Mateo en cualquier mes, el ADMIN), cuando carga, entonces el `ChartCard` muestra su estado vacío «No registraste gastos en este mes.». *(estado)*
- **CA-24** — Dado que la gráfica carga, entonces el `ChartCard` muestra su indicador de carga (`loading`); si falla, en lugar de la tarjeta veo `ErrorAlert` con «Reintentar» que solo recarga este reporte. *(estado / error)*
- **CA-25** — Dado que el API responde 400 (mes fuera de 1–12, año sin 4 dígitos o valor no numérico; no debería pasar porque los selectores solo ofrecen valores válidos), entonces `ErrorAlert` muestra el `detail` («El mes debe estar entre 1 y 12.», «El año debe tener 4 dígitos.», «El valor del parámetro 'month' no es válido.»). Como la pantalla no puede provocarlo, este criterio se verifica con `curl` (§11), no en el recorrido manual. *(error)*
- **CA-26** — Dado que los porcentajes por redondeo no suman exactamente 100 (backend `plan/reports.md` §11), cuando se muestran, entonces se muestran tal como llegan, sin ajustarlos.

### HU-06: Comparar ingresos y gastos mes a mes
Como USER quiero comparar mis ingresos y gastos de cada mes de un año, para ver si gasto más de lo que gano.

**Criterios de aceptación**

- **CA-27** — Dado un año con movimientos, cuando carga `GET /reports/income-vs-expenses?year=`, entonces veo un `ChartCard` «Ingresos vs. gastos <año>» con una gráfica de barras (`BarChart`) de 12 grupos (ene a dic) y dos series: «Ingresos» (`totalIncome`, color `success`) y «Gastos» (`totalExpense`, color `error`). El eje de montos usa formato compacto («$134 k», «$1,5 M») y el tooltip muestra cada valor con formato de moneda completo (C-10). El encabezado del tooltip muestra el mes y su balance (`balance`), p. ej. «oct · Balance: -$ 134.000» (C-07).
- **CA-28** — Dado `laura.perez` con año 2026, cuando carga, entonces ve barras de gastos solo en septiembre ($ 10.000) y octubre ($ 134.000), sin barras de ingresos; el balance de octubre en el tooltip es «-$ 134.000» y los demás meses están en $ 0.
- **CA-29** — Dado un año en que los 12 meses vienen con ingresos y gastos en 0 (Mateo y el ADMIN en 2026, cualquier usuario en 2022), cuando carga, entonces el `ChartCard` muestra su estado vacío «No hay movimientos en <año>.» en lugar de 12 barras en cero (C-09). *(estado)*
- **CA-30** — Dado que carga o falla, entonces se ven el indicador de carga del `ChartCard` o `ErrorAlert` con «Reintentar» solo para este reporte (400 con su `detail`, 403 `warning` sin «Reintentar»). *(estado / error)*

### HU-07: Ver la evolución de mi ahorro
Como USER quiero ver cómo crece lo que he aportado a mis planes de ahorro durante el año, para seguir mi progreso.

**Criterios de aceptación**

- **CA-31** — Dado un año con aportes, cuando carga `GET /reports/savings-evolution?year=`, entonces veo un `ChartCard` «Evolución del ahorro <año>» con una gráfica de líneas (`LineChart`) de 12 puntos (ene a dic) con el acumulado (`accumulated`) y área rellena; el tooltip muestra el acumulado y el aporte del mes (`contributed`) con formato de moneda, p. ej. «$ 200.000 (aporte del mes: $ 200.000)»; el eje de montos usa formato compacto (C-08, C-10).
- **CA-32** — Dado `laura.perez` con año 2026, cuando carga, entonces la línea vale $ 0 de enero a septiembre y $ 200.000 de octubre a diciembre (aporte de octubre $ 200.000). El aporte de $ 150.000 de Mateo al mismo plan no cuenta (backend `reports` RN-06, C-07).
- **CA-33** — Dado `laura.perez` con año 2026, cuando miro noviembre y diciembre, entonces el acumulado sigue en $ 200.000 aunque el aporte del mes sea $ 0: el acumulado no se reinicia y arrastra lo anterior, incluso de años anteriores (backend `reports` CA-24; el caso de 2027, que el selector no ofrece, se verificó con `curl`, §11).
- **CA-34** — Dado `mateo.rios` con 2026, entonces ve $ 150.000 desde octubre (solo sus aportes).
- **CA-35** — Dado un año cuyos 12 meses tienen `accumulated` en 0 (el ADMIN, o Laura en 2025), cuando carga, entonces el `ChartCard` muestra «Aún no tienes aportes a planes de ahorro en <año>.». *(estado)*
- **CA-36** — Dado que carga o falla, entonces indicador de carga o `ErrorAlert` con «Reintentar» solo para este reporte. *(estado / error)*

### HU-08: Acceso protegido
Como integrante del equipo quiero que Inicio y Reportes respeten la sesión y los permisos, para cumplir los requisitos 6 y 7.

**Criterios de aceptación**

- **CA-37** — Dado `sin.permisos`, cuando abre `/` o `/reports`, entonces va a `/forbidden`; «Inicio» y «Reportes» no aparecen en su menú. Si de todos modos llega a pedir un reporte, el API responde 403 «No tiene permiso para realizar esta acción.» y la página muestra `ErrorAlert` `warning` sin «Reintentar».
- **CA-38** — Dado que el token vence mientras está en estas pantallas, cuando se pide cualquier reporte, entonces el interceptor lo lleva a `/login?expired=1` (no lo maneja la página).
- **CA-39** — Dado `admin.sistema`, cuando abre `/` (mes en curso) y `/reports` con «Octubre» de 2026, entonces ve todo en $ 0 y en sus estados vacíos (incluida la tarjeta de deudas, CA-15): no ve los datos de Laura ni de Mateo (backend `reports` RN-01).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Cada reporte trae solo datos del usuario autenticado; la interfaz no envía dueño ni `accessAccountId`, y no hay ids en las rutas (no hay 404 por recurso ajeno). | backend `reports` RN-01; `plan/reports.md` §2 |
| RN-02 | Ningún total, porcentaje, balance, acumulado ni nivel de alerta se calcula en el cliente: se muestran los campos del backend tal como llegan. Solo se permiten transformaciones de presentación (formato, nombre del mes, «Vencida» comparando `dueDate` con `todayInBogota()`, decidir si una serie está toda en cero para el estado vacío). | backend `reports` RN-02, RN-07, RN-08 |
| RN-03 | El resumen de Inicio es **siempre el mes en curso** en Bogotá: `GET /reports/monthly-summary` no acepta `month` ni `year` (si se envían, los ignora; verificado). El subtítulo usa `month`/`year` de la respuesta. Consecuencia aceptada: con la semilla, Inicio sale en `$ 0` y sin presupuestos en noviembre y diciembre de 2026 (C-15). | backend `reports` RN-09; `plan/reports.md` §11 «Resumen sin parámetros»; §11 de esta spec |
| RN-04 | Las deudas del resumen son las pendientes de ambos tipos que vencen en los próximos 30 días o ya vencieron, en el orden del backend. Una cerrada no aparece. | backend `reports` RN-08 |
| RN-05 | Distribución: un mes y un año; `month` 1–12 y `year` de 4 dígitos. La página envía siempre ambos parámetros. | backend `reports` RN-13, C-02 |
| RN-06 | Las series (ingresos vs. gastos y ahorro) siempre traen 12 meses (`month` 1–12); la interfaz los muestra en ese orden con nombres cortos en español (ene … dic). | backend `reports` RN-11 |
| RN-07 | La evolución del ahorro usa aportes activos propios (no ingresos − gastos) y el acumulado incluye años anteriores. | backend `reports` RN-06 |
| RN-08 | Colores: ingresos y «Me deben» en `success`; gastos y «Yo debo» en `error`; balance según su signo; niveles de presupuesto `OK` `success`, `NEAR` `warning`, `EXCEEDED` `error` (tabla `BUDGET_ALERT_LEVELS` de `domainCodes`); «Vencida» `error` y «Por vencer» `warning`. Los códigos (`D`, `A`, `OK`, `NEAR`, `EXCEEDED`) nunca se ven crudos. | `conventions.md` → Códigos; `MoneyText`; C-11, C-12, C-13 |
| RN-09 | Montos con `MoneyText`/`formatMoney` (`COP`, sin decimales) y fechas con `formatDate`. En los ejes de las gráficas, formato compacto de `Intl` en `es-CO` («$134 k»); en tooltips y en el resto de la pantalla, formato completo. | `data-display` C-01, C-03; C-10, C-14 |
| RN-10 | Toda gráfica va dentro de `ChartCard` (alto `CHART_HEIGHT`), usando sus props `loading`, `empty` y `emptyMessage`. Los errores van fuera de la tarjeta con `ErrorAlert`. | `ChartCard` (data-display); `architecture.md` → Errores |
| RN-11 | Cada reporte de `/reports` carga y falla por separado: el error de uno no oculta los otros dos, y su «Reintentar» solo recarga ese. | decisión de interfaz (`architecture.md` → carga con `useFetch`) |
| RN-12 | Errores de carga: 400 → `ErrorAlert` con el `detail`; 403 → `ErrorAlert` `warning` sin «Reintentar»; 500/red → `ErrorAlert` con «Reintentar»; 401 → interceptor. | `architecture.md` → Manejo de errores |
| RN-13 | Las pantallas solo exigen `FINANCE_READ` (ruta y menú ya configurados); no hay botones de escritura. | backend `reports` §2; `router.jsx`, `navItems.js` |
| RN-14 | Los selectores de periodo solo ofrecen valores válidos (mes 1–12, años de 4 dígitos), así que el 400 queda como defensa. | backend `reports` RN-13; C-04 |
| RN-15 | Los porcentajes del backend (`percentage` de presupuestos y de categorías) se muestran con `Intl.NumberFormat('es-CO')`, hasta 2 decimales y « %» («73,88 %», «82,5 %», «100 %»); no se redondean a enteros ni se ajustan para sumar 100. | RN-02; C-06, C-13 |

## 5. Datos que se muestran

Los montos llegan como números JSON con 2 decimales (p. ej. `134000.00`); las fechas como `yyyy-MM-dd`; `type` como `"D"`/`"A"`; `alertLevel` como `"OK"`/`"NEAR"`/`"EXCEEDED"`.

| Dato | Origen (endpoint y campo) | Formato | HU |
|------|---------------------------|---------|----|
| Periodo del resumen | R1 `GET /reports/monthly-summary` → `month`, `year` | «Resumen de noviembre de 2026» | HU-01 |
| Ingresos / gastos / balance del mes | R1 → `totalIncome`, `totalExpense`, `balance` | Tres `StatCard` con `MoneyText` | HU-01 |
| Presupuestos del mes | R1 → `budgets[]`: `{ budgetId, categoryId, categoryName, month, year, capAmount, consumedAmount, availableAmount, percentage, alertLevel, exceededAmount }` | Nombre, «consumido de tope», barra de progreso, chip de nivel, disponible o excedido | HU-02 |
| Deudas por vencer | R1 → `upcomingDebts[]`: `{ debtId, counterparty, type, dueDate, pendingAmount }` | Contraparte, chip de tipo, chip «Vencida»/«Por vencer», `formatDate`, `MoneyText` | HU-03 |
| Distribución de gastos | R2 `GET /reports/expenses-by-category?month=&year=` → `{ month, year, totalExpense, categories[]: { categoryId, categoryName, amount, percentage } }` | Total con `MoneyText`; `PieChart` (dona) | HU-05 |
| Ingresos vs. gastos | R3 `GET /reports/income-vs-expenses?year=` → `{ year, months[12]: { month, totalIncome, totalExpense, balance } }` | `BarChart` de dos series | HU-06 |
| Evolución del ahorro | R4 `GET /reports/savings-evolution?year=` → `{ year, months[12]: { month, contributed, accumulated } }` | `LineChart` con área | HU-07 |

## 6. Pantallas y acciones

Las rutas y los ítems del menú ya existen (`router.jsx` dentro del bloque `FINANCE_READ`; `navItems.js`: «Inicio» `/` y «Reportes» `/reports`, ambos con `FINANCE_READ`).

| Pantalla / acción | Ruta | Protección | Endpoint (plan del backend) | HU |
|-------------------|------|------------|-----------------------------|----|
| Inicio: totales, presupuestos y deudas | `/` | `FINANCE_READ` | R1 `GET /reports/monthly-summary` (una sola petición) | HU-01, HU-02, HU-03 |
| Ir a una deuda | clic en la fila → `/debts/{debtId}` | `FINANCE_READ` | — | HU-03 |
| Ir a presupuestos / deudas / reportes | enlaces «Ver presupuestos», «Ver deudas»; botón «Ver reportes» en el encabezado de Inicio (C-02) | `FINANCE_READ` | — | HU-01 a HU-03 |
| Elegir mes y año | `/reports` (selectores) | `FINANCE_READ` | — (cambia los parámetros de R2–R4) | HU-04 |
| Gastos por categoría | `/reports` | `FINANCE_READ` | R2 `GET /reports/expenses-by-category?month=&year=` | HU-05 |
| Ingresos vs. gastos | `/reports` | `FINANCE_READ` | R3 `GET /reports/income-vs-expenses?year=` | HU-06 |
| Evolución del ahorro | `/reports` | `FINANCE_READ` | R4 `GET /reports/savings-evolution?year=` | HU-07 |

Los «cuatro reportes» del backlog son R1 a R4: R1 vive en Inicio y R2 a R4 en Reportes.

## 7. Dependencias

- **Necesita de:**
  - `auth` / `front-foundation` — `ProtectedRoute`, `ErrorAlert`, `EmptyState`, `apiError` (`getErrorMessage`), `api` (interceptor de token y de 401).
  - `data-display` — `PageHeader` (con acción en el encabezado), `StatCard` (`loading`), `MoneyText` (`type`), `ChartCard` (`loading`, `empty`, `emptyMessage`, `CHART_HEIGHT`), `formatMoney`, `formatDate`, `todayInBogota`, `currentMonthInBogota`, `DEBT_TYPES`, `getCodeInfo`, `useFetch`. Faltan y se agregan en este feature (piezas de C): la tabla `BUDGET_ALERT_LEVELS` en `constants/domainCodes.js` (C-13, junto con su fila en la tabla de códigos de `conventions.md`, en el mismo commit) y un formateador compacto de montos para los ejes y uno de porcentajes en `utils/format.js` (C-10, RN-15).
  - `@mui/x-charts` **9.18.1** (en `package.json` como `^9.18.1`): `PieChart`, `BarChart`, `LineChart`.
  - `debts` — la ruta `/debts/:debtId` (`DebtDetailPage`, ya implementada en esta rama) como destino del clic en una deuda.
  - `transactions` y `budgets` (B) — solo para preparar datos del mes en curso (CA-04, CA-10). Sus pantallas son stubs: mientras tanto los datos se crean con Swagger. «Ver presupuestos» lleva a la página de B tal como esté.
  - Rama: `feature/front-dashboard-reports` (ya creada). No necesita `ui-kit` (no hay tablas paginadas ni formularios).
- **Comparte criterio con:** `budgets` (B) — la etiqueta y el color de los niveles de alerta son los de `BUDGET_ALERT_LEVELS`; avisar a B para que su pantalla los reutilice (C-13). `debts` — el chip de tipo y el destino del clic (`/debts/{id}`).
- **Ofrece a:** nadie (es el último eslabón). `reportService` queda con una función por endpoint (R1–R4).
- **Backend:** `reports` (R1–R4), implementado; no requiere cambios.

## 8. Fuera de alcance

- Exportar reportes (PDF, Excel), guardarlos o programarlos (backend `reports` §8).
- Rangos de fechas libres o series de más de un año; elegir el mes del resumen de Inicio (R1 no lo permite).
- Reportes de otros usuarios o globales para el ADMIN.
- Conversión de monedas y moneda por usuario: se usa `COP` hasta que `profile` exponga la preferencia (`data-display` C-01).
- Acciones de escritura desde Inicio (crear movimiento, cuenta, presupuesto): son de `transactions`, `accounts-categories` y `budgets` (C-02).
- Saldo de cuentas (`GET /accounts/balance`) y gráficas en Inicio: Inicio solo consume R1 (C-01).
- Cambiar el backend para que R1 acepte `month`/`year` (C-15): queda como propuesta para el SDD del backend, no para este feature.
- Pruebas automatizadas (decisión del equipo, `prd.md`).

## 9. Preguntas abiertas

Ninguna.

## 10. Clarificaciones

### Ronda 1 — 2026-11-29

Resuelta por el agente controlador del pipeline sin preguntar a la persona (pedido de la estudiante). Cada fila: **Decidido por el agente (recomendación) — revisar**.

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | ¿Inicio lleva alguna gráfica o saldo de cuentas además de R1? (P-01) | A) Solo R1 · B) + dona de gastos del mes (R2) · C) + saldo de cuentas (`/accounts/balance`) | A. Una sola petición y sin depender del servicio de B; las gráficas viven en Reportes y en diciembre la dona saldría vacía. **Decidido por el agente (recomendación) — revisar.** | HU-01 a HU-03, §6, §8 |
| C-02 | ¿Qué pasa con los «Accesos rápidos» del stub de `DashboardPage`? (P-02) | A) Solo navegación: «Ver reportes», «Ver presupuestos», «Ver deudas» · B) «Nuevo movimiento»/«Nueva cuenta» · C) Nada | A. Todo botón tiene una acción real (`conventions.md` → Diseño); crear movimientos y cuentas es de B y sus pantallas son stubs. El comentario TODO del stub se reemplaza al implementar. **Decidido por el agente (recomendación) — revisar.** | CA-09, CA-12, §6, §8 |
| C-03 | ¿Un selector de periodo para toda la página o uno por tarjeta? (P-03) | A) Uno arriba (mes + año) · B) Uno por tarjeta | A. Menos controles y estado; R2 usa mes y año, R3 y R4 el año. **Decidido por el agente (recomendación) — revisar.** | CA-16 a CA-18 |
| C-04 | ¿Qué años ofrece el selector? (P-04) | A) Año en curso − 4 … año en curso · B) 2020 … año en curso + 1 · C) Campo libre | A. Siempre 4 dígitos y lista corta (2022–2026). **Decidido por el agente (recomendación) — revisar.** | CA-16, RN-14 |
| C-05 | ¿Periodo inicial de Reportes? (P-05) | A) Mes y año en curso en Bogotá · B) Último mes con gastos (no hay endpoint) | A. Coincide con el valor por defecto del backend y no inventa un endpoint. En la demo se elige «Octubre» de 2026 (ver C-15). **Decidido por el agente (recomendación) — revisar.** | CA-16 |
| C-06 | ¿Qué gráfica para la distribución? (P-06) | A) Dona (`PieChart` con `innerRadius`) con leyenda y tooltip monto + % · B) Barras horizontales · C) Dona + tabla | A. Lo natural para partes de un todo y lo que anota el stub. **Decidido por el agente (recomendación) — revisar.** | CA-20, CA-21, RN-15 |
| C-07 | ¿Cómo se muestra el balance en ingresos vs. gastos? (P-07) | A) Dos series; balance en el tooltip · B) Tercera serie de línea · C) Tabla debajo | A, sin la salida de respaldo que dejaba la pregunta: el balance va en el encabezado del tooltip, que sale del `valueFormatter` del eje x con `location: 'tooltip'` (verificado en los tipos de `@mui/x-charts` 9.18.1), sin tooltip personalizado. **Decidido por el agente (recomendación) — revisar.** | CA-27, CA-28 |
| C-08 | ¿Qué dibuja la evolución del ahorro? (P-08) | A) Línea del acumulado con área; aporte en el tooltip · B) Línea + barras del aporte · C) Solo línea | A. El aporte del mes se agrega al texto del tooltip con el `valueFormatter` de la serie (recibe `dataIndex`, verificado en 9.18.1). **Decidido por el agente (recomendación) — revisar.** | CA-31 a CA-35 |
| C-09 | ¿Cuándo una serie de 12 meses se considera vacía? (P-09) | A) Todos los valores dibujados en 0 → estado vacío · B) Dibujar siempre | A. Evita un gráfico plano que parece un error; es una decisión de presentación permitida por RN-02. **Decidido por el agente (recomendación) — revisar.** | CA-29, CA-35, RN-02 |
| C-10 | ¿Formato de montos en los ejes? (P-10) | A) Compacto en el eje, completo en el tooltip · B) Completo en ambos | A. Se corrige el ejemplo de la spec: `Intl` en `es-CO` con `notation: 'compact'` da «$134 k» y «$1,5 M» (probado con Node), no «$ 134 mil». Requiere una función nueva en `utils/format.js` (pieza de C). **Decidido por el agente (recomendación) — revisar.** | CA-27, CA-31, RN-09, §7 |
| C-11 | ¿Color del «Balance del mes»? (P-11) | A) `success` > 0, `error` < 0, neutro = 0 · B) Siempre `primary` | A. Sigue la semántica de color de `conventions.md` (ingreso verde, gasto rojo). **Decidido por el agente (recomendación) — revisar.** | CA-02, RN-08 |
| C-12 | ¿Distinguir en Inicio las deudas vencidas de las por vencer? (P-12) | A) Chip «Vencida»/«Por vencer» por fila · B) Dos listas · C) Sin distinción | A. Una lista en el orden del backend; la comparación con `todayInBogota()` es de presentación. La que vence hoy es «Por vencer». **Decidido por el agente (recomendación) — revisar.** | CA-11, CA-13, CA-14, RN-08 |
| C-13 | ¿Etiquetas de `alertLevel` y dónde viven? (P-13) | A) Tabla `BUDGET_ALERT_LEVELS` en `domainCodes.js` · B) Etiquetas locales en Inicio | A: `OK` «En rango» `success` · `NEAR` «Cerca del tope» `warning` (≥ 80 % del tope sin superarlo; igual al tope también es `NEAR`) · `EXCEEDED` «Excedido» `error`. Una sola fuente para Inicio y `budgets`. Por la regla de `conventions.md` («se actualiza esta tabla y `domainCodes.js` en el mismo commit»), la fila nueva de la tabla de códigos de `conventions.md` va en el mismo commit que agrega la constante. Avisar a B. **Decidido por el agente (recomendación) — revisar.** | CA-07, CA-08, RN-08, §7 |
| C-14 | ¿Moneda de los montos? (P-14) | A) `COP` · B) Moneda del perfil | A. Mismo criterio que `data-display` C-01 y `debts`. **Decidido por el agente (recomendación) — revisar.** | RN-09 |
| C-15 | (Nueva) R1 ignora `month`/`year` y siempre devuelve el mes en curso: en la sustentación (diciembre) Inicio sale en `$ 0` para Laura. ¿Qué se hace? | A) Documentarlo como limitación y preparar un guion de demo · B) Pedir al backend que R1 acepte el periodo · C) Calcular el resumen en el cliente con otros endpoints | A. No se inventan endpoints ni se calcula en el cliente (RN-02), y no hay tiempo para un cambio en el backend antes del martes. **Guion de demo:** 1) Inicio con Laura: explicar que R1 es siempre el mes en curso (RN-03), mostrar los `$ 0`, el estado vacío de presupuestos y la deuda «Carlos Ruiz» «Vencida» con su clic a `/debts/1`; 2) «Ver reportes» → elegir «Octubre» y 2026: dona con $ 134.000, barras de septiembre y octubre y ahorro de $ 200.000 desde octubre; 3) opcional, para ver Inicio con datos: crear con Swagger un gasto de hoy en Alimentación y un presupuesto de diciembre para esa categoría, y recargar `/` (CA-04, CA-10). La base H2 se reinicia al reiniciar el backend. B queda como propuesta fuera de la spec. **Decidido por el agente (recomendación) — revisar.** | CA-03, CA-04, CA-10, RN-03, §8, §11 |
| C-16 | (Nueva) ¿Qué muestran las tarjetas de presupuestos y deudas mientras carga el resumen? | A) Título + tres filas `Skeleton` · B) `CircularProgress` centrado | A. Mismo tamaño que el contenido final y coherente con los `StatCard` (`conventions.md`: cargas con `Skeleton`). **Decidido por el agente (recomendación) — revisar.** | CA-05 |
| C-17 | (Nueva) ¿Paginación o límite en las listas de Inicio? | A) Todas las filas · B) Las primeras N + «Ver más» | A. Hay a lo sumo un presupuesto por categoría y mes, y las deudas del rango de 30 días son pocas; el enlace «Ver deudas» ya lleva al listado completo. **Decidido por el agente (recomendación) — revisar.** | CA-07, CA-11 |
| C-18 | (Nueva) ¿Dónde vive el periodo elegido en Reportes? | A) Estado local (`useState`) · B) En la URL con `useSearchParams` (S15) | A. Más simple: B obliga a validar parámetros escritos a mano en la URL (más ramas y complejidad) y no aporta a la rúbrica; para la defensa se cita S15 `useState`. **Decidido por el agente (recomendación) — revisar.** | CA-16 a CA-19 |

**Cambios aplicados a la spec**

- Estado `Borrador` → `Clarificada`; fuentes: se cita `specs/review-transactions-budgets.md` (regla de los niveles de alerta).
- CA-03: agrega lo que se ve en presupuestos y deudas y lo enlaza con la limitación de R1 (C-15).
- CA-04 y CA-10: se pueden verificar con Swagger mientras las pantallas de `transactions` y `budgets` (B) sean stubs.
- CA-05: estado de carga concreto de las tarjetas (C-16).
- CA-07, CA-08: formato del porcentaje (RN-15), sin paginación (C-17), caso «igual al tope» (`NEAR`, «Disponible: $ 0»).
- CA-11: regla exacta de «Vencida» (la que vence hoy es «Por vencer») y sin paginación.
- CA-16: ejemplo de años y periodo en estado local (C-18).
- CA-20, CA-27, CA-31: formato de porcentaje, ejemplo compacto corregido («$134 k»), balance y aporte en el tooltip (C-07, C-08, C-10).
- CA-25: se declara verificable solo con `curl` (la pantalla no puede provocar el 400).
- CA-33: reescrito para que se pueda ver en pantalla (el selector no ofrece 2027).
- CA-39: separa Inicio (mes en curso) de Reportes («Octubre» de 2026).
- RN-03, RN-08, RN-09: limitación de R1, chips de vencimiento y `BUDGET_ALERT_LEVELS`, ejemplo de formato compacto. RN-15 nueva (porcentajes).
- §7: piezas nuevas de C (`BUDGET_ALERT_LEVELS`, formateadores compacto y de porcentaje), dependencia de `debts` y de las pantallas stub de B. §8: propuesta de cambio de R1 fuera de alcance.
- §9 queda en «Ninguna»; §11: hallazgos de la revisión con `curl`.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` → tabla «Dinero, fechas y códigos del dominio»: agregar la fila `BudgetExecution.alertLevel` | `OK` En rango · `NEAR` Cerca del tope · `EXCEEDED` Excedido, y en el párrafo de colores «en rango» → `success`, «cerca del tope» → `warning`, «excedido» → `error`. Va en el mismo commit que agrega `BUDGET_ALERT_LEVELS` a `domainCodes.js` (tarea de implementación de este feature).
- Avisar a B (Juan José) que `budgets` reutilice `BUDGET_ALERT_LEVELS`.
- SDD del backend (opcional, después de la sustentación): proponer que `GET /reports/monthly-summary` acepte `month` y `year` opcionales (C-15). No se hace desde aquí.
- `AGENTS.md`: fila de `dashboard-reports` actualizada en este mismo commit.

## 11. Contrato verificado con `curl` (2026-11-29)

Backend en `http://localhost:8080/finanzas-personales/rest`, perfil `dev`, semilla sin cambios (solo `GET`; no se escribió nada).

| Petición | Usuario | Respuesta |
|----------|---------|-----------|
| `GET /reports/monthly-summary` | Laura | 200 `{"month":11,"year":2026,"totalIncome":0.00,"totalExpense":0.00,"balance":0.00,"budgets":[],"upcomingDebts":[{"debtId":1,"counterparty":"Carlos Ruiz","type":"D","dueDate":"2026-10-15","pendingAmount":50000.00}]}` |
| `GET /reports/monthly-summary?month=10&year=2026` | Laura | 200, **misma respuesta de noviembre**: R1 ignora los parámetros (RN-03). |
| `GET /reports/monthly-summary` | Mateo | 200, `upcomingDebts` = Andrés López, `A`, `2026-10-30`, `150000.00`; totales en 0. |
| `GET /reports/expenses-by-category?month=10&year=2026` | Laura | 200 `totalExpense` 134000.00; Gimnasio y Deporte (id 4) 99000.00 / 73.88; Alimentación (id 1) 35000.00 / 26.12. |
| `GET /reports/expenses-by-category?month=9&year=2026` | Laura | 200 Transporte (id 2) 10000.00 / 100.00 (cuenta archivada). |
| `GET /reports/expenses-by-category` (sin parámetros) | Laura | 200 `{"month":11,"year":2026,"totalExpense":0.00,"categories":[]}` (completa con el mes en curso). |
| `GET /reports/expenses-by-category?month=10&year=2026` | Mateo | 200 total 0.00, lista vacía. |
| `GET /reports/income-vs-expenses?year=2026` | Laura | 200, 12 entradas `{month,totalIncome,totalExpense,balance}`; sep: gasto 10000.00, balance -10000.00; oct: gasto 134000.00, balance -134000.00; el resto en 0. |
| `GET /reports/income-vs-expenses?year=2026` | Mateo / ADMIN | 200, 12 meses en 0. |
| `GET /reports/savings-evolution?year=2026` | Laura | 200, 12 entradas `{month,contributed,accumulated}`; oct: 200000.00 / 200000.00; nov y dic acumulado 200000.00; ene–sep en 0. |
| `GET /reports/savings-evolution?year=2027` | Laura | 200, acumulado 200000.00 en los 12 meses, aporte 0. |
| `GET /reports/savings-evolution?year=2026` | Mateo | 200, oct 150000.00 / 150000.00. |
| `?month=13&year=2026` y `?month=0` (R2) | Laura | 400 `ProblemDetail` `detail` «El mes debe estar entre 1 y 12.» |
| `?month=abc` (R2) | Laura | 400 «El valor del parámetro 'month' no es válido.» |
| `?year=99` (R3) | Laura | 400 «El año debe tener 4 dígitos.» |
| `?year=abc` (R4) | Laura | 400 «El valor del parámetro 'year' no es válido.» |
| `GET /reports/monthly-summary` | `sin.permisos` | 403 `detail` «No tiene permiso para realizar esta acción.» |
| `GET /reports/monthly-summary` sin token | — | 401 con cuerpo vacío (lo maneja el interceptor). |

Hallazgos:

- Los nombres de campo coinciden con `plan/reports.md` §3, salvo que `budgets[]` del resumen trae además `alertLevel` (`OK`/`NEAR`/`EXCEEDED`) y `exceededAmount`, que el plan del backend no lista pero el código sí (`BudgetExecutionResponse`). `NEAR` = consumo ≥ 80 % del tope.
- Mes y año son enteros (`month` 1–12, sin cero a la izquierda); los 400 son `ProblemDetail` sin `errors` por campo (solo `detail`).
- R1 no se puede consultar para otro mes: en la sustentación (diciembre de 2026) Inicio mostrará `$ 0` y sin presupuestos para Laura, y la deuda con Carlos Ruiz seguirá como vencida. Para mostrar datos en Inicio hay que registrar movimientos o presupuestos del mes en curso durante la demo (guion en C-15).
- Revisión de `sdd-clarify` (2026-11-29, `curl` con Laura y el ADMIN, solo `GET`): R1 de Laura y del ADMIN sin cambios; `GET /budgets/execution?month=10&year=2026` de Laura trae Alimentación `OK` 8.75 y Gimnasio y Deporte `NEAR` 82.50 con `exceededAmount` 0.00 (sin exceso llega `0.00`, no `null`; `availableAmount` es tope − consumido y puede ser negativo); `savings-evolution?year=2025` de Laura en 0 los 12 meses (CA-35); `income-vs-expenses?year=2022` de Laura en 0 (CA-29). En los tipos de `@mui/x-charts` 9.18.1, el `valueFormatter` de una serie recibe `dataIndex` y el del eje recibe `location: 'tooltip'` (base de C-07 y C-08). `Intl` compacto en `es-CO` da «$134 k» y «$1,5 M» (Node).
