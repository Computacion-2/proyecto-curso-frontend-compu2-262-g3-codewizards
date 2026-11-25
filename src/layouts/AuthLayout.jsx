import { Outlet } from 'react-router';
import { Box, Paper } from '@mui/material';

/**
 * Layout de login y registro.
 * Responsable: Jhostin (Persona A)
 * TODO: logo, fondo con la paleta y redirigir a "/" si ya hay sesión.
 */
export default function AuthLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', bgcolor: 'background.default' }}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 420 }}>
        <Outlet />
      </Paper>
    </Box>
  );
}
