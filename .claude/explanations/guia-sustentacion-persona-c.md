# Guía de sustentación de la Persona C

> Guía de estudio única para la sustentación del **martes 2026-12-01**. Reúne lo de los cuatro features de la Persona C (`data-display`, `debts`, `dashboard-reports` y `savings-plans`), los conceptos de clase S14, S15 y S16 y la rúbrica del taller.
> Escrita el 2026-11-29 sobre la rama `feature/front-savings-plans` (worktree `finanzas-front-savings`), que contiene todo. Cada fragmento de código se copió de `src/` y se comparó con el archivo real.
> Explicaciones detalladas: [`data-display.md`](data-display.md), [`debts.md`](debts.md), [`dashboard-reports.md`](dashboard-reports.md) y [`savings-plans.md`](savings-plans.md).

---

## Índice

1. [Cómo usar esta guía](#1-cómo-usar-esta-guía)
2. [La app en 5 minutos](#2-la-app-en-5-minutos)
3. [Mapa de la clase: S14, S15, S16 y la rúbrica en tu código](#3-mapa-de-la-clase-s14-s15-s16-y-la-rúbrica-en-tu-código)
4. [Los 4 features de la Persona C](#4-los-4-features-de-la-persona-c)
5. [Patrones que se repiten](#5-patrones-que-se-repiten)
6. [Guion de la demo del martes](#6-guion-de-la-demo-del-martes)
7. [Checklist antes de sustentar](#7-checklist-antes-de-sustentar)
8. [Banco de preguntas de sustentación](#8-banco-de-preguntas-de-sustentación)
9. [Glosario](#9-glosario)
10. [Contradicciones encontradas entre los documentos y el código](#10-contradicciones-encontradas-entre-los-documentos-y-el-código)

---

## 1. Cómo usar esta guía

**Idea general:** primero entiendes la app completa (§2 y §3), luego cada feature tuyo (§4), después los «porqué» que se repiten (§5) y al final ensayas la demo (§6) y las preguntas (§8). El checklist (§7) es para el lunes por la noche y el martes antes de entrar.

| Orden | Parte | Qué lograr | Tiempo |
|-------|-------|-----------|--------|
| 1 | §2 La app en 5 minutos | Poder dibujar en el tablero el camino navegador → backend | 20 min |
| 2 | §3 Mapa de la clase | Por cada concepto de S14–S16, señalar un archivo tuyo | 45 min |
| 3 | §4.1 `data-display` | Explicar `format.js`, `domainCodes`, las 4 tarjetas y `useFetch` | 40 min |
| 4 | §4.2 `debts` | Contar de punta a punta cómo viaja un abono | 40 min |
| 5 | §4.3 `dashboard-reports` | Explicar por qué Inicio sale en $ 0 y cómo cambia la dona al elegir mes | 40 min |
| 6 | §4.4 `savings-plans` | Contar la demo Laura → Mateo y defender C-01 (propietario por nombre) | 60 min |
| 7 | §5 Patrones | Responder «¿por qué lo hiciste así?» sin mirar | 30 min |
| 8 | §6 Guion de demo | Ensayarlo **en el navegador** una vez completo, con el cronómetro | 60 min |
| 9 | §8 Preguntas | Leer en voz alta; tapar la respuesta y contestar | 60 min |
| 10 | §9 Glosario y §7 Checklist | Repaso final | 20 min |

Total: unas 7 horas. Si solo tienes 2 horas: §2, §5, §6 y las preguntas marcadas con ⭐ en §8.

**Consejo para hablar:** en cada respuesta di (1) qué hace, (2) dónde está (archivo y función) y (3) qué concepto de clase es. Ejemplo: «Los filtros de deudas no llaman al API: `applyFilters` en `DebtsPage.jsx` filtra el arreglo ya cargado en cada render. Es un dato derivado, S15: no todo necesita un efecto».

---

## 2. La app en 5 minutos

### 2.1 Qué hace

**Finanzas Personales** es una SPA en React para la comunidad Icesi: registrar ingresos y gastos, presupuestar el mes, controlar **deudas** y llevar **planes de ahorro** (también compartidos). Consume el API REST del backend en Spring Boot (`http://localhost:8080/finanzas-personales/rest`) con **JWT**. El frontend corre en `http://localhost:5173` (`npm run dev`, Vite).

Stack: React 19, Vite 8, React Router 8 (paquete `react-router`, **no** `react-router-dom`), Axios, Material UI 9, MUI X Charts 9 y ESLint 10.

Usuarios semilla (contraseña `password123`, todos `@icesi.edu.co`):

| Usuario | Para qué sirve en la demo |
|---------|---------------------------|
| `laura.perez` | USER con datos: deuda con Carlos Ruiz, gastos de septiembre y octubre de 2026, propietaria del plan «Viaje Brasil 2027» |
| `mateo.rios` | USER: le deben (Andrés López), participa en el plan de Laura |
| `admin.sistema` | ADMIN: todos los permisos, sin datos propios |
| `sin.permisos` | Sesión válida **sin** permisos: va a `/profile` y las rutas de finanzas lo mandan a `/forbidden` |

### 2.2 Arquitectura: el camino de una petición

```
 Navegador (http://localhost:5173)
   │  la persona abre /debts
   ▼
 RouterProvider  ── router.jsx (createBrowserRouter, modo Data)            S15 React Router
   │
   ▼
 ProtectedRoute (sin props)  ── ¿hay sesión?  no → <Navigate to="/login" replace />   S16 guardas
   │ sí → <Outlet />
   ▼
 AppLayout (barra + menú + <Outlet />)
   │
   ▼
 ProtectedRoute permissions={[FINANCE_READ]} ── ¿tiene el permiso?  no → /forbidden
   │ sí → <Outlet />
   ▼
 DebtsPage (página)  ── useFetch(() => debtService.getAll(), [])            S15 custom hook
   │                     data / loading / error / reload                     S16 tres estados
   ▼
 services/debtService.js  ── getAll() { const res = await api.get('/debts'); return res.data; }
   │
   ▼
 api/axiosClient.js  ── axios.create({ baseURL: VITE_API_URL })             S16 Axios
   │  interceptor de REQUEST:  Authorization: Bearer <token>  (solo si la sesión sigue vigente)
   ▼
 Backend Spring Boot (JWT)  ── valida la firma y los permisos → 200 / 400 / 403 / 404 / 409 / 401
   │
   ▼
 api/axiosClient.js  ── interceptor de RESPONSE: si es 401 → clearToken() y recarga en /login?expired=1
   │                     cualquier otro error → Promise.reject(error) (sube a useFetch o al try/catch)
   ▼
 DebtsPage pinta: ErrorAlert (error) · EmptyState (vacío) · DataTable (datos)

 Contextos globales (main.jsx): ThemeProvider → NotificationProvider → AuthProvider → RouterProvider
```

Frase para el tablero: **«La página pide con `useFetch`, el servicio llama a `api`, el interceptor pone el token, el backend decide y la página pinta uno de tres estados.»**

### 2.3 Quién hizo qué

| Persona | Features | Piezas que la Persona C usa y debe saber nombrar |
|---------|----------|--------------------------------------------------|
| **A — Jhostin** | `front-foundation`, `auth`, `profile`, `admin-catalogs` | `axiosClient` (interceptores), `utils/session` (`readSession` con `jwtDecode`), `utils/authorities` (`hasPermission`, `hasRole`, `PERMISSIONS`), `utils/apiError` (`getErrorMessage`, `getFieldErrors`), `AuthProvider` + `useAuth`, `NotificationProvider` + `useNotification`, `ProtectedRoute`, `AppLayout`, `ErrorAlert`, `EmptyState`, `LoadingButton`, tema, páginas 403/404. `useFetch` lo escribió A en `auth` T08b, pero es de `data-display` (C) y **lo sustentas tú**. |
| **B — Juan José** | `ui-kit`, `accounts-categories`, `transactions`, `budgets` | `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`, `useDebounce`. C agregó solo `accountService.getAll()` en un archivo de B (C-12 de `savings-plans`). |
| **C — tú** | `data-display`, `debts`, `dashboard-reports`, `savings-plans` | Todo lo de §4. |

`ui-polish` es de todos (revisión visual final).

---

## 3. Mapa de la clase: S14, S15, S16 y la rúbrica en tu código

La guía del profesor (`.claude/memory/professor-s14-s16.md`) es obligatoria: al explicar, **nombra el concepto de la semana**. Esta tabla dice dónde está cada concepto en tu código y cómo decirlo en una frase.

### 3.1 S14: JavaScript y React base

| Concepto | Dónde está (archivo → función) | Cómo explicarlo en una frase |
|----------|-------------------------------|------------------------------|
| `const`, nunca `var`; `===` | Todo `src/`. ESLint lo exige: `no-var`, `prefer-const`, `eqeqeq` en `eslint.config.js` | «ESLint no deja usar `var` ni `==`; todo es `const` salvo lo que cambia.» |
| `?.` y `??` | `useFetch` → `error.response?.status`; `formatMoney` → `Number(value ?? 0)`; `DashboardPage` → `summary?.budgets ?? EMPTY_LIST` | «`?.` evita romper si algo es `null`; `??` da un valor por defecto solo para `null`/`undefined`, un 0 real se queda.» |
| Spread (copia superficial) | `useForm.handleChange` → `{ ...prev, [name]: nextValue }`; `DebtFilters` → `{ ...filters, [name]: value }`; `ContributionsSection` → `[...(data ?? [])].sort(byNewest)`; `ParticipantsTable` → `[...baseColumns, actionsColumn]` | «El spread copia el primer nivel: así cambio una clave o agrego un elemento sin mutar el original.» |
| Destructuring | `const { data, loading, error, reload } = useFetch(...)`; `const [year, month, day] = value.split('-').map(Number)` en `formatDate`; `icon: Icon` en `StatCard` | «Saco las propiedades por nombre; con `icon: Icon` además la renombro.» |
| `map` / `filter` (`reduce` no se usa) | `applyFilters` (`filter`), `activeAccounts` (`filter`), columnas y filas (`map`), `themeChartColors` (tres `map` unidos con spread), `findProgress` (`find`), `myIds.includes` | «Transformo arreglos sin bucles ni mutación.» |
| Componente = función que devuelve JSX, `PascalCase`, `export default`, `.jsx` | Todos: `export default function DebtsPage()` | «Un componente es una función que devuelve lo que se ve.» |
| Props de padre a hijo (solo lectura) | `<StatCard label value icon color loading />`; `<PlanProgressCard progress loading />` | «El padre manda los datos; el hijo solo los pinta.» |
| Callbacks de hijo a padre | `onSaved`, `onClose`, `onChanged`, `onSelect`, `onMonthChange`, `onWithdraw` | «El hijo avisa al padre llamando una función que el padre le pasó.» |
| Listas con `.map` y `key` estable | `key={debt.debtId}` en `DueDebtList`; `getRowId={(row) => row.participantId}` en `InvitationsPage`; `key={name}` en `PeriodSelector`; `DataTable` usa `key={getRowId(row)}` | «La `key` es el id, nunca el índice, para que React no confunda filas.» |
| En JSX `{}` solo expresiones (ternario, `&&`) | `{createOpen ? <DebtFormDialog … /> : null}`; `{backTo ? <Button>Volver</Button> : null}` | «Dentro de JSX no van `if`: uso ternario a `null`.» |
| Carpetas `components/`, `pages/`, `hooks/`, `services/`, `utils/` | `src/` completo | «Cada carpeta tiene una responsabilidad: UI reutilizable, pantallas, lógica con estado, llamadas al backend y funciones puras.» |
| React declarativo (trigger → render → commit) | Cualquier `set…` → nuevo render → React actualiza el DOM | «Describo la pantalla para un estado; React se encarga del DOM.» |

### 3.2 S15: Hooks y React Router

| Concepto | Dónde está | Frase |
|----------|-----------|-------|
| `useState` + setter dispara render | `const [filters, setFilters] = useState(EMPTY_FILTERS)` (`DebtsPage`); `const [createOpen, setCreateOpen] = useState(false)` | «El setter guarda el nuevo valor y React vuelve a pintar.» |
| Estado como «foto» y forma funcional `setX((prev) => …)` | `useForm.handleChange` → `setValues((prev) => ({ ...prev, [name]: nextValue }))`; `useFetch` → `setReloadCount((count) => count + 1)` | «Si el nuevo valor depende del anterior, uso la forma funcional porque el estado es una foto del render.» |
| No mutar | `[...rows].sort(...)` en `ContributionsSection`; `[...BASE_COLUMNS, actions]` | «`sort` muta: ordeno una copia, porque `data` es estado de `useFetch`.» |
| Valor inicial perezoso `useState(funcion)` | `ReportsPage` → `useState(() => currentMonthInBogota().month)`; `AuthProvider` → `useState(readSession)` | «La función corre solo en el primer render.» |
| Reglas de los hooks (nivel superior, no en `if`) | `SavingsPlanDetailPage`: todos los hooks antes del `return <PlanNotFound />`; las tres gráficas: `useTheme()` antes del `if (error)`; ESLint `react-hooks/rules-of-hooks` | «React identifica los hooks por su orden; un `return` temprano no puede saltarse ninguno.» |
| `useEffect`: sincronizar con el exterior, *setup* y *cleanup*, dependencias | Dentro de `useFetch`: `useEffect(() => { … return () => controller.abort(); }, [requestKey])` | «El efecto pide los datos; la limpieza aborta la petición vieja; la dependencia decide cuándo vuelve a correr.» |
| El efecto no puede ser `async` | `useFetch`: `(async () => { … })();` dentro del efecto | «Defino una función async adentro y la llamo.» |
| Descartar respuesta vieja (bandera `ignore` / abort) | `useFetch`: `AbortController` + `if (!signal.aborted)` | «Es la misma idea de la bandera `ignore` de clase, con `AbortController`.» |
| No todo necesita un efecto (dato derivado; clic en el manejador) | `applyFilters`, `invitationCount`, `hasNoPlans`, `activeAccounts`, `myIds`, `progressList`, `visibleActions`, `getBalanceStyle`, `isEmpty`, subtítulo de Inicio | «Lo que sale de props o estado se calcula en el render; un efecto sería un render de más.» |
| StrictMode: GET doble en desarrollo | `main.jsx` envuelve todo en `<StrictMode>`; en la pestaña Red se ven GET dobles al montar | «En desarrollo React monta, limpia y vuelve a montar: el GET doble es normal; los POST van en manejadores, así que nunca se duplican.» |
| Custom hooks (`use…`, una tarea, en `src/hooks/`) | `useFetch` (carga), `useForm` (formulario, de B), `useAuth`, `useNotification`, `useDebounce` | «Cada llamada a `useFetch` tiene su propio estado; por eso Reportes tiene tres cargas independientes.» |
| Router modo Data: `react-router`, `createBrowserRouter` fuera de componentes, `RouterProvider` de `react-router/dom` | `router.jsx`, `main.jsx` | «El árbol de rutas es un arreglo de objetos, definido una vez fuera de los componentes.» |
| `path`, `Component`, `children`, `index: true`, layout sin `path`, `:id`, `*` | `router.jsx`: `{ index: true, Component: DashboardPage }`, `debts/:debtId`, `savings-plans/:planId`, `{ path: '*', Component: NotFoundPage }`, `{ element: <ProtectedRoute />, children }` | «Las guardas son rutas padre sin `path`; `*` captura todo lo demás (404).» |
| `<Outlet />` | `AppLayout`, `AuthLayout`, `ProtectedRoute` | «El padre pinta su marco y `Outlet` pinta la ruta hija.» |
| `Link` / `NavLink` | `PageHeader` → `Button component={Link} to={backTo}`; `NavList` → `component={NavLink}`; «Ver reportes», «Invitaciones (n)» | «Navego sin recargar la página.» |
| `useNavigate`, `{ replace: true }` | `DebtsPage` → `navigate(\`/debts/${debtId}\`)`; `PlanActions` → `navigate('/savings-plans')`; `AppLayout` → `navigate('/login', { replace: true })` | «Navego desde código después de una acción.» |
| `useParams` (siempre texto) | `DebtDetailPage` → `const { debtId } = useParams()`; `SavingsPlanDetailPage` → `planId` | «Devuelve `"1"`, texto; en una URL da igual.» |
| `useSearchParams` | `LoginPage` (A) lee `?expired=1` | «El estado en la URL: el interceptor manda a `/login?expired=1` y el login muestra el aviso.» |
| `loader` + `useLoaderData` | **No se usa.** El proyecto usa `useFetch` (la versión con efecto, que la guía acepta) | «La guía lo menciona; elegimos `useFetch` para tener carga, error y recarga en todas las páginas por igual.» |

### 3.3 S16: Axios, guardas, Context y despliegue

| Concepto | Dónde está | Frase |
|----------|-----------|-------|
| Instancia central `axios.create({ baseURL: import.meta.env.VITE_API_URL })` | `api/axiosClient.js` (único archivo que importa `axios`) | «La URL y el token no se repiten en ningún componente.» |
| Variables `VITE_` y `.env` fuera de git | `.env.example` con `VITE_API_URL`; `.env` no versionado | «Solo lo que empieza por `VITE_` llega al navegador; nunca secretos.» |
| Interceptor de request (Bearer) | `api.interceptors.request.use(...)`: si `readSession() !== null`, `Authorization: Bearer ${getToken()}` | «Lee el token en cada petición; un token vencido no se envía.» |
| Interceptor de response (401 → login) | `api.interceptors.response.use(...)`: 401 (salvo el login) → `clearToken()` y `window.location.href = …login?expired=1` | «Ninguna página maneja el 401: lo hace el interceptor.» |
| `res.data` y rechazo ante errores HTTP | Todos los servicios: `const res = await api.get(...); return res.data;` | «Axios ya convierte el JSON y rechaza la promesa con 4xx/5xx; por eso funcionan los `catch`.» |
| Tres estados: datos, cargando, error | `useFetch` devuelve `data`, `loading`, `error`; las páginas pintan `ErrorAlert` / `EmptyState` / `DataTable` o `Skeleton` | «Toda carga tiene tres caras.» |
| POST/PUT/DELETE en el manejador, con `preventDefault`, `try/catch` y luego `navigate` o recargar | `save` de cada diálogo; `useForm.handleSubmit` hace `event.preventDefault()`; `handleDelete`, `handleConfirm`, `handleAccept` | «Las escrituras van en el clic o en el submit, nunca en un efecto.» |
| Errores: `err.response?.data` | `utils/apiError.js` (`detail`, `errors`); `error.response?.status` en los diálogos | «Un solo archivo lee el `ProblemDetail`.» |
| Agregar a la lista sin recargar `setLista((actual) => [nuevo, ...actual])` | **No se usa**: tras crear se hace `reload()` o `navigate` | «Recargo porque el backend recalcula cosas (estado de la deuda, progreso del plan); agregar a mano mostraría datos viejos.» |
| `ProtectedRoute` devuelve `<Outlet />` o `<Navigate to="/login" replace />`; ruta padre sin `path` | `router/ProtectedRoute.jsx`, `router.jsx` | «Es un wrapper: deja pasar o redirige.» |
| Guarda por rol/permiso anidada → «sin permiso» | `ProtectedRoute permissions={[FINANCE_READ]}` y `permissions={[SAVINGS_MANAGE]}` dentro de la de sesión → `/forbidden` | «La de afuera pide sesión; la de adentro, permiso.» |
| `jwtDecode`: `exp` en segundos vs. `Date.now()` en ms; decodificar no es verificar | `utils/session.js` → `readSession()`: `claims.exp * 1000 <= Date.now()` | «Leo los claims para la UI; la firma la valida el servidor.» |
| Context: `createContext`, Provider con `value`, hook `useAuth()` | `AuthContext.js` + `AuthProvider.jsx` + `hooks/useAuth.js` | «Evita el *prop drilling* de la sesión.» Nota: el código usa `use(AuthContext)` de React 19, que hace lo mismo que `useContext`. |
| Provider en `main.jsx` envolviendo el `RouterProvider` | `main.jsx`: `NotificationProvider` → `AuthProvider` → `RouterProvider` | «Toda ruta puede leer la sesión.» |
| No meter todo en Context; contextos separados; `useMemo` en `value` | Solo dos contextos (sesión y notificaciones); `useMemo` y `useCallback` en los providers; los datos del servidor viven en cada página con `useFetch` | «Cambiar `value` re-renderiza a todos los consumidores; por eso los datos del servidor no van en Context.» |
| Despliegue en Tomcat (`base`, `basename`, `web.xml`, `.war`) | **Parcial**: solo `import.meta.env.BASE_URL` en el interceptor de 401. `vite.config.js` no tiene `base` y el router no tiene `basename` | «Está preparado el redirect del 401 para una subruta; el empaquetado `.war` no es parte de lo que yo hice.» |

### 3.4 La rúbrica (8 requisitos) y tu aporte

| # | Requisito | Peso | Dónde se ve en lo tuyo |
|---|-----------|------|------------------------|
| 1 | Componentes reutilizables | 15 % | `PageHeader`, `StatCard`, `MoneyText`, `ChartCard` (`src/components/`), usados por deudas, planes, Inicio y Reportes |
| 2 | Páginas | 15 % | `DebtsPage`, `DebtDetailPage`, `DashboardPage`, `ReportsPage`, `SavingsPlansPage`, `SavingsPlanDetailPage`, `InvitationsPage` + componentes propios en `pages/<feature>/components/` |
| 3 | Hooks | 10 % | `useFetch` (custom), `useState` (perezoso), `useParams`, `useNavigate`, `useAuth`, `useNotification`, `useForm`, `useTheme` |
| 4 | Router (`react-router`) | 10 % | Rutas `debts/:debtId`, `savings-plans/:planId`, `savings-plans/invitations` (antes de `:planId`), `Link`, `useNavigate` |
| 5 | ESLint | 10 % | `npm run lint` con 0 errores y 0 warnings; sin `eslint-disable`; componentes pequeños por `complexity ≤ 10` |
| 6 | Axios + JWT | 15 % | `debtService` (11 funciones), `reportService` (4), `savingsPlanService` (19), `accountService.getAll()`; el token lo pone el interceptor |
| 7 | Rutas protegidas | 15 % | Tus rutas cuelgan de `ProtectedRoute` con `FINANCE_READ` o `SAVINGS_MANAGE`; botones con `canWrite` / `isOwner`; 403 como `warning` |
| 8 | Diseño | 10 % | Colores del tema con significado (verde/rojo), `Skeleton`, `CircularProgress`, `EmptyState` con acción, `ConfirmDialog`, `loading` en botones, todo botón con acción, responsive (`xs`/`sm`) |

Condición de aprobación: la app funciona de punta a punta contra el backend real, **sin datos simulados** (por eso la página `/data-display-demo` debe borrarse, ver §7).

---

## 4. Los 4 features de la Persona C

### 4.1 `data-display`: las piezas para mostrar datos

**Qué hace.** Son las piezas que usan todas las pantallas de negocio: formato de dinero y fechas (`utils/format.js`), traducción de códigos del dominio (`constants/domainCodes.js`), `PageHeader`, `StatCard`, `MoneyText`, `ChartCard` y el hook `useFetch`. Así «$ 1.234.568» o «28 de nov de 2026» se ven igual en toda la app.

**Pantallas y rutas.** No tiene pantallas de negocio. Tiene una página **temporal** `/data-display-demo` (`pages/data-display-demo/`, registrada en `router.jsx` con el comentario `TEMPORAL`) para probar las piezas. Se borra en T08 (pendiente, ver §7).

#### Piezas clave

**`formatMoney`** (`utils/format.js`):

```js
export function formatMoney(value, currency = 'COP') {
  const digits = currency === 'COP' ? NO_DECIMALS : {};
  const formatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency, ...digits });
  return formatter.format(Number(value ?? 0));
}
```

- Línea 1: `currency = 'COP'` es un parámetro con valor por defecto (C-01: la moneda la pasa la página).
- Línea 2: con COP se quitan los decimales (C-02): «$ 1.234.568».
- Línea 3: `Intl.NumberFormat` viene con JavaScript; `LOCALE` es `'es-CO'` (punto de miles). `...digits` copia las opciones con spread.
- Línea 4: `value ?? 0` evita «NaN» si llega `null`. `Number(...)` porque el backend puede mandar `99000.00`.

**`formatDate`** (la trampa de la zona horaria):

```js
const [year, month, day] = value.split('-').map(Number);
const date = new Date(Date.UTC(year, month - 1, day));
const formatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
return formatter.format(date);
```

- `new Date('2026-11-28')` se lee como medianoche UTC; en Colombia (UTC−5) es el 27 a las 19:00. Por eso se **arma y se formatea en UTC**: el día nunca se corre.
- `month - 1`: en JavaScript los meses van de 0 a 11.

**`todayInBogota()` / `currentMonthInBogota()`**: piden a `Intl` la fecha con `timeZone: 'America/Bogota'` y la leen por partes con `formatToParts` (la función interna `bogotaParts`, que no se exporta). Nunca `new Date().toISOString()`, que da UTC: a las 9 p. m. en Colombia ya sería «mañana».

**`domainCodes.js`**:

```js
export const DEBT_TYPES = {
  D: { label: 'Yo debo', color: 'error' },
  A: { label: 'Me deben', color: 'success' },
};

export function getCodeInfo(table, code) {
  return table[code] ?? { label: code ?? '', color: 'default' };
}
```

- Cada tabla es un diccionario código → `{ label, color }`; `color` es un color **del tema** de MUI.
- `getCodeInfo` protege contra códigos nuevos: si el backend manda uno desconocido, se ve tal cual y en gris; la pantalla no se rompe.
- Hay 11 tablas: `CATEGORY_TYPES`, `ACCOUNT_STATUSES`, `RECURRING_FREQUENCIES`, `RECURRING_STATUSES`, `DEBT_TYPES`, `DEBT_STATUSES`, `SAVINGS_PLAN_SHARED`, `SAVINGS_PLAN_STATUSES`, `PARTICIPANT_STATUSES`, `CONTRIBUTION_STATUSES` y `BUDGET_ALERT_LEVELS` (esta última la agregó `dashboard-reports`).

**`MoneyText`**:

```jsx
const TYPE_COLORS = { I: 'success.main', A: 'success.main', G: 'error.main', D: 'error.main' };

export default function MoneyText({ value, currency = 'COP', type }) {
  return (
    <Typography component="span" variant="inherit"
      sx={{ color: TYPE_COLORS[type] ?? 'inherit', fontWeight: 500 }}>
      {formatMoney(value, currency)}
    </Typography>
  );
}
```

- `component="span"`: cabe dentro de una frase o una celda. `variant="inherit"`: toma el tamaño del padre (grande en `StatCard`, normal en una tabla).
- El color sale del **tipo** (C-04), no del signo, porque el backend manda montos siempre positivos. `'success.main'` es un token del tema.

**`StatCard`**: `{ label, value, icon: Icon, color = 'primary', loading = false }`. Con `loading` muestra un `Skeleton` del mismo alto (la tarjeta no salta). `icon: Icon` renombra la prop porque en JSX un componente debe empezar con mayúscula (`<Icon />`).

**`PageHeader`**: `{ title, subtitle, actions, backTo }`. Si hay `backTo`, pone «Volver» con `component={Link}` (navega sin recargar, C-05). `flexDirection: { xs: 'column', sm: 'row' }` baja las acciones en celular. `variant="h4"` + `component="h1"`: se ve como h4 pero es el `h1` real de la página.

**`ChartCard`**: alto fijo `CHART_HEIGHT = 300` (constante exportada para que la gráfica use el mismo número). Su cuerpo `ChartCardBody` (función del mismo archivo, fuera del padre) decide: primero `loading` → `CircularProgress`, luego `empty` → `EmptyState`, si no la gráfica. **No recibe errores**: el error lo muestra la página con `ErrorAlert`.

**`useFetch`** (`hooks/useFetch.js`), el hook más importante de la app:

```js
export default function useFetch(fetcher, deps = []) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState(INITIAL_RESULT);
  const fetcherRef = useRef(fetcher);
  const requestKey = `${JSON.stringify(deps)}#${reloadCount}`;

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    (async () => {
      try {
        const data = await fetcherRef.current(signal);
        if (!signal.aborted) {
          setResult({ key: requestKey, data, error: null });
        }
      } catch (error) {
        if (!signal.aborted) {
          setResult((previous) => ({ key: requestKey, data: previous.data, error }));
        }
      }
    })();
    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const loading = result.key !== requestKey;
  return { data: result.data, loading, error: loading ? null : result.error, reload };
}
```

- `requestKey`: junta las dependencias y el contador de recargas en un texto (`'[10,2026]#0'`). Si cambia el mes o se pulsa «Reintentar», cambia la llave y el efecto vuelve a correr. Como se compara el texto, un objeto de filtros nuevo pero igual no vuelve a pedir.
- Efecto con *setup* (pide) y *cleanup* (`controller.abort()`): si llega una respuesta de una petición ya reemplazada, `signal.aborted` es `true` y se descarta. Es la bandera `ignore` de clase.
- La función async va **dentro** del efecto (el efecto no puede ser `async`).
- `loading` **se calcula** (dato derivado): está cargando si la respuesta guardada no es de la llave actual.
- `useRef` guarda el `fetcher` más reciente sin volver a disparar el efecto en cada render; `useCallback` hace que `reload` sea siempre la misma función.
- Si te preguntan por `useRef`/`useCallback`/`AbortController` (fuera de lo visto): «Resuelven respuestas desordenadas y recargas de más. La versión de clase sería `useState` + `useEffect` con `let ignore = false` en la limpieza; hace lo mismo».

#### Flujo de punta a punta (cómo lo usa una página)

1. `DebtsPage` llama `useFetch(() => debtService.getAll(), [])`.
2. Primer render: `result.key` es `null` ≠ `'[]#0'` → `loading = true` → `DataTable` muestra `CircularProgress`.
3. Después de pintar corre el efecto → `debtService.getAll()` → `api.get('/debts')` → el interceptor agrega el token.
4. Llega la respuesta → `setResult({ key: '[]#0', data, error: null })` → nuevo render → `loading = false` → tabla con datos.
5. Si falla → `error` → la página pinta `ErrorAlert` con «Reintentar» = `reload` → `reloadCount` sube → nueva llave → el efecto pide de nuevo.

#### Decisiones que debes defender (fueron tuyas)

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | La moneda la pasa la página (`COP` por defecto) | Solo hay dos contextos globales permitidos (sesión y notificaciones) |
| C-02 | `COP` sin decimales | Así se leen los pesos: «$ 1.234.568» |
| C-03 | Fecha «28 de nov de 2026» | Formato medio de `es-CO`, corto para tablas |
| C-04 | `MoneyText` colorea también por `D`/`A` | La regla de color queda en un solo lugar |
| C-05 | El «Volver» lo pone `PageHeader` | Todas las páginas de detalle se ven igual |
| C-06 | `useFetch` se deja como está | Lo hizo Jhostin, está probado; decisión pendiente de hablar con él |
| C-07 | Página demo temporal `/data-display-demo` | Probar las piezas antes de tener páginas reales; se borra en T08 |

Detalle completo: [`data-display.md`](data-display.md).

---

### 4.2 `debts`: deudas y abonos

**Qué hace.** La persona registra lo que **debe** (`D`, «Yo debo») y lo que **le deben** (`A`, «Me deben»), y los **abonos**. El **backend** calcula el pendiente y cierra la deuda (`C`) al llegar a cero (o la reabre si se corrige un abono). El frontend **muestra**; nunca calcula el saldo.

**Pantallas y rutas** (ambas bajo `ProtectedRoute permissions={[FINANCE_READ]}`):

| Ruta | Página | Qué tiene |
|------|--------|-----------|
| `/debts` | `DebtsPage` | Resumen («Total que debo», «Total que me deben», «Por vencer»), filtros por tipo y estado, tabla, «Nueva deuda» |
| `/debts/:debtId` | `DebtDetailPage` | Tres tarjetas de saldo (total, abonado, pendiente), datos, «Editar», «Eliminar» y la sección de abonos |

Servicio: `services/debtService.js`, 11 funciones (`getSummary`, `getAll`, `getById`, `create`, `update`, `remove`, `getBalance`, `getPayments`, `createPayment`, `updatePayment`, `removePayment`).

#### Piezas clave

**Dos cargas independientes y tres estados** (`DebtsPage.jsx`):

```jsx
const summary = useFetch(() => debtService.getSummary(), []);
const { data: debts, loading, error, reload } = useFetch(() => debtService.getAll(), []);

const hasNoDebts = !loading && !error && debts?.length === 0;
const showTable = !error && !hasNoDebts;
```

- Si falla el resumen, la tabla igual se ve (y al revés).
- `[]`: se piden una vez al montar.
- Tres estados: `error` → `ErrorAlert`; `hasNoDebts` → `EmptyState` con «Nueva deuda»; si no → filtros + `DataTable` (que muestra su propio `CircularProgress` con `loading`).

**Filtros en el cliente** (C-06, dato derivado):

```js
function applyFilters(debts, filters) {
  return (debts ?? []).filter(
    (debt) => (!filters.type || debt.type === filters.type) && (!filters.status || debt.status === filters.status),
  );
}
```

- `''` es «Todas»: `!filters.type` es verdadero y deja pasar todo.
- Se llama en el JSX: `rows={applyFilters(debts, filters)}`. Cambiar el filtro solo cambia el estado; **no hay petición nueva**. `GET /debts` no recibe filtros.

**Diálogo montado solo cuando está abierto**:

```jsx
{createOpen ? <DebtFormDialog onClose={() => setCreateOpen(false)} onSaved={handleCreated} /> : null}
```

Ver §5.1. Al guardar, `handleCreated` cierra y hace `summary.reload()` y `reload()`.

**El `save` del formulario** (`DebtFormDialog.jsx`, resumido):

```js
const save = async (formValues) => {
  const clientErrors = validate(formValues);
  if (Object.keys(clientErrors).length > 0) {
    setFieldErrors(clientErrors);
    return;
  }
  setSubmitting(true);
  setFormError('');
  try {
    const body = toBody(formValues);
    const saved = editing ? await debtService.update(debt.id, body) : await debtService.create(body);
    notify(editing ? 'Deuda actualizada.' : 'Deuda creada.', 'success');
    onSaved(saved);
  } catch (error) {
    const status = error.response?.status;
    if (status === 403) {
      notify(getErrorMessage(error), 'warning');
      onClose();
    } else if (status === 404) {
      notify(getErrorMessage(error), 'error');
      onSaved();
    } else {
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    }
  } finally {
    setSubmitting(false);
  }
};
```

1. Validación del cliente solo de lo obvio, con el **mismo mensaje** del backend; si falla, no se llama al API.
2. `setSubmitting(true)`: botón con carga y campos deshabilitados.
3. `toBody` arma los campos exactos del DTO: `totalAmount: Number(values.totalAmount)` (el input entrega texto) y `description: values.description.trim() || null`.
4. Éxito: notificación y callback `onSaved` (hijo → padre).
5. 403 → `warning` y cerrar; 404 → `error` y `onSaved()` (cierra **y recarga**, como pide `architecture.md`); 400/409 → mensajes bajo cada campo + `Alert` arriba.
6. `finally`: quitar la carga pase lo que pase.

Los errores por campo funcionan sin traducir porque cada `TextField` tiene `name` igual al campo del backend (`counterparty`, `totalAmount`, `originDate`, `dueDate`, `description`).

**Detalle** (`DebtDetailPage.jsx`):

```jsx
const { debtId } = useParams();
const debtFetch = useFetch(() => debtService.getById(debtId), [debtId]);
const balanceFetch = useFetch(() => debtService.getBalance(debtId), [debtId]);

if (debtFetch.error?.response?.status === 404) {
  return <DebtNotFound />;
}
```

- `[debtId]`: si cambia la URL, se vuelve a pedir.
- 404 (no existe o es de otro usuario) → «No encontramos este recurso» + «Volver a deudas». El backend responde 404 y no 403 para **no revelar** que la deuda existe.
- Todos los hooks están **antes** del `return` temprano.
- `reloadAll()` recarga deuda y saldo después de editar o de cambiar abonos (el estado P/C puede cambiar).
- Eliminar: `ConfirmDialog` → `debtService.remove` → «Deuda eliminada.» y `navigate('/debts')`. Con abonos, el backend responde **409** «No se puede eliminar una deuda que tiene abonos.».

**Abonos** (`DebtPaymentsSection.jsx`): carga sus propios abonos y avisa con `onChanged()` para que la página recargue el saldo. Un solo estado cubre tres situaciones:

```js
// formPayment: undefined = diálogo cerrado; null = registrar; abono = editar.
const [formPayment, setFormPayment] = useState(undefined);
```

«Registrar abono» solo si `canWrite && debt.status === 'P'` (una deuda cerrada no tiene saldo). Editar y eliminar abonos sí se permiten en deudas cerradas (corregir puede reabrirla).

#### Flujo de punta a punta: registrar un abono

1. Clic en «Registrar abono» → `setFormPayment(null)` → se monta `DebtPaymentFormDialog`.
2. Escribe 40000 y la fecha de hoy → `handleChange` de `useForm` actualiza `values` con `{ ...prev, [name]: value }`.
3. «Guardar» → `handleSubmit(save)` hace `event.preventDefault()` y llama `save(values)`.
4. `save` valida → `debtService.createPayment(debtId, { amount: 40000, date: '2026-12-01' })`.
5. Axios → interceptor agrega el token → `POST /debts/{id}/payments`.
6. El backend bloquea la deuda, verifica que no supere el pendiente, guarda y recalcula el estado → 201.
7. `notify('Abono registrado.')` → `onSaved()` → la sección cierra, `paymentsFetch.reload()` y `onChanged()` → la página hace `reloadAll()` → las tarjetas muestran el nuevo pendiente.

#### Decisiones (fueron tuyas)

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | El listado muestra total y estado, no el pendiente | `GET /debts` no trae el pendiente; pedirlo por fila serían N peticiones |
| C-02 | Dos tarjetas + «Por vencer» | Usa todo lo que da `/debts/summary` |
| C-03 | Editar/Eliminar solo en el detalle | Clic en la fila = ver; menos lógica repetida |
| C-04 | Fechas con `min`/`max` en el calendario | No deja elegir días que el backend rechazaría (es ayuda, no seguridad) |
| C-05 | Rama desde `data-display` + ui-kit de Juan José | Tener todas las piezas sin esperar a `dev` |
| C-06 | Filtros en el cliente | El backend no recibe filtros |

Detalle completo: [`debts.md`](debts.md).

---

### 4.3 `dashboard-reports`: Inicio y Reportes

**Qué hace.** **Inicio** muestra cómo va el mes (ingresos, gastos, balance, presupuestos y deudas que vencen). **Reportes** muestra tres gráficas para un mes y un año. **El backend calcula todo** (totales, porcentajes, balance, acumulado, nivel de alerta); el frontend solo presenta.

**Pantallas y rutas** (bajo `FINANCE_READ`):

| Ruta | Página | Endpoints |
|------|--------|-----------|
| `/` (ruta `index`) | `DashboardPage` | R1 `GET /reports/monthly-summary` (una sola petición, **siempre el mes en curso**) |
| `/reports` | `ReportsPage` | R2 `GET /reports/expenses-by-category?month&year` (dona), R3 `GET /reports/income-vs-expenses?year` (barras), R4 `GET /reports/savings-evolution?year` (línea con área) |

Componentes: `MonthTotals`, `SummaryListCard`, `BudgetStatusList`, `DueDebtList` (Inicio); `PeriodSelector`, `ExpensesByCategoryChart`, `IncomeExpenseChart`, `SavingsEvolutionChart` (Reportes). Utilidades nuevas: `formatCompactMoney`, `formatPercent`, `MONTH_NAMES`, `shortMonth` y `BUDGET_ALERT_LEVELS`.

#### Piezas clave

**Inicio: una petición y datos derivados** (`DashboardPage.jsx`):

```jsx
const navigate = useNavigate();
const { data: summary, loading, error, reload } = useFetch(() => reportService.getMonthlySummary(), []);

const budgets = summary?.budgets ?? EMPTY_LIST;
const debts = summary?.upcomingDebts ?? EMPTY_LIST;
const subtitle = summary ? `Resumen de ${MONTH_NAMES[summary.month - 1]} de ${summary.year}` : undefined;
```

- El subtítulo sale de la **respuesta**, no del reloj: si el backend dice diciembre, la pantalla dice diciembre.
- `budgets`, `debts` y `subtitle` son datos derivados (sin `useState` ni `useEffect`).
- `EMPTY_LIST` es una constante de módulo: no se crea un arreglo nuevo en cada render.
- `<DueDebtList debts={debts} onSelect={(debtId) => navigate(\`/debts/${debtId}\`)} />`: callback hijo → padre y `useNavigate`.

**Color del balance** (`MonthTotals.jsx`): `getBalanceStyle(balance)` devuelve verde si > 0, rojo si < 0 y neutro si = 0 (C-11). No calcula el balance (lo manda el backend), solo elige el color.

**Reportes: estado perezoso y dependencias** (`ReportsPage.jsx`):

```jsx
const [month, setMonth] = useState(() => currentMonthInBogota().month);
const [year, setYear] = useState(() => currentMonthInBogota().year);
const expenses = useFetch(() => reportService.getExpensesByCategory(month, year), [month, year]);
const incomeVsExpenses = useFetch(() => reportService.getIncomeVsExpenses(year), [year]);
const savings = useFetch(() => reportService.getSavingsEvolution(year), [year]);
```

- Valor inicial perezoso: `currentMonthInBogota()` corre solo en el primer render.
- Cambiar el **mes** cambia solo `[month, year]` → **una** petición (R2). Cambiar el **año** → **tres** peticiones. Se ve en la pestaña Red.
- Tres `useFetch` separados: cada gráfica carga y falla por su cuenta; su «Reintentar» solo recarga esa.
- `PeriodSelector` recibe `month`, `year`, `onMonthChange={setMonth}` y `onYearChange={setYear}`: **estado levantado** al padre. Años ofrecidos: año en curso − 4 … año en curso (2022–2026), así el selector solo ofrece valores válidos.

**Barras** (`IncomeExpenseChart.jsx`):

```jsx
const theme = useTheme();
if (error) {
  return <ErrorAlert error={error} onRetry={onRetry} />;
}
const months = report?.months ?? EMPTY_LIST;
const xAxis = [{
  scaleType: 'band',
  data: months.map((m) => m.month),
  valueFormatter: (month, context) =>
    (context.location === 'tooltip' ? tooltipTitle(months, month) : shortMonth(month)),
}];
```

- `useTheme()` va **antes** del `if (error)` (reglas de los hooks).
- Dos series (`Ingresos` con `theme.palette.success.main`, `Gastos` con `theme.palette.error.main`): las gráficas reciben el color como texto CSS, por eso `useTheme()` y no `'success.main'`.
- El `valueFormatter` del eje recibe `context.location`: en el tooltip devuelve «oct · Balance: -$ 134.000» (balance **del backend**, buscado con `months.find`), en las marcas del eje solo «oct» (C-07).
- Eje Y compacto («$134 k») y tooltip completo («$ 134.000») (C-10).
- Si los 12 meses vienen en 0 → `isEmpty(months)` → «No hay movimientos en 2026.» (C-09).

**Dona** (`ExpensesByCategoryChart.jsx`): una porción por categoría `{ id: c.categoryId, value: Number(c.amount), label: c.categoryName }`; el tooltip usa `valueFormatter: (item, { dataIndex }) => …` para mostrar el **porcentaje del backend** («$ 99.000 (73,88 %)»). Colores: `colors={themeChartColors(theme.palette)}`, 18 colores del tema (`main`, luego `dark`, luego `light`), con los de significado (`success`, `error`) al final.

**Línea** (`SavingsEvolutionChart.jsx`): `scaleType: 'point'`, `area: true`, color `primary`; el tooltip agrega «(aporte del mes: …)» con `dataIndex`. El acumulado no se reinicia por año: lo calcula el backend.

**Presupuestos** (`BudgetStatusList.jsx`): `getCodeInfo(BUDGET_ALERT_LEVELS, budget.alertLevel)` → «En rango» / «Cerca del tope» / «Excedido»; `LinearProgress value={Math.min(Number(budget.percentage), 100)}`: la barra no pasa de 100, pero el texto muestra el porcentaje real.

**Deudas por vencer** (`DueDebtList.jsx`): chip «Vencida» si `debt.dueDate < today` (con `todayInBogota()`), si no «Por vencer» (C-12). Las fechas `yyyy-MM-dd` se comparan bien como texto. Es presentación; la lista y su orden los decide el backend.

#### Flujo de punta a punta: elegir «Octubre» en Reportes

1. La persona elige «Octubre» → `PeriodSelector` llama `onMonthChange(Number(event.target.value))` → `setMonth(10)`.
2. Nuevo render de `ReportsPage` → la llave de R2 pasa de `[12,2026]` a `[10,2026]`; R3 y R4 siguen con `[2026]`.
3. Solo el efecto de R2 vuelve a correr → `GET /reports/expenses-by-category?month=10&year=2026` (Axios arma la query con `{ params }`).
4. Mientras tanto `loading` es `true` → `ChartCard` muestra `CircularProgress` del mismo alto.
5. Llega `{ totalExpense: 134000.00, categories: [...] }` → la dona se dibuja con «Total de gastos: $ 134.000».

#### Decisiones (C-01 a C-18, todas «Decidido por el agente — revisar»)

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | Inicio solo usa R1 | Una sola petición; las gráficas viven en Reportes |
| C-02 | Accesos de Inicio solo de navegación | Todo botón tiene acción real; crear movimientos es de B |
| C-03 | Un selector de periodo para toda la página | Menos estado; R3 y R4 solo usan el año |
| C-04 | Años: actual − 4 … actual | Siempre 4 dígitos, lista corta |
| C-05 | Arranca en el mes y año en curso en Bogotá | Coincide con el backend |
| C-06 | Dona | «Partes de un todo» |
| C-07 | Balance en el encabezado del tooltip de barras | Sin tercera serie |
| C-08 | Línea con área; aporte del mes en el tooltip | Una sola serie |
| C-09 | Serie toda en 0 → estado vacío | Un gráfico plano parece un error |
| C-10 | Compacto en el eje, completo en el tooltip | Eje legible, valor exacto al pasar el mouse |
| C-11 | Balance verde/rojo/neutro | Semántica de colores de `conventions.md` |
| C-12 | Chip «Vencida»/«Por vencer» | Una lista en el orden del backend |
| C-13 | `BUDGET_ALERT_LEVELS` en `domainCodes.js` | Fuente única para Inicio y `budgets` (avisar a B) |
| C-14 | Moneda `COP` | Igual que `data-display` y `debts` |
| C-15 | R1 siempre es el mes en curso: limitación + guion de demo | No se calcula en el cliente ni se inventan endpoints |
| C-16 | Tarjetas con tres `Skeleton` al cargar | Mismo tamaño que el contenido |
| C-17 | Sin paginación en Inicio | Pocos elementos |
| C-18 | Periodo en `useState`, no en la URL | Más simple; en la URL habría que validar valores escritos a mano |

Detalle completo: [`dashboard-reports.md`](dashboard-reports.md).

---

### 4.4 `savings-plans`: planes de ahorro

**Qué hace.** La persona crea metas de ahorro **individuales** (`N`) o **compartidas** (`S`) y registra **aportes** desde sus cuentas. En un plan compartido, el **propietario** invita por correo; la persona invitada acepta o rechaza. El backend calcula acumulado, porcentaje, faltante y aporte mensual sugerido, y **nunca borra historial**: retirar es un cambio de estado.

**Pantallas y rutas** (bajo `ProtectedRoute permissions={[SAVINGS_MANAGE]}`):

| Ruta | Página | Qué tiene |
|------|--------|-----------|
| `/savings-plans` | `SavingsPlansPage` | Tabla de mis planes, «Nuevo plan» e «Invitaciones (n)» |
| `/savings-plans/invitations` | `InvitationsPage` | Invitaciones pendientes con «Aceptar» y «Rechazar» |
| `/savings-plans/:planId` | `SavingsPlanDetailPage` | Datos, progreso, participantes, aportes y acciones |

`invitations` va **antes** de `:planId` en `router.jsx`; si no, «invitations» se tomaría como un `planId`.

Servicio: `savingsPlanService.js` con 19 funciones (planes, progreso, cerrar, archivar, invitaciones, aceptar, rechazar, salir, participantes, invitar, meta individual, retirar participante, aportes, aportar, retirar aporte). Los `PATCH` van sin body. Además, `accountService.getAll()` (C-12).

#### Piezas clave

**Listado** (`SavingsPlansPage.jsx`):

```jsx
const { data: plans, loading, error, reload } = useFetch(() => savingsPlanService.getAll(), []);
const invitations = useFetch(() => savingsPlanService.getInvitations(), []);

const invitationCount = countInvitations(invitations);
const hasNoPlans = !loading && !error && plans?.length === 0;
```

- Dos cargas: si fallan las invitaciones, el botón dice «Invitaciones» sin número y la tabla se ve igual.
- `countInvitations` es una función pura del archivo (datos derivados).
- Al crear: `onSaved={(saved) => navigate(\`/savings-plans/${saved.id}\`)}` lleva al plan nuevo.

**Detalle y propietario** (`SavingsPlanDetailPage.jsx`):

```jsx
const { planId } = useParams();
const { user } = useAuth();
const planFetch = useFetch(() => savingsPlanService.getById(planId), [planId]);
const progressFetch = useFetch(() => savingsPlanService.getProgress(planId), [planId]);
const plan = planFetch.data;
const isOwner = Boolean(plan) && plan.ownerName === user?.name;

if ([400, 404].includes(planFetch.error?.response?.status)) {
  return <PlanNotFound />;
}
```

- Todos los hooks arriba, antes del `return`.
- `isOwner` (C-01): el API no manda un id del propietario comparable con el `accountId` del JWT; solo `ownerName`. Se compara con el claim `name`. Riesgo aceptado: homónimos (el backend igual responde 403).
- 404 (plan ajeno, inexistente, invitación sin aceptar o del que me retiré) y 400 (`/savings-plans/abc`) → `PlanNotFound`.
- `reloadAll()` recarga plan y progreso; las secciones lo reciben como `onChanged`.

**Quién ve qué botón** (`PlanActions.jsx`, funciones puras en el render):

```js
function ownerActions(plan, progress) {
  const active = plan.status === 'A';
  const goalReached = Number(progress?.accumulatedAmount) >= Number(plan.targetAmount);
  const keys = [];
  if (active && goalReached) { keys.push('close'); }
  if (plan.status !== 'R') { keys.push('archive'); }
  if (active) { keys.push('edit'); }
  keys.push('remove');
  return keys;
}

function memberActions(plan) {
  return plan.status === 'A' ? ['leave'] : [];
}
```

(En el archivo real cada `if` tiene su bloque en varias líneas por la regla `curly`.) `keys` es un arreglo local, no estado: hacer `push` no muta nada de React. Una tabla `ACTIONS` (`close`, `archive`, `leave`, `remove`) con `title`, `message`, `run` y `navigates` alimenta **un solo** `ConfirmDialog`; así no se pasa de `complexity 10`. «Cerrar plan» solo aparece con la meta alcanzada (C-09). «Editar» abre el formulario sin confirmación.

**Participantes** (`ParticipantsSection.jsx` + `ParticipantsTable.jsx`):

```js
const canInvite = isOwner && plan.status === 'A' && plan.shared === 'S';
const canManage = isOwner && plan.status === 'A';
// en ParticipantsTable:
const progressList = progress?.participants ?? [];
// en cada fila: findProgress(progressList, row.id) → progressList.find((p) => p.participantId === row.id)
const columns = canManage ? [...baseColumns, actionsColumn] : baseColumns;
```

El avance individual se busca en el render con `.find` (sin efecto). La columna de acciones se agrega con spread, sin mutar. «Retirar» no aparece en la fila del propietario ni en filas rechazadas o retiradas.

**Aportes** (`ContributionsSection.jsx`):

```js
const contributionsFetch = useFetch(() => savingsPlanService.getContributions(plan.id), [plan.id]);
const mineFetch = useFetch(() => savingsPlanService.getContributions(plan.id, { mine: true }), [plan.id]);
const myIds = (mineFetch.data ?? []).map((contribution) => contribution.id);
const rows = [...(contributionsFetch.data ?? [])].sort(byNewest);
```

- `?mine=true` (C-02): el backend filtra con el token cuáles son mis aportes, sin depender de nombres.
- «Retirar aporte» solo si `myIds.includes(row.id) && row.status === 'A'` (`?mine=true` también trae mis aportes ya retirados).
- `[...].sort(...)`: copia antes de ordenar, porque `sort` muta y `data` es estado.
- Filas «Retirado» en gris con `cellSx(row)` (`text.disabled`, color del tema).
- «Aportar» solo si `plan.status === 'A'`.

**Aportar** (`ContributionFormDialog.jsx`): pide las cuentas al montarse (`useFetch(() => accountService.getAll(), [])`, C-13) y filtra las activas en el render: `(accountsFetch.data ?? []).filter((account) => account.status === 'A')`. Fecha por defecto hoy en Bogotá con `max` = hoy. Body exacto: `{ financialAccountId: Number(...), amount: Number(...), date }`.

**Invitar** (`InviteParticipantDialog.jsx`): el 404 significa «correo no registrado», así que el diálogo **sigue abierto** con un mensaje propio (C-07, la única excepción a la tabla de errores):

```js
function inviteErrorMessage(error) {
  if (error.response?.status === 404) {
    return 'No encontramos una persona registrada con ese correo.';
  }
  return getErrorMessage(error);
}
```

**Aceptar** (`InvitationsPage.jsx`): `handleAccept` pone `acceptingId` (carga en esa fila y todos los botones deshabilitados), llama `acceptInvitation(planId)`, notifica «Te uniste al plan …» y navega al detalle (C-06). «Rechazar» pasa por `ConfirmDialog`. Las filas usan `getRowId={(row) => row.participantId}` porque las invitaciones no traen `id`.

#### Flujo de punta a punta: plan compartido (la demo)

1. **Laura crea**: «Nuevo plan» → se monta `SavingsPlanFormDialog` → `create({ name, description: null, targetAmount: 100000, targetDate, shared: 'S' })` → `POST /savings-plans` → 201. El backend la hace propietaria y participante «Aceptado». `navigate` al detalle.
2. **El detalle carga**: `useParams` → `getById` y `getProgress` (0 %); cada sección pide participantes, aportes y mis aportes. `isOwner` y `canInvite` son verdaderos.
3. **Laura invita a Mateo**: `inviteParticipant(planId, { inviteeEmail: 'mateo.rios@icesi.edu.co', individualGoal: null })` → 201 → «Invitación enviada.» → recarga participantes y `onChanged()`. Mateo aparece «Invitado».
4. **Mateo ve «Invitaciones (1)»** en `/savings-plans` (el plan aún no está en su listado).
5. **Mateo acepta**: `PATCH …/participants/me/accept` → 200 → navega al detalle. `isOwner` es falso: ve «Aportar» y «Salir del plan», no «Invitar» ni acciones de propietario.
6. **Mateo aporta** 60000 desde «Cuenta Ahorros Bancolombia» → `POST …/contributions` → 201 → recarga aportes, mis aportes (su fila trae «Retirar») y el progreso → 60 %.
7. **Laura ve el mismo progreso**; el aporte de Mateo **no** tiene «Retirar» para ella.
8. (Extra) Laura aporta 50000 → 110 %, barra llena; el plan sigue activo y aparece «Cerrar plan».

#### Decisiones (C-01 a C-18, todas «Decidido por el agente — revisar»)

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | Propietario = `plan.ownerName === user.name` | El API no expone un id comparable; el backend valida con 403 |
| C-02 | Mis aportes = ids de `?mine=true` | El backend filtra por el token |
| C-03 | El listado no muestra el avance | Serían N peticiones |
| C-04 | No se editan aportes | La respuesta no trae la cuenta de origen; se retira y se aporta de nuevo |
| C-05 | Botón «Invitaciones (n)» en el listado | No toca el menú y guía a Mateo |
| C-06 | Aceptar lleva al detalle | Es lo siguiente que se quiere ver |
| C-07 | El 404 de invitar se queda en el formulario | Casi siempre es el correo; no perder lo escrito |
| C-08 | Un retirado no ve sus aportes antiguos | No hay endpoint para eso |
| C-09 | «Cerrar plan» solo con la meta alcanzada | No ofrecer algo que va a fallar |
| C-10 | `LinearProgress` + 4 `StatCard` | Piezas ya hechas |
| C-11 | Meta `min` = hoy al crear; aporte `max` = hoy | Ayuda visual, el backend valida igual |
| C-12 | Solo `accountService.getAll()` de B | Lo mínimo para el selector |
| C-13 | Las cuentas se piden al abrir «Aportar» | No pedir algo que quizá no se use |
| C-14 | Listado sin filtros, en el orden del backend | Pocos planes por persona |
| C-15 | Porcentaje del backend con 0 a 2 decimales + « %» | «14 %», «14,5 %», «120 %» |
| C-16 | Tras invitar se recargan participantes y progreso | El backend puede reutilizar una fila (200) |
| C-17 | El núcleo (HU-01 a HU-07 y HU-15) cubre la demo | La administración va después |
| C-18 | Sin cuentas activas, «Guardar» sigue activo y la validación del cliente frena | No cambiar `FormDialog` (de B) |

Detalle completo: [`savings-plans.md`](savings-plans.md).

---

## 5. Patrones que se repiten

Estas son las respuestas a «¿por qué lo hiciste así?». Si dominas esta sección, dominas el 70 % de las preguntas.

### 5.1 Diálogos montados solo mientras están abiertos (`set-state-in-effect`)

```jsx
{createOpen ? <DebtFormDialog onClose={() => setCreateOpen(false)} onSaved={handleCreated} /> : null}
```

- **Problema:** `useForm(initialValues)` usa `useState(initialValues)`, que lee el valor inicial **solo al montar**. Si el diálogo estuviera siempre montado (con `open={false}`), al abrirlo otra vez mostraría lo escrito antes o los datos de otra deuda.
- **Lo que no se puede hacer:** reiniciarlo con `useEffect(() => { reset(...) }, [open])`. ESLint lo prohíbe (`react-hooks/set-state-in-effect`) y la guía S15 dice que no se usa un efecto para responder a un clic.
- **Solución:** cerrar = desmontar = se borra su estado; abrir = montar = arranca limpio. El diálogo recibe `open` fijo (`<FormDialog open …>`).
- **Costo:** se pierde la animación de cierre. Aceptable.
- Dónde: `DebtFormDialog`, `DebtPaymentFormDialog`, `SavingsPlanFormDialog`, `ContributionFormDialog`, `InviteParticipantDialog`, `ParticipantGoalDialog`.
- Los `ConfirmDialog` sí están siempre montados con `open={Boolean(toDelete)}`: no tienen formulario que reiniciar.

### 5.2 Dato derivado en el render

Lo que se calcula a partir de props o estado **no** va en otro `useState` ni en un `useEffect`:

| Dato | Archivo |
|------|---------|
| `applyFilters(debts, filters)` | `DebtsPage` |
| `hasNoDebts`, `hasNoPlans`, `showTable` | `DebtsPage`, `SavingsPlansPage` |
| `budgets`, `debts`, `subtitle` | `DashboardPage` |
| `getBalanceStyle(balance)` | `MonthTotals` |
| `isEmpty(months)` | `IncomeExpenseChart` |
| `invitationCount` | `SavingsPlansPage` |
| `activeAccounts`, `noActiveAccounts` | `ContributionFormDialog` |
| `myIds`, `rows` | `ContributionsSection` |
| `progressList` | `ParticipantsTable` |
| `visibleActions(...)` | `PlanActions` |
| `loading` | `useFetch` (`result.key !== requestKey`) |

Frase: «Es S15, "no todo necesita un efecto": un efecto haría un render extra y podría mostrar un valor desfasado un instante».

### 5.3 Componentes pequeños por `complexity ≤ 10`

ESLint limita la complejidad ciclomática a 10 por función (cada `if`, `?:`, `&&`, `||`, `??`, `?.` suma un camino), además de `max-lines-per-function` 120 y `max-lines` 250. Cuando una página se pasa, se divide en **componentes o funciones del mismo archivo, definidos fuera del componente principal**:

- `DebtNotFound`, `DebtHeaderActions`, `DebtDetailContent` (`DebtDetailPage`); `PaymentsBody` (`DebtPaymentsSection`).
- `PlanNotFound`, `PlanDetailContent` (`SavingsPlanDetailPage`); `ContributionsBody`; `InvitationActions`, `InvitationsBody`; `AccountSelect`; `ListHeaderActions`; `ownerActions`, `memberActions` y la tabla `ACTIONS`.
- `ChartCardBody`, `SummaryListBody`.

**Fuera, no dentro**: un componente definido dentro de otro se recrea en cada render y React lo desmonta y monta de nuevo (pierde su estado). La convención lo prohíbe.

### 5.4 Manejo de errores 400 / 403 / 404 / 409

`utils/apiError.js` es el único que lee el `ProblemDetail` (`getErrorMessage` → `detail` o un mensaje por estado; `getFieldErrors` → `errors`).

| Estado | En una **carga** (`useFetch`) | En una **acción** (diálogo o botón) |
|--------|-------------------------------|--------------------------------------|
| 400 con `errors` | — | Cada mensaje bajo su campo (`setFieldErrors`) + `detail` en el `Alert` del diálogo; el diálogo sigue abierto |
| 400 sin `errors` | `ErrorAlert` con el `detail` (en el detalle de un plan, 400 por id inválido = `PlanNotFound`) | `Alert` del formulario con el `detail` |
| 401 | Lo maneja el interceptor (va a `/login?expired=1`) | Igual |
| 403 | `ErrorAlert` en `warning` y **sin** «Reintentar» | Notificación `warning` (`errorSeverity`) y se cierra el diálogo |
| 404 | En detalle: `DebtNotFound` / `PlanNotFound` («No encontramos este recurso» + volver) | Notificación `error` y recargar (en los diálogos, `onSaved()` cierra y recarga). Excepción: invitar (C-07) |
| 409 | — | Notificación `error` (o `Alert` en el formulario) con el `detail` tal cual («No se puede eliminar una deuda que tiene abonos.») |
| 500 / sin red | `ErrorAlert` con «Reintentar» («No se pudo conectar con el servidor.») | Notificación `error` genérica |

Nunca se muestra el `title`, el `status` crudo ni el texto de Axios.

### 5.5 `canWrite` / propietario

- Deudas: `const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);` oculta «Nueva deuda», «Editar», «Eliminar» y las acciones de abonos.
- Planes: `isOwner` (C-01) decide «Invitar», «Cerrar», «Archivar», «Editar», «Eliminar», «Meta», «Retirar» participante; quien no es propietario ve «Salir del plan». Además, el estado del plan (`A`, `C`, `R`) y la modalidad (`S`) filtran.
- **La UI oculta; el backend decide.** La ruta la protege `ProtectedRoute` y, si igual llega un 403, se muestra como `warning`.

### 5.6 `key` estables

Siempre el id del recurso, nunca el índice: `key={debt.debtId}`, `key={budget.budgetId}`, `getRowId={(row) => row.participantId}`, `key={name}` (mes), `key={option}` (año), `SKELETON_KEYS = ['a', 'b', 'c']` en los esqueletos. `DataTable` usa `key={getRowId(row)}` con `row.id` por defecto. Con el índice, si la lista cambia de orden o se borra un elemento, React asocia mal el estado y el DOM.

### 5.7 Colores del tema

- `theme/theme.js` es la **única** fuente de colores (hex solo ahí).
- En `sx` se usan tokens: `color: 'success.main'`, `bgcolor: \`${color}.main\``, `color: 'text.disabled'`.
- Chips con `color={info.color}` desde `domainCodes`.
- En las gráficas (reciben color CSS): `useTheme()` → `theme.palette.success.main`; la dona arma su paleta con `themeChartColors(theme.palette)`.
- Semántica fija: ingreso / «me deben» → `success`; gasto / «yo debo» → `error`; avisos → `warning`; acción principal → `primary`.

### 5.8 Tres estados de carga

| Estado | Cómo se ve |
|--------|-----------|
| Cargando | `Skeleton` en `StatCard`, `DebtInfoCard`, `PlanInfoCard`, `SummaryListCard`; `CircularProgress` en `DataTable` y `ChartCard` |
| Error | `ErrorAlert` (con «Reintentar» = `reload`; 403 en `warning` sin «Reintentar») |
| Datos / vacío | El contenido o un `EmptyState` con acción («Aún no tienes deudas registradas» + «Nueva deuda») |

---

## 6. Guion de la demo del martes

### 6.0 Antes de empezar (5 minutos antes)

1. **Backend recién reiniciado** (H2 en memoria, perfil `dev`): así quedan los datos de `data.sql` y desaparecen los planes de prueba 3 y 4 archivados. Lo haces tú: los agentes no lo inician ni lo detienen.
2. `npm run dev` en el frontend → `http://localhost:5173`.
3. Dos ventanas: una normal (Laura) y una de incógnito (Mateo), para no cerrar y abrir sesión tantas veces.
4. DevTools abierto en la pestaña **Red** (Network), para mostrar qué peticiones salen.
5. **Orden recomendado:** Inicio → Reportes → Deudas → Planes de ahorro → `sin.permisos` → token vencido. Reportes va **antes** de Planes porque los aportes de la demo de planes cambian la gráfica de ahorro (R4) de diciembre.

### 6.1 Inicio (Laura) — C-15

**Hacer:** iniciar sesión con `laura.perez@icesi.edu.co` / `password123` → llega a `/`.

**Se verá:** «Inicio», subtítulo **«Resumen de diciembre de 2026»**, tres indicadores en «$ 0» (ingresos verde, gastos rojo, balance neutro), «Presupuestos del mes»: «No tienes presupuestos para este mes.», «Deudas por vencer»: «Carlos Ruiz», «Yo debo», «Vence el 15 de oct de 2026», chip **«Vencida»**, «$ 50.000».

**Decir:** «Inicio hace **una sola petición**, `GET /reports/monthly-summary`, con `useFetch`. El mes lo decide el backend: siempre es el mes en curso en Bogotá, y hoy es diciembre. Los datos semilla de Laura son de septiembre y octubre, por eso los totales salen en cero; no es un error, es lo que responde el backend. El subtítulo sale de `summary.month`, no del reloj del navegador. Para ver octubre está Reportes. La deuda de Carlos Ruiz aparece porque está vencida: comparo `dueDate` con `todayInBogota()`, solo para el chip.»

Clic en Carlos Ruiz → `/debts/1` (callback `onSelect` → `navigate`). Volver.

### 6.2 Reportes en octubre de 2026

**Hacer:** «Ver reportes» → en el selector elegir **Mes = Octubre**, Año = 2026 (con la pestaña Red visible).

**Se verá:**
- En Red, **una sola** petición nueva: `expenses-by-category?month=10&year=2026`.
- Dona «Gastos por categoría · octubre de 2026», «Total de gastos: $ 134.000»; tooltip «$ 99.000 (73,88 %)» (Gimnasio y Deporte) y «$ 35.000 (26,12 %)» (Alimentación).
- Barras «Ingresos vs. gastos 2026»: rojas en sep ($ 10.000) y oct ($ 134.000); tooltip de octubre «oct · Balance: -$ 134.000».
- Línea «Evolución del ahorro»: $ 0 hasta septiembre y $ 200.000 desde octubre; tooltip de diciembre «$ 200.000 (aporte del mes: $ 0)».

**Decir:** «El mes y el año viven en `useState` con valor inicial perezoso. Cada gráfica tiene su `useFetch`: la dona depende de `[month, year]` y las otras dos solo de `[year]`. Por eso al cambiar el mes sale una sola petición. Los porcentajes y el balance vienen del backend; yo solo los formateo. Los colores salen del tema con `useTheme()`.»

**Hacer:** cambiar Año a **2025** → en Red salen **tres** peticiones; las tres tarjetas muestran su estado vacío («No hay movimientos en 2025.», «Aún no tienes aportes a planes de ahorro en 2025.»). Volver a 2026.

### 6.3 Deudas (Laura)

**Hacer:** menú «Deudas».

**Se verá:** «Total que debo» «$ 50.000», «Total que me deben» «$ 0», «Por vencer» con Carlos Ruiz en vencidas; tabla con una fila (Carlos Ruiz, «Yo debo», «$ 80.000», «Pendiente»).

**Decir:** «Dos `useFetch` independientes: resumen y listado. Los filtros no llaman al API: `applyFilters` es un dato derivado.» Cambiar el filtro Tipo a «Me deben» → «No hay deudas con estos filtros.» sin peticiones nuevas en Red. Volver a «Todas».

**Hacer:** «Nueva deuda» → guardar vacío → errores bajo los campos **sin petición** (validación del cliente). Luego crear «Ana Gómez», «Me deben», 100000, vencimiento en 10 días → «Deuda creada.»; el resumen y la tabla se recargan.

**Decir:** «El diálogo se monta solo mientras está abierto, por la regla `set-state-in-effect`. El POST va en el manejador `save`, con `try/catch`; el body tiene exactamente los campos del DTO.»

**Hacer:** clic en Ana Gómez → detalle: total $ 100.000, abonado $ 0, pendiente $ 100.000 → «Registrar abono» 40000 hoy → pendiente «$ 60.000» → «Eliminar» la deuda → confirmar → **409** «No se puede eliminar una deuda que tiene abonos.».

**Decir:** «El backend calcula el pendiente y responde 409 si hay abonos; yo muestro su `detail` tal cual. Después de cada abono recargo deuda y saldo porque el estado puede cambiar.»

(Opcional) con Mateo en incógnito, abrir `http://localhost:5173/debts/1` → «No encontramos este recurso» + «Volver a deudas». «El backend responde 404 y no 403 para no revelar que la deuda existe.»

> Ana Gómez quedará creada. Si vuelves a Inicio, aparecerá en «Deudas por vencer» (vence en 10 días). El reinicio del backend la borra.

### 6.4 Planes de ahorro con Laura y Mateo

**Laura:**
1. Menú «Planes de ahorro» → fila «Viaje Brasil 2027» («Compartido», «Activo»), botones «Invitaciones» y «Nuevo plan».
2. Clic en la fila → detalle del plan semilla: meta «$ 2.500.000», acumulado «$ 350.000», «14 %», participantes Laura (Propietario) y Mateo, aportes del más reciente al más antiguo. (El aporte mensual sugerido puede variar respecto al domingo porque cambió el mes.) **No modificar este plan.**
3. Volver → «Nuevo plan» → «Demo sustentación», meta 100000, fecha en dos meses, «Compartido» → «Plan creado.» y navega al detalle: 0 %, Laura como única participante, «Aún no hay aportes».
4. «Invitar» con `nadie@icesi.edu.co` → `Alert` «No encontramos una persona registrada con ese correo.» y el diálogo sigue abierto (C-07).
5. Corregir a `mateo.rios@icesi.edu.co` → «Invitación enviada.»; Mateo aparece «Invitado».

**Decir:** «Para saber si soy la propietaria comparo `ownerName` con el `name` del JWT, porque el API no manda un id comparable (C-01). Es comodidad visual: si alguien que no es propietario llama al API, el backend responde 403.»

**Mateo (ventana de incógnito):**
6. Iniciar sesión con `mateo.rios@icesi.edu.co` → «Planes de ahorro» → botón **«Invitaciones (1)»**; el plan nuevo todavía no está en su listado.
7. «Invitaciones (1)» → fila «Demo sustentación · Laura Pérez» → «Aceptar» → «Te uniste al plan Demo sustentación.» y navega al detalle. No ve «Invitar», «Cerrar», «Archivar», «Editar» ni «Eliminar»; sí «Aportar» y «Salir del plan».
8. «Aportar» → selector con «Cuenta Ahorros Bancolombia (Cuenta Bancaria)», fecha de hoy → monto 60000 → «Aporte registrado.»: acumulado «$ 60.000», **«60 %»**, su fila tiene «Retirar».

**Decir:** «Las cuentas se piden al abrir el diálogo y se filtran las activas en el render. Después de aportar recargo aportes, mis aportes y el progreso con el callback `onChanged`. Mis aportes salen de `?mine=true`: el backend filtra con el token.»

**Laura otra vez:**
9. Recargar el detalle de «Demo sustentación» → mismo «60 %»; el aporte de Mateo **sin** «Retirar».
10. (Opcional) Laura aporta 50000 → «110 %», barra llena, falta «$ 0»; el plan sigue «Activo» y aparece **«Cerrar plan»** (C-09).

### 6.5 `sin.permisos` → `/forbidden`

**Hacer:** cerrar sesión → entrar con `sin.permisos@icesi.edu.co` → llega a `/profile` con el aviso «Tu cuenta aún no tiene permisos asignados.»; en el menú solo «Perfil». Escribir a mano `http://localhost:5173/debts` → **`/forbidden`**. Lo mismo con `/reports` y `/savings-plans`.

**Decir:** «Las rutas cuelgan de un `ProtectedRoute` con `permissions`: la guarda exterior exige sesión y la interior el permiso; si falta, `<Navigate to="/forbidden" replace />`. El menú declara el mismo permiso que la ruta. Y aunque alguien llame al API, el backend responde 403: la UI oculta, el backend decide.»

### 6.6 El token vencido

**Hacer:** con Laura en `/reports`, DevTools → Application (Aplicación) → Local Storage → `http://localhost:5173` → borrar la clave **`token`**. **No recargar la página.** Cambiar el año en el selector (o ir a «Deudas» desde el menú).

**Se verá:** la app recarga en `/login?expired=1` con el aviso «Tu sesión expiró. Inicia sesión de nuevo.».

**Decir:** «El interceptor de request solo pone el `Bearer` si `readSession()` no es `null`; sin token no lo envía, el backend responde 401 y el interceptor de response borra el token y hace `window.location.href = BASE_URL + 'login?expired=1'`. Ninguna página maneja el 401. El login lee `expired` con `useSearchParams`. Lo mismo pasa cuando el `exp` del JWT ya venció: `readSession` compara `exp * 1000` con `Date.now()`.»

> Si recargas la página después de borrar el token, `ProtectedRoute` te manda a `/login` **sin** el aviso (la sesión ya no existe al arrancar). Por eso: borrar y luego hacer una acción.

---

## 7. Checklist antes de sustentar

### 7.1 Entorno

- [ ] **Reiniciar el backend** (perfil `dev`, H2 en memoria). Quedaron archivados los planes de prueba 3 («Demo agente») y 4 («Demo agente 2») en el listado de Laura y el API no deja borrarlos (409). El reinicio vuelve a `data.sql`.
- [ ] Volver a reiniciarlo **después** de ensayar la demo (el ensayo crea deudas, planes y aportes).
- [ ] `npm run dev` en `finanzas-front-savings` (rama `feature/front-savings-plans`), `.env` con `VITE_API_URL=http://localhost:8080/finanzas-personales/rest`.
- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde. El aviso de Vite «chunk > 500 kB» es preexistente y no es un error.

### 7.2 Recorridos en navegador pendientes (⏳ en los cuatro features)

Ningún feature tuyo se ha probado en el navegador: lint, build y contrato con `curl` sí. Hazlos antes del martes; son los pasos de §12 de cada plan.

**`data-display`** (`.claude/plan/data-display.md` §12, en `/data-display-demo`, con Laura):
1. Montos «$ 1.234.568», «$ 0», «US$ 1.234,50». 2. `MoneyText` verde/rojo. 3. Fechas «28 de nov de 2026». 4. «Hoy» con el instante fijo. 5. Chips de códigos (y `X` desconocido). 6. Encabezados y «Volver». 7. 375 px. 8. `StatCard` + «Simular carga». 9. Gráfica con datos / cargando / vacío. 10. «Simular error» + «Reintentar». 11. `useFetch`: cambiar mes, «Recargar». 12. «Fallar» + «Reintentar». 13. Cambiar de mes dos veces rápido. 14. Lint y build.

**`debts`** (`.claude/plan/debts.md` §12, 21 pasos):
1–3 resumen, tabla y filtros (Laura). 4–5 errores al crear (vacío; `0.001`; fechas invertidas). 6 crear «Ana Gómez». 7 detalle. 8–12 abonos (40000; 60000.01 → error de sobrepago; calendario; 60000 → «Cerrada»; editar a 50000 → «Pendiente»). 13–14 errores al editar la deuda. 15 eliminar → 409. 16 eliminar abonos y la deuda. 17 deuda 1 (80.000 / 30.000 / 50.000). 18 Mateo en `/debts/1` → 404. 19 `sin.permisos` → `/forbidden`. 20 token borrado → `/login?expired=1`. 21 revisar `canWrite`.

**`dashboard-reports`** (`.claude/plan/dashboard-reports.md` §12, 20 pasos):
1–3 Inicio de Laura y enlaces. 4 «Slow 3G» → `Skeleton`. 5 backend caído → `ErrorAlert` + «Reintentar». 6 (opcional) datos en Inicio con `POST /transactions` y `POST /budgets` desde Swagger, **y borrarlos al final** (la fecha debe ser hoy en Bogotá). 7–9 Reportes, octubre y septiembre. 10–11 tooltips de barras y línea. 12 año 2025 (tres peticiones). 13 errores independientes por gráfica. 14 salir y volver (arranca en el mes en curso). 15–16 Mateo. 17 ADMIN (todo vacío). 18 `sin.permisos`. 19 token borrado. 20 375 px.

**`savings-plans`** (`.claude/plan/savings-plans.md` §12, 31 pasos):
- A (1–14): la demo de §6.4 completa, incluidos los errores de invitar (`nadie@…` y repetir a Mateo → 409) y aportar 0.
- B (15–22): retirar aporte; aportar 40000 y «Cerrar plan»; eliminar → 409; archivar; «Demo 2» retirar a Mateo; Mateo en «Demo 2» → 404; «Demo 3» salir del plan; reinvitar y rechazar.
- C (23–26): editar a individual → error; editar meta; meta individual; crear y eliminar «Demo 4».
- D (27–31): ADMIN sin planes; `sin.permisos` → `/forbidden`; «Slow 3G» y backend caído; token borrado al aportar; 375 px.
- **Nunca** modificar el plan semilla 1 ni las cuentas 1–4. Reiniciar el backend al terminar.

Después de cada recorrido: marcar la tarea final (T08 de `data-display`, T11 de `debts`, T10 de `dashboard-reports`, T16 de `savings-plans`) y pasar spec, plan y tareas a `Implementado`.

### 7.3 Decisiones «Decidido por el agente — revisar» que conviene leer

- `.claude/specs/dashboard-reports.md` §10: C-01 a C-18 (19 marcas). Las más preguntables: **C-15** (Inicio siempre el mes en curso), C-07 (balance en el tooltip), C-09 (vacío si todo es 0), C-13 (`BUDGET_ALERT_LEVELS`), C-18 (periodo en `useState`).
- `.claude/specs/savings-plans.md` §10: C-01 a C-18 (19 marcas). Las más preguntables: **C-01** (propietario por nombre), **C-02** (`?mine=true`), C-07 (404 de invitar), C-09 (cerrar solo con meta), C-12 (`accountService.getAll()`).
- Las de `data-display` (C-01–C-07) y `debts` (C-01–C-06) las decidiste tú.

### 7.4 Avisos a Juan José (Persona B)

- [ ] **`BUDGET_ALERT_LEVELS`** (`constants/domainCodes.js`): que la pantalla de `budgets` lo reutilice (`OK` «En rango» `success`, `NEAR` «Cerca del tope» `warning`, `EXCEEDED` «Excedido» `error`), para que Inicio y Presupuestos digan lo mismo.
- [ ] **`formatPercent`** (`utils/format.js`): mismo motivo.
- [ ] **`accountService.getAll()`**: lo agregaste tú (C-12) para el selector de aportes; B debe **conservarlo** al implementar el resto del servicio.

### 7.5 Pendientes de `data-display` T08

- [ ] Hacer el recorrido de `/data-display-demo` (§7.2) y luego **borrar** la página temporal: la carpeta `src/pages/data-display-demo/`, el `import DataDisplayDemoPage` y la ruta `{ path: 'data-display-demo', … }` de `router.jsx` (están marcados `TEMPORAL (data-display): se borra en data-display T08`). La entrega no puede tener datos simulados.
- [ ] Lint y build después de borrar; actualizar la fila de `data-display` en `AGENTS.md`.
- [ ] Hablar con Jhostin de C-06 (`useFetch` usa `useRef`, `useCallback` y `AbortController`, fuera de S14–S16; se dejó igual).

### 7.6 Estado de las ramas (no se ha hecho `push`)

```
feature/front-data-display ─┐
feature/front-ui-kit (B) ───┴─► feature/front-debts ─► feature/front-dashboard-reports ─► feature/front-savings-plans
                                                                                           (contiene todo)
```

- `feature/front-savings-plans` contiene `data-display`, el ui-kit, `debts`, `dashboard-reports` y `savings-plans` (comprobado con `git merge-base --is-ancestor`).
- La corrección del 404 en los diálogos de deudas (`569101b fix(debts): reload after not found when saving debts and payments`) está **solo** en `feature/front-savings-plans`, no en `feature/front-debts`.
- Nada se ha subido (`git push`), ni hay PR. Las PR van hacia `dev`, revisadas por otro integrante (lo haces tú, no los agentes). Recuerda el requisito del curso: commits de los tres integrantes.

---

## 8. Banco de preguntas de sustentación

Las marcadas con ⭐ son las más probables.

### 8.1 React y JSX (S14)

**1. ⭐ ¿Qué es un componente y cómo se escribe en este proyecto?**
Una función que devuelve JSX, en `PascalCase`, con `export default` y en un `.jsx`. Ejemplo: `export default function StatCard({ label, value, icon: Icon, color = 'primary', loading = false })`.

**2. ⭐ ¿Qué son las props y cómo se comunica un hijo con su padre?**
Las props van de padre a hijo y son de solo lectura (`<PlanProgressCard progress={…} loading={…} />`). El hijo avisa al padre llamando un callback que recibió: `onSaved`, `onChanged`, `onSelect`. Ejemplo: `DebtPaymentsSection` llama `onChanged()` y la página hace `reloadAll()`.

**3. ⭐ ¿Por qué `key={debt.debtId}` y no el índice?**
La `key` le dice a React qué elemento es cuál entre renders. Si la lista cambia de orden o se borra un elemento, con el índice React reutilizaría el elemento equivocado. El id es estable.

**4. ¿Por qué escribes `{createOpen ? <Dialog /> : null}` y no un `if`?**
Dentro de JSX `{}` solo admite expresiones; `if` es una sentencia. Se usa ternario a `null` (y la convención prohíbe `{count && …}` con números, `no-leaked-conditional-rendering`).

**5. ¿Qué hace `icon: Icon` en `StatCard`?**
Desestructura la prop `icon` y la renombra a `Icon`, porque en JSX un componente debe empezar con mayúscula: `<Icon />` es un componente; `<icon />` sería una etiqueta HTML.

**6. ¿Qué diferencia hay entre `variant` y `component` en `Typography`?**
`variant` es cómo se ve (tamaño y peso); `component` es la etiqueta HTML real. En `PageHeader`: `variant="h4" component="h1"`, para tener un solo `h1` por página.

**7. ¿Qué es una copia superficial y dónde la usas?**
El spread copia el primer nivel. `{ ...filters, [name]: value }` en `DebtFilters` crea un objeto nuevo con una clave cambiada; `[...rows].sort(byNewest)` ordena una copia.

### 8.2 Hooks (S15)

**8. ⭐ ¿Cómo funciona `useFetch` por dentro?**
Tiene un `useEffect` cuya dependencia es una llave (`JSON.stringify(deps)` + contador de recargas). El efecto define una función async adentro, pide los datos y guarda la respuesta con su llave; la limpieza aborta la petición anterior con `AbortController`. `loading` se deriva comparando la llave guardada con la actual. Devuelve `data`, `loading`, `error` y `reload`.

**9. ⭐ ¿Por qué la función del `useEffect` no es `async`?**
Porque el efecto debe devolver nada o una función de limpieza, y una función `async` devuelve una promesa. Por eso en `useFetch` se escribe `(async () => { … })();` dentro del efecto.

**10. ⭐ ¿Qué es un dato derivado y por qué no usas `useEffect` para calcularlo?**
Es un valor que sale de props o estado (`applyFilters(debts, filters)`, `invitationCount`, `progressList`). Se calcula en el render. Con un efecto habría un render de más y un instante con el valor viejo (S15: «no todo necesita un efecto»).

**11. ⭐ ¿Qué son las reglas de los hooks y dónde se notan en tu código?**
Solo en el nivel superior (nunca en `if`, bucles ni funciones anidadas) y solo en componentes u otros hooks. En `SavingsPlanDetailPage` todos los hooks van antes del `return <PlanNotFound />`, y en las tres gráficas `useTheme()` va antes del `if (error)`.

**12. ¿Qué es el valor inicial perezoso?**
`useState(() => currentMonthInBogota().month)` en `ReportsPage`: la función corre solo en el primer render. `AuthProvider` hace lo mismo con `useState(readSession)`.

**13. ¿Por qué `setValues((prev) => ({ ...prev, [name]: nextValue }))` en `useForm`?**
Porque el nuevo valor depende del anterior y el estado es una «foto» del render: la forma funcional recibe siempre el valor más reciente. Además crea un objeto nuevo (no muta).

**14. ¿Por qué `[...rows].sort(...)` y no `rows.sort(...)`?**
`sort` muta el arreglo. `data` es estado de `useFetch`: mutarlo está prohibido (S14/S15). Se ordena una copia.

**15. ¿Qué es un custom hook y por qué `useFetch` lo es?**
Una función `use…` que llama a otros hooks, con una sola tarea, en `src/hooks/`. `useFetch` llama a `useState`, `useRef`, `useEffect` y `useCallback`. Cada llamada tiene su propio estado: por eso `ReportsPage` tiene tres cargas independientes.

**16. ¿Por qué ves dos GET iguales en la pestaña Red al abrir una página?**
Por `<StrictMode>` en `main.jsx`: en desarrollo React monta, limpia y vuelve a montar los efectos. El GET doble es normal y la limpieza aborta el primero. Los POST no se duplican porque van en manejadores, no en efectos.

**17. ¿Para qué sirven `useRef` y `useCallback` en `useFetch`?**
`useRef` guarda la función `fetcher` más reciente sin volver a disparar el efecto (la flecha `() => …` es nueva en cada render). `useCallback` hace que `reload` sea siempre la misma función. La versión de clase sería `useState` + `useEffect` con una bandera `ignore`.

### 8.3 Router (S15)

**18. ⭐ ¿Por qué `react-router` y no `react-router-dom`?**
Desde la versión 7 todo está en `react-router`; la guía del profesor y la rúbrica prohíben `react-router-dom`. `RouterProvider` se importa de `react-router/dom` (`main.jsx`).

**19. ⭐ ¿Cómo está armado `router.jsx`?**
`createBrowserRouter([...])` fuera de los componentes (modo Data). Rutas públicas bajo `AuthLayout`; privadas bajo `{ element: <ProtectedRoute />, children }` → `AppLayout` → guardas con `permissions` o `roles`. `{ index: true, Component: DashboardPage }` es `/`; `debts/:debtId` y `savings-plans/:planId` son dinámicas; `{ path: '*', Component: NotFoundPage }` es el 404.

**20. ¿Por qué `invitations` va antes de `:planId`?**
Para que `/savings-plans/invitations` no se interprete como un plan con id «invitations». Es el orden en que se declaran las hijas en `router.jsx`.

**21. ¿Qué devuelve `useParams` y qué haces con eso?**
Un objeto con texto: `{ debtId: "1" }`. Se manda tal cual a la URL del servicio (`/debts/1`) y va en las dependencias de `useFetch`, así cambiar de deuda vuelve a pedir los datos.

**22. ¿Cuándo usas `Link` y cuándo `useNavigate`?**
`Link` para enlaces que la persona pulsa (`PageHeader` «Volver», «Ver reportes»). `useNavigate` para navegar desde código después de una acción: tras crear un plan, aceptar una invitación o eliminar una deuda.

**23. ¿Qué hace `<Outlet />`?**
Es el hueco donde el padre pinta la ruta hija. `AppLayout` pinta barra y menú y el `Outlet` la página; `ProtectedRoute` devuelve `<Outlet />` cuando deja pasar.

### 8.4 Axios y JWT (S16)

**24. ⭐ ¿Dónde se pone el token y por qué no en cada servicio?**
En el interceptor de request de `api/axiosClient.js`: `config.headers.Authorization = \`Bearer ${getToken()}\`` si `readSession() !== null`. Así ningún servicio ni componente repite el token ni la URL (S16: una instancia central).

**25. ⭐ ¿Qué pasa cuando el backend responde 401?**
El interceptor de response, salvo en el login, hace `clearToken()` y `window.location.href = \`${import.meta.env.BASE_URL}login?expired=1\``. `LoginPage` lee `expired` con `useSearchParams` y muestra «Tu sesión expiró. Inicia sesión de nuevo.».

**26. ¿Por qué los servicios no tienen `try/catch`?**
Porque el error debe subir a quien sabe mostrarlo: `useFetch` (carga → `ErrorAlert`) o el manejador de la acción (diálogo → `Alert` o notificación). Cada función solo hace `const res = await api.x(...); return res.data;`.

**27. ¿Qué ventaja tiene Axios frente a `fetch`?**
`res.data` ya viene convertido de JSON y la promesa se rechaza con 4xx/5xx, así el `catch` recibe el error con `error.response.status` y `error.response.data` (el `ProblemDetail`).

**28. ⭐ ¿Qué es un `ProblemDetail` y quién lo lee?**
El formato de error del backend (RFC 9457): `{ type, title, status, detail, instance, errors? }`. Solo `utils/apiError.js` lo lee: `getErrorMessage` devuelve `detail` o un mensaje por estado; `getFieldErrors` devuelve `errors` (campo → mensaje).

**29. ¿Qué contiene el JWT y cómo se lee en el frontend?**
`sub` (correo), `accountId`, `name`, `authorities` (roles con `ROLE_` y permisos), `iat`, `exp`. `readSession()` usa `jwtDecode` y descarta el token si `exp * 1000 <= Date.now()` (`exp` está en segundos). Decodificar no es verificar: la firma la valida el servidor.

**30. ¿Cómo arma Axios los query params?**
Con `{ params }`: `api.get('/reports/expenses-by-category', { params: { month, year } })` → `?month=10&year=2026`. Nunca se concatenan a mano.

### 8.5 Guardas y permisos (S16)

**31. ⭐ ¿Cómo funciona `ProtectedRoute`?**
Lee `user` e `isAuthenticated` con `useAuth()`. Sin sesión → `<Navigate to="/login" replace />`. Si le pasan `roles` (basta uno) o `permissions` (todos) y faltan → `<Navigate to="/forbidden" replace />`. Si no → `<Outlet />`. Se anida: la exterior exige sesión y las interiores permiso.

**32. ⭐ ¿Qué diferencia hay entre proteger la ruta y ocultar un botón?**
La ruta impide entrar a la página. Ocultar un botón (`canWrite`, `isOwner`) es comodidad. La seguridad real es del backend, que responde 403; el frontend muestra ese 403 como `warning`.

**33. ¿Qué pasa con `sin.permisos`?**
Inicia sesión y va a `/profile` (la ruta de inicio sin `FINANCE_READ`) con «Tu cuenta aún no tiene permisos asignados.». El menú solo muestra «Perfil». Si escribe `/debts` o `/savings-plans` → `/forbidden`. El API le responde 403.

**34. ¿Por qué Mateo recibe 404 y no 403 al abrir `/debts/1`?**
Para no confirmar que esa deuda existe. Para él es como si no existiera. La página muestra `DebtNotFound`.

### 8.6 Context (S16)

**35. ⭐ ¿Qué guardas en Context y por qué no más?**
Solo la sesión (`AuthProvider`) y las notificaciones (`NotificationProvider`). Cambiar `value` re-renderiza a todos los consumidores; los datos del servidor son de cada pantalla y su fuente de verdad es el backend, por eso viven en `useFetch`. Sin Redux ni Zustand.

**36. ¿Cómo está hecho el contexto de sesión?**
`AuthContext.js` con `createContext(null)` (en un `.js` aparte por `react-refresh/only-export-components`), `AuthProvider.jsx` con `useState(readSession)`, `login`/`logout` con `useCallback` y el `value` con `useMemo`; `<AuthContext value={value}>` (React 19). Se lee con `useAuth()`, que usa `use(AuthContext)` (equivalente a `useContext`) y lanza un error si no hay Provider.

**37. ¿Por qué la moneda no está en un Context?**
Por C-01 de `data-display`: la arquitectura solo permite dos contextos globales. La moneda la pasa la página y por defecto es `COP`.

### 8.7 ESLint

**38. ⭐ ¿Qué reglas de ESLint te obligaron a cambiar el diseño del código?**
`complexity ≤ 10` (dividir en componentes del mismo archivo), `max-lines-per-function ≤ 120`, `max-lines ≤ 250`, `react-hooks/set-state-in-effect` (diálogos montados solo abiertos), `react-hooks/exhaustive-deps` como error, `eqeqeq`, `curly`, `no-nested-ternary`, `no-console`, `no-alert` y el preset `strict` de `@eslint-react`. `npm run lint` corre con `--max-warnings 0`.

**39. ¿Usaste `eslint-disable` en algún lado?**
No. No se bajan reglas ni se desactivan. Cuando una regla molestaba, se cambió el código (por ejemplo, la tabla `ACTIONS` en `PlanActions` para no pasar de complejidad 10).

**40. ¿Por qué no defines componentes dentro de otros?**
Porque se recrearían en cada render: React vería un tipo de componente nuevo, lo desmontaría y montaría otra vez y perdería su estado. Por eso `DebtNotFound`, `PaymentsBody` o `ChartCardBody` están al nivel del módulo.

### 8.8 Diseño

**41. ⭐ ¿De dónde salen los colores?**
De `theme/theme.js`, la única fuente. En `sx` se usan tokens (`'success.main'`); los `Chip` reciben `color` de `domainCodes`; las gráficas reciben `theme.palette.success.main` con `useTheme()`. No hay hex fuera del tema.

**42. ¿Qué es un `Skeleton` y por qué lo usas?**
Una silueta gris animada del contenido. Mantiene el tamaño de la tarjeta mientras carga, así la página no «salta» cuando llegan los datos.

**43. ¿Cómo cumples «todo botón tiene una acción» y el feedback?**
Ningún botón es decorativo: «Nueva deuda» no se agregó hasta tener su diálogo. Los botones de envío usan `loading`, los campos se deshabilitan mientras se envía, las acciones destructivas pasan por `ConfirmDialog` y los `IconButton` tienen `Tooltip` y `aria-label`.

**44. ¿Cómo es responsive?**
Con los breakpoints de MUI: `flexDirection: { xs: 'column', sm: 'row' }` en `PageHeader`, grillas `gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }` y `flexWrap` en las acciones del plan.

### 8.9 `data-display`

**45. ⭐ ¿Por qué `formatDate` arma la fecha en UTC?**
Porque `new Date('2026-11-28')` es medianoche UTC, que en Colombia es el 27 a las 19:00. Armándola y formateándola en UTC, el día nunca se corre.

**46. ¿Por qué `todayInBogota()` y no `new Date().toISOString().slice(0, 10)`?**
`toISOString` da la fecha UTC: a las 9 p. m. en Colombia ya sería el día siguiente y el backend rechazaría un movimiento «futuro». `Intl` con `timeZone: 'America/Bogota'` da la fecha de Colombia.

**47. ¿Por qué el color del monto sale del tipo y no del signo?**
El backend manda montos siempre positivos; lo que dice si es ingreso o gasto es el tipo (`I`/`G`/`A`/`D`).

**48. ¿Qué pasa si el backend agrega un código nuevo?**
`getCodeInfo` lo muestra tal cual en gris y nada se rompe. Luego se agrega a `domainCodes.js` y a `conventions.md` en el mismo commit.

### 8.10 `debts`

**49. ⭐ ¿Por qué el frontend no calcula el pendiente?**
El backend es la fuente de verdad: bloquea la deuda, valida sobrepagos concurrentes y cierra o reabre la deuda. Si el frontend calculara, podría mostrar algo distinto a lo guardado.

**50. ⭐ ¿Por qué los filtros no llaman al API?**
`GET /debts` no acepta filtros y ya trajo todo. `applyFilters` filtra el arreglo en cada render (dato derivado, C-06).

**51. ¿Qué es `formPayment` con tres valores?**
`undefined` = diálogo cerrado; `null` = registrar; un abono = editar. Un solo estado cubre las tres situaciones.

**52. ¿Por qué `Number(values.totalAmount)` al enviar?**
Un `TextField type="number"` entrega texto (`"100000"`) y el DTO espera un número.

### 8.11 `dashboard-reports`

**53. ⭐ ¿Por qué Inicio sale en $ 0 si Laura tiene gastos?**
R1 siempre es el mes en curso (diciembre el martes) y los gastos semilla son de septiembre y octubre. No calculo el resumen en el cliente (el backend es la fuente de verdad) ni invento endpoints (C-15). Para otros meses está Reportes.

**54. ⭐ ¿Cómo sabe la página qué volver a pedir al cambiar el mes?**
Por las dependencias de `useFetch`: R2 depende de `[month, year]`; R3 y R4 solo de `[year]`. Cambiar el mes solo cambia la llave de R2.

**55. ¿Por qué tres `useFetch` y no uno?**
Para que cada gráfica cargue y falle por separado: si falla una, las otras se ven, y su «Reintentar» solo recarga esa.

**56. ¿Cómo pusiste el balance en el tooltip de las barras?**
El `valueFormatter` del eje x recibe `context.location`; si es `'tooltip'` devuelvo `tooltipTitle(months, month)` («oct · Balance: -$ 134.000», con el `balance` del backend); en las marcas del eje, solo `shortMonth(month)`.

**57. ¿Por qué `Math.min(percentage, 100)` en las barras de progreso?**
`LinearProgress` va de 0 a 100. Si va en 125 %, la barra se llena y el texto muestra «125 %». No cambia el dato, solo cómo se dibuja.

### 8.12 `savings-plans`

**58. ⭐ ¿Por qué comparas `ownerName` con el nombre del usuario?**
El backend no manda ningún id del propietario comparable con el `accountId` del JWT: `SavingsPlanResponse` solo trae `ownerName`, y los `participantId` son ids de la membresía. Es comodidad visual; el backend valida con el token y responde 403. Riesgo: homónimos. Mejora propuesta: que el backend agregue `ownerId` o `isOwner` (C-01).

**59. ⭐ ¿Por qué `?mine=true` para saber cuáles aportes puedo retirar?**
Porque el backend filtra con el token y no se equivoca con homónimos. Cuesta una petición más; si falla, simplemente no aparece «Retirar» (C-02).

**60. ¿Por qué el 404 de invitar no cierra el diálogo?**
En ese endpoint el 404 significa casi siempre «correo no registrado». Se muestra «No encontramos una persona registrada con ese correo.» y se conserva lo escrito (C-07).

**61. ¿Por qué retirar no borra?**
Para conservar el historial: el aporte queda «Retirado» (gris) y deja de sumar. Retirar a un participante no retira sus aportes.

**62. ¿Por qué no se puede eliminar el plan semilla?**
Tiene aportes y más participantes que la propietaria: el backend responde 409 y se muestra su `detail`. Lo correcto es archivarlo.

**63. ¿Por qué «Cerrar plan» solo aparece con la meta alcanzada?**
Porque el backend rechaza cerrar si la meta no se alcanzó («La meta todavía no se ha alcanzado.»). No se ofrece una acción que va a fallar (C-09). Alcanzar la meta no cierra el plan solo.

**64. ¿Cómo evitas un `if` por cada confirmación en `PlanActions`?**
Con la tabla `ACTIONS`: `pending` guarda la clave y un solo `ConfirmDialog` lee de `ACTIONS[pending]` el título, el mensaje y la función `run`. Así se cumple `complexity ≤ 10`.

---

## 9. Glosario

| Término | Definición corta |
|---------|------------------|
| **SPA** | Aplicación de una sola página: el navegador carga una vez y React cambia la vista sin recargar. |
| **Componente** | Función que devuelve JSX; describe una parte de la pantalla. |
| **JSX** | Sintaxis parecida a HTML dentro de JavaScript; dentro de `{}` solo van expresiones. |
| **Props** | Datos que el padre pasa al hijo; son de solo lectura. |
| **Callback** | Función que el padre pasa al hijo para que este le avise (`onSaved`, `onChanged`). |
| **Estado** | Datos que un componente recuerda entre renders (`useState`); cambiarlo provoca un nuevo render. |
| **Render** | Cuando React llama al componente para saber qué pintar. Trigger → render → commit. |
| **Estado levantado** | Guardar el estado en el padre y pasarlo al hijo con un callback para cambiarlo (`PeriodSelector`). |
| **Dato derivado** | Valor calculado en el render a partir de props o estado; no se guarda en otro estado ni se calcula en un efecto. |
| **Efecto (`useEffect`)** | Código que sincroniza con el exterior después de pintar (pedir datos). Tiene *setup* y *cleanup*. |
| **Dependencias** | El arreglo del efecto (o de `useFetch`): cuando cambia un valor, el efecto vuelve a correr. |
| **Cleanup / limpieza** | Función que devuelve el efecto para deshacer lo anterior (abortar una petición, `clearTimeout`). |
| **Custom hook** | Función `use…` que llama a otros hooks y encapsula una tarea (`useFetch`, `useForm`). |
| **Reglas de los hooks** | Solo en el nivel superior y en componentes u otros hooks; siempre en el mismo orden. |
| **Valor inicial perezoso** | `useState(() => calcular())`: la función corre solo en el primer render. |
| **`AbortController`** | Objeto del navegador para cancelar una operación; `useFetch` lo usa para descartar respuestas viejas. |
| **StrictMode** | Modo de desarrollo de React que monta, limpia y vuelve a montar para detectar errores. |
| **Interceptor** | Función de Axios que corre antes de cada petición (request) o después de cada respuesta (response). |
| **JWT** | Token firmado con los datos de la sesión (`sub`, `name`, `authorities`, `exp`). El frontend lo decodifica para la UI; el backend verifica la firma. |
| **`exp`** | Momento de vencimiento del JWT, en segundos; se compara con `Date.now()` (milisegundos) multiplicando por 1000. |
| **Bearer** | Esquema del header `Authorization: Bearer <token>`. |
| **ProblemDetail** | Formato estándar de error del backend: `{ type, title, status, detail, instance, errors? }`. |
| **Guarda (wrapper de ruta)** | Componente que deja pasar (`<Outlet />`) o redirige (`<Navigate />`); aquí `ProtectedRoute`. |
| **Context** | Mecanismo de React para compartir un valor sin pasarlo por props en cada nivel (*prop drilling*). |
| **Provider** | Componente que entrega el valor de un Context a todos sus descendientes. |
| **Prop drilling** | Pasar una prop por muchos niveles solo para que llegue abajo. |
| **Modo Data (React Router)** | Rutas definidas con `createBrowserRouter([...])` y `RouterProvider`. |
| **Ruta dinámica** | Ruta con parámetro (`:debtId`, `:planId`), que se lee con `useParams`. |
| **Ruta `index`** | La hija que se pinta en la ruta del padre (`/` → `DashboardPage`). |
| **`Outlet`** | Lugar donde un layout o guarda pinta la ruta hija. |
| **Servicio** | Archivo en `services/` con una función async por endpoint que devuelve `res.data`. |
| **DTO** | Objeto con los campos exactos que espera o devuelve el backend (`DebtRequest`, `PlanContributionRequest`). |
| **`canWrite`** | `hasPermission(user, PERMISSIONS.FINANCE_WRITE)`: decide si se muestran botones de escritura. |
| **`isOwner`** | En planes: `plan.ownerName === user?.name` (C-01). |
| **Código del dominio** | Letra o texto corto del backend (`P`, `accepted`, `NEAR`) que se traduce con `getCodeInfo`. |
| **Token del tema** | Nombre de un color del tema MUI (`success.main`) en lugar de un hex. |
| **`Skeleton`** | Silueta gris animada que ocupa el lugar del contenido mientras carga. |
| **`EmptyState`** | Componente de «no hay datos» con icono, mensaje y acción opcional. |
| **`ErrorAlert`** | Alerta de error de carga con «Reintentar»; un 403 se ve en `warning` y sin reintentar. |
| **Complejidad ciclomática** | Número de caminos posibles de una función; ESLint la limita a 10. |
| **H2 en memoria** | Base de datos del backend en perfil `dev`: se borra al reiniciar y vuelve a `data.sql`. |
| **SDD** | Flujo de trabajo del proyecto: spec → clarify → plan → tasks → implement, en `.claude/`. |

---

## 10. Contradicciones encontradas entre los documentos y el código

Encontradas al escribir esta guía (2026-11-29). Ninguna rompe la app; conviene conocerlas por si preguntan.

| # | Dónde | Qué dice el documento | Qué hace el código | Qué decir |
|---|-------|-----------------------|--------------------|-----------|
| 1 | `src/hooks/useFetch.js` (comentario JSDoc) | «El 401 lo maneja AuthProvider.» | Lo maneja el interceptor de response de `api/axiosClient.js`; `architecture.md` dice que `AuthProvider` **no** participa | El comentario quedó viejo tras `session-simplify`; vale lo de `axiosClient`. |
| 2 | `constants/domainCodes.js` → `DEBT_STATUSES.C` | `conventions.md` y el propio comentario del archivo: «cerrado → `default`» | `C: { label: 'Cerrada', color: 'success' }` (verde) | Una deuda cerrada está saldada (algo bueno); si preguntan, es una diferencia menor de color frente a la convención. |
| 3 | `.claude/explanations/debts.md` §3.4 paso 5 | «404 → notificación `error` y cerrar» | Desde `569101b`, el 404 llama a `onSaved()`: cierra **y recarga** | Vale el código: así lo pide `architecture.md` («notificación `error` y `reload()`»). |
| 4 | `.claude/tasks/savings-plans-report.md` §5 | La corrección del 404 de `debts` está pendiente «en otra rama» | Ya está corregida en `feature/front-savings-plans` (`569101b`), pero **no** en `feature/front-debts` | Al hacer las PR, la de `savings-plans` trae la corrección. |
| 5 | `conventions.md` («Formularios») | Montos con `inputProps={{ min: 0, step: '0.01' }}` | Se usa `slotProps={{ htmlInput: { min: 0, step: '0.01' } }}` | Es la forma de MUI 9; `inputProps` es la antigua. |
| 6 | `professor-s14-s16.md` (S16 Context) | `useContext` dentro de un hook `useAuth()` | `useAuth` y `useNotification` usan `use(AuthContext)` de React 19 | Hacen lo mismo; React 19 recomienda `use`. |
| 7 | `professor-s14-s16.md` (S16 Despliegue) | `base` en `vite.config.js` y `basename` en el router | `vite.config.js` no tiene `base` y el router no tiene `basename`; solo el interceptor usa `BASE_URL` | El despliegue en Tomcat no está configurado; no lo presentes como hecho. |
| 8 | `AGENTS.md` y `architecture.md` | Backend en `../finanzas-personales` | En esta máquina está en `Semana 14/proyecto-curso-backend-compu2-262-g3-codewizards` | Ya registrado en las specs e informes. |
| 9 | `AGENTS.md` (fila `data-display`) | «Tareas: Pendiente», «En implementación» | T01–T07 hechas; solo falta T08 (recorrido y borrar el demo) | Es el estado real: falta T08. |
