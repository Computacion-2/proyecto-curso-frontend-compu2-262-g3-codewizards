import { useState } from 'react';
import { Stack, TextField } from '@mui/material';

import * as debtService from '../../../services/debtService';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import { todayInBogota } from '../../../utils/format';

/** Valores del formulario: monto vacío y fecha = hoy (registrar) o los del abono (editar). */
function toFormValues(payment) {
  if (!payment) {
    return { amount: '', date: todayInBogota() };
  }
  return { amount: String(payment.amount), date: payment.date };
}

/** Solo lo obvio, con los mensajes del backend (RN-09). */
function validate(values) {
  const errors = {};
  if (!(Number(values.amount) > 0)) {
    errors.amount = 'El monto debe ser mayor que cero.';
  }
  if (!values.date) {
    errors.date = 'La fecha es obligatoria.';
  }
  return errors;
}

/**
 * Diálogo para registrar o corregir un abono. Igual que DebtFormDialog, la sección lo monta
 * solo mientras está abierto. La fecha se limita entre el origen de la deuda y hoy (C-04, RN-15).
 * Responsable: Persona C
 * Props: debt (DebtResponse), payment (null = registrar), onClose, onSaved()
 */
export default function DebtPaymentFormDialog({ debt, payment = null, onClose, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(payment));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const editing = Boolean(payment);

  const save = async (formValues) => {
    const clientErrors = validate(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      // Body con exactamente los campos de DebtPaymentRequest (RN-08).
      const body = { amount: Number(formValues.amount), date: formValues.date };
      if (editing) {
        await debtService.updatePayment(debt.id, payment.id, body);
      } else {
        await debtService.createPayment(debt.id, body);
      }
      notify(editing ? 'Abono actualizado.' : 'Abono registrado.', 'success');
      onSaved();
    } catch (error) {
      const status = error.response?.status;
      if (status === 403) {
        notify(getErrorMessage(error), 'warning');
        onClose();
      } else if (status === 404) {
        // architecture.md: 404 en una acción → notificación `error` y recargar (onSaved cierra y recarga).
        notify(getErrorMessage(error), 'error');
        onSaved();
      } else {
        // 400: sobrepago, fecha fuera de rango o errores por campo (RN-05).
        setFieldErrors(getFieldErrors(error));
        setFormError(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open
      title={editing ? 'Editar abono' : 'Registrar abono'}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <Stack spacing={2}>
        <TextField
          label="Monto" name="amount" type="number" value={values.amount} onChange={handleChange}
          error={Boolean(errors.amount)} helperText={errors.amount} disabled={submitting}
          required autoFocus slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
        />
        <TextField
          label="Fecha" name="date" type="date" value={values.date} onChange={handleChange}
          error={Boolean(errors.date)} helperText={errors.date} disabled={submitting} required
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: debt.originDate, max: todayInBogota() } }}
        />
      </Stack>
    </FormDialog>
  );
}
