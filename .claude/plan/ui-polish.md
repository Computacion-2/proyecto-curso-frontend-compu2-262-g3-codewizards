# Plan: Pulido de la interfaz (ui-polish)

| Campo | Valor |
|-------|-------|
| Slug | `ui-polish` |
| Spec | [`specs/ui-polish.md`](../specs/ui-polish.md) |
| Responsable | Todos; el recorrido lo hace una sola persona (C-05) |
| Rama | `feature/front-ui-polish` (desde `dev`) |
| Estado | Implementado (parcial: recorridos omitidos) |
| Última actualización | 2026-12-01 |

## 1. Resumen y trazabilidad

Este feature no agrega pantallas ni endpoints. Tiene dos partes:

1. **Cambios de código pequeños y ya decididos:** subir `CatalogSelect` y `PasswordField` a `components/` (C-04) y agregar a la tarjeta de preferencias de `profile` una nota de que los montos se muestran siempre en `COP` (C-02).
2. **El recorrido completo** contra el backend real, con USER, ADMIN y `sin.permisos`, que marca cada paso de los planes §12 de los features y recoge los hallazgos de diseño (requisito 8). Los hallazgos se corrigen en el código de su feature de origen (RN-07); como no se conocen de antemano, el plan fija el **método** para tratarlos (§13), no la lista.

La revisión estática de `src/` (2026-12-01) ya encontró limpio lo mecánico: sin `#hex`/`rgb()` fuera de `theme.js`, sin `style`, `console.log`, `alert`, `confirm` ni `eslint-disable`, y todos los `IconButton` con `aria-label`.

**Etapas:** E1 mover componentes · E2 nota en preferencias y convención · E3 recorrido y hallazgos · E4 cierre documental.

| HU | Cómo se cubre | Dónde |
|----|---------------|-------|
| HU-01 Coherencia visual | Recorrido de cada pantalla con la lista de control (§12-A) | E3 |
| HU-02 Elementos interactivos | Lista de control: acción, hover, foco, `disabled`, `loading` | E3 |
| HU-03 Celular y escritorio | Barrido a 375 y 1280 px de todas las pantallas (§12-C) | E3 |
| HU-04 `sin.permisos` | Recorrido §12-D | E3 |
| HU-05 ADMIN | Recorrido §12-E (CA-22: se revisa con lo que ve hoy; C-01) | E3 |
| HU-06 Sesión y errores | Recorrido §12-F, incluido `session-simplify` | E3 |
| HU-07 Recorrido y evidencia | Tabla de pasos en el informe (RN-10) | E3, E4 |
| HU-08 Limpieza y consistencia | Mover componentes, nota y convención; auditoría estática; estados de documentos | E1, E2, E4 |

## 2. Rutas y navegación

Sin cambios: `router.jsx` y `navItems.js` ya coinciden con `architecture.md`. El recorrido los verifica.

## 3. Endpoints consumidos

Ninguno nuevo. El recorrido usa los de cada feature; el contrato ya se comprobó con `curl` en cada uno (para `debts`, `savings-plans` y `dashboard-reports` se repitió el 2026-12-01: 200 para Laura, Mateo y ADMIN; 403 para `sin.permisos`).

## 4. Servicios

Ninguno.

## 5. Hooks

Ninguno nuevo.

## 6. Componentes

**Se mueven** (con `git mv`, para conservar el historial) y no cambian de props:

| Componente | De | A | Importadores a actualizar |
|------------|----|---|---------------------------|
| `CatalogSelect` | `src/pages/auth/components/` | `src/components/` | `pages/auth/components/RegisterFields.jsx`, `pages/profile/components/PreferencesForm.jsx` |
| `PasswordField` | `src/pages/auth/components/` | `src/components/` | `pages/auth/components/RegisterFields.jsx`, `pages/auth/LoginPage.jsx`, `pages/profile/components/PasswordForm.jsx` |

Ajuste de rutas internas: en `CatalogSelect`, el import de `ErrorAlert` pasa de `../../../components/ErrorAlert` a `./ErrorAlert`. Ambos cumplen la regla de `components/`: presentacionales, sin servicios ni `useAuth`, todo por props, y los usan dos features (`auth` y `profile`), con lo que cumplen la regla de «dos o más» para vivir en `components/`.

**Se modifica:** `PreferencesForm` (texto de ayuda, §11).

## 7. Estado y flujo de datos

Sin cambios.

## 8. Formularios

Sin cambios, salvo el texto de ayuda de la tarjeta de preferencias (§11).

## 9. Errores y estados

Sin cambios de comportamiento. El recorrido comprueba que cada módulo cumple la tabla de `architecture.md` (CA-02, CA-26 y CA-27).

## 10. Permisos en la interfaz

Sin cambios. Se comprueba que cada pantalla se vea u oculte según `architecture.md` (CA-16 a CA-21).

## 11. Diseño

- **Nota en `PreferencesForm`** (C-02): debajo de los selects, un `Typography` `variant="body2"` con `color="text.secondary"`: «Los montos de la aplicación se muestran siempre en pesos colombianos (COP); la moneda elegida es informativa.». Solo se ve cuando hay formulario (cuentas con preferencias).
- **Convención:** `conventions.md` §Dinero ya se actualizó el 2026-12-01 (confirmado por la persona): los montos se muestran siempre en `COP`.
- **Lista de control por pantalla** (§12-A): título visible y menú activo resaltado · carga, vacío y error con los componentes comunes · colores con su significado · éxitos como oración corta en pasado · destructivas con `ConfirmDialog` · formato de montos, fechas y códigos · todo botón con acción · hover y foco visibles · `disabled` y `loading` · sin desplazamiento horizontal a 375 px · diálogos completos a 375 px.

