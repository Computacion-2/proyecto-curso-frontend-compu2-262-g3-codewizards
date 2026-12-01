# Tasks: Pulido de la interfaz (ui-polish)

| Campo | Valor |
|-------|-------|
| Slug | `ui-polish` |
| Plan | [`plan/ui-polish.md`](../plan/ui-polish.md) |
| Responsable | Todos; el recorrido lo hace una sola persona (C-05) |
| Rama | `feature/front-ui-polish` (desde `dev`) |
| Estado | Implementado (parcial: recorridos omitidos) |
| Bloqueos externos | Ninguno para el código. El ajuste del ADMIN espera a la propuesta del backend (C-01) y no forma parte de estas tareas. |

## Progreso

- [x] T01 — Mover `CatalogSelect` y `PasswordField` a `components/` (verificado en login, registro y perfil)
- [x] T02 — Nota de moneda en la tarjeta de preferencias (vista en el perfil)
- [~] T03 — Recorrido 1 (parcial: login, registro, `sin.permisos` y perfil confirmados; el resto omitido por tiempo, decisión de la persona 2026-12-01)
- [~] T04 — Recorrido 2: omitido por tiempo (decisión de la persona 2026-12-01)
- [~] T05 — Recorrido 3: omitido por tiempo (decisión de la persona 2026-12-01)
- [~] T06 — Barrido de ancho: omitido por tiempo (decisión de la persona 2026-12-01)
- [x] T07 — Corrección de hallazgos (hallazgo #1: permisos del ADMIN; sin SDD por decisión de la persona)
- [x] T08 — Verificación final y cierre documental (parte estática completa; recorridos omitidos por tiempo, ver el informe §6)

T01 y T02 son código; T03 a T06 son recorridos manuales que el agente deja preparados y la persona ejecuta en el navegador (el agente no tiene navegador); T07 depende de los hallazgos; T08 cierra. T01 va antes del recorrido para que este pruebe el código definitivo. Antes de T03 hay que **reiniciar el backend** (base recién iniciada). T04, T05 y T06 son independientes entre sí una vez hecha T03 [P], pero una sola persona las ejecuta en orden.

Hallazgos: se anotan en la tabla del informe `ui-polish-report.md` con pantalla, usuario, paso y gravedad (RN-07 del plan §13).

---

## T01 — Mover `CatalogSelect` y `PasswordField` a `components/`

**Cubre:** plan §6; C-04; CA-33
**Depende de:** —

**Archivos**

- `[mover]` `src/pages/auth/components/CatalogSelect.jsx` → `src/components/CatalogSelect.jsx` (con `git mv`)
- `[mover]` `src/pages/auth/components/PasswordField.jsx` → `src/components/PasswordField.jsx` (con `git mv`)
- `[modificar]` `src/pages/auth/components/RegisterFields.jsx`
- `[modificar]` `src/pages/auth/LoginPage.jsx`
- `[modificar]` `src/pages/profile/components/PasswordForm.jsx`
- `[modificar]` `src/pages/profile/components/PreferencesForm.jsx`

**Cambios**

- Mover los dos archivos sin cambiar sus props ni su lógica; en `CatalogSelect`, el import de `ErrorAlert` pasa a `./ErrorAlert`. Actualizar la línea de «Responsable» solo si hiciera falta (sigue siendo Jhostin).
- Actualizar los cuatro importadores a la ruta nueva (`../../../components/CatalogSelect`, `../../components/PasswordField`, etc.).
- Revisar con `grep` que no queden imports de `pages/auth/components/CatalogSelect` ni `PasswordField`.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: visitante → `/login` → el campo de contraseña muestra y oculta el texto con el ojo; `/register` → los selects de programa y moneda cargan sus opciones y la contraseña funciona; `laura.perez` → `/profile` → selects de preferencias y los tres campos de contraseña funcionan (CA-33).

**Commit:** `refactor(ui-polish): move CatalogSelect and PasswordField to shared components (ui-polish T01)`

---

## T02 — Nota de moneda en la tarjeta de preferencias

**Cubre:** plan §11 y §12-H; C-02; RN-09
**Depende de:** T01

**Archivos**

- `[modificar]` `src/pages/profile/components/PreferencesForm.jsx`

**Cambios**

- Agregar, debajo de los selects y antes del botón, un `Typography` `variant="body2"` con `color="text.secondary"`: «Los montos de la aplicación se muestran siempre en pesos colombianos (COP); la moneda elegida es informativa.».
- Solo aparece dentro del formulario (cuentas con preferencias).

**Validación**

- `npm run lint` y `npm run build` en verde.
- Recorrido: `laura.perez` → `/profile` → bajo los selects aparece la nota; `admin.sistema` → `/profile` → la tarjeta no tiene formulario y no aparece la nota.

**Commit:** `feat(ui-polish): note that amounts are always shown in COP (ui-polish T02)`

---

## T03 — Recorrido 1: visitante, `sin.permisos`, perfil, administración y sesión

**Cubre:** plan §12 B1, B2, B8, D, E, F; CA-16 a CA-27, CA-29; HU-04 a HU-06
**Depende de:** T02 (y backend reiniciado)

**Archivos**

- `[nuevo]` `.claude/tasks/ui-polish-report.md` (análisis de reutilización y tabla de pasos del recorrido)

**Cambios**

- Crear el informe con la plantilla de `sdd-implement` y una tabla de pasos con columnas: paso, usuario, pantalla, resultado, estado (`OK` / hallazgo).
- La persona recorre en el navegador y el agente anota el resultado de cada paso:
  - B1: `auth` (login, registro, redirecciones) y `session-simplify` (login, logout, token vencido, ruta protegida sin sesión, 403, 404).
  - B2: `profile`, pasos 1 a 19 del plan (incluidos 11, 17, 18 y 19).
  - B8: `admin-catalogs`, revisión rápida de sus 22 pasos.
  - D: `sin.permisos` (aviso en `/profile`, menú solo «Perfil», 403 y 404).
  - E: ADMIN (menú, `/profile` sin formulario, USER en `/admin/...`) y anotar qué pantallas de finanzas ve hoy.
  - F: sesión y errores (token vencido, cierre de sesión, backend apagado, 400/403/404/409, `/debts/9999`, `/savings-plans/9999`).
- Anotar cada hallazgo; no corregir todavía.

**Validación**

- Cada paso del recorrido queda marcado `OK` o con su hallazgo en la tabla.

**Commit:** `docs(ui-polish): record walkthrough of auth, profile, admin and session (ui-polish T03)`

---

## T04 — Recorrido 2: cuentas, categorías, movimientos y presupuestos

**Cubre:** plan §12 A y B3; CA-01 a CA-11, CA-28; HU-01, HU-02
**Depende de:** T03 [P]

**Archivos**

- `[modificar]` `.claude/tasks/ui-polish-report.md`

**Cambios**

- La persona recorre `/accounts`, `/categories`, `/transactions`, `/recurring` y `/budgets` con `laura.perez` y `mateo.rios` aplicando la lista de control del plan §12-A (título y menú activo, carga/vacío/error, colores, éxitos, confirmaciones, formatos, botones con acción, hover/foco, `disabled`/`loading`) y los pasos §12 de cada plan, ya verificados por B (revisión rápida).
- El agente anota el resultado de cada pantalla y cada hallazgo en la tabla.

**Validación**

- Cada pantalla tiene su fila en la tabla con `OK` o el hallazgo.

**Commit:** `docs(ui-polish): record walkthrough of accounts, transactions and budgets (ui-polish T04)`

---

## T05 — Recorrido 3: deudas, ahorro, inicio y reportes

**Cubre:** plan §12 A, B4 a B7; CA-01 a CA-11, CA-28, CA-30; HU-01, HU-02, HU-07
**Depende de:** T03 [P]

**Archivos**

- `[modificar]` `.claude/tasks/ui-polish-report.md`

**Cambios**

- La persona recorre `debts` (§12-1 a §12-21), `savings-plans` (§12-1 a §12-31), `dashboard-reports` (§12-1 a §12-20) y comprueba las piezas de `data-display` en esas pantallas (plan §12 de `data-display`), con `laura.perez` y `mateo.rios`, aplicando la lista de control del plan §12-A.
- Dejar la base limpia al terminar el recorrido de ahorro (retirar los aportes de los planes de prueba, según el plan de `savings-plans` §12).
- El agente anota cada paso y cada hallazgo.

**Validación**

- Cada paso de los planes de C tiene su fila con `OK` o el hallazgo.

**Commit:** `docs(ui-polish): record walkthrough of debts, savings plans, dashboard and reports (ui-polish T05)`

---

## T06 — Barrido de ancho: 375 y 1280 px

**Cubre:** plan §12-C; CA-12 a CA-15; HU-03
**Depende de:** T03 [P]

**Archivos**

- `[modificar]` `.claude/tasks/ui-polish-report.md`

**Cambios**

- La persona abre cada pantalla del §6 de la spec (con el usuario que corresponde) a 375 px y a 1280 px y comprueba: sin desplazamiento horizontal de la página, tablas desplazables dentro de su tarjeta, botones bajo el título, menú como cajón, diálogos completos, gráficas legibles y contenido alineado de forma consistente a 1280 px.
- El agente anota una fila por pantalla y ancho, con captura solo si hay hallazgo.

**Validación**

- Todas las pantallas tienen su fila de 375 px y de 1280 px.

**Commit:** `docs(ui-polish): record width sweep at 375 and 1280 px (ui-polish T06)`

---

## T07 — Corrección de hallazgos

**Cubre:** RN-06, RN-07; plan §13 (método de hallazgos)
**Depende de:** T03, T04, T05, T06

**Archivos**

- `[modificar]` los archivos de los features de origen de cada hallazgo (se listan en el informe al abrir la tarea)
- `[modificar]` `.claude/tasks/ui-polish-report.md`

**Cambios**

- Para cada hallazgo de la tabla: si es una corrección pequeña de estilo, texto o comportamiento de UI, corregirla en el código de su feature de origen con un commit propio `fix(<feature>): … (ui-polish T07)`; si cambia una regla de negocio, un endpoint o el alcance, detenerse y proponer actualizar la spec del feature (RN-06); si depende del backend, dejarlo anotado como pendiente.
- Volver a probar cada corrección en el navegador y marcarla `corregido` en la tabla.
- Si no hubo hallazgos corregibles, marcar la tarea como «sin hallazgos» y seguir.

**Validación**

- `npm run lint` y `npm run build` en verde.
- Cada hallazgo de la tabla queda `corregido`, `pendiente del backend` o `aplazado` con su motivo.

**Commit:** un commit por corrección: `fix(<feature>): <descripción> (ui-polish T07)`

---

## T08 — Verificación final y cierre documental

**Cubre:** plan §12-G; CA-30, CA-31, CA-32, CA-34; HU-07, HU-08
**Depende de:** T07

**Archivos**

- `[modificar]` `.claude/tasks/ui-polish-report.md` (resultado, trazabilidad, hallazgos pendientes)
- `[modificar]` `AGENTS.md` (filas de `ui-polish`, `session-simplify`, `debts`, `savings-plans`, `dashboard-reports`, `data-display`, `profile`)
- `[modificar]` specs, planes y tareas de los features cuyo recorrido quedó completo (estado → `Implementado`)
- `[nuevo]` `.claude/explanations/ui-polish.md`

**Validación**

- [ ] `npm run lint` (0 errores, 0 warnings) y `npm run build` en verde.
- [ ] `grep` de `#hex` (fuera de `theme.js`), `style=`, `console.log`, `alert(`, `confirm(` y `eslint-disable` en `src/` sin resultados (CA-32).
- [ ] `CatalogSelect` y `PasswordField` están en `components/` y no queda ningún import de la ruta anterior (CA-33).
- [ ] Todas las filas de la tabla del informe están `OK`, `corregido` o con su pendiente justificado (CA-28).
- [ ] Estados actualizados solo donde el recorrido quedó completo: `debts`, `savings-plans`, `dashboard-reports`, `data-display`, `profile` y `session-simplify` en `AGENTS.md` y en sus documentos (CA-29, CA-30, CA-34).
- [ ] Spec, plan y tareas de `ui-polish` → `Implementado`; fila de `ui-polish` en `AGENTS.md`.
- [ ] Explicación de estudio en `.claude/explanations/ui-polish.md` (qué se revisó, cómo, qué se corrigió, preguntas para la sustentación).

**Commit:** `docs(ui-polish): close feature with final verification and study notes (ui-polish T08)`
