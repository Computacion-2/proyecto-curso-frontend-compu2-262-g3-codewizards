# Spec: Inicio y reportes (dashboard-reports)

| Campo | Valor |
|-------|-------|
| Slug | `dashboard-reports` |
| Responsable | C |
| Estado | Borrador |
| Última actualización | 2026-11-29 |
| Fuentes | `.claude/memory/prd.md` (backlog), `architecture.md` (rutas, errores, contrato: fila `dashboard-reports`), `conventions.md` (autorización, diseño, códigos), `professor-s14-s16.md`. Backend (`Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards`): `specs/reports.md` (HU-01 a HU-04, RN-01 a RN-13), `plan/reports.md` (R1–R4); código leído: `ReportRestController`, `dto/response/MonthlySummaryResponse`, `BudgetExecutionResponse`, `UpcomingDebtResponse`, `ExpenseDistributionResponse`, `CategoryExpenseResponse`, `IncomeExpenseComparisonResponse`, `MonthlyIncomeExpenseResponse`, `SavingsEvolutionResponse`, `MonthlySavingsResponse`, `BudgetServiceImpl` (niveles de alerta), `PeriodPolicy` (mensajes de validación); semilla `data.sql`. Contrato probado con `curl` el 2026-11-29 (§11). |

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
- **CA-02** — Dado el balance del mes, cuando se muestra, entonces va en `success` si es positivo, en `error` si es negativo y en color neutro si es cero (P-11).
- **CA-03** — Dado `laura.perez` con la base semilla en noviembre de 2026 (o diciembre el día de la sustentación), cuando abre `/`, entonces ve «Ingresos del mes» «$ 0», «Gastos del mes» «$ 0» y «Balance del mes» «$ 0»: los movimientos semilla son de septiembre y octubre (verificado con `curl`, §11).
- **CA-04** — Dado que registro un ingreso con fecha de hoy (en `transactions`) y vuelvo a `/`, entonces «Ingresos del mes» y «Balance del mes» aumentan en ese monto (el resumen se pide de nuevo al montar la página; backend `plan/reports.md` §10, pasos 5 a 7).
- **CA-05** — Dado que el resumen está cargando, entonces los tres indicadores muestran `Skeleton` del mismo tamaño y las tarjetas de presupuestos y deudas muestran su estado de carga. *(estado)*
- **CA-06** — Dado que el resumen falla al cargar (500 o sin red), entonces veo `ErrorAlert` con «Reintentar» en lugar de los indicadores y las dos tarjetas; al pulsarlo se vuelve a pedir. Con 403 el `ErrorAlert` es `warning` y sin «Reintentar». *(error)*

### HU-02: Ver el estado de mis presupuestos del mes en Inicio
Como USER quiero ver cuánto llevo consumido de cada presupuesto del mes, para saber si me estoy pasando.

**Criterios de aceptación**

- **CA-07** — Dado que el resumen trae `budgets`, cuando se muestra, entonces veo una tarjeta «Presupuestos del mes» con una fila por presupuesto: nombre de la categoría (`categoryName`), «consumido de tope» (`consumedAmount` de `capAmount`, con formato de moneda), una barra de progreso con `percentage` (la barra se llena hasta 100 % aunque el porcentaje sea mayor; el texto muestra el valor real, p. ej. «125 %») y un chip con el nivel de alerta traducido (`alertLevel`: `OK` «En rango» `success`, `NEAR` «Cerca del tope» `warning`, `EXCEEDED` «Excedido» `error`; P-13).
- **CA-08** — Dado un presupuesto con `alertLevel` `EXCEEDED`, cuando se muestra, entonces además del chip veo «Excedido por $ X» (`exceededAmount`) en `error`; si no está excedido, veo «Disponible: $ X» (`availableAmount`).
- **CA-09** — Dado que no tengo presupuestos en el mes en curso (caso de `laura.perez` con la semilla: sus presupuestos son de octubre de 2026), cuando carga, entonces la tarjeta muestra «No tienes presupuestos para este mes.» y el enlace «Ver presupuestos» a `/budgets` (P-02). *(estado)*
- **CA-10** — Dado un presupuesto creado para el mes en curso (en `budgets`), cuando vuelvo a `/`, entonces aparece en la tarjeta con el consumo que calcula el backend (mismo cálculo que la ejecución de `budgets`, backend `reports` RN-07).

