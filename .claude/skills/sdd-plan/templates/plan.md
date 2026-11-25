# Plan: <Nombre del feature>

| Campo | Valor |
|-------|-------|
| Slug | `<feature>` |
| Spec | [`specs/<feature>.md`](../specs/<feature>.md) |
| Responsable | <Nombre> |
| Rama | `feature/front-<feature>` |
| Estado | Borrador |
| Última actualización | <AAAA-MM-DD> |

## 1. Resumen y trazabilidad

<2–4 líneas del enfoque.>

| HU | Página | Componentes | Endpoints |
|----|--------|-------------|-----------|
| HU-01 | `XPage` | `DataTable`, `EmptyState` | E1 |

## 2. Rutas y navegación

| Ruta | Página | Wrapper | Ítem de menú (`navItems.js`) |
|------|--------|---------|------------------------------|
| `/<recursos>` | `pages/<feature>/XPage.jsx` | `permissions={[FINANCE_READ]}` | «<Etiqueta>», icono `<Icon>` |

## 3. Endpoints consumidos

Base: `VITE_API_URL` (`.../finanzas-personales/rest`). Contrato: backend `plan/<x>.md`.

| # (backend) | Verbo y ruta | Request | Response | Éxito | Errores |
|-------------|--------------|---------|----------|-------|---------|
| E1 | `GET /<recursos>` | — | `XResponse[]` | 200 | 401, 403 |
| E3 | `POST /<recursos>` | `{ name, amount, categoryId }` | `XResponse` | 201 | 400, 401, 403, 404, 409 |

## 4. Servicios (`services/<recurso>Service.js`)

| Función | Endpoint | Devuelve |
|---------|----------|----------|
| `getAll(params)` | E1 | `XResponse[]` |
| `create(body)` | E3 | `XResponse` |

## 5. Hooks

| Hook | Nuevo / existente | Firma | Uso |
|------|-------------------|-------|-----|
| `useFetch` | existente | `useFetch(fetcher, deps)` → `{ data, loading, error, reload }` | carga del listado |

## 6. Componentes

**Reutilizables usados**

| Componente | Props que se pasan |
|------------|--------------------|
| `DataTable` | `columns`, `rows`, `loading`, `emptyMessage` |

**Nuevos** (reutilizables en `components/` o propios en `pages/<feature>/components/`)

| Componente | Ubicación | Props | Por qué no basta uno existente |
|------------|-----------|-------|-------------------------------|
| `XForm` | `pages/<feature>/components/` | `values`, `errors`, `onChange`, `options` | <...> |

## 7. Estado y flujo de datos

| Página | Carga (`useFetch`) y dependencias | Estado local | Después de cada acción |
|--------|-----------------------------------|--------------|------------------------|
| `XPage` | `xService.getAll(filters)`, `[filters]` | `dialogOpen`, `selected`, `filters` | crear/editar → cerrar diálogo, notificar, `reload()` |

## 8. Formularios

**<Crear/editar X>**

| Campo (`name`) | Input | Inicial | Validación del cliente (mensaje del backend) | Opciones |
|----------------|-------|---------|----------------------------------------------|----------|
| `name` | `TextField` | `''` | obligatorio — «El nombre es obligatorio.» | — |
| `categoryId` | `Select` | `''` | obligatorio | `categoryService.getAll()` |

## 9. Errores y estados

| Acción / carga | Código | Cómo se ve |
|----------------|--------|------------|
| Carga del listado | cargando / vacío / error | `Skeleton` / `EmptyState` con «Crear» / `ErrorAlert` con «Reintentar» |
| Crear | 400 con `errors` | `helperText` por campo + `Alert` con `detail` |
| Crear | 409 | `Alert` con `detail` |
| Eliminar | 409 | notificación `error` con `detail` |
| Detalle por URL ajena | 404 | `EmptyState` «No encontramos este recurso» + volver |

## 10. Permisos en la interfaz

| Elemento | Condición |
|----------|-----------|
| Botón «Nuevo», acciones de fila | `hasPermission(user, FINANCE_WRITE)` |

## 11. Diseño

- Estructura: <`PageHeader` con acción «Nuevo»; `Card` con filtros; `DataTable`>.
- Color: <ingresos `success`, gastos `error`>. Iconos: <...>.
- Textos: título «<...>», botones «<...>», éxitos «<X creada.>», confirmación «<¿Eliminar X? Esta acción no se puede deshacer.>».

## 12. Verificación manual

Backend en `dev` con base recién iniciada; frontend en `http://localhost:5173`.

| Paso | Usuario | Acción | Resultado esperado | Cubre |
|------|---------|--------|--------------------|-------|
| 1 | `laura.perez` | Abrir `/<recursos>` | lista con los datos de `data.sql` de Laura | CA-01 |
| 2 | `laura.perez` | Crear con el nombre vacío | error bajo el campo «Nombre» | CA-03 |
| 3 | `sin.permisos` | Abrir `/<recursos>` | redirige a `/forbidden` | CA-0x |

## 13. Riesgos y decisiones

- <Decisión> — <alternativa descartada y por qué>.
- <Diferencia encontrada con el backend o la memoria y propuesta.>
