import { Link } from 'react-router';
import { Box, Button, Typography } from '@mui/material';

/**
 * 403: el usuario no tiene el rol o permiso de la ruta.
 * Responsable: Jhostin (Persona A)
 */
export default function ForbiddenPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <Box>
        <Typography variant="h3" gutterBottom>403</Typography>
        <Typography gutterBottom>No tienes permiso para ver esta página.</Typography>
        <Button variant="contained" component={Link} to="/">Volver al inicio</Button>
      </Box>
    </Box>
  );
}
