import { Link } from 'react-router';
import { Box, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

/**
 * Título de página + descripción opcional + acciones a la derecha (por ejemplo, botón «Nuevo»).
 * En pantallas pequeñas las acciones bajan debajo del título.
 * Responsable: Persona C
 * Props: title, subtitle?, actions? (nodo), backTo? (ruta del listado; muestra «Volver» en páginas de detalle)
 */
export default function PageHeader({ title, subtitle, actions, backTo }) {
  return (
    <Box sx={{ mb: 3 }}>
      {backTo ? (
        <Button component={Link} to={backTo} size="small" startIcon={<ArrowBackIcon />} sx={{ mb: 1 }}>
          Volver
        </Button>
      ) : null}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">{title}</Typography>
          {subtitle ? <Typography color="text.secondary">{subtitle}</Typography> : null}
        </Box>
        {actions}
      </Box>
    </Box>
  );
}
