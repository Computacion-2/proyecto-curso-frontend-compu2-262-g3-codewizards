import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import { Alert, Link, Stack, Typography } from '@mui/material';

import LoadingButton from '../../components/LoadingButton';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import * as authService from '../../services/authService';
import * as catalogService from '../../services/catalogService';
import { getErrorMessage, getFieldErrors } from '../../utils/apiError';
import RegisterFields from './components/RegisterFields';

const DEFAULT_CURRENCY = 'COP';
const INITIAL_VALUES = {
  fullName: '', email: '', password: '', confirmPassword: '', academicProgramId: '', currencyCode: '',
};

// Mismos mensajes que el backend (user-profile, RegisterRequest). La política de contraseña y el dominio
// del correo los valida solo el servidor: su `detail` se muestra tal cual.
const REQUIRED_MESSAGES = {
  fullName: 'El nombre completo es obligatorio.',
  email: 'El correo es obligatorio.',
  password: 'La contraseña es obligatoria.',
  confirmPassword: 'La confirmación de la contraseña es obligatoria.',
};
const MISMATCH_MESSAGE = 'Las contraseñas no coinciden.';

function validate(values) {
  const errors = {};
  Object.entries(REQUIRED_MESSAGES).forEach(([name, message]) => {
    if (values[name].trim() === '') {
      errors[name] = message;
    }
  });
  if (!errors.confirmPassword && !errors.password && values.password !== values.confirmPassword) {
    errors.confirmPassword = MISMATCH_MESSAGE;
  }
  return errors;
}

function buildBody(values, currencyValue) {
  return {
    email: values.email,
    fullName: values.fullName,
    password: values.password,
    confirmPassword: values.confirmPassword,
    academicProgramId: values.academicProgramId === '' ? null : Number(values.academicProgramId),
    currencyCode: currencyValue === '' ? null : currencyValue,
  };
}

/**
 * Crear cuenta (POST /public/auth/register). No inicia sesión: al terminar va a /login con el correo precargado.
 * Responsable: Jhostin (Persona A)
 *
 * Moneda y programa vienen de los catálogos públicos; si fallan o tardan, el registro no se bloquea
 * (ambos son opcionales en el backend; sin moneda elegida se usa COP).
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const currencies = useFetch(() => catalogService.getPublicCurrencies(), []);
  const programs = useFetch(() => catalogService.getPublicAcademicPrograms(), []);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Derivado (sin efecto): lo elegido, o COP si el catálogo ya cargó y lo trae.
  const hasDefaultCurrency = currencies.data?.some((currency) => currency.code === DEFAULT_CURRENCY);
  const currencyValue = values.currencyCode || (hasDefaultCurrency ? DEFAULT_CURRENCY : '');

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
      await authService.register(buildBody(values, currencyValue));
      notify('Cuenta creada. Ya puedes iniciar sesión.', 'success');
      navigate('/login', { state: { email: values.email } });
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">Crear cuenta</Typography>
        {formError ? <Alert severity="error">{formError}</Alert> : null}
        <RegisterFields
          values={values}
          errors={fieldErrors}
          onChange={handleChange}
          disabled={submitting}
          currencyValue={currencyValue}
          currencies={currencies}
          programs={programs}
        />
        <LoadingButton type="submit" variant="contained" size="large" fullWidth loading={submitting}>
          Crear cuenta
        </LoadingButton>
        <Typography variant="body2" align="center">
          ¿Ya tienes cuenta?{' '}
          <Link component={RouterLink} to="/login">Inicia sesión</Link>
        </Typography>
      </Stack>
    </form>
  );
}