### HU-03: Ver las deudas vencidas y por vencer en Inicio
Como USER quiero ver qué deudas ya vencieron o vencen en los próximos 30 días, para pagar o cobrar a tiempo.

**Criterios de aceptación**

- **CA-11** — Dado que el resumen trae `upcomingDebts`, cuando se muestra, entonces veo una tarjeta «Deudas por vencer» con una fila por deuda, en el orden que manda el backend (por vencimiento): contraparte, chip de tipo («Yo debo» `error` / «Me deben» `success`), fecha de vencimiento con `formatDate` y saldo pendiente (`pendingAmount`) con el color del tipo. Las que vencen antes de hoy en Bogotá llevan además el chip «Vencida» (`error`); las demás, «Por vencer» (`warning`) (P-12).
- **CA-12** — Dada una fila, cuando hago clic en ella, entonces navego a `/debts/{debtId}`. La tarjeta tiene también el enlace «Ver deudas» a `/debts`.
- **CA-13** — Dado `laura.perez` con la semilla, cuando abre `/`, entonces ve una sola deuda: «Carlos Ruiz», «Yo debo», vence «15 de oct de 2026», «Vencida», pendiente «$ 50.000». **No** ve la de `mateo.rios` («Andrés López»).
- **CA-14** — Dado `mateo.rios` con la semilla, cuando abre `/`, entonces ve «Andrés López», «Me deben», vence «30 de oct de 2026», «Vencida», pendiente «$ 150.000», y no ve la de Laura.
- **CA-15** — Dado que no tengo deudas pendientes vencidas ni que venzan en los próximos 30 días (caso de `admin.sistema`), cuando carga, entonces la tarjeta muestra «No tienes deudas vencidas ni por vencer en los próximos 30 días.». *(estado)*

### HU-04: Elegir el periodo de los reportes
Como USER quiero elegir el mes y el año de los reportes, para revisar periodos pasados.

**Criterios de aceptación**

- **CA-16** — Dado que abro `/reports`, cuando se muestra, entonces veo el encabezado «Reportes» y, arriba de las gráficas, dos selectores: «Mes» (enero a diciembre, en español) y «Año» (del año en curso menos 4 al año en curso; P-04). Ambos arrancan en el mes y el año en curso en Bogotá (`currentMonthInBogota`; P-05).
- **CA-17** — Dado que cambio el **mes**, cuando lo elijo, entonces solo se vuelve a pedir la distribución de gastos (`GET /reports/expenses-by-category?month=&year=`); las otras dos gráficas no se recargan.
- **CA-18** — Dado que cambio el **año**, cuando lo elijo, entonces se vuelven a pedir las tres gráficas: la distribución con el mes y el año elegidos, y las dos series con `?year=` (P-03).
- **CA-19** — Dado que la página siempre envía `month` y `year` explícitos (nunca depende del valor por defecto del backend), cuando se pide un reporte, entonces el periodo mostrado en cada tarjeta coincide con el de los selectores.

### HU-05: Ver la distribución de mis gastos por categoría
Como USER quiero ver en qué categorías gasté en un mes, para saber en qué se va mi dinero.

**Criterios de aceptación**

