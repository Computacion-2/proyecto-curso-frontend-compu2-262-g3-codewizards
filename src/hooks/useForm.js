import { useState } from 'react';

/**
 * Estado de formularios controlados + errores por campo (los que vienen en ProblemDetail.errors).
 * Responsable: Persona B
 *
 * TODO: handleChange, setFieldErrors, reset y handleSubmit(onSubmit).
 */
export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  return { values, setValues, errors: {}, handleChange: () => {} };
}
