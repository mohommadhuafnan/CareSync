import { apiClient } from './client';
import {
  MOCK_USERS,
  MOCK_HOSPITALS,
  MOCK_SPECIALTIES,
  MOCK_DOCTORS,
  MOCK_SLOTS,
  MOCK_APPOINTMENTS,
  MOCK_DOCTOR_STATS,
  MOCK_ADMIN_DASHBOARD,
  MOCK_ADMIN_INSIGHTS,
  MOCK_SUPER_STATS,
  getMockAIResponse,
  MOCK_AI_UPLOAD_RESPONSE,
} from './mock';
import {
  User,
  Doctor,
  Slot,
  Appointment,
  QuotationResponse,
  QueueStatusResponse,
  AIChatResponse,
  AIUploadResponse,
} from '@/types';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// AUTH API
export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      const role = email.split('@')[0];
      const user = MOCK_USERS[role] || MOCK_USERS.patient;
      return { token: `mock-token-${user.id}`, user };
    }
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (data: { name: string; email: string; password: string; phone?: string }): Promise<{ token: string; user: User }> => {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 500));
      const user: User = {
        id: 'usr-' + Date.now(),
        name: data.name,
        email: data.email,
        role: 'patient',
        phone: data.phone,
      };
      return { token: `mock-token-${user.id}`, user };
    }
    const res = await apiClient.post('/auth/register', data);
    return res.data;
  },
  getMe: async (): Promise<User> => {
    if (USE_MOCK) {
      return MOCK_USERS.patient;
    }
    const res = await apiClient.get('/auth/me');
    return res.data;
  },
};

// DOCTORS & CATALOG API
export const doctorsApi = {
  getSpecialties: async (): Promise<string[]> => {
    if (USE_MOCK) return MOCK_SPECIALTIES;
    const res = await apiClient.get('/specialties');
    return res.data;
  },
  getHospitals: async () => {
    if (USE_MOCK) return MOCK_HOSPITALS;
    const res = await apiClient.get('/hospitals');
    return res.data;
  },
  getDoctors: async (params?: { specialty?: string; hospital_id?: string; available_today?: boolean; q?: string }): Promise<Doctor[]> => {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 250));
      let list = [...MOCK_DOCTORS];
      if (params?.specialty) {
        list = list.filter((d) => d.specialty.toLowerCase() === params.specialty?.toLowerCase());
      }
      if (params?.available_today !== undefined) {
        list = list.filter((d) => d.available_today === params.available_today);
      }
      if (params?.q) {
        const query = params.q.toLowerCase();
        list = list.filter((d) => d.name.toLowerCase().includes(query) || d.specialty.toLowerCase().includes(query));
      }
      return list;
    }
    const res = await apiClient.get('/doctors', { params });
    return res.data;
  },
  getDoctorById: async (id: string): Promise<Doctor> => {
    if (USE_MOCK) {
      const doc = MOCK_DOCTORS.find((d) => d.id === id) || MOCK_DOCTORS[0];
      return doc;
    }
    const res = await apiClient.get(`/doctors/${id}`);
    return res.data;
  },
  getDoctorSlots: async (doctorId: string, date: string): Promise<Slot[]> => {
    if (USE_MOCK) {
      return MOCK_SLOTS.filter((s) => s.doctor_id === doctorId || doctorId === 'doc-1');
    }
    const res = await apiClient.get(`/doctors/${doctorId}/slots`, { params: { date } });
    return res.data;
  },
};