- **CA-20** — Dado un mes con gastos, cuando carga `GET /reports/expenses-by-category`, entonces veo un `ChartCard` «Gastos por categoría» con el total del mes arriba («Total de gastos: $ X», `totalExpense`) y una gráfica de dona (`PieChart`) con una porción por categoría (`categories[]`) en el orden del backend (mayor gasto primero), con leyenda por nombre de categoría. Al pasar el mouse por una porción veo el nombre, el monto con formato de moneda y el porcentaje que trae el backend (`percentage`) (P-06).
- **CA-21** — Dado `laura.perez` con mes «Octubre» y año «2026», cuando carga, entonces ve «Total de gastos: $ 134.000» y dos porciones: «Gimnasio y Deporte» $ 99.000 (73,88 %) y «Alimentación» $ 35.000 (26,12 %).
- **CA-22** — Dado `laura.perez` con «Septiembre» de 2026, entonces ve una sola porción «Transporte» $ 10.000 (100 %): el gasto es de una cuenta archivada y cuenta igual (backend `reports` RN-12).
- **CA-23** — Dado un mes sin gastos (`totalExpense` 0 y `categories` vacío: Laura en noviembre de 2026, Mateo en cualquier mes, el ADMIN), cuando carga, entonces el `ChartCard` muestra su estado vacío «No registraste gastos en este mes.». *(estado)*
- **CA-24** — Dado que la gráfica carga, entonces el `ChartCard` muestra su indicador de carga (`loading`); si falla, en lugar de la tarjeta veo `ErrorAlert` con «Reintentar» que solo recarga este reporte. *(estado / error)*
- **CA-25** — Dado que el API responde 400 (mes fuera de 1–12, año sin 4 dígitos o valor no numérico; no debería pasar porque los selectores solo ofrecen valores válidos), entonces `ErrorAlert` muestra el `detail` («El mes debe estar entre 1 y 12.», «El año debe tener 4 dígitos.», «El valor del parámetro 'month' no es válido.»). *(error)*
- **CA-26** — Dado que los porcentajes por redondeo no suman exactamente 100 (backend `plan/reports.md` §11), cuando se muestran, entonces se muestran tal como llegan, sin ajustarlos.

### HU-06: Comparar ingresos y gastos mes a mes
Como USER quiero comparar mis ingresos y gastos de cada mes de un año, para ver si gasto más de lo que gano.

**Criterios de aceptación**

- **CA-27** — Dado un año con movimientos, cuando carga `GET /reports/income-vs-expenses?year=`, entonces veo un `ChartCard` «Ingresos vs. gastos <año>» con una gráfica de barras (`BarChart`) de 12 grupos (ene a dic) y dos series: «Ingresos» (`totalIncome`, color `success`) y «Gastos» (`totalExpense`, color `error`). El eje de montos usa formato compacto y el tooltip muestra cada valor con formato de moneda (P-10). El tooltip del mes incluye el balance (`balance`) (P-07).
- **CA-28** — Dado `laura.perez` con año 2026, cuando carga, entonces ve barras de gastos solo en septiembre ($ 10.000) y octubre ($ 134.000), sin barras de ingresos; el balance de octubre en el tooltip es «-$ 134.000» y los demás meses están en $ 0.
- **CA-29** — Dado un año en que los 12 meses vienen con ingresos y gastos en 0 (Mateo y el ADMIN en 2026, cualquier usuario en 2022), cuando carga, entonces el `ChartCard` muestra su estado vacío «No hay movimientos en <año>.» en lugar de 12 barras en cero (P-09). *(estado)*
- **CA-30** — Dado que carga o falla, entonces se ven el indicador de carga del `ChartCard` o `ErrorAlert` con «Reintentar» solo para este reporte (400 con su `detail`, 403 `warning` sin «Reintentar»). *(estado / error)*

### HU-07: Ver la evolución de mi ahorro
Como USER quiero ver cómo crece lo que he aportado a mis planes de ahorro durante el año, para seguir mi progreso.

**Criterios de aceptación**

