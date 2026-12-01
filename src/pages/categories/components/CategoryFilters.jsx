import { MenuItem, Stack, Tab, Tabs, TextField } from '@mui/material';

import { CATEGORY_TYPES } from '../../../constants/domainCodes';

const TYPE_OPTIONS = Object.entries(CATEGORY_TYPES);
const TYPE_SELECT_SX = { minWidth: 160 };

/**
 * Filtros de categorías: pestañas por alcance (todas, propias, globales) y selector por tipo (I/G).
 * Responsable: Juan José (Persona B)
 * Props: scope ('all' | 'own' | 'global'), type ('' | 'I' | 'G'), onScopeChange, onTypeChange,
 *        globalOnly (false; ADMIN sin FINANCE_WRITE: no tiene categorías propias, así que no hay pestañas)
 */
export default function CategoryFilters({ scope, type, onScopeChange, onTypeChange, globalOnly = false }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ mb: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
    >
      {globalOnly ? <span /> : (
        <Tabs value={scope} onChange={(_event, nextScope) => onScopeChange(nextScope)}>
          <Tab label="Todas" value="all" />
          <Tab label="Propias" value="own" />
          <Tab label="Globales" value="global" />
        </Tabs>
      )}
      <TextField
        select
        size="small"
        label="Tipo"
        value={type}
        onChange={(event) => onTypeChange(event.target.value)}
        sx={TYPE_SELECT_SX}
      >
        <MenuItem value="">Todos</MenuItem>
        {TYPE_OPTIONS.map(([code, info]) => (
          <MenuItem key={code} value={code}>{info.label}</MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
