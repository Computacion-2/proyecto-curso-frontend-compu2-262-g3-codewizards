import { Card, CardContent, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';

import MoneyText from '../../../components/MoneyText';
import { currentMonthInBogota, formatDate, formatMoney, todayInBogota } from '../../../utils/format';

// 21:00 del 28 de noviembre en Bogotá = 02:00 del 29 en UTC (CA-08, CA-09).
const FIXED_NIGHT = new Date('2026-11-29T02:00:00Z');

const MONEY_TYPES = [
  { type: 'I', label: 'Ingreso (I)' },
  { type: 'G', label: 'Gasto (G)' },
  { type: 'A', label: 'Me deben (A)' },
  { type: 'D', label: 'Yo debo (D)' },
  { type: undefined, label: 'Sin tipo' },
];

const EXAMPLES = [
  { id: 1, call: "formatMoney(1234567.5)", result: formatMoney(1234567.5) },
  { id: 2, call: 'formatMoney(0)', result: formatMoney(0) },
  { id: 3, call: 'formatMoney(null)', result: formatMoney(null) },
  { id: 4, call: "formatMoney(1234.5, 'USD')", result: formatMoney(1234.5, 'USD') },
  { id: 5, call: "formatDate('2026-11-28')", result: formatDate('2026-11-28') },
  { id: 6, call: "formatDate('2026-01-01')", result: formatDate('2026-01-01') },
  { id: 7, call: 'formatDate(null)', result: `«${formatDate(null)}»` },
  { id: 8, call: 'todayInBogota(21:00 del 28 en Bogotá)', result: todayInBogota(FIXED_NIGHT) },
  {
    id: 9,
    call: 'currentMonthInBogota(21:00 del 28 en Bogotá)',
    result: JSON.stringify(currentMonthInBogota(FIXED_NIGHT)),
  },
];

/**
 * TEMPORAL (data-display T01, se borra en T08): ejemplos de formato de dinero y fechas.
 * Responsable: Persona C
 */
export default function DemoFormatSection() {
  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">Formato de dinero y fechas</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>Llamada</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Resultado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {EXAMPLES.map((example) => (
                <TableRow key={example.id}>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{example.call}</TableCell>
                  <TableCell>{example.result}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Stack direction="row" spacing={3} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {MONEY_TYPES.map((item) => (
              <Typography key={item.label}>
                {item.label}: <MoneyText value={250000} type={item.type} />
              </Typography>
            ))}
          </Stack>
          <Typography color="text.secondary">
            Hoy (real) en Bogotá: {todayInBogota()} · Mes en curso: {JSON.stringify(currentMonthInBogota())}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