- **CA-31** — Dado un año con aportes, cuando carga `GET /reports/savings-evolution?year=`, entonces veo un `ChartCard` «Evolución del ahorro <año>» con una gráfica de líneas (`LineChart`) de 12 puntos (ene a dic) con el acumulado (`accumulated`) y área rellena; el tooltip muestra el acumulado y el aporte del mes (`contributed`) con formato de moneda (P-08).
- **CA-32** — Dado `laura.perez` con año 2026, cuando carga, entonces la línea vale $ 0 de enero a septiembre y $ 200.000 de octubre a diciembre (aporte de octubre $ 200.000). El aporte de $ 150.000 de Mateo al mismo plan no cuenta (backend `reports` RN-06, C-07).
- **CA-33** — Dado `laura.perez` con año 2027 (si el selector lo ofreciera) o cualquier año posterior a su primer aporte, entonces el acumulado arranca en $ 200.000 en enero: incluye aportes de años anteriores (backend `reports` CA-24).
- **CA-34** — Dado `mateo.rios` con 2026, entonces ve $ 150.000 desde octubre (solo sus aportes).
- **CA-35** — Dado un año cuyos 12 meses tienen `accumulated` en 0 (el ADMIN, o Laura en 2025), cuando carga, entonces el `ChartCard` muestra «Aún no tienes aportes a planes de ahorro en <año>.». *(estado)*
- **CA-36** — Dado que carga o falla, entonces indicador de carga o `ErrorAlert` con «Reintentar» solo para este reporte. *(estado / error)*

### HU-08: Acceso protegido
Como integrante del equipo quiero que Inicio y Reportes respeten la sesión y los permisos, para cumplir los requisitos 6 y 7.

**Criterios de aceptación**

