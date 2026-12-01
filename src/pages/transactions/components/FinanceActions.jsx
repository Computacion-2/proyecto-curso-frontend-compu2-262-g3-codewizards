import { Button, Stack } from '@mui/material';

// Responsable: Persona B.
export default function FinanceActions({ onEdit, onDelete, onConfirm }) {
  return (
    <Stack direction="row" spacing={1}>
      {onConfirm ? <Button size="small" onClick={onConfirm}>Confirmar</Button> : null}
      <Button size="small" onClick={onEdit}>Editar</Button>
      <Button size="small" color="error" onClick={onDelete}>Eliminar</Button>
    </Stack>
  );
}
