import { MenuItem, Stack, TextField } from '@mui/material';

const SLOT_PROPS_BY_TYPE = {
  date: { inputLabel: { shrink: true } },
  number: { htmlInput: { min: 0, step: '0.01' } },
};

// Responsable: Persona B.
export default function FinanceFields({ fields, form, disabled }) {
  return (
    <Stack spacing={2}>
      {fields.map(({ name, label, type, options, required }) => (
        <TextField
          key={name}
          name={name}
          label={label}
          type={type}
          select={Boolean(options)}
          required={required}
          value={form.values[name] ?? ''}
          onChange={form.handleChange}
          error={Boolean(form.errors[name])}
          helperText={form.errors[name]}
          disabled={disabled}
          slotProps={SLOT_PROPS_BY_TYPE[type]}
        >
          {options?.map(({ value, label: optionLabel }) => (
            <MenuItem key={value} value={value}>{optionLabel}</MenuItem>
          ))}
        </TextField>
      ))}
    </Stack>
  );
}
