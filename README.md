# Finanzas Personales — Frontend

SPA en React + Vite que consume el API REST de Spring Boot (`finanzas-personales`).

## Stack

React 19 · React Router 8 (`react-router`) · Axios · jwt-decode · Material UI · MUI X Charts · ESLint

## Puesta en marcha

```bash
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:8080/finanzas-personales/rest
npm run dev               # http://localhost:5173 (origen permitido por CORS en el backend)
npm run lint              # debe terminar con 0 errores y 0 warnings
```

## Estructura

```
src/
├── api/axiosClient.js      Instancia de Axios (token JWT en cada request)
├── services/               Una función por endpoint del backend
├── context/                AuthContext/AuthProvider (sesión) y Notification (snackbar)
├── hooks/                  useAuth, useFetch, useForm, useDebounce, useNotification
├── router/                 router.jsx y ProtectedRoute (autenticación + rol/permiso)
├── layouts/                AppLayout (menú lateral), AuthLayout (login/registro), navItems
├── components/             Componentes reutilizables (DataTable, FormDialog, StatCard…)
├── pages/                  Una carpeta por vista
├── theme/theme.js          Paleta y tipografía únicas de la app
└── utils/                  session, authorities, apiError, format
```

Cada archivo indica en su encabezado quién es el responsable y qué falta (`TODO`).
La división del trabajo está en [CONTRIBUTING.md](CONTRIBUTING.md) y el flujo SDD (specs, planes y tareas) en [AGENTS.md](AGENTS.md).
