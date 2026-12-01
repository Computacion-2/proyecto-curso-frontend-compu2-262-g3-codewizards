import { MenuItem, Stack, TextField } from '@mui/material';

import { DEBT_STATUSES, DEBT_TYPES } from '../../../constants/domainCodes';

const TYPE_OPTIONS = Object.entries(DEBT_TYPES);
const STATUS_OPTIONS = Object.entries(DEBT_STATUSES);
const FIELD_SX = { minWidth: 180 };

/**
 * Filtros del listado de deudas por tipo y estado. Se aplican en el cliente (C-06): `''` = «Todas».
 * Responsable: Persona C
 * Props: filters ({ type, status }), onChange(nextFilters)
 */
export default function DebtFilters({ filters, onChange }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  };

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
      <TextField select size="small" label="Tipo" name="type" value={filters.type} onChange={handleChange} sx={FIELD_SX}>
        <MenuItem value="">Todas</MenuItem>
        {TYPE_OPTIONS.map(([code, info]) => (
          <MenuItem key={code} value={code}>{info.label}</MenuItem>
        ))}
      </TextField>
      <TextField select size="small" label="Estado" name="status" value={filters.status} onChange={handleChange} sx={FIELD_SX}>
        <MenuItem value="">Todas</MenuItem>
        {STATUS_OPTIONS.map(([code, info]) => (
          <MenuItem key={code} value={code}>{info.label}</MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
