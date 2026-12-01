import { useState } from 'react';
import { Checkbox, FormControlLabel, MenuItem, Stack, TextField } from '@mui/material';

import * as categoryService from '../../../services/categoryService';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { CATEGORY_TYPES } from '../../../constants/domainCodes';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

const EMPTY_VALUES = { name: '', type: 'G', global: false };
const TYPE_OPTIONS = Object.entries(CATEGORY_TYPES);

function toFormValues(category, globalOnly) {
  if (!category) {
    return { ...EMPTY_VALUES, global: globalOnly };
  }
  return {
    name: category.name ?? '',
    type: category.type ?? 'G',
    global: Boolean(category.global),
  };
}

function validate(values) {
  const errors = {};
  if (!values.name.trim()) {
    errors.name = 'El nombre es obligatorio.';
  }
  if (!values.type) {
    errors.type = 'El tipo es obligatorio.';
  }
  return errors;
}

function toBody(values, editing, isAdmin, globalOnly) {
  const base = { name: values.name.trim(), type: values.type };
  if (editing) {
    return base;
  }
  return { ...base, global: Boolean(isAdmin && (globalOnly || values.global)) };
}

function handleSaveError(error, { notify, setFieldErrors, setFormError, onClose, onSaved }) {
  const status = error.response?.status;
  if (status === 403) {
    notify(getErrorMessage(error), 'warning');
    onClose();
    return;
  }
  if (status === 404) {
    notify(getErrorMessage(error), 'error');
    onSaved();
    return;
  }
  setFieldErrors(getFieldErrors(error));
  setFormError(getErrorMessage(error));
}

/**
 * Diálogo para crear o editar categorías (propias, y globales si el usuario es ADMIN).
 * Se monta solo mientras está abierto para iniciar cada apertura limpio.
 * Responsable: Juan José (Persona B)
 * Props: category (null = crear), isAdmin, globalOnly (false; ADMIN sin FINANCE_WRITE: toda categoría nueva es global),
 *        onClose, onSaved(savedCategory?)
 */
export default function CategoryFormDialog({
  category = null, isAdmin = false, globalOnly = false, onClose, onSaved,
}) {
  const { notify } = useNotification();
  const editing = Boolean(category);
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(category, globalOnly));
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
      const body = toBody(formValues, editing, isAdmin, globalOnly);
      const saved = editing
        ? await categoryService.update(category.id, body)
        : await categoryService.create(body);
      notify(editing ? 'Categoría actualizada.' : 'Categoría creada.', 'success');
      onSaved(saved);
    } catch (error) {
      handleSaveError(error, { notify, setFieldErrors, setFormError, onClose, onSaved });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open
      title={editing ? 'Editar categoría' : 'Nueva categoría'}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <Stack spacing={2}>
        <TextField
          label="Nombre"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={Boolean(errors.name)}
          helperText={errors.name}
          disabled={submitting}
          required
          autoFocus
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />

        <TextField
          select
          label="Tipo"
          name="type"
          value={values.type}
          onChange={handleChange}
          error={Boolean(errors.type)}
          helperText={errors.type}
          disabled={submitting}
          required
        >
          {TYPE_OPTIONS.map(([code, info]) => (
            <MenuItem key={code} value={code}>{info.label}</MenuItem>
          ))}
        </TextField>

        {!editing && isAdmin && !globalOnly ? (
          <FormControlLabel
            control={(
              <Checkbox
                name="global"
                checked={values.global}
                onChange={handleChange}
                disabled={submitting}
              />
            )}
            label="Categoría global (visible para todos los usuarios)"
          />
        ) : null}
      </Stack>
    </FormDialog>
  );
}
