import { MenuItem, Stack, TextField } from '@mui/material';

import { MONTH_NAMES } from '../../../utils/format';

// Responsable: Persona B.
export default function BudgetPeriod({ month, year, onMonthChange, onYearChange }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <TextField label="Mes" select size="small" sx={{ minWidth: 180 }} value={month}
        onChange={(event) => onMonthChange(Number(event.target.value))}>
        {MONTH_NAMES.map((name, index) => (
          <MenuItem key={name} value={index + 1}>{name}</MenuItem>
        ))}
      </TextField>
      <TextField label="Año" type="number" size="small" value={year}
        onChange={(event) => onYearChange(event.target.value)}
        slotProps={{ htmlInput: { min: 1000, max: 9999, step: 1 } }} />
    </Stack>
  );
}
