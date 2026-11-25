import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

/**
 * Diálogo para crear/editar (los campos van como children).
 * Responsable: Persona B
 * Props: open, title, onClose, onSubmit, submitting?, submitLabel?
 * TODO: <form onSubmit>, botón con loading y deshabilitado mientras se envía.
 */
export default function FormDialog({ open, title, onClose, onSubmit, children }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button variant="contained" onClick={onSubmit}>Guardar</Button>
      </DialogActions>
    </Dialog>
  );
}
