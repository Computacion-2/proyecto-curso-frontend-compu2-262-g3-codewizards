import { Button, Card, CardContent, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import PageHeader from '../../../components/PageHeader';
import useNotification from '../../../hooks/useNotification';

/**
 * TEMPORAL (data-display T04, se borra en T08): encabezado de una página de detalle con «Volver».
 * Responsable: Persona C
 */
export default function DemoHeaderSection() {
  const { notify } = useNotification();
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>Encabezado de detalle (PageHeader con backTo)</Typography>
        <PageHeader
          title="Préstamo a Mateo"
          subtitle="Me deben · vence el 15 de dic de 2026"
          backTo="/profile"
          actions={
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => notify('Acción «Registrar abono».')}>
              Registrar abono
            </Button>
          }
        />
      </CardContent>
    </Card>
  );
}
