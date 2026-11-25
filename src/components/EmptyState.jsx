import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

/**
 * Estado vacío con icono, mensaje y acción opcional ("Crea tu primera cuenta").
 * Responsable: Jhostin (Persona A)
 * Props: message, action? (nodo), icon? (componente de icono; por defecto InboxOutlinedIcon)
 */
export default function EmptyState({ message, action = null, icon: Icon = InboxOutlinedIcon }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      <Icon sx={{ fontSize: 56, color: 'text.disabled', mb: 1 }} />
      <Typography color="text.secondary" gutterBottom>{message}</Typography>
      {action}
    </Box>
  );
}
