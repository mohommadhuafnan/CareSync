import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import { LandingPage } from '@/pages/landing/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { VerifyPage } from '@/pages/public/VerifyPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

import { PortalLayout } from '@/components/layout/PortalLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

// Patient Pages
import { PatientDashboardPage } from '@/pages/patient/DashboardPage';
import { PatientAssistantPage } from '@/pages/patient/AssistantPage';
import { PatientDoctorsPage } from '@/pages/patient/DoctorsPage';
import { PatientAppointmentsPage } from '@/pages/patient/AppointmentsPage';
import { PatientQueuePage } from '@/pages/patient/QueuePage';
import { PatientFamilyPage } from '@/pages/patient/FamilyPage';
import { PatientNotificationsPage } from '@/pages/patient/NotificationsPage';
import { PatientProfilePage } from '@/pages/patient/ProfilePage';

// Doctor Pages
import { DoctorDashboardPage } from '@/pages/doctor/DoctorDashboardPage';
import { DoctorQueuePage } from '@/pages/doctor/DoctorQueuePage';
import { DoctorAvailabilityPage } from '@/pages/doctor/DoctorAvailabilityPage';
import { DoctorDelaysPage } from '@/pages/doctor/DoctorDelaysPage';
import { DoctorStatsPage } from '@/pages/doctor/DoctorStatsPage';
import { DoctorNotificationsPage } from '@/pages/doctor/DoctorNotificationsPage';

// Hospital Admin Pages
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminDoctorsPage } from '@/pages/admin/AdminDoctorsPage';
import { AdminSchedulesPage } from '@/pages/admin/AdminSchedulesPage';
import { AdminQueuePage } from '@/pages/admin/AdminQueuePage';
import { AdminInsightsPage } from '@/pages/admin/AdminInsightsPage';
import { AdminAnnouncementsPage } from '@/pages/admin/AdminAnnouncementsPage';
import { AdminNotificationsPage } from '@/pages/admin/AdminNotificationsPage';

// Super Admin Pages
import { SuperDashboardPage } from '@/pages/super/SuperDashboardPage';
import { SuperHospitalsPage } from '@/pages/super/SuperHospitalsPage';
import { SuperUsersPage } from '@/pages/super/SuperUsersPage';
import { SuperAuditLogsPage } from '@/pages/super/SuperAuditLogsPage';
import { SuperAgentRunsPage } from '@/pages/super/SuperAgentRunsPage';
import { SuperSystemHealthPage } from '@/pages/super/SuperSystemHealthPage';

import { useAuthStore } from '@/store/authStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  React.useEffect(() => {
    useAuthStore.getState().rehydrateAuth();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify" element={<VerifyPage />} />

          {/* Patient Portal */}
          <Route element={<ProtectedRoute allowedRoles={['patient']} />}>
            <Route path="/patient" element={<PortalLayout />}>
              <Route index element={<PatientDashboardPage />} />
              <Route path="assistant" element={<PatientAssistantPage />} />
              <Route path="doctors" element={<PatientDoctorsPage />} />
              <Route path="appointments" element={<PatientAppointmentsPage />} />
              <Route path="queue" element={<PatientQueuePage />} />
              <Route path="queue/:id" element={<PatientQueuePage />} />
              <Route path="family" element={<PatientFamilyPage />} />
              <Route path="notifications" element={<PatientNotificationsPage />} />
              <Route path="profile" element={<PatientProfilePage />} />
            </Route>
          </Route>

          {/* Doctor Portal */}
          <Route element={<ProtectedRoute allowedRoles={['doctor']} />}>
            <Route path="/doctor" element={<PortalLayout />}>
              <Route index element={<DoctorDashboardPage />} />
              <Route path="queue" element={<DoctorQueuePage />} />
              <Route path="availability" element={<DoctorAvailabilityPage />} />
              <Route path="delays" element={<DoctorDelaysPage />} />
              <Route path="stats" element={<DoctorStatsPage />} />
              <Route path="notifications" element={<DoctorNotificationsPage />} />
            </Route>
          </Route>

          {/* Hospital Admin Portal */}
          <Route element={<ProtectedRoute allowedRoles={['hospital_admin', 'admin']} />}>
            <Route path="/admin" element={<PortalLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="doctors" element={<AdminDoctorsPage />} />
              <Route path="schedules" element={<AdminSchedulesPage />} />
              <Route path="queue" element={<AdminQueuePage />} />
              <Route path="insights" element={<AdminInsightsPage />} />
              <Route path="announcements" element={<AdminAnnouncementsPage />} />
              <Route path="notifications" element={<AdminNotificationsPage />} />
            </Route>
          </Route>

          {/* Super Admin Portal */}
          <Route element={<ProtectedRoute allowedRoles={['super_admin', 'super']} />}>
            <Route path="/super" element={<PortalLayout />}>
              <Route index element={<SuperDashboardPage />} />
              <Route path="hospitals" element={<SuperHospitalsPage />} />
              <Route path="users" element={<SuperUsersPage />} />
              <Route path="audit" element={<SuperAuditLogsPage />} />
              <Route path="agents" element={<SuperAgentRunsPage />} />
              <Route path="health" element={<SuperSystemHealthPage />} />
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
