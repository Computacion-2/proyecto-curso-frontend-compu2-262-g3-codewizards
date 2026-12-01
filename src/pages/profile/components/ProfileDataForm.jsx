import { useState } from 'react';
import { Alert, Card, CardContent, Stack, TextField, Typography } from '@mui/material';

import LoadingButton from '../../../components/LoadingButton';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import * as profileService from '../../../services/profileService';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

// Mismo mensaje que el backend (ProfileUpdateRequest). La URL de la foto la valida solo el servidor.
const NAME_REQUIRED = 'El nombre completo es obligatorio.';
const NAME_NOTICE = 'El cambio se verá en todo el sitio al iniciar sesión de nuevo.';

/** Body con exactamente los campos de ProfileUpdateRequest; una foto vacía se envía como `null` (la quita). */
function toBody(values) {
  const photo = values.photo.trim();
  return { fullName: values.fullName.trim(), photo: photo === '' ? null : photo };
}

/**
 * Tarjeta «Mis datos»: edita nombre y foto (`PUT /me`). El correo se muestra pero no se puede editar.
 * Responsable: Jhostin (Persona A)
 * Props: profile (respuesta de `GET /me`), onSaved (la página recarga el perfil)
 *
 * El menú toma el nombre del token, que el backend no refresca: tras guardar se avisa (decisión C-01).
 */
export default function ProfileDataForm({ profile, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm({
    fullName: profile.fullName,
    photo: profile.photo ?? '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);

  const save = async (formValues) => {
    setFormError('');
    if (formValues.fullName.trim() === '') {
      setFieldErrors({ fullName: NAME_REQUIRED });
      return;
    }
    setSubmitting(true);
    try {
      await profileService.updateMe(toBody(formValues));
      notify('Perfil actualizado.', 'success');
      setSaved(true);
      onSaved();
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
            <Typography variant="h6" component="h2">Mis datos</Typography>
            {formError ? <Alert severity="error">{formError}</Alert> : null}
            {saved ? <Alert severity="info">{NAME_NOTICE}</Alert> : null}
            <TextField label="Correo" value={profile.email} disabled fullWidth />
            <TextField
              name="fullName"
              label="Nombre completo"
              value={values.fullName}
              onChange={handleChange}
              error={Boolean(errors.fullName)}
              helperText={errors.fullName}
              disabled={submitting}
              required
              fullWidth
              slotProps={{ htmlInput: { maxLength: 150 } }}
            />
            <TextField
              name="photo"
              label="Foto"
              type="url"
              value={values.photo}
              onChange={handleChange}
              error={Boolean(errors.photo)}
              helperText={errors.photo ?? 'URL de una imagen (http o https). Déjalo vacío para quitarla.'}
              disabled={submitting}
              fullWidth
              slotProps={{ htmlInput: { maxLength: 1024 } }}
            />
            <LoadingButton type="submit" variant="contained" loading={submitting} sx={{ alignSelf: 'flex-start' }}>
              Guardar cambios
            </LoadingButton>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
