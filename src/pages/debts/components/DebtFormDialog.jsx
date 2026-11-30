import { useState } from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';

import * as debtService from '../../../services/debtService';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { DEBT_TYPES } from '../../../constants/domainCodes';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import { todayInBogota } from '../../../utils/format';

const EMPTY_VALUES = { counterparty: '', type: 'D', totalAmount: '', originDate: '', dueDate: '', description: '' };
const TYPE_OPTIONS = Object.entries(DEBT_TYPES);
const REQUIRED_DATE = 'La fecha es obligatoria.';

/** Valores del formulario: vacíos con origen = hoy (crear) o los de la deuda (editar). */
function toFormValues(debt) {
  if (!debt) {
    return { ...EMPTY_VALUES, originDate: todayInBogota() };
  }
  return {
    counterparty: debt.counterparty,
    type: debt.type,
    totalAmount: String(debt.totalAmount),
    originDate: debt.originDate,
    dueDate: debt.dueDate,
    description: debt.description ?? '',
  };
}

/** Body con exactamente los campos de DebtRequest (RN-08). */
function toBody(values) {
  return {
    counterparty: values.counterparty.trim(),
    type: values.type,
    totalAmount: Number(values.totalAmount),
    originDate: values.originDate,
    dueDate: values.dueDate,
    description: values.description.trim() || null,
  };
}

/** Solo lo obvio, con los mensajes del backend (RN-09). La validación que cuenta es la del servidor. */
function validate(values) {
  const errors = {};
  if (!values.counterparty.trim()) {
    errors.counterparty = 'La contraparte es obligatoria.';
  }
  if (!(Number(values.totalAmount) > 0)) {
    errors.totalAmount = 'El monto debe ser mayor que cero.';
  }
  if (!values.originDate) {
    errors.originDate = REQUIRED_DATE;
  }
  if (!values.dueDate) {
    errors.dueDate = REQUIRED_DATE;
  }
  return errors;
}

/**
 * Diálogo para crear o editar una deuda. Maneja su formulario y la llamada al servicio (plan §13).
 * La página lo monta solo mientras está abierto: así cada apertura empieza con un formulario nuevo
 * (los valores de la deuda o los de «crear») sin un useEffect que lo reinicie.
 * Responsable: Persona C
 * Props: debt (null = crear), onClose, onSaved(savedDebt)
 */
export default function DebtFormDialog({ debt = null, onClose, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(debt));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const editing = Boolean(debt);

  const save = async (formValues) => {
    const clientErrors = validate(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const body = toBody(formValues);
      const saved = editing ? await debtService.update(debt.id, body) : await debtService.create(body);
      notify(editing ? 'Deuda actualizada.' : 'Deuda creada.', 'success');
      onSaved(saved);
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
      title={editing ? 'Editar deuda' : 'Nueva deuda'}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <Stack spacing={2}>
        <TextField
          label="Contraparte" name="counterparty" value={values.counterparty} onChange={handleChange}
          error={Boolean(errors.counterparty)} helperText={errors.counterparty} disabled={submitting}
          required autoFocus slotProps={{ htmlInput: { maxLength: 150 } }}
        />
        <TextField
          select label="Tipo" name="type" value={values.type} onChange={handleChange}
          error={Boolean(errors.type)} helperText={errors.type} disabled={submitting}
        >
          {TYPE_OPTIONS.map(([code, info]) => (
            <MenuItem key={code} value={code}>{info.label}</MenuItem>
          ))}
        </TextField>
        <TextField
          label="Monto total" name="totalAmount" type="number" value={values.totalAmount} onChange={handleChange}
          error={Boolean(errors.totalAmount)} helperText={errors.totalAmount} disabled={submitting}
          required slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
        />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Fecha de origen" name="originDate" type="date" value={values.originDate} onChange={handleChange}
            error={Boolean(errors.originDate)} helperText={errors.originDate} disabled={submitting}
            required fullWidth slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="Vencimiento" name="dueDate" type="date" value={values.dueDate} onChange={handleChange}
            error={Boolean(errors.dueDate)} helperText={errors.dueDate} disabled={submitting}
            required fullWidth
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: values.originDate || undefined } }}
          />
        </Stack>
        <TextField
          label="Descripción" name="description" value={values.description} onChange={handleChange}
          error={Boolean(errors.description)} helperText={errors.description} disabled={submitting}
          multiline minRows={2} slotProps={{ htmlInput: { maxLength: 255 } }}
        />
      </Stack>
    </FormDialog>
  );
}
