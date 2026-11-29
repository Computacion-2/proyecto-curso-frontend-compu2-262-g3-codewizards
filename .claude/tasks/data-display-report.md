# Informe de implementación: Presentación de datos (data-display)

| Campo | Valor |
|-------|-------|
| Slug | `data-display` |
| Rama | `feature/front-data-display` |
| Fecha de inicio | 2026-11-29 |

## 1. Análisis de reutilización

### Se reutiliza tal cual

| Elemento | Ubicación | Para qué |
|----------|-----------|----------|
| `EmptyState` | `components/` | Estado vacío de `ChartCard`. |
| `ErrorAlert` | `components/` | Errores de carga en el demo (como lo harán las páginas). |
| `useFetch` | `hooks/` | Sin cambios (C-06); se demuestra en T07. |
| `CATEGORY_TYPES` | `constants/domainCodes.js` | Se conserva su forma `{ label, color }` para las demás tablas. |
| `@mui/x-charts` 9.18 (`BarChart`) | dependencia existente | Gráfica de ejemplo dentro de `ChartCard`. |

### Se extiende

| Elemento | Ubicación | Cambio necesario |
|----------|-----------|------------------|
| `format.js`, `domainCodes.js` | `utils/`, `constants/` | Completar stubs. |
| `MoneyText`, `PageHeader`, `StatCard`, `ChartCard` | `components/` | Completar stubs conservando las props que ya usan 17 páginas stub (`PageHeader title`). |
| `router.jsx` | `router/` | Ruta temporal `/data-display-demo` (se quita en T08). |

### Se crea nuevo

| Elemento | Motivo |
|----------|--------|
| `pages/data-display-demo/` (temporal) | No hay páginas que usen las piezas todavía (C-07). |

### Contradicciones entre el código, la memoria y el backend

- `useFetch` usa `useRef`, `useCallback` y `AbortController` (fuera de S14–S16). Se deja como está por decisión C-06, pendiente de que la persona lo hable con A.
- El backend no está en esta máquina; las piezas no consumen endpoints, así que no bloquea.

### Impacto en el plan

- Ninguno.

## 2. Bitácora

| Tarea | Commit | Archivos | Verificación | Desviaciones |
|-------|--------|----------|--------------|--------------|
| T01 | `138d9e0` | 5 | lint + build + funciones probadas con Node (también con la zona horaria del equipo en Asia/Tokyo): «$ 1.234.568», «$ 0», «US$ 1.234,50», «28 de nov de 2026», `2026-11-28`, `{ month: 11, year: 2026 }`. Recorrido en navegador pendiente | Ninguna. |
| T02 | `edffe45` | 2 | lint + build. Recorrido pendiente | Ninguna. |
| T03 | `b39ea78` | 4 | lint + build. Recorrido pendiente | Ninguna. |
| T04 | `6bebef2` | 3 | lint + build (las 17 páginas stub compilan). Recorrido pendiente | El ejemplo con `backTo` apunta a `/profile` (no a la misma página) para que se note la navegación al pulsar «Volver». |
| T05 | `ec76646` | 3 | lint + build. Recorrido pendiente | Ninguna. |
| T06 | `ee672ee` | 3 | lint + build. Recorrido pendiente | `ChartCard` separa el contenido en `ChartCardBody` (mismo archivo), como `DataTableBody`, para mantener cada función simple. Los colores de la gráfica se leen del tema con `useTheme()`. |
| T07 | `5b79bd8` | 2 | lint + build. Recorrido pendiente | Ninguna; `useFetch` sin cambios. |

> El backend no está corriendo ni está en esta máquina, así que no se pudo iniciar sesión para abrir `/data-display-demo`. Los recorridos (plan §12, pasos 1–13) quedan para la persona; T08 se hace después.
