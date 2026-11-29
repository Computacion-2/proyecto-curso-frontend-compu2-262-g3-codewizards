import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';

import {
  ACCOUNT_STATUSES,
  CATEGORY_TYPES,
  CONTRIBUTION_STATUSES,
  DEBT_STATUSES,
  DEBT_TYPES,
  getCodeInfo,
  PARTICIPANT_STATUSES,
  RECURRING_FREQUENCIES,
  RECURRING_STATUSES,
  SAVINGS_PLAN_SHARED,
  SAVINGS_PLAN_STATUSES,
} from '../../../constants/domainCodes';

const TABLES = [
  { name: 'Category.type', table: CATEGORY_TYPES },
  { name: 'FinancialAccount.status', table: ACCOUNT_STATUSES },
  { name: 'RecurringTransaction.frequency', table: RECURRING_FREQUENCIES },
  { name: 'RecurringTransaction.status', table: RECURRING_STATUSES },
  { name: 'Debt.type', table: DEBT_TYPES },
  { name: 'Debt.status', table: DEBT_STATUSES },
  { name: 'SavingsPlan.shared', table: SAVINGS_PLAN_SHARED },
  { name: 'SavingsPlan.status', table: SAVINGS_PLAN_STATUSES },
  { name: 'PlanParticipant.status', table: PARTICIPANT_STATUSES },
  { name: 'PlanContribution.status', table: CONTRIBUTION_STATUSES },
];

/**
 * TEMPORAL (data-display T03, se borra en T08): cada código del dominio como Chip, más uno desconocido.
 * Responsable: Persona C
 */
export default function DemoCodesSection() {
  const unknown = getCodeInfo(DEBT_STATUSES, 'X');
  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">Códigos del dominio</Typography>
          {TABLES.map(({ name, table }) => (
            <Stack key={name} direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
              <Typography sx={{ minWidth: 240, fontFamily: 'monospace' }}>{name}</Typography>
              {Object.keys(table).map((code) => {
                const info = getCodeInfo(table, code);
                return <Chip key={code} size="small" label={`${code} → ${info.label}`} color={info.color} />;
              })}
            </Stack>
          ))}
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Typography sx={{ minWidth: 240, fontFamily: 'monospace' }}>Código desconocido «X»</Typography>
            <Chip size="small" label={unknown.label} color={unknown.color} />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
