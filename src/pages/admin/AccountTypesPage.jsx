import { getAccountTypes } from '../../services/catalogService';
import CatalogManager from './components/CatalogManager';

const CONFIG = {
  title: 'Tipos de cuenta',
  subtitle: 'Tipos que las personas pueden elegir al crear una cuenta',
  nounLower: 'tipo de cuenta',
  columns: [{ field: 'name', header: 'Nombre' }],
  getAll: getAccountTypes,
  getKey: (row) => row.id,
};

/**
 * Tipos de cuenta (solo ADMIN): CRUD del catálogo.
 * Responsable: Jhostin (Persona A)
 */
export default function AccountTypesPage() {
  return <CatalogManager config={CONFIG} />;
}
