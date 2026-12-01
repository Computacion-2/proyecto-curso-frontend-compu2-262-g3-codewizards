# AGENTS.md

Índice de la carpeta `.claude/`. Lee este archivo primero; luego abre solo lo que necesites.

## Proyecto

Finanzas Personales — Frontend (Universidad Icesi, Computación en Internet 2, último taller): SPA en React que consume el API REST con JWT del backend en Spring Boot.
React 19 + Vite 8, React Router 8 (`react-router`), Axios, Material UI 9, MUI X Charts, ESLint 10.
Backend: repositorio hermano `../finanzas-personales` (API en `http://localhost:8080/finanzas-personales/rest`). Frontend en `http://localhost:5173`.

## Estructura de `.claude/`

| Carpeta | Contenido | Cuándo usarla |
|---------|-----------|---------------|
| [`.claude/skills/`](.claude/skills/) | Skills del proyecto (una carpeta por skill, con su `SKILL.md` y sus plantillas en `templates/`). | Antes de una tarea que una skill ya cubra. |
| [`.claude/memory/`](.claude/memory/) | Contexto del frontend: propósito, arquitectura y convenciones. | Siempre, antes de escribir código o specs. |
| [`.claude/specs/`](.claude/specs/) | Especificaciones de pantallas y flujos, escritas como historias de usuario. | Para saber *qué* se debe construir. |
| [`.claude/plan/`](.claude/plan/) | Planes de implementación derivados de una spec. | Para saber *cómo* se construirá. |
| [`.claude/tasks/`](.claude/tasks/) | Tareas concretas y ejecutables derivadas de un plan. | Para saber *qué hacer ahora*. |
| [`.claude/proposals/`](.claude/proposals/) | Propuestas para otros repositorios (por ahora, cambios que el frontend necesita en el SDD del backend), listas para pegar allá. | Cuando el frontend necesita un cambio en el API. |
| [`.claude/explanations/`](.claude/explanations/) | Explicaciones de estudio por feature (`<feature>.md`): qué se hizo, cómo, por qué y qué hace el código, para la sustentación. Guía unificada de la Persona C (los cuatro features, mapa S14–S16, guion de demo, checklist y banco de preguntas): [`guia-sustentacion-persona-c.md`](.claude/explanations/guia-sustentacion-persona-c.md). | Al terminar trabajo en un feature, y para repasar. |

## Memory

| Archivo | Descripción |
|---------|-------------|
| [`memory/prd.md`](.claude/memory/prd.md) | Propósito, roles, usuarios semilla, rúbrica del taller, backlog de features y responsables. |
| [`memory/architecture.md`](.claude/memory/architecture.md) | Capas y carpetas de `src/`, rutas y su protección, sesión y token JWT, estado global, manejo de errores de `ProblemDetail` y contrato con el backend. |
| [`memory/conventions.md`](.claude/memory/conventions.md) | Nombres, componentes, hooks, servicios, formularios, errores, autorización en la UI, diseño, códigos del dominio, ESLint, verificación y git. |
| [`memory/professor-s14-s16.md`](.claude/memory/professor-s14-s16.md) | Guía obligatoria del profesor (S14 React, S15 Hooks y Router, S16 Axios, guardas, Context y despliegue): patrones, prohibiciones y cómo citarlos al explicar el código. |

Fuentes de verdad del dominio y del API (en el backend): `../finanzas-personales/docs/modelo_datos.md` (reglas `RFxx`), `../finanzas-personales/.claude/specs/` y `../finanzas-personales/.claude/plan/` (contrato de cada endpoint) y Swagger (`/finanzas-personales/swagger-ui.html`).

## Skills (flujo SDD)

