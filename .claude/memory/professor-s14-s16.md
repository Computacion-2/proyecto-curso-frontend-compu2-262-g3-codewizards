# Guía del profesor: S14–S16 (React)

> Resumen de la documentación oficial del curso (Docukelo, Icesi), leída el 2026-11-29. Es **obligatoria** para todo código nuevo: los patrones de aquí se usan y se citan al explicar el código en la sustentación.
> Fuentes: <https://docukelo-icesi.onrender.com/docs/category/s14---react>, `.../s15---react-hooks--react-router`, `.../s16---axios-guardas-context-api-y-despliegue`.

## Cómo se combina con `architecture.md` y `conventions.md`

El proyecto ya sigue el curso (Vite, `react-router` en modo Data, Axios con interceptores, `ProtectedRoute`, Context solo para sesión y notificaciones). Donde el proyecto **agrega** algo (MUI, MUI X Charts, ESLint estricto, `useFetch`, `useForm`), se respeta el proyecto. En código nuevo se prefiere siempre la forma más cercana a la clase y, al explicarlo, se nombra el concepto de la semana correspondiente.

## S14: JavaScript y React base

- `const` > `let`, nunca `var`; `===` siempre; `?.`, `??`, spread, destructuring, `map`/`filter`/`reduce`.
- Copias vs referencias: spread = copia superficial (primer nivel).
- Componente = función que devuelve JSX, `PascalCase`, `export default`, `.jsx`, un elemento raíz.
- **Props** de padre a hijo, de solo lectura; el hijo avisa al padre con **callbacks**.
- Listas con `.map` y `key` estable (el `id`, nunca el índice).
- En JSX, `{}` solo admite expresiones (ternario, `&&`), no sentencias.
- Carpetas: `components/` (UI reutilizable), `pages/` (una por pantalla), `hooks/` (lógica con estado, p. ej. `useFetch.js`), `services/` (llamadas al backend), `utils/` (funciones puras).
- React es declarativo: describe la pantalla para un estado (trigger → render → commit).

## S15: Hooks y React Router

**`useState`**
- `const [valor, setValor] = useState(inicial)`; el setter dispara un nuevo render.
- El estado es una «foto» del render: para actualizar a partir del anterior se usa la forma funcional `setX((prev) => …)`.
- **No mutar**: reemplazar con copias (`{ ...obj, campo }`, `[...lista, x]`, `filter`).
- Valor inicial perezoso: `useState(funcion)` ejecuta la función una sola vez.

**Reglas de los hooks:** solo en el nivel superior (nunca dentro de `if`, bucles ni funciones anidadas) y solo en componentes o en otros hooks.

**`useEffect`**
- Sirve para **sincronizar con el exterior**. Corre después de pintar; tiene *setup* y *cleanup*; las dependencias deciden cuándo corre (`[]`, `[id]`).
- La función del efecto **no puede ser `async`**: se define una función async adentro y se llama.
- Una respuesta vieja se descarta en el cleanup (bandera `ignore` / abort).
- **No todo necesita un efecto**: lo que se calcula a partir de props o estado va en el render (dato derivado), y lo que responde a un clic va en el manejador del evento.
- En StrictMode (desarrollo) el efecto se monta, se limpia y se vuelve a montar: un GET doble es normal; un POST doble indica que se está enviando desde un efecto.

**Custom hooks:** función `use…` que llama a otros hooks, con una sola tarea y guardada en `src/hooks/`. Cada llamada tiene su propio estado.

**React Router (modo Data)**
- Paquete `react-router` (**no** `react-router-dom`); `RouterProvider` viene de `react-router/dom`.
- `createBrowserRouter([...])` fuera de los componentes; rutas con `path`, `Component`, `children`, `index: true`, layout sin `path`, `:id` dinámico y `*` para 404.
- `<Outlet />` en el layout; `Link`/`NavLink` para navegar sin recargar.
- `useNavigate()`: `navigate('/x')`, `navigate(-1)`, `{ replace: true }`.
- `useParams()` (siempre devuelve **texto**). `useSearchParams()` guarda el estado en la URL.
- `loader` + `useLoaderData` para los datos que la página necesita para existir; `useEffect` para sincronizar lo que ya está en pantalla. (El proyecto usa `useFetch`, que es la versión con efecto.)

