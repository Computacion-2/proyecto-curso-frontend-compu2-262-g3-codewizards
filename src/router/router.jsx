import { createBrowserRouter } from 'react-router';
import ProtectedRoute from './ProtectedRoute';
import AppLayout from '../layouts/AppLayout';
import AuthLayout from '../layouts/AuthLayout';
import { PERMISSIONS, ROLES } from '../utils/authorities';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import AccountsPage from '../pages/accounts/AccountsPage';
import CategoriesPage from '../pages/categories/CategoriesPage';
import TransactionsPage from '../pages/transactions/TransactionsPage';
import RecurringPage from '../pages/recurring/RecurringPage';
import BudgetsPage from '../pages/budgets/BudgetsPage';
import DebtsPage from '../pages/debts/DebtsPage';
import DebtDetailPage from '../pages/debts/DebtDetailPage';
import SavingsPlansPage from '../pages/savings-plans/SavingsPlansPage';
import SavingsPlanDetailPage from '../pages/savings-plans/SavingsPlanDetailPage';
import InvitationsPage from '../pages/savings-plans/InvitationsPage';
import ReportsPage from '../pages/reports/ReportsPage';
import ProfilePage from '../pages/profile/ProfilePage';
import CurrenciesPage from '../pages/admin/CurrenciesPage';
import AcademicProgramsPage from '../pages/admin/AcademicProgramsPage';
import AccountTypesPage from '../pages/admin/AccountTypesPage';
import ForbiddenPage from '../pages/errors/ForbiddenPage';
import NotFoundPage from '../pages/errors/NotFoundPage';

const { FINANCE_READ, SAVINGS_MANAGE, CATALOG_ADMIN } = PERMISSIONS;

export const router = createBrowserRouter([
  // Públicas
  {
    Component: AuthLayout,
    children: [
      { path: 'login', Component: LoginPage },
      { path: 'register', Component: RegisterPage },
    ],
  },

  // Privadas: requieren sesión
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        Component: AppLayout,
        children: [
          { path: 'profile', Component: ProfilePage },

          // Finanzas (FINANCE_READ)
          {
            element: <ProtectedRoute permissions={[FINANCE_READ]} />,
            children: [
              { index: true, Component: DashboardPage },
              { path: 'accounts', Component: AccountsPage },
              { path: 'transactions', Component: TransactionsPage },
              { path: 'recurring', Component: RecurringPage },
              { path: 'budgets', Component: BudgetsPage },
              { path: 'debts', Component: DebtsPage },
              { path: 'debts/:debtId', Component: DebtDetailPage },
              { path: 'reports', Component: ReportsPage },
            ],
          },

          // Categorías: FINANCE_READ (usuarios) o CATALOG_ADMIN (el ADMIN gestiona las globales)
          {
            element: <ProtectedRoute anyPermissions={[FINANCE_READ, CATALOG_ADMIN]} />,
            children: [{ path: 'categories', Component: CategoriesPage }],
          },

          // Planes de ahorro (SAVINGS_MANAGE)
          {
            path: 'savings-plans',
            element: <ProtectedRoute permissions={[SAVINGS_MANAGE]} />,
            children: [
              { index: true, Component: SavingsPlansPage },
              { path: 'invitations', Component: InvitationsPage },
              { path: ':planId', Component: SavingsPlanDetailPage },
            ],
          },

          // Administración (rol ADMIN)
          {
            path: 'admin',
            element: <ProtectedRoute roles={[ROLES.ADMIN]} />,
            children: [
              { path: 'currencies', Component: CurrenciesPage },
              { path: 'academic-programs', Component: AcademicProgramsPage },
              { path: 'account-types', Component: AccountTypesPage },
            ],
          },
        ],
      },
    ],
  },

  { path: 'forbidden', Component: ForbiddenPage },
  { path: '*', Component: NotFoundPage },
], {
  // Toma el `base` de vite.config.js: las rutas funcionan igual en local y desplegadas en Tomcat.
  basename: import.meta.env.BASE_URL,
});
