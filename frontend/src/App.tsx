import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import { LandingPage } from '@/pages/landing/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

import { PortalLayout } from '@/components/layout/PortalLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

import { PatientDashboardPage } from '@/pages/patient/DashboardPage';
import { DoctorDashboardPage } from '@/pages/doctor/DoctorDashboardPage';

import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminDoctorsPage } from '@/pages/admin/AdminDoctorsPage';
import { AdminSchedulesPage } from '@/pages/admin/AdminSchedulesPage';
import { AdminQueuePage } from '@/pages/admin/AdminQueuePage';
import { AdminAnnouncementsPage } from '@/pages/admin/AdminAnnouncementsPage';

import { SuperDashboardPage } from '@/pages/super/SuperDashboardPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Patient Portal */}
          <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
            <Route path="/patient" element={<PortalLayout />}>
              <Route index element={<PatientDashboardPage />} />
              <Route path="assistant" element={<PatientDashboardPage />} />
              <Route path="doctors" element={<PatientDashboardPage />} />
              <Route path="appointments" element={<PatientDashboardPage />} />
              <Route path="queue/:id" element={<PatientDashboardPage />} />
              <Route path="family" element={<PatientDashboardPage />} />
              <Route path="notifications" element={<PatientDashboardPage />} />
            </Route>
          </Route>

          {/* Doctor Portal */}
          <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
            <Route path="/doctor" element={<PortalLayout />}>
              <Route index element={<DoctorDashboardPage />} />
              <Route path="queue" element={<DoctorDashboardPage />} />
              <Route path="stats" element={<DoctorDashboardPage />} />
            </Route>
          </Route>

          {/* Hospital Admin Portal */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<PortalLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="doctors" element={<AdminDoctorsPage />} />
              <Route path="schedules" element={<AdminSchedulesPage />} />
              <Route path="queue" element={<AdminQueuePage />} />
              <Route path="insights" element={<AdminDashboardPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
            </Route>
          </Route>

          {/* Super Admin Portal */}
          <Route element={<ProtectedRoute allowedRoles={['super']} />}>
            <Route path="/super" element={<PortalLayout />}>
              <Route index element={<SuperDashboardPage />} />
              <Route path="hospitals" element={<SuperDashboardPage />} />
              <Route path="users" element={<SuperDashboardPage />} />
              <Route path="audit" element={<SuperDashboardPage />} />
              <Route path="agents" element={<SuperDashboardPage />} />
            </Route>
          </Route>

          {/* 404 Catch-All */}
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
};

export default App;
