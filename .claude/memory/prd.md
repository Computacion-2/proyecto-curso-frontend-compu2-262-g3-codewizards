# PRD — Finanzas Personales (Frontend)

## Propósito

SPA en React que permite a la comunidad Icesi usar Finanzas Personales desde el navegador: registrar ingresos y gastos, presupuestar el mes, controlar deudas y llevar planes de ahorro (también compartidos). Consume el API REST del backend (`finanzas-personales`) con JWT.

El dominio, los usuarios y las reglas de negocio son los del backend: [`../finanzas-personales/.claude/memory/prd.md`](../../../finanzas-personales/.claude/memory/prd.md) y [`../finanzas-personales/docs/modelo_datos.md`](../../../finanzas-personales/docs/modelo_datos.md). Este documento solo agrega lo propio del frontend.

## Usuarios

| Rol | Qué ve en el frontend |
|-----|-----------------------|
| `USER` | Inicio, cuentas, categorías, movimientos, recurrentes, presupuestos, deudas, planes de ahorro, reportes y su perfil. Permisos `FINANCE_READ`, `FINANCE_WRITE`, `SAVINGS_MANAGE`. |
| `ADMIN` | **Administración**: monedas, programas académicos y tipos de cuenta, y las categorías globales (permiso `CATALOG_ADMIN`), más su perfil. Ya no tiene `FINANCE_*` ni `SAVINGS_MANAGE`: no ve cuentas, movimientos, presupuestos, deudas, ahorro ni reportes (salvo que además tenga el rol `USER`). La gestión de usuarios, roles y permisos sigue en el MVC (`/mvc/admin/**`) y **no** se construye en React. |
| Anónimo | Login y registro. |

Cuentas semilla del backend en `dev` (contraseña `password123`):

| Correo | Para probar |
|--------|-------------|
| `admin.sistema@icesi.edu.co` | ADMIN |
| `laura.perez@icesi.edu.co`, `mateo.rios@icesi.edu.co` | USER (datos propios y de otro usuario, planes compartidos) |
| `camilo.inactivo@icesi.edu.co` | Login rechazado (cuenta inactiva) |
| `sin.permisos@icesi.edu.co` | Sesión válida sin permisos: tras el login va a `/profile` con el aviso «Tu cuenta aún no tiene permisos asignados.»; rutas de finanzas → `/forbidden`, API → 403 |

## Alcance del taller (rúbrica)

| # | Requisito | Peso | Dónde se cumple |
|---|-----------|------|-----------------|
| 1 | Componentes reutilizables | 15 % | `src/components/` |
| 2 | Páginas | 15 % | `src/pages/` |
| 3 | Hooks (`useState`, `useEffect`, … y personalizados) | 10 % | `src/hooks/` y páginas |
| 4 | Enrutamiento con `react-router` (no `react-router-dom`) | 10 % | `src/router/router.jsx` |
| 5 | ESLint que restrinja malas prácticas | 10 % | `eslint.config.js`, `npm run lint` con 0 warnings |
| 6 | Integración de servicios con Axios y gestión del JWT | 15 % | `src/api/`, `src/services/`, `AuthProvider` |
| 7 | Protección de rutas por autenticación y por rol (wrapper) | 15 % | `src/router/ProtectedRoute.jsx` |
| 8 | Diseño: estilos propios, paleta consistente, coherencia visual, todo botón con acción, feedback en hover/foco/deshabilitado/carga, navegación clara | 10 % | `src/theme/theme.js`, MUI |

**Condición de aprobación:** la app funciona de extremo a extremo contra el backend real (JWT, roles, CORS, validaciones, errores del API y todos los endpoints). Nada de datos simulados en la entrega.

**Fuera del alcance:** gestión de usuarios, roles y permisos (MVC); cambios al backend (si un feature los necesita, se abren en el SDD del backend); pruebas automatizadas del frontend (decisión del equipo: la verificación es lint + build + recorrido manual contra el backend).

**Decidido:** estado global solo con Context API (sesión y notificaciones), sin Redux ni Zustand. Justificación en [`architecture.md`](architecture.md#estado).

## Backlog de features (slugs SDD)

| Slug | Contenido | Responsable | Depende de |
|------|-----------|-------------|------------|
| `front-foundation` | `axiosClient` (interceptor de token), `utils/session`, `utils/authorities`, `utils/apiError`, `NotificationProvider`, `AppLayout` (menú filtrado por permisos, menú de usuario), `AuthLayout`, tema, `LoadingButton`, `ErrorAlert`, `EmptyState`, páginas 403/404. | A — Jhostin | — |
| `auth` | `AuthProvider` (login, logout, interceptor 401, vencimiento del token), `ProtectedRoute` (autenticación, rol y permiso), Login y Registro (con catálogos públicos). | A — Jhostin | `front-foundation` |
| `ui-kit` | `DataTable` (con paginación del backend), `FormDialog`, `ConfirmDialog`, `useForm` (errores por campo de `ProblemDetail`), `useDebounce`. | B | — |
| `data-display` | `useFetch`, `utils/format` (dinero, fechas, «hoy» en Bogotá), `constants/domainCodes`, `PageHeader`, `StatCard`, `MoneyText`, `ChartCard`. | C | — |
| `profile` | Perfil propio: datos, preferencias (moneda y programa) y cambio de contraseña. | A — Jhostin | `auth`, `ui-kit` |
| `admin-catalogs` | CRUD ADMIN de monedas, programas académicos y tipos de cuenta. | A — Jhostin | `auth`, `ui-kit` |
| `accounts-categories` | Cuentas financieras (saldo por cuenta y consolidado) y categorías propias y globales. | B | `auth`, `ui-kit`, `data-display` |
| `transactions` | Movimientos (paginados y filtrables) y recurrentes (con confirmación). | B | `accounts-categories` |
| `budgets` | Presupuestos por mes: ejecución con alertas, sugerencias y confirmación. | B | `accounts-categories` |
| `debts` | Resumen de deudas, CRUD de deudas, saldo y abonos. | C | `auth`, `ui-kit`, `data-display` |
| `savings-plans` | Planes, progreso, participantes, invitaciones y aportes. | C | `accounts-categories` (cuentas para aportar) |
| `dashboard-reports` | Inicio (resumen del mes) y los cuatro reportes con gráficas. | C | `data-display` |
| `ui-polish` | Revisión visual transversal contra el requisito 8 y recorrido completo con USER, ADMIN y sin permisos. | Todos | todos los anteriores |

Requisito del curso: commits de los tres integrantes y participación homogénea (ver `CONTRIBUTING.md`).
