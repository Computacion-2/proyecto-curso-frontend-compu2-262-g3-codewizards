import { Link } from 'react-router';
import { Box, Button, Typography } from '@mui/material';

/**
 * 404: ruta inexistente.
 * Responsable: Jhostin (Persona A)
 */
export default function NotFoundPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <Box>
        <Typography variant="h3" gutterBottom>404</Typography>
        <Typography gutterBottom>La página que buscas no existe.</Typography>
        <Button variant="contained" component={Link} to="/">Volver al inicio</Button>
      </Box>
    </Box>
  );
}