- **CA-37** — Dado `sin.permisos`, cuando abre `/` o `/reports`, entonces va a `/forbidden`; «Inicio» y «Reportes» no aparecen en su menú. Si de todos modos llega a pedir un reporte, el API responde 403 «No tiene permiso para realizar esta acción.» y la página muestra `ErrorAlert` `warning` sin «Reintentar».
- **CA-38** — Dado que el token vence mientras está en estas pantallas, cuando se pide cualquier reporte, entonces el interceptor lo lleva a `/login?expired=1` (no lo maneja la página).
- **CA-39** — Dado `admin.sistema`, cuando abre `/` y `/reports` (octubre de 2026), entonces ve todo en $ 0 y vacío: no ve los datos de Laura ni de Mateo (backend `reports` RN-01).

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Cada reporte trae solo datos del usuario autenticado; la interfaz no envía dueño ni `accessAccountId`, y no hay ids en las rutas (no hay 404 por recurso ajeno). | backend `reports` RN-01; `plan/reports.md` §2 |
| RN-02 | Ningún total, porcentaje, balance, acumulado ni nivel de alerta se calcula en el cliente: se muestran los campos del backend tal como llegan. Solo se permiten transformaciones de presentación (formato, nombre del mes, «Vencida» comparando `dueDate` con `todayInBogota()`, decidir si una serie está toda en cero para el estado vacío). | backend `reports` RN-02, RN-07, RN-08 |
| RN-03 | El resumen de Inicio es **siempre el mes en curso** en Bogotá: `GET /reports/monthly-summary` no acepta `month` ni `year` (si se envían, los ignora; verificado). El subtítulo usa `month`/`year` de la respuesta. | backend `reports` RN-09; `plan/reports.md` §11 «Resumen sin parámetros»; §11 de esta spec |
| RN-04 | Las deudas del resumen son las pendientes de ambos tipos que vencen en los próximos 30 días o ya vencieron, en el orden del backend. Una cerrada no aparece. | backend `reports` RN-08 |
| RN-05 | Distribución: un mes y un año; `month` 1–12 y `year` de 4 dígitos. La página envía siempre ambos parámetros. | backend `reports` RN-13, C-02 |
| RN-06 | Las series (ingresos vs. gastos y ahorro) siempre traen 12 meses (`month` 1–12); la interfaz los muestra en ese orden con nombres cortos en español (ene … dic). | backend `reports` RN-11 |
| RN-07 | La evolución del ahorro usa aportes activos propios (no ingresos − gastos) y el acumulado incluye años anteriores. | backend `reports` RN-06 |
| RN-08 | Colores: ingresos y «Me deben» en `success`; gastos y «Yo debo» en `error`; balance según su signo; niveles de presupuesto `OK` `success`, `NEAR` `warning`, `EXCEEDED` `error`. Los códigos (`D`, `A`, `OK`, `NEAR`, `EXCEEDED`) nunca se ven crudos. | `conventions.md` → Códigos; `MoneyText`; P-11, P-13 |
| RN-09 | Montos con `MoneyText`/`formatMoney` (`COP`, sin decimales) y fechas con `formatDate`. En los ejes de las gráficas, formato compacto; en tooltips, formato completo. | `data-display` C-01, C-03; P-10, P-14 |
| RN-10 | Toda gráfica va dentro de `ChartCard` (alto `CHART_HEIGHT`), usando sus props `loading`, `empty` y `emptyMessage`. Los errores van fuera de la tarjeta con `ErrorAlert`. | `ChartCard` (data-display); `architecture.md` → Errores |
| RN-11 | Cada reporte de `/reports` carga y falla por separado: el error de uno no oculta los otros dos, y su «Reintentar» solo recarga ese. | decisión de interfaz (`architecture.md` → carga con `useFetch`) |
| RN-12 | Errores de carga: 400 → `ErrorAlert` con el `detail`; 403 → `ErrorAlert` `warning` sin «Reintentar»; 500/red → `ErrorAlert` con «Reintentar»; 401 → interceptor. | `architecture.md` → Manejo de errores |
| RN-13 | Las pantallas solo exigen `FINANCE_READ` (ruta y menú ya configurados); no hay botones de escritura. | backend `reports` §2; `router.jsx`, `navItems.js` |
| RN-14 | Los selectores de periodo solo ofrecen valores válidos (mes 1–12, años de 4 dígitos), así que el 400 queda como defensa. | backend `reports` RN-13; P-04 |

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
| Ir a presupuestos / deudas / reportes | enlaces «Ver presupuestos», «Ver deudas»; botón «Ver reportes» en el encabezado de Inicio (P-02) | `FINANCE_READ` | — | HU-01 a HU-03 |
| Elegir mes y año | `/reports` (selectores) | `FINANCE_READ` | — (cambia los parámetros de R2–R4) | HU-04 |
| Gastos por categoría | `/reports` | `FINANCE_READ` | R2 `GET /reports/expenses-by-category?month=&year=` | HU-05 |
| Ingresos vs. gastos | `/reports` | `FINANCE_READ` | R3 `GET /reports/income-vs-expenses?year=` | HU-06 |
| Evolución del ahorro | `/reports` | `FINANCE_READ` | R4 `GET /reports/savings-evolution?year=` | HU-07 |

Los «cuatro reportes» del backlog son R1 a R4: R1 vive en Inicio y R2 a R4 en Reportes.

## 7. Dependencias

- **Necesita de:**
  - `auth` / `front-foundation` — `ProtectedRoute`, `ErrorAlert`, `EmptyState`, `apiError` (`getErrorMessage`), `api` (interceptor de token y de 401).
  - `data-display` — `PageHeader` (con acción en el encabezado), `StatCard` (`loading`), `MoneyText` (`type`), `ChartCard` (`loading`, `empty`, `emptyMessage`, `CHART_HEIGHT`), `formatMoney`, `formatDate`, `todayInBogota`, `currentMonthInBogota`, `DEBT_TYPES`, `getCodeInfo`, `useFetch`. Falta una tabla para los niveles de alerta de presupuesto (`OK`/`NEAR`/`EXCEEDED`), que hoy no está en `domainCodes` (P-13).
  - `@mui/x-charts` **9.18.1** (en `package.json` como `^9.18.1`): `PieChart`, `BarChart`, `LineChart`.
  - Rama: `feature/front-dashboard-reports` (ya creada). No necesita `ui-kit` (no hay tablas paginadas ni formularios).
