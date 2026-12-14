import {Navigate, Route, Routes} from 'react-router-dom';
import {ToastProvider} from './components/ui/Toast';
import {LandingPage} from './features/marketing/LandingPage';
import {LoginPage} from './features/auth/LoginPage';
import {SignupPage} from './features/auth/SignupPage';
import {ProtectedRoute} from './features/app/ProtectedRoute';
import {AppShell} from './features/app/AppShell';
import {DashboardPage} from './features/dashboard/DashboardPage';
import {ContactsPage} from './features/contacts/ContactsPage';
import {CompaniesPage} from './features/companies/CompaniesPage';
import {DealsPage} from './features/deals/DealsPage';
import {ActivitiesPage} from './features/activities/ActivitiesPage';
import {SettingsPage} from './features/settings/SettingsPage';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="deals" element={<DealsPage />} />
          <Route path="activities" element={<ActivitiesPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}
