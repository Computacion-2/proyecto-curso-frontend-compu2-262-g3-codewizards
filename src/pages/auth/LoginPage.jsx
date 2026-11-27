import { useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router';
import { Alert, Link, Stack, TextField, Typography } from '@mui/material';

import LoadingButton from '../../components/LoadingButton';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage, getFieldErrors } from '../../utils/apiError';
import PasswordField from './components/PasswordField';

// Mismos mensajes que el backend (auth-jwt, LoginRequest).
const REQUIRED_EMAIL = 'El correo es obligatorio.';
const REQUIRED_PASSWORD = 'La contraseña es obligatoria.';

function validate(values) {
  const errors = {};
  if (values.email.trim() === '') {
    errors.email = REQUIRED_EMAIL;
  }
  if (values.password === '') {
    errors.password = REQUIRED_PASSWORD;
  }
  return errors;
}

/**
 * Iniciar sesión.
 * Responsable: Jhostin (Persona A)
 *
 * Tras el éxito no navega: al cambiar `user`, AuthLayout redirige a `state.from` o a la ruta de inicio.
 * El correo llega precargado desde el registro (`location.state.email`).
 */
export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState({ email: location.state?.email ?? '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const errors = validate(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      await login(values);
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setValues((prev) => ({ ...prev, password: '' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">Iniciar sesión</Typography>
        {formError ? <Alert severity="error">{formError}</Alert> : null}
        <TextField
          name="email"
          label="Correo"
          type="email"
          autoComplete="username"
          autoFocus
          fullWidth
          value={values.email}
          onChange={handleChange}
          error={Boolean(fieldErrors.email)}
          helperText={fieldErrors.email}
          disabled={submitting}
        />
        <PasswordField
          name="password"
          label="Contraseña"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={Boolean(fieldErrors.password)}
          helperText={fieldErrors.password}
          disabled={submitting}
        />
        <LoadingButton type="submit" variant="contained" size="large" fullWidth loading={submitting}>
          Iniciar sesión
        </LoadingButton>
        <Typography variant="body2" align="center">
          ¿No tienes cuenta?{' '}
          <Link component={RouterLink} to="/register">Regístrate</Link>
        </Typography>
      </Stack>
    </form>
  );
}
