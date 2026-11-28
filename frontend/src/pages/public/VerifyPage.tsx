import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Stethoscope,
  Building2,
  Calendar,
  Search,
  ArrowRight,
  QrCode,
  Loader2,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { appointmentsApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

interface VerificationResult {
  valid: boolean;
  booking_id?: string;
  booking_ref?: string;
  token_no?: number;
  patient_name?: string;
  doctor?: string;
  hospital?: string;
  date?: string;
  start?: string;
  status?: string;
  message?: string;
}

export const VerifyPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const codeParam = searchParams.get('code') || '';
  
  const [code, setCode] = useState(codeParam);
  const [loading, setLoading] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const { user } = useAuthStore();
  const isStaff = user && ['doctor', 'hospital_admin', 'admin', 'super_admin'].includes(user.role);

  const handleVerify = async (codeToVerify: string) => {
    if (!codeToVerify.trim()) {
      setResult({ valid: false, message: 'Please provide a verification code.' });
      return;
    }

    setLoading(true);
    try {
      const data = await appointmentsApi.verifyAppointmentCode(codeToVerify.trim());
      setResult(data);
    } catch (err: any) {
      setResult({
        valid: false,
        message: err.response?.data?.detail || 'Cryptographic verification failed or code has expired.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (codeParam) {
      handleVerify(codeParam);
    }
  }, [codeParam]);

  const handleStaffCheckIn = async () => {
    if (!result?.booking_id) return;
    setCheckingIn(true);
    try {
      await appointmentsApi.checkInAppointment(result.booking_id, code);
      setResult((prev) => prev ? { ...prev, status: 'checked_in' } : null);
      toast.success(`Patient ${result.patient_name} marked as checked-in.`);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to check in patient.');
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFBF7] flex flex-col justify-between">
      {/* Top Header */}
      <header className="w-full bg-white border-b border-[#CCF2ED]/60 px-6 py-4 flex items-center justify-between shadow-2xs">
        <Logo size="md" showTagline />
        <div className="flex items-center gap-2 text-xs font-semibold text-[#6B7280]">
          <ShieldCheck className="w-4 h-4 text-[#00A896]" />
          <span>Reception Verification Portal</span>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-xl space-y-6">
          {/* Card Container */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#CCF2ED] shadow-[0_10px_40px_rgba(249,115,22,0.08)] space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-xs font-bold text-[#00A896]">
                <QrCode className="w-3.5 h-3.5" />
                <span>HMAC Digital Signature Verification</span>
              </div>
              <h1 className="text-2xl font-black font-heading text-[#1F2937]">
                Appointment Authenticity Check
              </h1>
              <p className="text-xs text-[#6B7280]">
                Scan or enter patient QR code to verify consultation validity and queue token.
              </p>
            </div>

            {/* Manual Code Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchParams({ code });
                handleVerify(code);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Paste or scan signed verification code..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 text-xs font-medium text-[#1F2937] placeholder-gray-400 focus:outline-none focus:border-[#00A896] focus:ring-2 focus:ring-teal-100"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#00A896] to-[#008C7D] text-white font-bold text-xs shadow-md hover:shadow-teal-500/25 active:scale-95 transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Verify</span>}
              </button>
            </form>

            {/* Verification Result Section */}
            {loading && (
              <div className="py-12 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#00A896] animate-spin mx-auto" />
                <p className="text-xs font-semibold text-[#6B7280]">
                  Verifying cryptographic signature and schedule validity...
                </p>
              </div>
            )}

            {!loading && result && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6 pt-2"
              >
                {result.valid ? (
                  /* Green Valid Badge & Details */
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3.5 text-emerald-800">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-emerald-950 font-heading">
                          Valid Confirmed Booking
                        </h3>
                        <p className="text-xs text-emerald-700">
                          HMAC signature verified. Appointment is active for today.
                        </p>
                      </div>
                    </div>

                    {/* Verified Data Grid */}
                    <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#E6F7F5] border border-[#CCF2ED]">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#006E62]">
                          Queue Token
                        </span>
                        <div className="text-3xl font-black text-[#008C7D]">
                          #{result.token_no}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#006E62]">
                          Booking Ref
                        </span>
                        <div className="font-mono text-sm font-bold text-[#1F2937]">
                          {result.booking_ref}
                        </div>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            result.status === 'checked_in'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          Status: {result.status?.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                        <span className="text-[#6B7280] flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-[#00A896]" />
                          <span>Patient First Name</span>
                        </span>
                        <span className="font-bold text-[#1F2937]">{result.patient_name}</span>
                      </div>

                      <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                        <span className="text-[#6B7280] flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-[#00A896]" />
                          <span>Doctor</span>
                        </span>
                        <span className="font-bold text-[#1F2937]">{result.doctor}</span>
                      </div>

                      <div className="flex items-center justify-between pb-2 border-b border-gray-200/60">
                        <span className="text-[#6B7280] flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-[#00A896]" />
                          <span>Hospital</span>
                        </span>
                        <span className="font-semibold text-[#1F2937]">{result.hospital}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[#6B7280] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#00A896]" />
                          <span>Scheduled Time</span>
                        </span>
                        <span className="font-bold text-[#008C7D]">
                          {result.date} at {result.start}
                        </span>
                      </div>
                    </div>

                    {/* Staff Check-in Action */}
                    {isStaff && result.status !== 'checked_in' && (
                      <button
                        type="button"
                        onClick={handleStaffCheckIn}
                        disabled={checkingIn}
                        className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-md hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {checkingIn ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>Mark Patient as Checked-in (Express Reception)</span>
                      </button>
                    )}
                  </div>
                ) : (
                  /* Red Invalid Badge */
                  <div className="p-5 rounded-2xl bg-red-50 border border-red-200 space-y-2 text-center text-red-800">
                    <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                      <XCircle className="w-6 h-6" />
                    </div>
                    <h3 className="font-extrabold text-sm text-red-950 font-heading">
                      Invalid or Expired Booking Code
                    </h3>
                    <p className="text-xs text-red-700 leading-relaxed max-w-sm mx-auto">
                      {result.message || 'The QR token could not be verified. It may have expired or been tampered with.'}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-4 text-xs text-[#6B7280]">
        CareSync AI • Cryptographic Reception Verification Engine
      </footer>
    </div>
  );
};
