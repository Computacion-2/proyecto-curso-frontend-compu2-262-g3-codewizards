# Spec: Pulido de la interfaz (ui-polish)

| Campo | Valor |
|-------|-------|
| Slug | `ui-polish` |
| Responsable | Todos (A — Jhostin, B — Juan José, C) |
| Estado | Implementado (parcial: recorridos omitidos) |
| Última actualización | 2026-12-01 |
| Fuentes | `.claude/memory/prd.md` (rúbrica, requisito 8, backlog); `conventions.md` (§Diseño, §Errores, §Autorización en la UI, §Dinero); `architecture.md`; `AGENTS.md` (pendientes de cada feature); `.claude/proposals/backend-admin-permissions.md`. No consume endpoints nuevos. |

## 1. Contexto y objetivo

Todos los features del backlog ya están en `dev`. Este feature no agrega pantallas ni endpoints: **revisa lo construido como un todo** contra el requisito 8 del taller (estilos propios, paleta consistente, coherencia visual, todo botón con acción, feedback en hover/foco/deshabilitado/carga, navegación clara) y cierra lo que quedó pendiente de los recorridos manuales, para llegar a la sustentación con la app funcionando de extremo a extremo con USER, ADMIN y `sin.permisos`.

Una revisión de código previa (2026-12-01) ya encontró limpio lo mecánico: sin colores `#hex` ni `rgb()` fuera de `theme.js`, sin atributo `style`, sin `console.log`/`alert`/`confirm`, todos los `IconButton` con `aria-label`, `lang="es"` y título del documento. Lo que falta es lo que solo se ve en el navegador.

## 2. Actores y visibilidad

| Actor | Permiso o rol | Qué se revisa |
|-------|---------------|---------------|
| USER (`laura.perez`, `mateo.rios`) | `FINANCE_*`, `SAVINGS_MANAGE` | Todas las pantallas de finanzas, ahorro, reportes y perfil. |
| ADMIN (`admin.sistema`) | rol `ADMIN` | Administración, perfil y lo que hoy ve del resto (ver C-01). |
| Sin permisos (`sin.permisos@icesi.edu.co`) | — | Login → `/profile` con el aviso; `/forbidden`; menú reducido. |
| Visitante | — | `/login`, `/register`, redirecciones. |

## 3. Historias de usuario

### HU-01: Coherencia visual en todas las pantallas
Como persona que usa la app quiero que todas las pantallas se vean y se comporten igual para no tener que reaprender cada módulo.

**Criterios de aceptación**

- **CA-01** — Dado cualquier pantalla privada, cuando se abre, entonces tiene un título de página visible (`PageHeader`) y el ítem del menú lateral resaltado corresponde a la ruta.
- **CA-02** — Dadas las pantallas de listado, cuando están cargando, vacías o con error, entonces muestran respectivamente un indicador de carga, un `EmptyState` con una acción o un `ErrorAlert` con «Reintentar» (un 403 sale como advertencia sin «Reintentar»), y no un mensaje distinto por módulo.
- **CA-03** — Dado un color con significado (ingresos y «me deben» en verde, gastos y «yo debo» en rojo, avisos de presupuesto en ámbar, acción principal en azul), cuando aparece en cualquier pantalla, entonces significa lo mismo que en las demás.
- **CA-04** — Dado un texto de éxito de una acción, cuando aparece, entonces es una oración corta en pasado y con punto («Cuenta creada.», «Movimiento eliminado.»).
- **CA-05** — Dadas las acciones de eliminar, cerrar o retirar, cuando se pulsan, entonces piden confirmación con el mismo diálogo y el mismo estilo de botón (`error`).
- **CA-06** — Dado un monto, una fecha o un código del dominio, cuando se muestra, entonces usa el formato común («$ 1.234.568», «28 de nov de 2026», «Activa»), nunca el valor crudo del API.

### HU-02: Todo elemento interactivo responde
Como persona que usa la app quiero ver que cada botón hace algo y me dice cuándo está trabajando para saber qué está pasando.

**Criterios de aceptación**

- **CA-07** — Dado cualquier botón o enlace de la app, cuando se pulsa, entonces navega, abre un diálogo o envía algo; no hay botones con apariencia clicable sin acción.
- **CA-08** — Dado cualquier botón de envío, cuando la petición está en curso, entonces muestra carga y queda deshabilitado, y los campos del formulario también.
- **CA-09** — Dado cualquier botón, enlace, ítem de menú o fila clicable, cuando el puntero pasa por encima o recibe el foco del teclado, entonces se ve el cambio de estado (hover y foco visible).
- **CA-10** — Dado un botón cuya acción no aplica (formulario incompleto, catálogo sin cargar, plan cerrado), cuando se muestra, entonces está deshabilitado o no se muestra.
- **CA-11** — Dado el teclado, cuando se recorre una pantalla con `Tab`, entonces el orden es lógico y los diálogos se cierran con `Esc` salvo mientras envían.

