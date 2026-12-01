import { createAccountType, getAccountTypes, removeAccountType, updateAccountType } from '../../services/catalogService';
import CatalogManager from './components/CatalogManager';

const CONFIG = {
  title: 'Tipos de cuenta',
  subtitle: 'Tipos que las personas pueden elegir al crear una cuenta',
  noun: 'Tipo de cuenta',
  nounLower: 'tipo de cuenta',
  feminine: false,
  fields: [{ name: 'name', label: 'Nombre', maxLength: 50 }],
  columns: [{ field: 'name', header: 'Nombre' }],
  getAll: getAccountTypes,
  create: createAccountType,
  update: updateAccountType,
  remove: removeAccountType,
  getKey: (row) => row.id,
  getName: (row) => row.name,
};

/**
 * Tipos de cuenta (solo ADMIN): CRUD del catálogo.
 * Responsable: Jhostin (Persona A)
 */
export default function AccountTypesPage() {
  return <CatalogManager config={CONFIG} />;
}
