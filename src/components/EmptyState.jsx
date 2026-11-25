import { Box, Typography } from '@mui/material';

/**
 * Estado vacío con mensaje y acción opcional ("Crea tu primera cuenta").
 * Responsable: Jhostin (Persona A)
 * Props: message, action? (nodo)
 * TODO: icono e ilustración acordes al tema.
 */
export default function EmptyState({ message, action }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      <Typography color="text.secondary" gutterBottom>{message}</Typography>
      {action}
    </Box>
  );
}