### HU-03: Pantallas legibles en celular y en escritorio
Como persona que abre la app en un celular quiero poder usar cada pantalla sin desplazarme de lado.

**Criterios de aceptación**

- **CA-12** — Dada cualquier pantalla a 375 px de ancho, cuando se abre, entonces no hay desplazamiento horizontal de la página: las tablas se desplazan dentro de su tarjeta, los botones de acción bajan debajo del título y el menú es un cajón que se abre con el botón de la barra.
- **CA-13** — Dado cualquier diálogo a 375 px, cuando se abre, entonces se ve completo y sus botones son alcanzables.
- **CA-14** — Dadas las gráficas de reportes y del inicio a 375 px, cuando se abren, entonces se ven completas, con etiquetas legibles.
- **CA-15** — Dada cualquier pantalla a 1280 px, cuando se abre, entonces el contenido está centrado o alineado de forma consistente con las demás y no queda excesivamente ancho.

### HU-04: Experiencia correcta para `sin.permisos`
Como persona con sesión pero sin permisos quiero entender qué puedo hacer y no quedarme en una pantalla que no responde.

**Criterios de aceptación**

- **CA-16** — Dado `sin.permisos`, cuando inicia sesión, entonces llega a `/profile` con el aviso «Tu cuenta aún no tiene permisos asignados.»; el menú solo muestra «Perfil».
- **CA-17** — Dado `sin.permisos`, cuando abre por URL cualquier ruta de finanzas, ahorro o administración, entonces ve la página 403 con «Ir a mi perfil» y «Cerrar sesión», sin bucles.
- **CA-18** — Dada una ruta que no existe, cuando se abre con o sin sesión, entonces se ve la página 404 con los botones que corresponden a la sesión.

### HU-05: Experiencia correcta para el ADMIN
Como ADMIN quiero que la app me muestre lo que me corresponde y me lleve a donde trabajo.

**Criterios de aceptación**

- **CA-19** — Dado el ADMIN, cuando abre el menú, entonces ve la sección «Administración» (Monedas, Programas, Tipos de cuenta) y «Perfil».
- **CA-20** — Dado el ADMIN, cuando abre `/profile`, entonces ve «Sin definir» en programa y moneda y la tarjeta de preferencias sin formulario.
- **CA-21** — Dado un USER, cuando abre cualquier ruta `/admin/...`, entonces va a `/forbidden` y el menú no muestra «Administración».
- **CA-22** — Dado el ADMIN, mientras el backend no cambie sus permisos, cuando abre el menú, entonces sigue viendo las pantallas de finanzas personales y se revisa con lo que ve hoy (C-01). Cuando el backend aplique la propuesta `CATALOG_ADMIN` (`.claude/proposals/backend-admin-permissions.md`), el ajuste del frontend se hace en un feature aparte.

### HU-06: Sesión y errores consistentes
Como persona que usa la app quiero que los errores y la sesión vencida se manejen igual en todas las pantallas.

**Criterios de aceptación**

- **CA-23** — Dado un token vencido o borrado, cuando se hace cualquier acción o se cambia de pantalla que pida datos, entonces va a `/login?expired=1` con el aviso «Tu sesión expiró. Inicia sesión de nuevo.».
- **CA-24** — Dado un cierre de sesión, cuando se pulsa «Cerrar sesión», entonces va a `/login` y una ruta privada ya no se abre sin volver a iniciar sesión.
- **CA-25** — Dado el backend apagado, cuando se abre o se recarga una pantalla con datos, entonces ve «No se pudo conectar con el servidor.» con «Reintentar», que funciona al encender el backend.
- **CA-26** — Dadas las acciones que responden 400, 403, 404 o 409, cuando fallan, entonces se ven como indica `architecture.md` (campo, `Alert`, notificación), en todos los módulos.
- **CA-27** — Dado un recurso inexistente por URL (`/debts/9999`, `/savings-plans/9999`), cuando se abre, entonces se ve «No encontramos este recurso» con botón para volver.

### HU-07: Recorrido completo y evidencia
Como equipo quiero un recorrido completo con USER, ADMIN y `sin.permisos` y un registro de lo comprobado para presentar la app con seguridad.

**Criterios de aceptación**

