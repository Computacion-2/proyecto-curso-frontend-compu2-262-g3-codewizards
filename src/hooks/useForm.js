import { useCallback, useState } from 'react';

const EMPTY_ERRORS = {};

/**
 * Estado de formularios controlados y errores por campo (ProblemDetail.errors).
 * Responsable: Juan José (Persona B)
 *
 * Conviene pasar `initialValues` como constante de módulo para mantener estable `reset()`.
 */
export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState(EMPTY_ERRORS);

  const handleChange = useCallback((event) => {
    const { name, type, value, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;
    setValues((prev) => ({ ...prev, [name]: nextValue }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const setFieldErrors = useCallback((nextErrors) => {
    setErrors(nextErrors ?? EMPTY_ERRORS);
  }, []);

  const reset = useCallback(
    (nextValues) => {
      setValues(nextValues ?? initialValues);
      setErrors(EMPTY_ERRORS);
    },
    [initialValues],
  );

  const handleSubmit = useCallback(
    (onSubmit) => (event) => {
      event.preventDefault();
      onSubmit(values);
    },
    [values],
  );

  return { values, setValues, errors, setFieldErrors, handleChange, reset, handleSubmit };
}
