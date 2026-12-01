import { useState } from 'react';
import { Stack, TextField } from '@mui/material';

import * as savingsPlanService from '../../../services/savingsPlanService';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

const EMPTY_VALUES = { inviteeEmail: '', individualGoal: '' };
const GOAL_ERROR = 'El monto debe ser mayor que cero.';

/** Solo lo obvio, con los mensajes del backend (RN-13); el formato del correo lo valida el backend. */
function validate(values) {
  const errors = {};
  if (!values.inviteeEmail.trim()) {
    errors.inviteeEmail = 'El correo del destinatario es obligatorio.';
  }
  if (values.individualGoal !== '' && !(Number(values.individualGoal) > 0)) {
    errors.individualGoal = GOAL_ERROR;
  }
  return errors;
}

/** Body con exactamente los campos de PlanInvitationRequest (RN-12); meta vacía → null. */
function toBody(values) {
  return {
    inviteeEmail: values.inviteeEmail.trim(),
    individualGoal: values.individualGoal === '' ? null : Number(values.individualGoal),
  };
}

/** El 404 de invitar significa «correo no registrado» (C-07); el backend solo dice «Recurso no encontrado.». */
function inviteErrorMessage(error) {
  if (error.response?.status === 404) {
    return 'No encontramos una persona registrada con ese correo.';
  }
  return getErrorMessage(error);
}

/**
 * Diálogo para invitar a una persona registrada a un plan compartido. Se monta solo mientras está abierto.
 * Responsable: Persona C
 * Props: planId, onClose, onSaved()
 */
export default function InviteParticipantDialog({ planId, onClose, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(EMPTY_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (formValues) => {
    const clientErrors = validate(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await savingsPlanService.inviteParticipant(planId, toBody(formValues));
      notify('Invitación enviada.', 'success');
      onSaved();
    } catch (error) {
      if (error.response?.status === 403) {
        notify(getErrorMessage(error), 'warning');
        onClose();
      } else {
        // 404 (correo no registrado), 409 (ya invitada o participa) y 400: el diálogo sigue abierto.
        setFieldErrors(getFieldErrors(error));
        setFormError(inviteErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open
      title="Invitar participante"
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      submitLabel="Invitar"
      error={formError}
    >
      <Stack spacing={2}>
        <TextField
          label="Correo" name="inviteeEmail" type="email" value={values.inviteeEmail} onChange={handleChange}
          error={Boolean(errors.inviteeEmail)} helperText={errors.inviteeEmail} disabled={submitting}
          required autoFocus autoComplete="off"
        />
        <TextField
          label="Meta individual" name="individualGoal" type="number" value={values.individualGoal}
          onChange={handleChange} error={Boolean(errors.individualGoal)}
          helperText={errors.individualGoal ?? 'Opcional'} disabled={submitting}
          slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
        />
      </Stack>
    </FormDialog>
  );
}