| Skill | Entrada | Salida | Plantillas |
|-------|---------|--------|------------|
| [`sdd-specify`](.claude/skills/sdd-specify/SKILL.md) | Idea o petición | `specs/<feature>.md` | `templates/spec.md` |
| [`sdd-clarify`](.claude/skills/sdd-clarify/SKILL.md) | Spec | Preguntas en la spec y spec actualizada | `templates/clarifications.md` |
| [`sdd-plan`](.claude/skills/sdd-plan/SKILL.md) | Spec clarificada | `plan/<feature>.md` (rutas, endpoints, servicios, hooks, componentes, errores, diseño, verificación) | `templates/plan.md` |
| [`sdd-tasks`](.claude/skills/sdd-tasks/SKILL.md) | Plan | `tasks/<feature>.md` (archivos, cambios, validaciones) | `templates/tasks.md` |
| [`sdd-implement`](.claude/skills/sdd-implement/SKILL.md) | Tasks | Código e informe `tasks/<feature>-report.md`; antes analiza qué reutilizar | `templates/reuse-analysis.md`, `templates/implementation-report.md` |

## Flujo de trabajo

`specify` → `clarify` → `plan` → `tasks` → `implement`
(`specs/` → `plan/` → `tasks/` → código).

Nombra los archivos de un mismo feature con el mismo slug: `specs/<feature>.md`, `plan/<feature>.md`, `tasks/<feature>.md`. Los slugs válidos están en el backlog de [`memory/prd.md`](.claude/memory/prd.md).

Cada documento lleva un estado en su encabezado (`Borrador` → `Clarificada` / `Aprobado` → `Implementado`). Ninguna skill avanza sobre un documento que no esté en el estado que necesita.

### Estado de los features

