import { useState } from 'react';
import { Stack, TextField } from '@mui/material';

import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

/** Un valor vacío por cada campo de la configuración. */
function toFormValues(fields) {
  return fields.reduce((values, field) => ({ ...values, [field.name]: '' }), {});
}

/**
 * Diálogo para crear un registro de un catálogo. Los campos salen de `config.fields`
 * (su `name` es el del DTO del backend, así `errors[name]` cae en su `helperText`).
 * La página lo monta solo mientras está abierto: cada apertura empieza con un formulario nuevo.
 * Responsable: Jhostin (Persona A)
 * Props: config { noun, nounLower, feminine, fields, create }, onClose, onSaved
 */
export default function CatalogFormDialog({ config, onClose, onSaved }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(config.fields));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (formValues) => {
    setSubmitting(true);
    setFormError('');
    try {
      await config.create(formValues);
      onSaved();
    } catch (error) {
      if (error.response?.status === 403) {
        notify(getErrorMessage(error), 'warning');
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
      title={`${config.feminine ? 'Nueva' : 'Nuevo'} ${config.nounLower}`}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <Stack spacing={2}>
        {config.fields.map((field, index) => (
          <TextField
            key={field.name}
            label={field.label}
            name={field.name}
            value={values[field.name]}
            onChange={handleChange}
            error={Boolean(errors[field.name])}
            helperText={errors[field.name]}
            disabled={submitting}
            required
            autoFocus={index === 0}
            slotProps={{ htmlInput: { maxLength: field.maxLength } }}
          />
        ))}
      </Stack>
    </FormDialog>
  );
}
