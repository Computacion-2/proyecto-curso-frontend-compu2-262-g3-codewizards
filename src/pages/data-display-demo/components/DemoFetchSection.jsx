import { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';

import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import useFetch from '../../../hooks/useFetch';

const MONTHS = [
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
];
const SERVER_ERROR = { isAxiosError: true, response: { status: 500, data: {} } };

// «Servicio» simulado: tarda 800 ms y devuelve el resumen del mes (o falla con un 500).
async function fakeMonthlySummary(month, shouldFail) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (shouldFail) {
    throw SERVER_ERROR;
  }
  return { month, year: 2026, income: 3000000 + month * 100000, expenses: 1500000 + month * 50000 };
}

/**
 * TEMPORAL (data-display T07, se borra en T08): useFetch con dependencias, recarga y error.
 * Responsable: Persona C
 */
export default function DemoFetchSection() {
  const [month, setMonth] = useState(11);
  const [shouldFail, setShouldFail] = useState(false);
  const { data, loading, error, reload } = useFetch(
    () => fakeMonthlySummary(month, shouldFail),
    [month, shouldFail],
  );

  return (
    <Card>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">Carga de datos (useFetch)</Typography>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
            <TextField
              select
              size="small"
              label="Mes"
              value={month}
              onChange={(event) => setMonth(Number(event.target.value))}
              sx={{ minWidth: 160 }}
            >
              {MONTHS.map((item) => (
                <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>
              ))}
            </TextField>
            <Button variant="outlined" onClick={reload} disabled={loading}>Recargar</Button>
            <FormControlLabel
              control={<Switch checked={shouldFail} onChange={(event) => setShouldFail(event.target.checked)} />}
              label="Fallar"
            />
          </Stack>
          <ErrorAlert error={error} onRetry={reload} />
          <Typography>Estado: {loading ? 'cargando…' : 'listo'}</Typography>
          {data && !error ? (
            <Typography>
              Mes {data.month}/{data.year} · Ingresos <MoneyText value={data.income} type="I" /> · Gastos{' '}
              <MoneyText value={data.expenses} type="G" />
            </Typography>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
