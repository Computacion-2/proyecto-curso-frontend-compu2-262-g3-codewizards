import { Navigate, Outlet, useLocation } from 'react-router';
import { Box, Paper } from '@mui/material';

import useAuth from '../hooks/useAuth';
import { getHomeRoute } from '../utils/homeRoute';
import AuthBrand from './AuthBrand';

/**
 * Layout de login y registro: pantalla dividida (presentación a la izquierda, formulario a la derecha).
 * Responsable: Jhostin (Persona A)
 *
 * - Con sesión activa redirige a `location.state.from` (si la persona venía de una ruta protegida)
 *   o, si no, a su ruta de inicio (`getHomeRoute`). Así el login no necesita navegar por su cuenta.
 * - En pantallas pequeñas la presentación se oculta y el nombre de la app queda sobre el formulario.
 * - El panel pertenece al layout: al pasar de /login a /register no se vuelve a pintar.
 */
export default function AuthLayout() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={location.state?.from ?? getHomeRoute(user)} replace />;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
        bgcolor: 'background.default',
      }}
    >
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          alignItems: 'center',
          justifyContent: 'center',
          p: 6,
          background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
        }}
      >
        <AuthBrand variant="panel" />
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          p: 2,
        }}
      >
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <AuthBrand variant="inline" />
        </Box>
        <Paper sx={{ p: 4, width: '100%', maxWidth: 420 }}>
          <Outlet />
        </Paper>
      </Box>
    </Box>
  );
}
