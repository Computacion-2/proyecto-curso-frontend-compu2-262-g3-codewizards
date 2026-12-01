# Explicación para la sustentación: `ui-polish`

> Documento de estudio. Cuenta **qué** se hizo en el feature `ui-polish` (todos), **cómo**, **por qué** y qué se dejó pendiente.
> Fecha: 2026-12-01 · Rama: `feature/front-ui-polish`.

---

## 1. La idea en una frase

Cuando todos los features estuvieron en `dev`, se hizo una **revisión transversal** contra el requisito 8 del taller (estilos propios, paleta consistente, coherencia visual, todo botón con acción, feedback de hover, foco, deshabilitado y carga, navegación clara) y se corrigió lo que esa revisión encontró. No se agregaron pantallas ni endpoints.

**Rúbrica que toca:** requisito 8 (diseño, 10 %), requisito 5 (ESLint) y, indirectamente, 1 (componentes reutilizables) y 7 (rutas protegidas).

---

## 2. Qué se hizo

| Paso | Resultado |
|------|-----------|
| Revisión estática de `src/` | 0 colores `#hex`/`rgb()` fuera de `theme.js`, 0 `style=`, 0 `console.log`, 0 `alert`/`confirm`, 0 `eslint-disable`; todos los `IconButton` con `aria-label`; los 59 botones con acción; solo existe `index.css` mínimo |
| T01 | `CatalogSelect` y `PasswordField` pasan de `pages/auth/components/` a `components/` (los usan `auth` y `profile`) |
| T02 | La tarjeta de preferencias aclara que los montos se muestran siempre en `COP` |
| Hallazgo #1 (T07) | El backend quitó `FINANCE_*` y `SAVINGS_MANAGE` al ADMIN y le dio `CATALOG_ADMIN`; el frontend se adaptó (ver §3) |
| Recorrido | Parcial: login, registro, `sin.permisos`, perfil y ADMIN confirmados; el resto se omitió por tiempo |

**Decisiones, para poder defenderlas:**

| # | Decisión | Por qué |
|---|----------|---------|
| C-01 | El ajuste del ADMIN espera al backend | Construir sobre un contrato que iba a cambiar obligaba a rehacerlo |
| C-02 | Los montos se muestran siempre en `COP` | El backend guarda solo números y no convierte; cambiar el símbolo sin convertir cambiaría el significado del dato |
| C-03 | El título de la pestaña no cambia | Cada pantalla ya tiene su título visible y no está en la rúbrica |
| C-04 | Componentes compartidos en `components/` | Los usan dos features |
| C-05 y C-06 | Una persona recorre todo; evidencia en una tabla del informe | Opinión única sobre la coherencia; capturas solo de hallazgos |

---

## 3. El cambio de permisos del ADMIN

El ADMIN era un usuario de finanzas sin datos: tenía `FINANCE_READ`, `FINANCE_WRITE` y `SAVINGS_MANAGE` y veía cuentas, movimientos, ahorro y reportes vacíos. El backend lo corrigió con un permiso propio, `CATALOG_ADMIN` (categorías globales y lectura de tipos de cuenta). En el frontend:

| Archivo | Cambio |
|---------|--------|
| `utils/authorities.js` | Constante `CATALOG_ADMIN` |
| `utils/homeRoute.js` | El ADMIN sin `FINANCE_READ` entra por `/admin/currencies` |
| `router/ProtectedRoute.jsx` | Prop `anyPermissions` (basta uno de la lista); la lógica pasa a una función `isAllowed` para respetar la complejidad ≤ 10 |
| `router/router.jsx`, `layouts/navItems.js`, `layouts/NavList.jsx` | «Categorías» se ve y se abre con `FINANCE_READ` o `CATALOG_ADMIN` |
| `pages/profile/ProfilePage.jsx` | El aviso «Tu cuenta aún no tiene permisos asignados.» no sale para un ADMIN |
| `pages/errors/components/ErrorPageContent.jsx` | El ADMIN ve «Volver al inicio» |
| `pages/categories/*` | Un ADMIN sin `FINANCE_WRITE` solo ve y crea globales: sin pestañas ni casilla «global» |

**Para explicarlo:** *S16 — las guardas de ruta solo ocultan pantallas; el backend decide (un `POST` de categoría propia del ADMIN responde 403 aunque la interfaz no lo ofrezca).*

---

## 4. Preguntas para la sustentación

1. **¿Por qué el ADMIN ya no ve Finanzas?** No tiene datos propios; el backend le dio un permiso dedicado y el menú, que sigue los permisos del token, se adapta solo.
2. **¿Por qué la ruta de Categorías usa `anyPermissions`?** Porque la abren dos tipos de sesión con permisos distintos: quien tiene `FINANCE_READ` o quien tiene `CATALOG_ADMIN`.
3. **¿Por qué los montos están siempre en COP aunque el perfil tenga otra moneda?** Sin conversión de valores, cambiar la moneda cambiaría el significado del dato.
4. **¿Cómo se verifica el diseño sin pruebas automáticas?** Lint estricto (ESLint bloquea colores sueltos, `alert`, `console`), revisión estática con `grep` y recorrido manual contra el backend real.
5. **¿Qué quedó pendiente?** El recorrido de las pantallas de B y C a 375 y 1280 px y la verificación de sesión vencida y errores en todos los módulos.