// APPOINTMENTS API
export const appointmentsApi = {
  getQuotation: async (doctorId: string): Promise<QuotationResponse> => {
    if (USE_MOCK) {
      return {
        doctor_id: doctorId,
        total_known: 4500,
        currency: 'LKR',
        items: [
          { label: 'Consultant Clinical Fee', amount: 3500 },
          { label: 'Hospital Infrastructure & Service Fee', amount: 1000 },
          { label: 'Diagnostic / Special Investigations', amount: null, note: 'To be confirmed at hospital' },
        ],
        disclaimer: 'Facility charges guaranteed. Diagnostics billed upon clinical evaluation.',
      };
    }
    const res = await apiClient.post('/quotations', { doctor_id: doctorId });
    return res.data;
  },
  getMyAppointments: async (scope: 'today' | 'upcoming' | 'past' = 'today'): Promise<Appointment[]> => {
    if (USE_MOCK) {
      return MOCK_APPOINTMENTS;
    }
    const res = await apiClient.get('/appointments/me', { params: { scope } });
    return res.data;
  },
  createAppointment: async (payload: { doctor_id: string; slot_id: string; booked_for?: any }): Promise<Appointment> => {
    if (USE_MOCK) {
      const newApt: Appointment = {
        id: 'apt-' + Date.now(),
        token_no: Math.floor(Math.random() * 20) + 1,
        patient_id: 'usr-patient',
        patient_name: 'Kamal Perera',
        doctor: {
          id: payload.doctor_id,
          name: 'Dr. Anura Bandara',
          specialty: 'Cardiology',
        },
        hospital: {
          id: 'hosp-1',
          name: 'Asiri Central Hospital',
        },
        date: '2026-11-28',
        start: '16:30',
        end: '16:45',
        status: 'waiting',
        fee: 4500,
        booked_for: payload.booked_for || { type: 'self' },
        queue: { position: 3, est_wait_min: 22 },
        delay_min: 0,
        expected_time: '16:52',
      };
      return newApt;
    }
    const res = await apiClient.post('/appointments', payload);
    return res.data;
  },
  cancelAppointment: async (id: string) => {
    if (USE_MOCK) return { success: true };
    const res = await apiClient.patch(`/appointments/${id}/cancel`);
    return res.data;
  },
  getQueueStatus: async (appointmentId: string): Promise<QueueStatusResponse> => {
    if (USE_MOCK) {
      return {
        token_no: 6,
        position: 2,
        est_wait_min: 14,
        status: 'waiting',
        delay_min: 0,
        expected_time: '16:44',
      };
    }
    const res = await apiClient.get(`/appointments/${appointmentId}/queue`);
    return res.data;
  },
  getAppointmentQrUrl: (id: string): string => {
    const baseURL = apiClient.defaults.baseURL || 'http://localhost:8000/api';
    return `${baseURL}/appointments/${id}/qr`;
  },
  verifyAppointmentCode: async (code: string) => {
    const res = await apiClient.get('/appointments/verify', { params: { code } });
    return res.data;
  },
  checkInAppointment: async (id: string, code?: string) => {
    const res = await apiClient.patch(`/appointments/${id}/check-in`, { code });
    return res.data;
  },
  resendConfirmationEmail: async (id: string) => {
    const res = await apiClient.post(`/appointments/${id}/resend-email`);
    return res.data;
  },
};

// AI ASSISTANT API
export const aiApi = {
  chat: async (
    message: string,
    conversationId?: string,
    language: 'en' | 'si' | 'ta' = 'en',
    model: string = 'gemini-3.8-flash'
  ): Promise<AIChatResponse> => {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 600));
      return getMockAIResponse(message, language);
    }
    const res = await apiClient.post('/ai/chat', {
      message,
      conversation_id: conversationId,
      language,
      model,
    });
    return res.data;
  },
  confirmAction: async (actionId: string, approve: boolean) => {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 400));
      return { success: true, message: approve ? 'Appointment confirmed successfully!' : 'Action cancelled.' };
    }
    const res = await apiClient.post('/ai/confirm', { action_id: actionId, approve });
    return res.data;
  },
  uploadDocument: async (file: File): Promise<AIUploadResponse> => {
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 800));
      return MOCK_AI_UPLOAD_RESPONSE;
    }
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/ai/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};

// DOCTOR PORTAL API
export const doctorApi = {
  getToday: async () => {
    if (USE_MOCK) return MOCK_APPOINTMENTS;
    const res = await apiClient.get('/doctor/today');
    return res.data;
  },
  getStats: async () => {
    if (USE_MOCK) return MOCK_DOCTOR_STATS;
    const res = await apiClient.get('/doctor/stats');
    return res.data;
  },
  startAppointment: async (id: string) => {
    if (USE_MOCK) return { success: true };
    const res = await apiClient.patch(`/doctor/appointments/${id}/start`);
    return res.data;
  },
  completeAppointment: async (id: string) => {
    if (USE_MOCK) return { success: true };
    const res = await apiClient.patch(`/doctor/appointments/${id}/complete`);
    return res.data;
  },
  reportDelay: async (minutes: number, reason: string) => {
    if (USE_MOCK) return { success: true };
    const res = await apiClient.post('/doctor/delay', { minutes, reason });
    return res.data;
  },
};

// HOSPITAL ADMIN API
export const adminApi = {
  getDashboard: async () => {
    if (USE_MOCK) return MOCK_ADMIN_DASHBOARD;
    const res = await apiClient.get('/admin/dashboard');
    return res.data;
  },
  getInsights: async () => {
    if (USE_MOCK) return MOCK_ADMIN_INSIGHTS;
    const res = await apiClient.get('/admin/insights');
    return res.data;
  },
};

// SUPER ADMIN API
export const superApi = {
  getStats: async () => {
    if (USE_MOCK) return MOCK_SUPER_STATS;
    const res = await apiClient.get('/super/stats');
    return res.data;
  },
};