- **CA-28** — Dada una base recién iniciada del backend, cuando una sola persona recorre todas las pantallas con los usuarios semilla (C-05), entonces cada paso del recorrido del plan (§12) de cada feature queda marcado como comprobado o con el hallazgo anotado en una tabla del informe de `ui-polish` (C-06); solo los hallazgos llevan captura.
- **CA-29** — Dado el feature `session-simplify`, cuando se recorre login, logout, token vencido, ruta protegida sin sesión, 403 y 404, entonces queda comprobado y su fila de `AGENTS.md` actualizada.
- **CA-30** — Dados los features `debts`, `savings-plans`, `dashboard-reports`, `data-display` y `profile` con recorridos pendientes, cuando se completan, entonces sus spec, plan y tareas pasan a `Implementado`.
- **CA-31** — Dado el `npm run lint` y el `npm run build`, cuando se ejecutan sobre `dev`, entonces terminan sin errores ni warnings.

### HU-08: Limpieza y consistencia del código
Como equipo quiero que lo construido por tres personas se lea como una sola base de código para poder explicarlo en la sustentación.

**Criterios de aceptación**

- **CA-32** — Dado el código de `src/`, cuando se revisa, entonces no hay colores sueltos, `style`, `console.log`, `alert`, `confirm` ni `eslint-disable`.
- **CA-33** — Dados los componentes que dos features usan (`CatalogSelect` y `PasswordField`, hoy en `pages/auth/components/`), cuando se revisan, entonces viven en `components/` (decisión C-04).
- **CA-34** — Dada la documentación (`AGENTS.md`, `memory/`), cuando se revisa, entonces refleja el estado real: sin marcas «objetivo» vencidas ni filas de features desactualizadas.

## 4. Reglas

| Id | Regla | Origen |
|----|-------|--------|
| RN-01 | Los colores salen solo de `theme/theme.js`; los significados son fijos (ingresos y «me deben» → `success`; gastos y «yo debo» → `error`; avisos de presupuesto → `warning`; acción principal → `primary`). | `conventions.md` §Diseño |
| RN-02 | Todo botón o enlace tiene una acción; todo elemento interactivo tiene hover, foco visible, `disabled` y `loading` cuando aplica. | prd requisito 8 |
| RN-03 | Cargas con indicador, vacíos con `EmptyState` y acción, errores con `ErrorAlert`; 403 como advertencia sin «Reintentar». | `conventions.md`; `architecture.md` |
| RN-04 | Las acciones destructivas pasan por `ConfirmDialog`. | `conventions.md` §Formularios |
| RN-05 | El backend decide la autorización; la UI solo oculta o deshabilita, y siempre maneja el 403. | `architecture.md` |
| RN-06 | Un cambio en este feature no modifica reglas de negocio, endpoints ni el alcance del `prd.md`. | prd |
| RN-07 | Los hallazgos de una pantalla se corrigen en el código de su feature, sin cambiar su contrato con el backend. | decisión del equipo |
| RN-08 | La verificación es lint + build + recorrido manual contra el backend real; no hay pruebas automatizadas. | prd §Fuera del alcance |
| RN-09 | Los montos se muestran siempre en `COP`, sin importar la moneda del perfil: el backend guarda solo números y no convierte entre monedas, así que cambiar el símbolo sin convertir cambiaría el significado del dato. | C-02; backend `review-accounts` §8 (sin conversión) |
| RN-10 | El recorrido completo lo hace una sola persona y su evidencia es una tabla de pasos en el informe, con capturas solo de los hallazgos. | C-05, C-06 |

## 5. Datos que se muestran

No aplica: este feature no agrega datos. Revisa el formato de los existentes (`MoneyText`, `formatDate`, `getCodeInfo`).

## 6. Pantallas y acciones

| Pantalla | Ruta | Protección | Feature de origen |
|----------|------|------------|-------------------|
| Login, registro | `/login`, `/register` | pública | `auth` |
| Perfil | `/profile` | sesión | `profile` |
| Administración (3 catálogos) | `/admin/*` | rol `ADMIN` | `admin-catalogs` |
| 403 y 404 | `/forbidden`, `*` | pública | `front-foundation` |
| Inicio y reportes | `/`, `/reports` | `FINANCE_READ` | `dashboard-reports` |
| Deudas y detalle | `/debts`, `/debts/:debtId` | `FINANCE_READ` | `debts` |
| Planes de ahorro, detalle e invitaciones | `/savings-plans...` | `SAVINGS_MANAGE` | `savings-plans` |
| Cuentas y categorías | `/accounts`, `/categories` | `FINANCE_READ` | `accounts-categories` |
| Movimientos y recurrentes | `/transactions`, `/recurring` | `FINANCE_READ` | `transactions` |
| Presupuestos | `/budgets` | `FINANCE_READ` | `budgets` |

