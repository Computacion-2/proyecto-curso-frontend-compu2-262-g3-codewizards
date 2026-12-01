import { Box, Chip, List, ListItemButton, ListItemText, Stack, Typography } from '@mui/material';

import MoneyText from '../../../components/MoneyText';
import { DEBT_TYPES, getCodeInfo } from '../../../constants/domainCodes';
import { formatDate } from '../../../utils/format';

/**
 * Lista corta de deudas del resumen (vencidas o próximas a vencer). Cada ítem abre el detalle.
 * Responsable: Persona C
 * Props: title, icon (componente de icono), color ('error' | 'warning'), debts ([{ debtId, counterparty,
 *        type, dueDate, pendingAmount }]), emptyMessage, onSelect(debtId)
 */
export default function UpcomingDebtList({ title, icon: Icon, color, debts, emptyMessage, onSelect }) {
  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1, color: `${color}.main` }}>
        <Icon fontSize="small" />
        <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 500 }}>{title}</Typography>
      </Stack>
      {debts.length === 0 ? (
        <Typography variant="body2" color="text.secondary">{emptyMessage}</Typography>
      ) : (
        <List dense disablePadding>
          {debts.map((debt) => {
            const typeInfo = getCodeInfo(DEBT_TYPES, debt.type);
            return (
              <ListItemButton key={debt.debtId} onClick={() => onSelect(debt.debtId)} sx={{ borderRadius: 1 }}>
                <ListItemText
                  primary={debt.counterparty}
                  secondary={`Vence el ${formatDate(debt.dueDate)}`}
                />
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center', ml: 2 }}>
                  <Chip label={typeInfo.label} color={typeInfo.color} size="small" />
                  <MoneyText value={debt.pendingAmount} type={debt.type} />
                </Stack>
              </ListItemButton>
            );
          })}
        </List>
      )}
    </Box>
  );
}
