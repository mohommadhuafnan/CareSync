import React, { useState } from 'react';
import { MOCK_DOCTORS, MOCK_HOSPITALS, MOCK_SPECIALTIES } from '@/api/mock';
import { Doctor } from '@/types';
import {
  Search,
  MapPin,
  Stethoscope,
  Star,
  Clock,
  Calendar,
  Sparkles,
  Bot,
  Filter,
  CheckCircle2,
  X,
  CreditCard,
  Building2,
  ArrowRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export const PatientDoctorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedHospital, setSelectedHospital] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [bookingSuccessToken, setBookingSuccessToken] = useState<number | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('04:30 PM - 04:45 PM');

  const filteredDoctors = MOCK_DOCTORS.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(search.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(search.toLowerCase()) ||
      doc.qualifications.some((q) => q.toLowerCase().includes(search.toLowerCase()));

    const matchesSpecialty = !selectedSpecialty || doc.specialty === selectedSpecialty;
    const matchesHospital = !selectedHospital || doc.hospital.name === selectedHospital;

    return matchesSearch && matchesSpecialty && matchesHospital;
  });

  const handleBookNow = (doc: Doctor) => {
    setSelectedDoctor(doc);
    setBookingSuccessToken(null);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const token = Math.floor(Math.random() * 15) + 1;
    setBookingSuccessToken(token);
    toast.success(`Consultation confirmed! Token #${token} generated.`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Stethoscope className="w-7 h-7 text-primary" />
            <span>Find Specialist Doctors</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Book certified consultants across 6 Asiri hospitals with transparent pricing and live digital queues.
          </p>
        </div>

        <Link
          to="/patient/assistant"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00A896] to-[#002B4C] text-white font-bold text-xs shadow-md shadow-teal-500/20 hover:opacity-95 transition-all self-start sm:self-auto"
        >
          <Bot className="w-4 h-4" />
          <span>Need Help? Ask AI Assistant</span>
        </Link>
      </div>

      {/* Search & Filter Controls */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-teal-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Text Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by doctor name or condition..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary bg-white text-ink placeholder:text-slate-400"
            />
          </div>

          {/* Hospital Filter */}
          <div className="relative">
            <Building2 className="w-4 h-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary bg-white text-ink appearance-none"
            >
              <option value="">All Asiri Hospitals</option>
              {MOCK_HOSPITALS.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          {/* Specialty Filter */}
          <div className="relative">
            <Stethoscope className="w-4 h-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary bg-white text-ink appearance-none"
            >
              <option value="">All Clinical Specialties</option>
              {MOCK_SPECIALTIES.map((spec) => (
                <option key={spec} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Filter Specialty Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
          <span className="text-[11px] font-bold text-muted uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Filter className="w-3 h-3 text-primary" /> Popular:
          </span>
          <button
            onClick={() => setSelectedSpecialty('')}
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedSpecialty === ''
                ? 'bg-primary text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-primary'
            }`}
          >
            All ({MOCK_DOCTORS.length})
          </button>
          {MOCK_SPECIALTIES.slice(0, 6).map((spec) => (
            <button
              key={spec}
              onClick={() => setSelectedSpecialty(selectedSpecialty === spec ? '' : spec)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSpecialty === spec
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-primary'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDoctors.map((doc) => (
          <div
            key={doc.id}
            className="rounded-2xl bg-white border border-teal-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
          >
            <div className="p-5 space-y-4">
              {/* Doctor Header info */}
              <div className="flex gap-4">
                <img
                  src={doc.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'}
                  alt={doc.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-teal-100 shrink-0 shadow-sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-tint text-primary-deep">
                      {doc.specialty}
                    </span>
                    {doc.available_today && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Today
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm text-ink truncate mt-1 group-hover:text-primary transition-colors">
                    {doc.name}
                  </h3>
                  <p className="text-[11px] text-muted truncate">
                    {doc.qualifications.join(', ')}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-primary shrink-0" />
                    <span className="truncate">{doc.hospital.name}</span>
                  </p>
                </div>
              </div>

              {/* Bio summary */}
              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {doc.bio}
              </p>

              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-xl bg-teal-50/50 border border-teal-100/60 text-center">
                <div>
                  <span className="text-[10px] text-muted block">Rating</span>
                  <span className="font-extrabold text-ink text-xs flex items-center justify-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {doc.rating}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">Experience</span>
                  <span className="font-bold text-ink text-xs">{doc.experience_years} Yrs</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">Next Slot</span>
                  <span className="font-bold text-primary-deep text-xs truncate block">
                    {doc.next_slot ? 'Today' : 'Tomorrow'}
                  </span>
                </div>
              </div>
            </div>

            {/* Pricing & Booking action */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-muted uppercase font-semibold block">Channeling Fee</span>
                <span className="text-sm font-extrabold text-ink">Rs. {doc.fee.toLocaleString()} LKR</span>
              </div>
              <button
                onClick={() => handleBookNow(doc)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-sm transition-all flex items-center gap-1"
              >
                <span>Book Slot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
          <Stethoscope className="w-10 h-10 text-muted mx-auto mb-2 opacity-50" />
          <h3 className="text-base font-bold text-ink">No consultants match your criteria</h3>
          <p className="text-xs text-muted max-w-sm mx-auto mt-1">
            Try adjusting your search keywords, hospital branch, or specialty filter.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedSpecialty('');
              setSelectedHospital('');
            }}
            className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-teal-100 overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-[#00A896] to-[#002B4C] text-white flex items-center justify-between">
              <div>
                <h3 className="font-heading font-extrabold text-base">Book Consultation</h3>
                <p className="text-xs text-teal-100">Live digital token allocation</p>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccessToken ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-ink">Consultation Confirmed!</h4>
                  <p className="text-xs text-muted mt-1">
                    Your appointment with <span className="font-bold text-slate-700">{selectedDoctor.name}</span> has been confirmed.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 text-center">
                  <span className="text-xs text-muted block uppercase font-bold tracking-wider">Your Digital Token</span>
                  <span className="text-4xl font-black text-primary font-heading">#{bookingSuccessToken}</span>
                  <div className="mt-2 text-xs text-slate-600">
                    Expected Slot: {selectedTimeSlot} • Room 204
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link
                    to="/patient/appointments"
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors text-center"
                  >
                    View Appointments
                  </Link>
                  <Link
                    to="/patient/queue/apt-101"
                    className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover shadow-sm transition-colors text-center"
                  >
                    Track Live Queue
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="p-6 space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <img
                    src={selectedDoctor.image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'}
                    alt={selectedDoctor.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-ink">{selectedDoctor.name}</h4>
                    <p className="text-[11px] text-muted">{selectedDoctor.specialty} • {selectedDoctor.hospital.name}</p>
                    <p className="text-xs font-bold text-primary mt-0.5">Rs. {selectedDoctor.fee.toLocaleString()} LKR</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Patient Profile</label>
                  <select className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-ink">
                    <option value="self">Kamal Perera (Self - 42 Yrs)</option>
                    <option value="spouse">Sandani Perera (Spouse - 38 Yrs)</option>
                    <option value="child">Nisal Perera (Child - 10 Yrs)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Available Clinic Session</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['04:30 PM - 04:45 PM', '05:00 PM - 05:15 PM', '05:30 PM - 05:45 PM', '06:00 PM - 06:15 PM'].map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setSelectedTimeSlot(slot)}
                        className={`p-2 rounded-xl text-xs font-medium border text-center transition-all ${
                          selectedTimeSlot === slot
                            ? 'bg-primary-tint border-primary text-primary-deep font-bold shadow-xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Reason for Consultation (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Follow-up consultation or symptom notes"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-ink"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-primary text-white text-xs font-bold shadow-md hover:bg-primary-hover transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Confirm & Generate Digital Token</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};