## 12. Verificación manual

Backend en `dev` con base recién iniciada (reiniciarlo antes del recorrido: los planes de prueba de `savings-plans` quedaron archivados); frontend en `http://localhost:5173`. Una sola persona hace el recorrido (C-05) y anota cada fila en la tabla del informe: `OK` o el hallazgo (con captura solo en los hallazgos, C-06).

**A. Lista de control por pantalla** (se aplica a cada pantalla del §6 de la spec con el usuario que corresponde): CA-01 a CA-11.

**B. Recorrido de los planes de cada feature** (los pasos §12 de su plan, ya escritos):

| Paso | Usuario | Feature y pasos | Cubre |
|------|---------|-----------------|-------|
| B1 | visitante, `laura.perez` | `auth` (`plan/auth.md` §12) y `session-simplify` | CA-29 |
| B2 | `laura.perez` | `profile` (§12, pasos 1 a 19; los pendientes 11, 17 a 19 incluidos) | CA-28 |
| B3 | `laura.perez`, `mateo.rios` | `accounts-categories`, `transactions`, `budgets` (§12 de cada plan, ya verificados por B; revisión rápida de la lista de control) | CA-28 |
| B4 | `laura.perez` | `debts` (§12-1 a §12-21) | CA-28, CA-30 |
| B5 | `laura.perez`, `mateo.rios` | `savings-plans` (§12-1 a §12-31) | CA-28, CA-30 |
| B6 | `laura.perez`, `mateo.rios` | `dashboard-reports` (§12-1 a §12-20) | CA-28, CA-30 |
| B7 | `laura.perez` | `data-display`: las piezas se comprueban en las pantallas que las usan (plan §12) | CA-30 |
| B8 | `admin.sistema` | `admin-catalogs` (§12, pasos 1 a 22; ya confirmados, revisión rápida) | CA-28 |

**C. Barrido de ancho** (todas las pantallas con su usuario): a 375 px sin desplazamiento horizontal de la página, tablas desplazables dentro de su tarjeta, botones bajo el título, menú como cajón, diálogos completos y gráficas legibles (CA-12 a CA-14); a 1280 px contenido alineado de forma consistente (CA-15).

**D. `sin.permisos`:** login → `/profile` con el aviso y menú solo «Perfil» (CA-16); rutas de finanzas, ahorro y administración por URL → 403 con «Ir a mi perfil» y «Cerrar sesión» (CA-17); ruta inexistente → 404 (CA-18).

**E. ADMIN:** menú con «Administración» y «Perfil» (CA-19); `/profile` con «Sin definir» y sin formulario de preferencias (CA-20); un USER en `/admin/...` va a `/forbidden` y no ve «Administración» (CA-21); se anota qué pantallas de finanzas ve hoy (CA-22, C-01).

**F. Sesión y errores:** token borrado + una acción o cambio de pantalla → `/login?expired=1` con el aviso (CA-23); cerrar sesión y volver a una ruta privada (CA-24); backend apagado → «No se pudo conectar con el servidor.» y «Reintentar» que funciona (CA-25); 400, 403, 404 y 409 vistos como indica `architecture.md` en al menos un módulo de cada feature (CA-26); `/debts/9999` y `/savings-plans/9999` → «No encontramos este recurso» (CA-27).

**G. Código y documentación:** `npm run lint` y `npm run build` en verde (CA-31); `grep` de `#hex`, `style=`, `console.log`, `alert(`, `confirm(` y `eslint-disable` sin resultados (CA-32); `CatalogSelect` y `PasswordField` en `components/` (CA-33); `AGENTS.md` y `memory/` sin marcas vencidas (CA-34).

**H. Nota de preferencias:** `laura.perez` en `/profile` → bajo los selects aparece la nota de COP; `admin.sistema` → no aparece (sin formulario) (C-02).

## 13. Riesgos y decisiones

- **El plan no lista hallazgos futuros.** Método: cada hallazgo se anota en la tabla del informe con pantalla, usuario, paso y gravedad. Si es una corrección pequeña de estilo o texto en el código de un feature, se hace en una tarea `fix(<feature>): …` de este feature; si cambia una regla de negocio, un endpoint o el alcance, se detiene y se propone actualizar la spec del feature de origen (RN-06). Los hallazgos que dependen del backend se anotan, no se corrigen.
- **ADMIN y finanzas:** se espera al cambio del backend (`.claude/proposals/backend-admin-permissions.md`, C-01). Cuando se aplique, el ajuste del frontend (`homeRoute`, aviso de `/profile`, `navItems`) será un feature aparte; no se hace aquí para no construir sobre un contrato que va a cambiar.
- **Moneda del perfil:** los montos quedan en `COP` (C-02). Alternativa descartada: aplicar la moneda elegida sin convertir, que cambia el significado de los datos.
- **Mover los componentes antes del recorrido:** así el recorrido ya prueba el código definitivo. Alternativa descartada: moverlos al final (obligaría a repetir la prueba de login, registro y perfil).
- **Recorrido de una sola persona:** más lento, pero da una opinión única sobre la coherencia visual. Riesgo: cansancio; se divide por áreas (§12 B a H) y se anota el avance en el informe.
- **Estados de los features de C:** `debts`, `savings-plans`, `dashboard-reports` y `data-display` pasan a `Implementado` solo cuando su recorrido del paso B esté completo (CA-30).
- **Fuera de la rúbrica pero útil:** el título de la pestaña no se toca (C-03).
- Cambios a la memoria: `conventions.md` §Dinero (ya aplicado). Ninguno en `architecture.md`, salvo que el recorrido encuentre algo.
