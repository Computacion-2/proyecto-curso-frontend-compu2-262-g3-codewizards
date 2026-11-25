import PageHeader from '../../components/PageHeader';

/**
 * Detalle de deuda
 * Responsable: Persona C
 *
 * TODO:
 *  - useParams() para debtId; datos y saldo (GET /debts/{id}/balance).
 *  - CRUD de abonos (/debts/{debtId}/payments).
 */
export default function DebtDetailPage() {
  return <PageHeader title="Detalle de deuda" />;
}
