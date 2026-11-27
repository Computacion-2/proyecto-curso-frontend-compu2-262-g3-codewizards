import { MenuItem, TextField } from '@mui/material';

import ErrorAlert from '../../../components/ErrorAlert';

const LOADING_HINT = 'Cargando…';
const NO_OPTIONS = 'No hay opciones disponibles';
// Con una opción «vacía» válida la etiqueta se encimaría con el texto si no se fuerza `shrink`.
const SELECT_SLOT_PROPS = { select: { displayEmpty: true }, inputLabel: { shrink: true } };

/**
 * Select cuyas opciones vienen de un catálogo cargado con `useFetch`.
 * Responsable: Jhostin (Persona A)
 *
 * Props: name, label, value, onChange, error? (mensaje del campo), hint (ayuda si no hay error),
 *        disabled (false), catalog (`{ data, loading, error, reload }`),
 *        toOption (`item → { value, label }`), noneLabel? (texto de la opción vacía, si aplica).
 * Cargando: deshabilitado con «Cargando…». Vacío: «No hay opciones disponibles». Con error de carga:
 * `ErrorAlert` con «Reintentar» encima; el resto del formulario sigue usable.
 */
export default function CatalogSelect({
  name, label, value, onChange, error, hint, disabled = false, catalog, toOption, noneLabel,
}) {
  const isEmpty = !catalog.loading && catalog.data?.length === 0;

  return (
    <>
      <ErrorAlert error={catalog.error} onRetry={catalog.reload} />
      <TextField
        select
        name={name}
        label={label}
        fullWidth
        value={value}
        onChange={onChange}
        error={Boolean(error)}
        helperText={error ?? (catalog.loading ? LOADING_HINT : hint)}
        disabled={disabled || catalog.loading}
        slotProps={SELECT_SLOT_PROPS}
      >
        {noneLabel ? <MenuItem value="">{noneLabel}</MenuItem> : null}
        {catalog.data?.map((item) => {
          const option = toOption(item);
          return <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>;
        })}
        {isEmpty ? <MenuItem disabled value="__empty__">{NO_OPTIONS}</MenuItem> : null}
      </TextField>
    </>
  );
}