Una sola persona recorre todas (C-05). Los hallazgos se corrigen en el código del feature de origen (RN-07).

## 7. Dependencias

- **Necesita de:** todos los features anteriores (en `dev`); el backend corriendo con base recién iniciada.
- **Ofrece a:** la sustentación.
- **Backend:** ninguno. Depende, para HU-05 (CA-22), de la propuesta `.claude/proposals/backend-admin-permissions.md`, que decide el equipo en el SDD del backend.

## 8. Fuera de alcance

- Pantallas, campos, endpoints o reglas de negocio nuevas; cambios al backend.
- Usar la moneda de preferencias para formatear montos o convertir valores entre monedas (C-02).
- Un título de pestaña distinto por pantalla (C-03): se queda «Finanzas Personales».
- Ajustar el frontend al nuevo modelo de permisos del ADMIN (C-01): va en un feature aparte cuando el backend lo aplique.
- Modo oscuro, internacionalización, animaciones, rediseño de la identidad visual.
- Pruebas automatizadas y despliegue.

## 9. Preguntas abiertas

Ninguna. Resueltas en la ronda 1 de §10.

## 10. Clarificaciones

### Ronda 1 — 2026-12-01

| # | Pregunta | Opciones consideradas | Decisión | Afecta a |
|---|----------|-----------------------|----------|----------|
| C-01 | El ADMIN semilla ve Finanzas porque el backend le da `FINANCE_*` y `SAVINGS_MANAGE`. ¿Cómo se trata? | A) Esperar al cambio del backend · B) Ocultar Finanzas al ADMIN en el frontend ahora · C) Dejarlo como está | A) Se espera al backend (propuesta `CATALOG_ADMIN`). Mientras tanto el ADMIN se revisa con lo que ve hoy; el ajuste del frontend es un feature aparte. | HU-05, CA-22, §8 |
| C-02 | ¿La moneda del perfil se aplica a los montos? | A) Mantener `COP` y ajustar `conventions.md` · B) Aplicar la moneda del perfil en todas las pantallas | A) Se mantiene `COP`: sin conversión de valores, cambiar el símbolo cambiaría el significado del dato. La moneda del perfil queda como preferencia informativa. | RN-09, §8 |
| C-03 | ¿Título de la pestaña distinto por pantalla? | A) Dejar «Finanzas Personales» · B) Un título por pantalla | A) Se deja como está. | §8 |
| C-04 | ¿Se mueven `CatalogSelect` y `PasswordField` a `components/`? | A) Sí, tarea pequeña · B) Dejarlos en `pages/auth/components/` | A) Sí: los usan `auth` y `profile` (dos features). | HU-08, CA-33 |
| C-05 | ¿Cómo se reparte el recorrido manual? | A) Cada quien lo suyo + revisión cruzada · B) Una sola persona recorre todo | B) Una sola persona recorre todo. | HU-07, CA-28, RN-10, §6 |
| C-06 | ¿Qué evidencia se guarda? | A) Tabla de pasos en el informe, capturas solo de hallazgos · B) Capturas de cada pantalla a 375 y 1280 px | A) Tabla de pasos en el informe; capturas solo de los hallazgos. | HU-07, CA-28, RN-10 |

**Cambios aplicados a la spec**

- Estado `Clarificada`; §9 sin preguntas abiertas.
- CA-22 (el ADMIN se revisa con lo que ve hoy) y CA-28 (una sola persona, tabla de pasos, capturas solo de hallazgos).
- Nuevas RN-09 (montos siempre en `COP`) y RN-10 (recorrido y evidencia). §6 con «Feature de origen» en lugar de reparto por persona. §8 suma el título de pestaña, la conversión de moneda y el ajuste del ADMIN en el frontend.

**Cambios pendientes fuera de la spec** (requieren confirmación)

- `conventions.md` §Dinero: reemplazar la frase «la de las preferencias del usuario cuando exista `profile`» por «siempre `COP`: el backend no convierte entre monedas» (C-02).
- Posible mejora de `profile` (a decidir en el plan): una nota en la tarjeta de preferencias que diga que los montos se muestran siempre en `COP`, para que la moneda elegida no confunda.
- SDD del backend: abrir la propuesta de permisos del ADMIN (`.claude/proposals/backend-admin-permissions.md`) para resolver C-01.
