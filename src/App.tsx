import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ErrorBoundary from './components/shared/ErrorBoundary';
import LoginPage from './auth/LoginPage';
import DoctorAdminGuard from './auth/DoctorAdminGuard';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import DoctorsList from './pages/DoctorsList';
import DoctorForm from './pages/DoctorForm';
import DoctorDetail from './pages/DoctorDetail';
import Settings from './pages/Settings';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<DoctorAdminGuard><AppLayout /></DoctorAdminGuard>}>
            <Route index element={<Dashboard />} />
            <Route path="medecins" element={<DoctorsList />} />
            <Route path="medecins/:id" element={<DoctorDetail />} />
            <Route path="medecins/recruter" element={<DoctorForm />} />
            <Route path="medecins/editer/:id" element={<DoctorForm />} />
            <Route path="parametres" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