- **Comparte criterio con:** `budgets` (B) — la etiqueta y el color de los niveles de alerta deberían ser los mismos que use la pantalla de presupuestos (P-13). `debts` — el chip de tipo y el destino del clic (`/debts/{id}`).
- **Ofrece a:** nadie (es el último eslabón). `reportService` queda con una función por endpoint (R1–R4).
- **Backend:** `reports` (R1–R4), implementado; no requiere cambios.

## 8. Fuera de alcance

- Exportar reportes (PDF, Excel), guardarlos o programarlos (backend `reports` §8).
- Rangos de fechas libres o series de más de un año; elegir el mes del resumen de Inicio (R1 no lo permite).
- Reportes de otros usuarios o globales para el ADMIN.
- Conversión de monedas y moneda por usuario: se usa `COP` hasta que `profile` exponga la preferencia (`data-display` C-01).
- Acciones de escritura desde Inicio (crear movimiento, cuenta, presupuesto): son de `transactions`, `accounts-categories` y `budgets` (P-02).
- Saldo de cuentas (`GET /accounts/balance`) en Inicio: es de `accounts-categories` y no es parte del resumen del mes (P-01).
- Pruebas automatizadas (decisión del equipo, `prd.md`).

## 9. Preguntas abiertas

Cada una con opciones y la recomendación del agente; las resuelve el agente controlador en `sdd-clarify`.

