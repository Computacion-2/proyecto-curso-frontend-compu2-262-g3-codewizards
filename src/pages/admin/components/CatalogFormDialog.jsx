import { useState } from 'react';
import { Stack, TextField } from '@mui/material';

import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

/** Valores del formulario: vacíos (crear) o los de la fila (editar). */
function toFormValues(fields, editing) {
  return fields.reduce((values, field) => ({ ...values, [field.name]: editing ? editing[field.name] : '' }), {});
}

/** Body del PUT: sin los campos de solo lectura al editar (el código de una moneda sale de la ruta). */
function toBody(fields, values, isEditing) {
  return fields
    .filter((field) => !(isEditing && field.readOnlyOnEdit))
    .reduce((body, field) => ({ ...body, [field.name]: values[field.name] }), {});
}

/** «Editar» al editar; «Nueva» o «Nuevo» al crear, según el género del sustantivo. */
function getTitleVerb(config, isEditing) {
  if (isEditing) {
    return 'Editar';
  }
  return config.feminine ? 'Nueva' : 'Nuevo';
}

/**
 * Diálogo para crear o editar un registro de un catálogo. Los campos salen de `config.fields`
 * (su `name` es el del DTO del backend, así `errors[name]` cae en su `helperText`).
 * La página lo monta solo mientras está abierto: cada apertura empieza con un formulario nuevo.
 * Responsable: Jhostin (Persona A)
 * Props: config { nounLower, feminine, fields, create, update, getKey }, editing (fila o null = crear),
 *        onClose, onSaved, onMissing (el registro ya no existe: 404)
 */
export default function CatalogFormDialog({ config, editing = null, onClose, onSaved, onMissing }) {
  const { notify } = useNotification();
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(
    toFormValues(config.fields, editing),
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const isEditing = Boolean(editing);

  const save = async (formValues) => {
    setSubmitting(true);
    setFormError('');
    try {
      const body = toBody(config.fields, formValues, isEditing);
      await (isEditing ? config.update(config.getKey(editing), body) : config.create(body));
      onSaved();
    } catch (error) {
      const status = error.response?.status;
      if (status === 403) {
        notify(getErrorMessage(error), 'warning');
      } else if (status === 404) {
        notify(getErrorMessage(error), 'error');
        onMissing();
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
      title={`${getTitleVerb(config, isEditing)} ${config.nounLower}`}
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
            disabled={submitting || (isEditing && Boolean(field.readOnlyOnEdit))}
            required
            autoFocus={index === 0 && !isEditing}
            slotProps={{ htmlInput: { maxLength: field.maxLength } }}
          />
        ))}
      </Stack>
    </FormDialog>
  );
}
