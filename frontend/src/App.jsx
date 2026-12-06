import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import ConsultationsPage from './pages/ConsultationsPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import PatientFormPage from './pages/PatientFormPage';
import PatientsPage from './pages/PatientsPage';
import QueuePage from './pages/QueuePage';
import StaffPage from './pages/StaffPage';
import StatisticsPage from './pages/StatisticsPage';
import { fetchMe } from './store/authSlice';

export default function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchMe());
    }
  }, [dispatch, token]);

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="queue" element={<QueuePage />} />
        <Route path="consultations" element={<ConsultationsPage />} />
        <Route
          path="patients"
          element={
            <ProtectedRoute roles={['admin', 'receptionist', 'dentist']}>
              <PatientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients/new"
          element={
            <ProtectedRoute roles={['admin', 'receptionist']}>
              <PatientFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients/:id"
          element={
            <ProtectedRoute roles={['admin', 'receptionist', 'dentist']}>
              <PatientFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="patients/:id/edit"
          element={
            <ProtectedRoute roles={['admin', 'receptionist']}>
              <PatientFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="statistics"
          element={
            <ProtectedRoute roles={['admin', 'receptionist', 'dentist']}>
              <StatisticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="staff"
          element={
            <ProtectedRoute roles={['admin']}>
              <StaffPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
