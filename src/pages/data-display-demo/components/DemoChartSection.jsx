import { useState } from 'react';
import { Button, Card, CardContent, Stack, Typography, useTheme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';

import ChartCard, { CHART_HEIGHT } from '../../../components/ChartCard';
import ErrorAlert from '../../../components/ErrorAlert';
import { formatMoney } from '../../../utils/format';

// Ingresos vs. gastos de 3 meses de ejemplo (montos positivos, como el backend).
const MONTHS = ['Sep', 'Oct', 'Nov'];
const INCOME = [3800000, 4100000, 3950000];
const EXPENSES = [2900000, 3300000, 1850000.5];

// Error con la forma de Axios para leerlo con ErrorAlert (500 → mensaje genérico).
const SERVER_ERROR = { isAxiosError: true, response: { status: 500, data: {} } };

const MODES = [
  { id: 'data', label: 'Con datos' },
  { id: 'loading', label: 'Cargando' },
  { id: 'empty', label: 'Vacío' },
  { id: 'error', label: 'Simular error' },
];

/**
 * TEMPORAL (data-display T06, se borra en T08): ChartCard con un BarChart y sus estados.
 * Responsable: Persona C
 */
export default function DemoChartSection() {
  const theme = useTheme();
  const [mode, setMode] = useState('data');

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">Gráficas (ChartCard)</Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {MODES.map((item) => (
              <Button
                key={item.id}
                variant={mode === item.id ? 'contained' : 'outlined'}
                onClick={() => setMode(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
          {mode === 'error' ? <ErrorAlert error={SERVER_ERROR} onRetry={() => setMode('data')} /> : null}
          {mode === 'error' ? null : (
            <ChartCard title="Ingresos vs. gastos" loading={mode === 'loading'} empty={mode === 'empty'}>
              <BarChart
                height={CHART_HEIGHT}
                xAxis={[{ scaleType: 'band', data: MONTHS }]}
                yAxis={[{ width: 90, valueFormatter: (value) => formatMoney(value) }]}
                series={[
                  { data: INCOME, label: 'Ingresos', color: theme.palette.success.main, valueFormatter: (v) => formatMoney(v) },
                  { data: EXPENSES, label: 'Gastos', color: theme.palette.error.main, valueFormatter: (v) => formatMoney(v) },
                ]}
              />
            </ChartCard>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
