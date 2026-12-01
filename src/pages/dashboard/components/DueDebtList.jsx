import { Chip, List, ListItemButton, ListItemText, Stack } from '@mui/material';

import MoneyText from '../../../components/MoneyText';
import { DEBT_TYPES, getCodeInfo } from '../../../constants/domainCodes';
import { formatDate, todayInBogota } from '../../../utils/format';

// Estado de vencimiento calculado en pantalla (no es un código del API).
const DUE_STATUS = {
  overdue: { label: 'Vencida', color: 'error' },
  upcoming: { label: 'Por vencer', color: 'warning' },
};

/**
 * Deudas vencidas o por vencer en los próximos 30 días, en el orden del backend (RN-04).
 * Cada fila abre el detalle de la deuda.
 * Responsable: Persona C
 * Props: debts ([{ debtId, counterparty, type, dueDate, pendingAmount }]), onSelect(debtId)
 */
export default function DueDebtList({ debts, onSelect }) {
  // «Hoy» en Bogotá se calcula una vez por render y se pasa a cada fila (dato derivado, sin efecto).
  const today = todayInBogota();

  return (
    <List dense disablePadding>
      {debts.map((debt) => (
        <DueDebtRow key={debt.debtId} debt={debt} today={today} onSelect={onSelect} />
      ))}
    </List>
  );
}

// Una deuda: contraparte y fecha, chips de tipo y de vencimiento y el pendiente con el color del tipo.
function DueDebtRow({ debt, today, onSelect }) {
  const typeInfo = getCodeInfo(DEBT_TYPES, debt.type);
  // Las fechas 'yyyy-MM-dd' se comparan bien como texto.
  const dueInfo = debt.dueDate < today ? DUE_STATUS.overdue : DUE_STATUS.upcoming;

  return (
    <ListItemButton onClick={() => onSelect(debt.debtId)} sx={{ borderRadius: 1 }}>
      <ListItemText primary={debt.counterparty} secondary={`Vence el ${formatDate(debt.dueDate)}`} />
      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', ml: 2 }}>
        <Chip label={typeInfo.label} color={typeInfo.color} size="small" />
        <Chip label={dueInfo.label} color={dueInfo.color} size="small" />
        <MoneyText value={debt.pendingAmount} type={debt.type} />
      </Stack>
    </ListItemButton>
  );
}
