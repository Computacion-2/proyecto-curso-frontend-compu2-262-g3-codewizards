import { MenuItem, Stack, TextField } from '@mui/material';

import { CATEGORY_TYPES } from '../../../constants/domainCodes';
import { codeOptions, toOptions } from '../transactionFields';

const SORT = [
  { value: 'date,desc', label: 'Fecha: más reciente' },
  { value: 'date,asc', label: 'Fecha: más antigua' },
  { value: 'amount,desc', label: 'Monto: mayor primero' },
  { value: 'amount,asc', label: 'Monto: menor primero' },
];
const ALL = { value: '', label: 'Todas' };

// Responsable: Persona B.
export default function TransactionFilters({ filters, onChange, accounts, categories }) {
  const selects = [
    { name: 'accountId', label: 'Cuenta', options: [ALL, ...toOptions(accounts)] },
    { name: 'categoryId', label: 'Categoría', options: [ALL, ...toOptions(categories)] },
    { name: 'type', label: 'Tipo', options: [{ ...ALL, label: 'Todos' }, ...codeOptions(CATEGORY_TYPES)] },
    { name: 'sort', label: 'Orden', options: SORT },
  ];

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
      {selects.map(({ name, label, options }) => (
        <TextField key={name} name={name} label={label} select fullWidth size="small"
          value={filters[name]} onChange={onChange}>
          {options.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
        </TextField>
      ))}
      {[['from', 'Desde'], ['to', 'Hasta']].map(([name, label]) => (
        <TextField key={name} name={name} label={label} type="date" fullWidth size="small"
          slotProps={{ inputLabel: { shrink: true } }} value={filters[name]} onChange={onChange} />
      ))}
    </Stack>
  );
}
