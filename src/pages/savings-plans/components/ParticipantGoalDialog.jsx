import { useState } from 'react';
import { TextField } from '@mui/material';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

/** Valor inicial: vacío si no tiene meta (el backend manda `null`). */
function toFormValues(participant) {
  return { individualGoal: participant.individualGoal === null ? '' : String(participant.individualGoal) };
}

/**
 * Diálogo para fijar o quitar la meta individual de un participante. Se monta solo mientras está abierto.
 * Responsable: Persona C
 * Props: planId, participant (PlanParticipantResponse), onClose, onSaved()
 */
export default function ParticipantGoalDialog({ planId, participant, onClose, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(participant));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (formValues) => {
    const goal = formValues.individualGoal;
    // Vacío = sin meta; si se llena, el mismo mensaje del backend (RN-13).
    if (goal !== '' && !(Number(goal) > 0)) {
      setFieldErrors({ individualGoal: 'El monto debe ser mayor que cero.' });
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const body = { individualGoal: goal === '' ? null : Number(goal) };
      await savingsPlanService.updateParticipantGoal(planId, participant.id, body);
      notify('Meta individual actualizada.', 'success');
      onSaved();
    } catch (error) {
      const status = error.response?.status;
      if (status === 403 || status === 404) {
        notify(getErrorMessage(error), status === 403 ? 'warning' : 'error');
        // 404: el recurso ya no existe; onSaved cierra y recarga lo que abrió el diálogo (architecture.md).
        if (status === 404) {
          onSaved();
        } else {
          onClose();
        }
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
      title={`Meta individual de ${participant.participantName}`}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <TextField
        label="Meta individual" name="individualGoal" type="number" value={values.individualGoal}
        onChange={handleChange} error={Boolean(errors.individualGoal)}
        helperText={errors.individualGoal ?? 'Déjalo vacío para quitar la meta.'} disabled={submitting}
        fullWidth autoFocus slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
      />
    </FormDialog>
  );
}
