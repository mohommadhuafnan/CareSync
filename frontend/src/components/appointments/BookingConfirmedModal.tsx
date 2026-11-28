import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  QrCode,
  Download,
  Printer,
  Mail,
  AlertTriangle,
  RefreshCw,
  Clock,
  MapPin,
  Stethoscope,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { Appointment } from '@/types';
import { appointmentsApi } from '@/api';
import { toast } from 'sonner';

interface BookingConfirmedModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  patientEmail?: string;
}

export const BookingConfirmedModal: React.FC<BookingConfirmedModalProps> = ({
  isOpen,
  onClose,
  appointment,
  patientEmail = 'your registered email',
}) => {
  const [resending, setResending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'pending' | 'sent' | 'failed'>(
    appointment?.email_status || 'sent'
  );

  if (!isOpen || !appointment) return null;

  const qrUrl = appointmentsApi.getAppointmentQrUrl(appointment.id);
  const bookingRef = appointment.booking_ref || `CS-${appointment.id.slice(-8).toUpperCase()}`;

  const handleDownloadQr = async () => {
    try {
      const response = await fetch(qrUrl, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('caresync_token') || ''}`,
        },
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `caresync-qr-${bookingRef}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('QR Code downloaded successfully!');
    } catch {
      toast.error('Failed to download QR image.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleResendEmail = async () => {
    setResending(true);
    try {
      await appointmentsApi.resendConfirmationEmail(appointment.id);
      setEmailStatus('sent');
      toast.success(`Confirmation email resent to ${patientEmail}!`);
    } catch {
      toast.error('Failed to resend confirmation email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal Sheet */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-teal-100 overflow-hidden my-8 z-10 print:shadow-none print:border-none print:m-0"
        >
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#00A896] via-[#14B8A6] to-[#FBBF24] p-6 text-white text-center relative">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold text-teal-50 mb-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              <span>Confirmed Booking</span>
            </div>
            <h2 className="text-2xl font-black font-heading tracking-tight">
              Consultation Successfully Reserved
            </h2>
            <p className="text-xs text-teal-50/90 mt-1">
              Your appointment is recorded in the clinic schedule.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
            {/* Token & Reference Banner */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#E6F7F5] border border-[#CCF2ED]">
              <div className="text-center border-r border-teal-200/80 pr-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006E62]">
                  Queue Token
                </span>
                <div className="text-3xl sm:text-4xl font-black text-[#008C7D]">
                  #{appointment.token_no}
                </div>
              </div>
              <div className="text-center pl-2 flex flex-col justify-center">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006E62]">
                  Booking Reference
                </span>
                <span className="font-mono text-sm sm:text-base font-bold text-[#1F2937]">
                  {bookingRef}
                </span>
              </div>
            </div>

            {/* QR Code Card */}
            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 sm:p-5 rounded-2xl border border-gray-100 bg-gray-50/70">
              <div className="relative shrink-0 p-2 bg-white rounded-2xl border border-gray-200 shadow-sm">
                <img
                  src={qrUrl}
                  alt={`QR for ${bookingRef}`}
                  className="w-36 h-36 object-contain rounded-lg"
                  onError={(e) => {
                    // Fallback to QR icon placeholder if network issue
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div className="space-y-3 flex-1 text-center sm:text-left">
                <div>
                  <h4 className="text-sm font-bold text-[#1F2937] flex items-center justify-center sm:justify-start gap-1.5">
                    <QrCode className="w-4 h-4 text-[#00A896]" />
                    <span>Contactless Express Check-in</span>
                  </h4>
                  <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    Show this signed QR code at the reception desk to be verified and marked as arrived in the live queue.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CCF2ED] text-xs font-bold text-[#00A896] hover:bg-teal-50 shadow-xs transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-xs transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Slip</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Doctor & Clinic Details */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                Consultation Details
              </h4>
              <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-xs space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <span className="text-[#6B7280] font-medium flex items-center gap-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-[#00A896]" />
                    <span>Doctor</span>
                  </span>
                  <span className="font-bold text-[#1F2937] text-sm">
                    {appointment.doctor.name} ({appointment.doctor.specialty})
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <span className="text-[#6B7280] font-medium flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00A896]" />
                    <span>Hospital</span>
                  </span>
                  <span className="font-semibold text-[#1F2937]">
                    {appointment.hospital.name}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <span className="text-[#6B7280] font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#00A896]" />
                    <span>Date & Slot</span>
                  </span>
                  <span className="font-semibold text-[#1F2937]">
                    {appointment.date} at {appointment.start} - {appointment.end}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280] font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#00A896]" />
                    <span>Estimated Initial Wait</span>
                  </span>
                  <span className="font-bold text-[#008C7D]">
                    ~{appointment.queue.est_wait_min} minutes
                  </span>
                </div>
              </div>
            </div>

            {/* Email Status Indicator with Resend button */}
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#4B5563]">
                <Mail className="w-4 h-4 text-[#00A896] shrink-0" />
                <span>
                  Confirmation sent to <strong className="text-[#1F2937]">{patientEmail}</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleResendEmail}
                disabled={resending}
                className="px-3 py-1 rounded-lg text-xs font-bold text-[#00A896] hover:bg-teal-100/60 transition-colors flex items-center gap-1 disabled:opacity-50"
              >
                {resending && <RefreshCw className="w-3 h-3 animate-spin" />}
                <span>Resend</span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-100 text-center print:hidden">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-[#00A896] text-white font-bold text-xs shadow-md hover:bg-[#008C7D] active:scale-95 transition-all"
            >
              Done & View Live Queue
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