| Feature | Responsable | Spec | Plan | Tareas | Estado actual |
|---------|-------------|------|------|--------|---------------|
| `front-foundation` | A — Jhostin | [Implementado](.claude/specs/front-foundation.md) | [Implementado](.claude/plan/front-foundation.md) | [Implementado](.claude/tasks/front-foundation.md) | Utilidades (`session`, `apiError`, `authorities`, `homeRoute`), interceptor de request, notificaciones, tema, componentes de estado, layouts con menú por rol/permiso y páginas 403/404 implementados y verificados (informe: [`front-foundation-report.md`](.claude/tasks/front-foundation-report.md)). |
| `auth` | A — Jhostin | [Implementado](.claude/specs/auth.md) | [Implementado](.claude/plan/auth.md) | [Implementado](.claude/tasks/auth.md) | Login, registro, `AuthProvider`, `ProtectedRoute` e interceptor de 401 implementados y verificados contra el backend (informe: [`auth-report.md`](.claude/tasks/auth-report.md)). Incluyó `useFetch` (de `data-display`) y T11 a T14 de `front-foundation`. |
| `session-simplify` | A — Jhostin | [auth §11](.claude/specs/auth.md) | — | — | Revisión 2026-11-27: sesión con el patrón de clase (sin `state.from`, `signedOut`, temporizador ni `setUnauthorizedHandler`; el 401 recarga en `/login?expired=1`). Pendiente: verificación manual en el navegador. |
| `ui-kit` | B — Juan José | [Implementado](.claude/specs/ui-kit.md) | [Implementado](.claude/plan/ui-kit.md) | [Implementado](.claude/tasks/ui-kit.md) | `DataTable`, `FormDialog`, `ConfirmDialog`, `useForm` y `useDebounce` implementados y verificados en navegador (informe: [`ui-kit-report.md`](.claude/tasks/ui-kit-report.md)). |
| `data-display` | C | [Clarificada](.claude/specs/data-display.md) | [Aprobado](.claude/plan/data-display.md) | [Pendiente](.claude/tasks/data-display.md) | `format`, `domainCodes`, `PageHeader`, `StatCard`, `MoneyText` y `ChartCard` implementados y ya en uso en las pantallas de debts, savings-plans, dashboard-reports y las de B; la página temporal `/data-display-demo` se borró (T08) y `useFetch` salió de `auth` T08b. Lint 0/0, build OK. Falta: el recorrido manual que pide su plan §12 (hoy queda cubierto de forma indirecta por las pantallas que lo usan); mientras tanto sus estados siguen sin pasar a Implementado. Informe: [`data-display-report.md`](.claude/tasks/data-display-report.md). Integrado en `dev` (PR #3). |
| `profile` | A — Jhostin | [Implementado](.claude/specs/profile.md) | [Implementado](.claude/plan/profile.md) | [Implementado](.claude/tasks/profile.md) | Perfil propio (resumen, datos, preferencias y contraseña) implementado y verificado en navegador con `laura.perez`, `admin.sistema`, `sin.permisos` y una cuenta de prueba (informe: [`profile-report.md`](.claude/tasks/profile-report.md)). Pendiente de repasar: 375 px, token vencido y backend apagado. Explicación: [`profile.md`](.claude/explanations/profile.md). Hallazgo: el ADMIN semilla ve las pantallas de finanzas; propuesta para el backend en [`backend-admin-permissions.md`](.claude/proposals/backend-admin-permissions.md). Integrado en `dev` (PR #9). |
| `admin-catalogs` | A — Jhostin | [Implementado](.claude/specs/admin-catalogs.md) | [Implementado](.claude/plan/admin-catalogs.md) | [Implementado](.claude/tasks/admin-catalogs.md) | CRUD de monedas, programas académicos y tipos de cuenta implementado y verificado en navegador (informe: [`admin-catalogs-report.md`](.claude/tasks/admin-catalogs-report.md)). Explicación: [`admin-catalogs.md`](.claude/explanations/admin-catalogs.md). Integrado en `dev` (PR #5). |
| `accounts-categories` | B — Juan José | [Implementado](.claude/specs/accounts-categories.md) | [Implementado](.claude/plan/accounts-categories.md) | [Implementado](.claude/tasks/accounts-categories.md) | T01–T08 completadas y verificadas en navegador contra el backend real (`lint` 0/0, `build` OK, §12-1 a §12-10; informe: [accounts-categories-report.md](.claude/tasks/accounts-categories-report.md)). |
| `transactions` | B — Juan José | [Implementado](.claude/specs/transactions.md) | [Implementado](.claude/plan/transactions.md) | [Implementado](.claude/tasks/transactions.md) | T01–T03 completadas y verificadas en navegador (paginación > 20, filtros, recurrentes y permisos; `lint` 0/0, `build` OK; informe: [transactions-report.md](.claude/tasks/transactions-report.md)). |
| `budgets` | B — Juan José | [Implementado](.claude/specs/budgets.md) | [Implementado](.claude/plan/budgets.md) | [Implementado](.claude/tasks/budgets.md) | T01–T03 completadas y verificadas en navegador (`OK`/`NEAR`/`EXCEEDED`, alta/edición/eliminación, sugerencias, año 4 dígitos, 400/409 y permisos; `lint` 0/0, `build` OK; informe: [budgets-report.md](.claude/tasks/budgets-report.md)). |
| `debts` | C | [Clarificada](.claude/specs/debts.md) | [Aprobado](.claude/plan/debts.md) | [Pendiente](.claude/tasks/debts.md) | T00–T10 implementadas (lint + build; contrato probado con `curl`). Falta T11: recorrido en navegador (plan §12-1 a §12-21). Contrato `GET` reverificado con `curl` el 2026-12-01 (200 para Laura, Mateo y ADMIN; 403 para `sin.permisos`). Explicación: [`debts.md`](.claude/explanations/debts.md). Integrado en `dev` (PR #3). |
| `savings-plans` | C | [Clarificada](.claude/specs/savings-plans.md) | [Aprobado](.claude/plan/savings-plans.md) | [Pendiente](.claude/tasks/savings-plans.md) | T01–T15 implementadas y T16 verificada por código (2026-11-29): lint 0/0, build, contrato `GET` probado con `curl` (Laura, Mateo, ADMIN, `sin.permisos`; `?mine=true`; `GET /accounts` filtrado a `A`), bodies iguales a los DTO, plan 1 y cuentas semilla intactos (línea base idéntica); sin hallazgos bloqueantes ni importantes (informe: [`savings-plans-report.md`](.claude/tasks/savings-plans-report.md)). Falta: recorrido en navegador (plan §12, pasos 1–31), reiniciar el backend antes de la sustentación (los planes de prueba 3 y 4 quedaron archivados) y avisar a B que conserve `accountService.getAll()` (C-12). 18 decisiones del agente por revisar (C-01 a C-18). `accountService.getAll()` ya lo conserva B en `dev` (las pantallas de cuentas lo usan). Contrato `GET` reverificado con `curl` el 2026-12-01 (200 para Laura, Mateo y ADMIN; 403 para `sin.permisos`). Explicación: [`savings-plans.md`](.claude/explanations/savings-plans.md). Integrado en `dev` (PR #3). |
| `dashboard-reports` | C | [Clarificada](.claude/specs/dashboard-reports.md) | [Aprobado](.claude/plan/dashboard-reports.md) | [Pendiente](.claude/tasks/dashboard-reports.md) | T01–T09 implementadas y T10 verificada por código (2026-11-29): lint 0/0, build, contrato R1–R4 probado con `curl` (Laura, Mateo, ADMIN, `sin.permisos`, 400/401/403), props de MUI X Charts 9.18.1 contrastadas con sus tipos; sin hallazgos bloqueantes ni importantes (informe: [`dashboard-reports-report.md`](.claude/tasks/dashboard-reports-report.md)). Falta: recorrido en navegador (plan §12) y avisar a B que reutilice `BUDGET_ALERT_LEVELS`. 18 decisiones del agente por revisar (C-01 a C-18). `budgets` de B ya reutiliza `BUDGET_ALERT_LEVELS`. Contrato R1–R4 reverificado con `curl` el 2026-12-01 (200 para Laura, Mateo y ADMIN; 403 para `sin.permisos`). Explicación: [`dashboard-reports.md`](.claude/explanations/dashboard-reports.md). Integrado en `dev` (PR #3). |
| `ui-polish` | Todos | [Implementado (parcial)](.claude/specs/ui-polish.md) | [Implementado (parcial)](.claude/plan/ui-polish.md) | [Implementado (parcial)](.claude/tasks/ui-polish.md) | Auditoría estática limpia (0 colores sueltos, `style`, `console`, `eslint-disable`), `CatalogSelect` y `PasswordField` en `components/`, nota de COP en preferencias y adaptación al nuevo modelo de permisos del ADMIN (`CATALOG_ADMIN`). **Recorridos omitidos por tiempo**: pantallas de B y C, barrido a 375 y 1280 px, sesión y errores en todos los módulos; por eso los estados de `debts`, `savings-plans`, `dashboard-reports`, `data-display`, `profile` y `session-simplify` no pasaron a Implementado. Informe: [`ui-polish-report.md`](.claude/tasks/ui-polish-report.md). Explicación: [`ui-polish.md`](.claude/explanations/ui-polish.md). |

## Reglas para agentes

- Respeta la arquitectura y convenciones de `memory/`; si el código las contradice, avisa en vez de asumir.
- No implementes nada que no esté en una tarea de `tasks/`. Si falta algo, propón actualizar la spec o el plan.
- Nunca inventes endpoints, campos ni reglas de negocio: si no están en el backend (sus specs, planes o Swagger), es una pregunta para `sdd-clarify`.
- No modifiques el repositorio del backend desde aquí. Si el frontend necesita un cambio en el API, propónlo como feature en el SDD del backend.
- No toques `node_modules/`, `dist/` ni `.env`.
- Ejecuta `npm run lint` y `npm run build` al cerrar cada tarea; no marques una tarea como hecha con errores o warnings, ni sin su recorrido manual contra el backend.
- Actualiza `memory/` cuando cambie la arquitectura o una convención.
- Mantén este índice al día cuando agregues o elimines archivos en `.claude/`.
