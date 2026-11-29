import { Stack, Typography } from '@mui/material';

import DemoCodesSection from './components/DemoCodesSection';
import DemoFormatSection from './components/DemoFormatSection';

/**
 * TEMPORAL (data-display, C-07): página para verificar a mano las piezas de presentación con datos
 * que tienen la forma del backend. No está en el menú; se abre en /data-display-demo y se borra en
 * data-display T08.
 * Responsable: Persona C
 */
export default function DataDisplayDemoPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">Presentación de datos (demo temporal)</Typography>
      <DemoFormatSection />
      <DemoCodesSection />
    </Stack>
  );
}
