import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

import LoadingButton from './LoadingButton';

/**
 * Confirmación de acciones destructivas o irreversibles (eliminar, cerrar plan, retirar aporte…).
 * Responsable: Juan José (Persona B)
 * Props: open, title, message, onConfirm, onCancel, loading (false),
 *        confirmLabel ('Confirmar'), confirmColor ('error').
 */
export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  loading = false,
  confirmLabel = 'Confirmar',
  confirmColor = 'error',
}) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onCancel} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography>{message}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel} disabled={loading}>Cancelar</Button>
        <LoadingButton color={confirmColor} variant="contained" loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}
