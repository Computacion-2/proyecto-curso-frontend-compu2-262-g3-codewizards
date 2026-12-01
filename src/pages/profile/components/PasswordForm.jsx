import { useState } from 'react';
import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';

import LoadingButton from '../../../components/LoadingButton';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import * as profileService from '../../../services/profileService';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import PasswordField from '../../auth/components/PasswordField';

const INITIAL_VALUES = { currentPassword: '', newPassword: '', confirmPassword: '' };

// Mismos mensajes que el backend (ChangePasswordRequest). La política de la contraseña y que sea distinta
// de la actual las valida solo el servidor: su `detail` se muestra tal cual.
const REQUIRED_MESSAGES = {
  currentPassword: 'La contraseña actual es obligatoria.',
  newPassword: 'La nueva contraseña es obligatoria.',
  confirmPassword: 'La confirmación de la contraseña es obligatoria.',
};
const MISMATCH_MESSAGE = 'Las contraseñas no coinciden.';

/** Solo lo obvio: campos obligatorios y confirmación igual a la nueva contraseña. */
function validate(values) {
  const errors = {};
  Object.entries(REQUIRED_MESSAGES).forEach(([name, message]) => {
    if (values[name].trim() === '') {
      errors[name] = message;
    }
  });
  if (!errors.newPassword && !errors.confirmPassword && values.newPassword !== values.confirmPassword) {
    errors.confirmPassword = MISMATCH_MESSAGE;
  }
  return errors;
}

/**
 * Tarjeta «Cambiar contraseña» (`PUT /me/password`). Al terminar con éxito vacía los campos y la sesión sigue
 * abierta: el backend no invalida los tokens ya emitidos (decisión C-02).
 * Responsable: Jhostin (Persona A)
 */
export default function PasswordForm() {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, reset, handleSubmit } = useForm(INITIAL_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (formValues) => {
    setFormError('');
    const clientErrors = validate(formValues);
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      await profileService.changePassword(formValues);
      notify('Contraseña actualizada.', 'success');
      reset();
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <form noValidate onSubmit={handleSubmit(save)}>
          <Stack spacing={2}>
            <Typography variant="h6" component="h2">Cambiar contraseña</Typography>
            {formError ? <Alert severity="error">{formError}</Alert> : null}
            <PasswordField
              name="currentPassword"
              label="Contraseña actual"
              autoComplete="current-password"
              value={values.currentPassword}
              onChange={handleChange}
              error={Boolean(errors.currentPassword)}
              helperText={errors.currentPassword}
              disabled={submitting}
            />
            <PasswordField
              name="newPassword"
              label="Nueva contraseña"
              autoComplete="new-password"
              value={values.newPassword}
              onChange={handleChange}
              error={Boolean(errors.newPassword)}
              helperText={errors.newPassword}
              disabled={submitting}
            />
            <PasswordField
              name="confirmPassword"
              label="Confirmar nueva contraseña"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={handleChange}
              error={Boolean(errors.confirmPassword)}
              helperText={errors.confirmPassword}
              disabled={submitting}
            />
            <LoadingButton type="submit" variant="contained" loading={submitting} sx={{ alignSelf: 'flex-start' }}>
              Cambiar contraseña
            </LoadingButton>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
