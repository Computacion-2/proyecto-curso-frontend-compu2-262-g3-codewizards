import { Link, useNavigate } from 'react-router';
import { Box, Button, Stack, Typography } from '@mui/material';

import useAuth from '../../../hooks/useAuth';
import { PERMISSIONS, ROLES, hasPermission, hasRole } from '../../../utils/authorities';
import { getHomeRoute } from '../../../utils/homeRoute';

/**
 * Contenido común de las páginas 403 y 404 (públicas, fuera de AppLayout). Los botones dependen de la sesión
 * para no crear bucles:
 *   - sin sesión → «Iniciar sesión» (/login);
 *   - con sesión y FINANCE_READ, o ADMIN → «Volver al inicio» (su ruta de inicio);
 *   - con sesión sin FINANCE_READ y sin rol ADMIN → «Ir a mi perfil» (/profile) y «Cerrar sesión».
 * Responsable: Jhostin (Persona A)
 * Props: code (p. ej. «404»), message.
 */
export default function ErrorPageContent({ code, message }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  let actions;
  if (!isAuthenticated) {
    actions = <Button variant="contained" component={Link} to="/login">Iniciar sesión</Button>;
  } else if (hasPermission(user, PERMISSIONS.FINANCE_READ) || hasRole(user, ROLES.ADMIN)) {
    actions = <Button variant="contained" component={Link} to={getHomeRoute(user)}>Volver al inicio</Button>;
  } else {
    actions = (
      <>
        <Button variant="contained" component={Link} to={getHomeRoute(user)}>Ir a mi perfil</Button>
        <Button variant="outlined" onClick={handleLogout}>Cerrar sesión</Button>
      </>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center', p: 2 }}>
      <Stack spacing={2} sx={{ alignItems: 'center', maxWidth: 480 }}>
        <Typography variant="h3" component="h1">{code}</Typography>
        <Typography>{message}</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          {actions}
        </Stack>
      </Stack>
    </Box>
  );
}
