import { Box, Typography } from '@mui/material';

/**
 * Título de página + acciones a la derecha (por ejemplo, botón "Nuevo").
 * Responsable: Persona C
 * Props: title, subtitle?, actions? (nodo)
 * TODO: estilos responsive y breadcrumbs opcionales.
 */
export default function PageHeader({ title, subtitle, actions }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
      <Box>
        <Typography variant="h4">{title}</Typography>
        {subtitle ? <Typography color="text.secondary">{subtitle}</Typography> : null}
      </Box>
      {actions}
    </Box>
  );
}
