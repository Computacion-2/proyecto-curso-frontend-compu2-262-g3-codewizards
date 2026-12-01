import { Stack, TextField } from '@mui/material';

import CatalogSelect from '../../../components/CatalogSelect';
import PasswordField from '../../../components/PasswordField';

const toProgramOption = (program) => ({ value: String(program.id), label: program.name });
const toCurrencyOption = (currency) => ({ value: currency.code, label: `${currency.name} (${currency.symbol})` });

/**
 * Campos del formulario de registro. Los `name` son los del backend para que `errors[name]` caiga en su `helperText`.
 * Responsable: Jhostin (Persona A)
 *
 * Props: values, errors (campo → mensaje), onChange, disabled (false),
 *        currencyValue (valor mostrado en «Moneda»: lo elegido o COP por defecto),
 *        currencies y programs: `{ data, loading, error, reload }` de `useFetch`.
 * Un catálogo que falla muestra su `ErrorAlert` con «Reintentar» y no bloquea el resto del formulario.
 */
export default function RegisterFields({
  values, errors, onChange, disabled = false, currencyValue, currencies, programs,
}) {
  return (
    <Stack spacing={2}>
      <TextField
        name="fullName"
        label="Nombre completo"
        autoComplete="name"
        autoFocus
        fullWidth
        value={values.fullName}
        onChange={onChange}
        error={Boolean(errors.fullName)}
        helperText={errors.fullName}
        disabled={disabled}
      />
      <TextField
        name="email"
        label="Correo"
        type="email"
        autoComplete="username"
        fullWidth
        value={values.email}
        onChange={onChange}
        error={Boolean(errors.email)}
        helperText={errors.email}
        disabled={disabled}
      />
      <PasswordField
        name="password"
        label="Contraseña"
        autoComplete="new-password"
        value={values.password}
        onChange={onChange}
        error={Boolean(errors.password)}
        helperText={errors.password}
        disabled={disabled}
      />
      <PasswordField
        name="confirmPassword"
        label="Confirmar contraseña"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChange={onChange}
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword}
        disabled={disabled}
      />
      <CatalogSelect
        name="academicProgramId"
        label="Programa académico"
        value={values.academicProgramId}
        onChange={onChange}
        error={errors.academicProgramId}
        hint="Opcional"
        disabled={disabled}
        catalog={programs}
        toOption={toProgramOption}
        noneLabel="Ninguno"
      />
      <CatalogSelect
        name="currencyCode"
        label="Moneda"
        value={currencyValue}
        onChange={onChange}
        error={errors.currencyCode}
        hint="Si no eliges, usaremos COP"
        disabled={disabled}
        catalog={currencies}
        toOption={toCurrencyOption}
        noneLabel={currencyValue === '' ? 'Sin seleccionar' : undefined}
      />
    </Stack>
  );
}
