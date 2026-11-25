---
name: sdd-plan
description: Diseña cómo se implementará en React una spec clarificada del frontend de Finanzas Personales y lo escribe en .claude/plan/<feature>.md - rutas y protección, endpoints consumidos, servicios, hooks, componentes, formularios, manejo de errores, diseño y verificación manual. Úsala cuando una spec esté en estado Clarificada y se pida planear o diseñar su implementación.
---

# sdd-plan

Traduce el *qué* de la spec al *cómo*, respetando la arquitectura existente. El plan dice qué archivos se crean o tocan, qué consume cada uno del backend y cómo se ve cada estado de la interfaz.

## Entrada

- `.claude/specs/<feature>.md` en estado `Clarificada`. Si está en `Borrador`, detente y recomienda `sdd-clarify`.

## Antes de diseñar

1. Lee `.claude/memory/architecture.md` y `.claude/memory/conventions.md` completos.
2. Lee el contrato del backend que vas a consumir: sección «Contrato de la API» y «DTOs» de `../finanzas-personales/.claude/plan/<x>.md` (o Swagger). Usa exactamente sus rutas, campos y códigos.
3. Lee el código que vas a tocar o reutilizar: `router/router.jsx`, `layouts/navItems.js`, los servicios, hooks y componentes de `src/` y, si ya existen, páginas de otros features (para copiar su estilo).
4. Revisa los planes de los features del frontend de los que dependes (`.claude/plan/`) para usar exactamente las props y firmas que ofrecen.

## Contenido del plan

Copia `templates/plan.md` a `.claude/plan/<feature>.md` y llena:

1. **Resumen y trazabilidad**: cada HU de la spec apunta a la página, los componentes y los endpoints que la cubren. Ninguna HU puede quedar sin cubrir.
2. **Rutas y navegación**: entradas de `router.jsx` (ruta, página, wrapper con rol o permiso) e ítems de `navItems.js`. Deben coincidir con la tabla de rutas de `architecture.md`.
3. **Endpoints consumidos**: tabla con el id del plan del backend (`backend debts E3`), verbo y ruta, request, response, código de éxito y errores posibles.
4. **Servicios**: funciones por archivo con su firma y el endpoint que llaman, con los nombres de `conventions.md` (`getAll`, `create`, `remove`, acciones).
5. **Hooks**: los existentes que se usan y los nuevos con su firma y responsabilidad. Justifica cada hook nuevo.
6. **Componentes**: reutilizables que se usan (con las props que se les pasan), reutilizables nuevos (props y por qué no basta uno existente) y componentes propios de la página.
7. **Estado y flujo de datos** por página: qué carga con `useFetch` y con qué dependencias, qué estado local guarda, qué pasa después de cada acción (recarga, navegación, cierre de diálogo).
8. **Formularios**: por formulario, campos (`name` = campo del DTO del backend), tipo de input, valor inicial, validación del cliente con el mismo mensaje del backend y de dónde salen las opciones de los `Select`.
9. **Errores y estados**: por acción y por carga, cómo se ve cada código posible según la tabla de `architecture.md` (campo, `Alert`, notificación, `EmptyState`), más los estados de carga y vacío.
10. **Permisos en la interfaz**: qué se oculta o deshabilita según `hasRole`/`hasPermission`.
11. **Diseño**: estructura de cada página (componentes MUI, disposición), colores semánticos usados, iconos, textos de botones, títulos y mensajes de éxito.
12. **Verificación manual**: recorrido paso a paso contra el backend, ligado a cada `CA-xx`, indicando el usuario semilla y los datos de `data.sql` que se usan (sin datos simulados).
13. **Riesgos y decisiones**: alternativas descartadas y por qué; puntos donde el código o el backend contradicen la memoria; cambios que necesitaría el backend.

## Salida

- `.claude/plan/<feature>.md` con estado `Borrador`. Pide a la persona que lo revise; al aprobarlo, el estado pasa a `Aprobado`.
- Si el plan obliga a cambiar `architecture.md` o `conventions.md`, propone el cambio explícitamente.

## No hagas

- No escribas el código completo: firmas, tablas, props y fragmentos cortos solamente.
- No agregues pantallas, campos, endpoints o reglas que no estén en la spec o en el backend.
- No agregues dependencias de npm fuera de las de `architecture.md`.
