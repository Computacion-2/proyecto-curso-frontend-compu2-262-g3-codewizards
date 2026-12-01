import { MenuItem, Stack, TextField } from '@mui/material';

import { currentMonthInBogota, MONTH_NAMES } from '../../../utils/format';

// Cuántos años antes del actual se ofrecen (de 4 atrás hasta 0 = el año en curso).
const YEARS_BACK = [4, 3, 2, 1, 0];
const SELECT_SX = { minWidth: 140 };

// Años que se ofrecen: el año en curso en Bogotá y los cuatro anteriores (2022–2026), en orden.
function yearOptions() {
  const { year } = currentMonthInBogota();
  return YEARS_BACK.map((back) => year - back);
}

// «octubre» → «Octubre» para la etiqueta del selector.
function capitalize(name) {
  return name[0].toUpperCase() + name.slice(1);
}

/**
 * Selectores de mes y año de Reportes. Solo ofrecen valores válidos (RN-14); el estado vive en la
 * página (estado levantado) y aquí se avisa con callbacks.
 * Responsable: Persona C
 * Props: month (1–12), year, onMonthChange(month), onYearChange(year)
 */
export default function PeriodSelector({ month, year, onMonthChange, onYearChange }) {
  return (
    <Stack direction="row" spacing={2}>
      <TextField
        select
        size="small"
        label="Mes"
        name="month"
        value={month}
        onChange={(event) => onMonthChange(Number(event.target.value))}
        sx={SELECT_SX}
      >
        {MONTH_NAMES.map((name, index) => (
          <MenuItem key={name} value={index + 1}>{capitalize(name)}</MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Año"
        name="year"
        value={year}
        onChange={(event) => onYearChange(Number(event.target.value))}
        sx={SELECT_SX}
      >
        {yearOptions().map((option) => (
          <MenuItem key={option} value={option}>{option}</MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
