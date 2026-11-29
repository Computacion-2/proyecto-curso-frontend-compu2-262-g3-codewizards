import { Button, Stack } from '@mui/material';

import PageHeader from '../../components/PageHeader';
import useNotification from '../../hooks/useNotification';
import DemoChartSection from './components/DemoChartSection';
import DemoCodesSection from './components/DemoCodesSection';
import DemoFetchSection from './components/DemoFetchSection';
import DemoFormatSection from './components/DemoFormatSection';
import DemoHeaderSection from './components/DemoHeaderSection';
import DemoStatCardsSection from './components/DemoStatCardsSection';

/**
 * TEMPORAL (data-display, C-07): página para verificar a mano las piezas de presentación con datos
 * que tienen la forma del backend. No está en el menú; se abre en /data-display-demo y se borra en
 * data-display T08.
 * Responsable: Persona C
 */
export default function DataDisplayDemoPage() {
  const { notify } = useNotification();
  return (
    <Stack spacing={3}>
      <PageHeader
        title="Presentación de datos (demo temporal)"
        subtitle="Formato, códigos, encabezados, indicadores y gráficas con datos de ejemplo."
        actions={<Button variant="contained" onClick={() => notify('Acción principal del encabezado.')}>Acción</Button>}
      />
      <DemoFormatSection />
      <DemoCodesSection />
      <DemoHeaderSection />
      <DemoStatCardsSection />
      <DemoChartSection />
      <DemoFetchSection />
    </Stack>
  );
}
