import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';

/**
 * Confirmación de acciones destructivas (eliminar, cerrar plan, retirar aporte…).
 * Responsable: Persona B
 * Props: open, title, message, onConfirm, onCancel, loading?, confirmLabel?
 * TODO: botón de confirmar con loading y color error.
 */
export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  return (
    <Dialog open={open} onClose={onCancel}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography>{message}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>Cancelar</Button>
        <Button color="error" variant="contained" onClick={onConfirm}>Confirmar</Button>
      </DialogActions>
    </Dialog>
  );
}