## S16: Axios, guardas, Context y despliegue

**Axios**
- Una instancia central `axios.create({ baseURL: import.meta.env.VITE_API_URL })` (aquí, `api/axiosClient.js`). No se repiten la URL ni el token en los componentes.
- Variables de entorno con prefijo `VITE_`; `.env` fuera de git.
- Interceptor de **request**: agrega `Authorization: Bearer <token>`. Interceptor de **response**: ante un 401, borra el token y redirige a `login`.
- Ventajas frente a `fetch`: `res.data` ya convertido y la promesa se rechaza ante errores HTTP.
- **Tres estados** en toda carga: datos, cargando, error.
- Los POST/PUT/DELETE van en el **manejador** del evento (`onSubmit`, `onClick`), con `e.preventDefault()`, `try/catch` y luego `navigate` o recargar. Nunca en un efecto.
- Errores HTTP: `err.response?.data` (aquí, `utils/apiError` lee el `ProblemDetail`).
- Para agregar a una lista sin recargar: `setLista((actual) => [nuevo, ...actual])`.

**Guardas de ruta**
- `ProtectedRoute` devuelve `<Outlet />` (pasa) o `<Navigate to="/login" replace />` (bloquea). Se usa como ruta padre sin `path`.
- Guarda por rol o permiso anidada dentro de la de sesión → redirige a «sin permiso» (aquí, `/forbidden`).
- `jwtDecode` lee `sub`, roles y `exp` (en segundos; se compara con `Date.now()` en ms). **Decodificar no es verificar**: la firma la valida el servidor.

**Context API**
- Resuelve el *prop drilling*: `createContext`, Provider con `value`, `useContext` dentro de un hook `useAuth()`.
- Provider en `main.jsx` envolviendo el `RouterProvider`.
- Cambiar `value` vuelve a renderizar a todos los consumidores: por eso se separan los contextos y **no se mete todo en Context**. Los datos del servidor no van en Context.

**Despliegue (Tomcat):** `base` en `vite.config.js`, `basename: import.meta.env.BASE_URL`, `WEB-INF/web.xml` (404 → `index.html`), `.env.production`, `npm run build` y empaquetar `dist/` como `.war`.

## Prohibido o a evitar (citado por el profesor)

- Hooks dentro de `if`, bucles o funciones anidadas.
- Mutar el estado.
- Una función `async` directamente en `useEffect`.
- `useEffect` para calcular datos derivados o para responder a clics.
- Meter todo el estado en Context.
- Create React App y `react-router-dom`.
- Secretos en variables `VITE_` o en el token.
- Confiar en `jwtDecode` como seguridad.
- Promesas sin manejo de errores.

## Cómo citarlo al explicar el código

| Si el código hace… | Concepto de clase |
|--------------------|-------------------|
| `useState` + setter, filtros, diálogos | S15 `useState`, estado como foto, no mutar |
| `useFetch(() => service.x(), [deps])` | S15 custom hooks + `useEffect` con dependencias; S16 tres estados |
| Valor calculado en el render (`applyFilters`, totales) | S15 «no todo necesita un efecto» |
| `useParams`, `useNavigate`, `Link`, rutas `:id` | S15 React Router |
| Servicios con `api` | S16 instancia de Axios + interceptores |
| `onSubmit` con `try/catch` y luego `reload()` o `navigate` | S16 POST en el manejador |
| Botones ocultos por permiso + `ProtectedRoute` | S16 guardas de ruta (la UI oculta, el backend decide) |
| `useAuth()`, `useNotification()` | S16 Context API |
| Componentes con props y callbacks (`onSaved`, `onSelect`) | S14 props de padre a hijo y callbacks de hijo a padre |
