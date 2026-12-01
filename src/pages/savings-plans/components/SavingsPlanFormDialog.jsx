import { useState } from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { SAVINGS_PLAN_SHARED } from '../../../constants/domainCodes';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import { todayInBogota } from '../../../utils/format';

const EMPTY_VALUES = { name: '', description: '', targetAmount: '', targetDate: '', shared: 'N' };
const SHARED_OPTIONS = Object.entries(SAVINGS_PLAN_SHARED);

/** Valores del formulario: vacíos e individual (crear) o los del plan (editar). */
function toFormValues(plan) {
  if (!plan) {
    return EMPTY_VALUES;
  }
  return {
    name: plan.name,
    description: plan.description ?? '',
    targetAmount: String(plan.targetAmount),
    targetDate: plan.targetDate,
    shared: plan.shared,
  };
}

/** Body con exactamente los campos de SavingsPlanRequest (RN-12). */
function toBody(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    targetAmount: Number(values.targetAmount),
    targetDate: values.targetDate,
    shared: values.shared,
  };
}

/** Solo lo obvio, con los mensajes del backend (RN-13). La validación que cuenta es la del servidor. */
function validate(values) {
  const errors = {};
  if (!values.name.trim()) {
    errors.name = 'El nombre es obligatorio.';
  }
  if (!(Number(values.targetAmount) > 0)) {
    errors.targetAmount = 'El monto debe ser mayor que cero.';
  }
  if (!values.targetDate) {
    errors.targetDate = 'La fecha objetivo es obligatoria.';
  }
  return errors;
}

/**
 * Diálogo para crear o editar un plan de ahorro. Maneja su formulario y la llamada al servicio.
 * Quien lo usa lo monta solo mientras está abierto: cada apertura empieza con un formulario nuevo
 * sin un useEffect que lo reinicie (react-hooks/set-state-in-effect).
 * Responsable: Persona C
 * Props: plan (null = crear), onClose, onSaved(savedPlan)
 */
export default function SavingsPlanFormDialog({ plan = null, onClose, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(plan));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const editing = Boolean(plan);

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
      const saved = editing ? await savingsPlanService.update(plan.id, body) : await savingsPlanService.create(body);
      notify(editing ? 'Plan actualizado.' : 'Plan creado.', 'success');
      onSaved(saved);
    } catch (error) {
      const status = error.response?.status;
      if (status === 403 || status === 404) {
        notify(getErrorMessage(error), status === 403 ? 'warning' : 'error');
        // 404 (solo al editar): el plan ya no existe; onSaved cierra y recarga el detalle (architecture.md).
        if (status === 404) {
          onSaved();
        } else {
          onClose();
        }
      } else {
        // 400: fecha pasada, meta menor que el acumulado, modalidad con aportes o participantes, campos inválidos.
        setFieldErrors(getFieldErrors(error));
        setFormError(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Al crear no se eligen días pasados (C-11); al editar un plan vencido no hay mínimo (CA-60).
  const dateInput = editing ? {} : { min: todayInBogota() };

  return (
    <FormDialog
      open
      title={editing ? 'Editar plan' : 'Nuevo plan'}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <Stack spacing={2}>
        <TextField
          label="Nombre" name="name" value={values.name} onChange={handleChange}
          error={Boolean(errors.name)} helperText={errors.name} disabled={submitting}
          required autoFocus slotProps={{ htmlInput: { maxLength: 100 } }}
        />
        <TextField
          label="Descripción" name="description" value={values.description} onChange={handleChange}
          error={Boolean(errors.description)} helperText={errors.description} disabled={submitting}
          multiline minRows={2} slotProps={{ htmlInput: { maxLength: 255 } }}
        />
        <TextField
          label="Meta" name="targetAmount" type="number" value={values.targetAmount} onChange={handleChange}
          error={Boolean(errors.targetAmount)} helperText={errors.targetAmount} disabled={submitting}
          required slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
        />
        <TextField
          label="Fecha objetivo" name="targetDate" type="date" value={values.targetDate} onChange={handleChange}
          error={Boolean(errors.targetDate)} helperText={errors.targetDate} disabled={submitting}
          required slotProps={{ inputLabel: { shrink: true }, htmlInput: dateInput }}
        />
        <TextField
          select label="Modalidad" name="shared" value={values.shared} onChange={handleChange}
          error={Boolean(errors.shared)} helperText={errors.shared} disabled={submitting}
        >
          {SHARED_OPTIONS.map(([code, info]) => (
            <MenuItem key={code} value={code}>{info.label}</MenuItem>
          ))}
        </TextField>
      </Stack>
    </FormDialog>
  );
}
