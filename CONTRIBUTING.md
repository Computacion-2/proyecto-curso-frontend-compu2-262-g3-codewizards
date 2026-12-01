# División del trabajo y flujo en GitHub

## Responsables

| | Persona A (Jhostin) — Base, sesión y administración | Persona B — Finanzas del día a día | Persona C — Deudas, ahorro y análisis |
|---|---|---|---|
| **Infraestructura** | `axiosClient`, `utils/session`, `utils/authorities`, `utils/apiError`, `theme`, ESLint | — | `utils/format`, `constants/domainCodes` |
| **Contexto y hooks** | `AuthProvider` (+ interceptor 401), `NotificationProvider`, `useAuth`, `useNotification` | `useForm`, `useDebounce` | `useFetch` |
| **Rutas y layouts** | `ProtectedRoute`, `AppLayout`, `AuthLayout` | — | — |
| **Componentes** | `LoadingButton`, `ErrorAlert`, `EmptyState` | `DataTable`, `FormDialog`, `ConfirmDialog` | `PageHeader`, `StatCard`, `MoneyText`, `ChartCard` |
| **Servicios** | `auth`, `catalog`, `profile` | `account`, `category`, `transaction`, `recurring`, `budget` | `debt`, `savingsPlan`, `report` |
| **Páginas** | Login, Registro, Perfil, 403/404, Admin: Monedas, Programas, Tipos de cuenta | Cuentas, Categorías, Movimientos, Recurrentes, Presupuestos | Deudas y detalle, Planes de ahorro, detalle e invitaciones, Inicio (dashboard), Reportes |

## Fases

1. **Bloqueantes (primeros 1–2 días, en paralelo).** Cada uno entrega primero lo que usan los demás:
   - A: `axiosClient` + `AuthProvider` + `LoginPage` + `ProtectedRoute` (sin esto nadie prueba contra el backend).
   - B: `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm`.
   - C: `useFetch`, `utils/format`, `PageHeader`, `StatCard`, `MoneyText`.
   Las firmas (props y retorno) ya están definidas en los stubs: se puede programar contra ellas antes de que estén terminadas.
2. **Módulos.** Cada uno implementa sus servicios y páginas, probando de extremo a extremo contra el backend real.
3. **Integración y pulido.** Revisión visual cruzada (paleta, espaciados, hover/foco/deshabilitado/carga), `npm run lint` en cero, prueba con un usuario USER y uno ADMIN.

## Reglas para que la contribución quede equilibrada y visible

- Una rama por feature del backlog (`.claude/memory/prd.md`): `feature/front-<slug>` desde `dev` (`feature/front-auth`, `feature/front-ui-kit`…; si el slug ya empieza por `front-`, no se repite: `feature/front-foundation`). Nunca commits directos a `main`.
- Cada feature sigue el flujo SDD de `AGENTS.md`: spec → clarify → plan → tasks → implement, un commit por tarea.
- Commits pequeños con Conventional Commits en inglés y el id de la tarea: `feat(accounts-categories): list accounts with balance (accounts-categories T03)`.
- Todo entra por Pull Request **revisado por otro integrante** (las revisiones también cuentan).
- Fusionar con **Create a merge commit** o **Rebase and merge**, no con *Squash*: el squash convierte toda la rama en un solo commit.
- Cada quien sube su propio código: nadie hace commit del trabajo de otro.
- Configurar `git config user.email` con el correo de la cuenta de GitHub; si no coincide, los commits no aparecen en *Insights → Contributors*.
- Antes de abrir el PR: `npm run lint` sin errores ni warnings.
