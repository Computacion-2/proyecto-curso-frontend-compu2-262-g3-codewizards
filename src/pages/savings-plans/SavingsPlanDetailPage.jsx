import PageHeader from '../../components/PageHeader';

/**
 * Detalle del plan
 * Responsable: Persona C
 *
 * TODO:
 *  - useParams() para planId; progreso (GET /savings-plans/{planId}/progress).
 *  - Participantes: invitar, editar, retirar y eliminar.
 *  - Aportes: registrar, editar, retirar (PATCH withdraw) y eliminar.
 *  - Cerrar y archivar el plan (solo el propietario) con ConfirmDialog.
 */
export default function SavingsPlanDetailPage() {
  return <PageHeader title="Detalle del plan" />;
}