- **P-01** [NECESITA ACLARACIÓN] ¿Inicio lleva alguna gráfica o saldo de cuentas además de R1? A) Solo R1: tres indicadores + presupuestos + deudas · B) Además, la dona de gastos del mes en curso (R2, una petición más) · C) Además, el saldo consolidado de cuentas (`GET /accounts/balance`, servicio de B aún stub). **Recomendación: A** — una sola petición, sin depender de `accounts-categories`; las gráficas viven en Reportes y en el mes en curso la semilla está vacía.
- **P-02** [NECESITA ACLARACIÓN] ¿Qué pasa con los «Accesos rápidos (nuevo movimiento, nueva cuenta)» que anota el stub de `DashboardPage`? A) Solo navegación: «Ver reportes» en el encabezado y enlaces «Ver presupuestos»/«Ver deudas» en las tarjetas · B) Botones «Nuevo movimiento»/«Nueva cuenta» que navegan a `/transactions` y `/accounts` · C) Nada. **Recomendación: A** — todo botón tiene una acción real; crear movimientos y cuentas es de B y sus pantallas aún son stubs.
- **P-03** [NECESITA ACLARACIÓN] ¿Un solo selector de periodo para toda la página o uno por tarjeta? A) Uno arriba (mes + año): R2 usa ambos, R3 y R4 usan el año · B) Mes/año en la tarjeta de distribución y año en cada serie. **Recomendación: A** — menos controles y estado, y las tres gráficas cuentan la misma historia del periodo.
- **P-04** [NECESITA ACLARACIÓN] ¿Qué años ofrece el selector? A) Año en curso − 4 hasta el año en curso · B) Desde 2020 hasta el año en curso + 1 · C) Campo numérico libre. **Recomendación: A** — siempre válido (4 dígitos), corto; el año siguiente no tiene datos útiles.
- **P-05** [NECESITA ACLARACIÓN] ¿Periodo inicial de Reportes? A) Mes y año en curso en Bogotá · B) El último mes con gastos (no hay endpoint para saberlo). **Recomendación: A** — coincide con el valor por defecto del backend. En la semilla el mes en curso sale vacío: para la demo se elige «Octubre 2026».
- **P-06** [NECESITA ACLARACIÓN] ¿Qué gráfica para la distribución? A) Dona (`PieChart` con `innerRadius`) con leyenda y tooltip monto + % · B) Barras horizontales por categoría · C) Dona + tabla con montos. **Recomendación: A** — es lo que anota el stub y lo natural para partes de un todo.
- **P-07** [NECESITA ACLARACIÓN] ¿Cómo se muestra el balance en ingresos vs. gastos? A) Dos series de barras; el balance solo en el tooltip del mes · B) Una tercera serie (línea) con el balance · C) Tabla debajo. **Recomendación: A** — gráfica limpia y el dato sigue disponible. Si el tooltip por eje de MUI X no permite agregar el balance sin código complejo, el plan puede dejarlo solo con las dos series.
- **P-08** [NECESITA ACLARACIÓN] ¿Qué dibuja la evolución del ahorro? A) Línea del acumulado con área; aporte del mes solo en el tooltip · B) Línea del acumulado + barras del aporte del mes · C) Solo línea, sin aporte. **Recomendación: A** — una sola serie fácil de leer; el aporte queda visible al pasar el mouse.
- **P-09** [NECESITA ACLARACIÓN] ¿Cuándo una serie de 12 meses se considera vacía? A) Si todos los valores dibujados son 0 → estado vacío del `ChartCard` · B) Siempre dibujar los 12 meses, aunque estén en cero. **Recomendación: A** — evita un gráfico plano que parece un error; es una decisión de presentación, no un cálculo de negocio.
- **P-10** [NECESITA ACLARACIÓN] ¿Formato de montos en los ejes? A) Compacto en el eje («$ 134 mil», `Intl` con `notation: 'compact'`) y completo en el tooltip · B) Completo en ambos. **Recomendación: A** — los montos en COP son largos y se cortan en el eje.
- **P-11** [NECESITA ACLARACIÓN] ¿Color del «Balance del mes»? A) `success` si > 0, `error` si < 0, neutro si = 0 · B) Siempre `primary`. **Recomendación: A** — sigue el criterio de color de `domainCodes` (ingreso verde, gasto rojo).
- **P-12** [NECESITA ACLARACIÓN] ¿Distinguir en Inicio las deudas vencidas de las por vencer? El backend las manda en una sola lista. A) Chip «Vencida» (`dueDate` < hoy en Bogotá) o «Por vencer» por fila · B) Dos listas como en `/debts` · C) Sin distinción. **Recomendación: A** — una lista en el orden del backend, con la marca visual; la comparación de fechas es de presentación (RN-02).
- **P-13** [NECESITA ACLARACIÓN] ¿Etiquetas de `alertLevel` y dónde viven? A) `OK` «En rango» / `NEAR` «Cerca del tope» (≥ 80 % del tope, según `BudgetServiceImpl`) / `EXCEEDED` «Excedido», como tabla nueva `BUDGET_ALERT_LEVELS` en `constants/domainCodes.js` (pieza de C), para que `budgets` (B) la reutilice · B) Etiquetas locales en la página de Inicio. **Recomendación: A** — una sola fuente para dos pantallas; avisar a B.
- **P-14** [NECESITA ACLARACIÓN] ¿Moneda de los montos? A) `COP` (como `debts`, hasta que `profile` exponga la preferencia) · B) La moneda del perfil. **Recomendación: A** — mismo criterio ya decidido en `data-display` C-01.

## 10. Clarificaciones

<Lo llena `sdd-clarify`.>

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
- R1 no se puede consultar para otro mes: en la sustentación (diciembre de 2026) Inicio mostrará `$ 0` y sin presupuestos para Laura, y la deuda con Carlos Ruiz seguirá como vencida. Para mostrar datos en Inicio hay que registrar movimientos o presupuestos del mes en curso durante la demo.
