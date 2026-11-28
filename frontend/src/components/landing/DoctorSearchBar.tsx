import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Stethoscope, User, ArrowRight, Bot } from 'lucide-react';

export const DoctorSearchBar: React.FC = () => {
  const navigate = useNavigate();
  const [hospital, setHospital] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [doctorQuery, setDoctorQuery] = useState('');

  const hospitals = [
    'Asiri Central Hospital, Colombo 10',
    'Asiri Surgical Hospital, Colombo 05',
    'Asiri Medical Hospital, Colombo 05',
    'Asiri Hospital Kandy',
    'Asiri Hospital Galle',
    'Asiri Hospital Matara',
  ];

  const specialties = [
    'Cardiology',
    'Neurology',
    'Dermatology',
    'Orthopedics',
    'Pediatrics',
    'Oncology',
    'Gastroenterology',
    'Nephrology',
    'General Surgery',
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/patient/doctors');
  };

  const handleAICoordinate = () => {
    navigate('/patient/assistant');
  };

  return (
    <section id="doctor-search" className="relative z-30 -mt-12 max-w-7xl mx-auto px-4 sm:px-8">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-900/10 border border-orange-100 p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-100 gap-3">
          <div>
            <h3 className="text-lg font-bold font-heading text-ink flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              <span>Doctor Appointment & Live Queue Reservation</span>
            </h3>
            <p className="text-xs text-muted">
              Search top consultants across the Asiri Health Network or let AI coordinate your visit.
            </p>
          </div>

          <button
            onClick={handleAICoordinate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary-tint text-primary-deep border border-border-orange hover:bg-orange-100 transition-colors"
          >
            <Bot className="w-4 h-4 text-primary" />
            <span>Use AI Smart Match</span>
          </button>
        </div>

        {/* 3-Column Search Grid */}
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
          {/* Hospital dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              <span>Select Hospital</span>
            </label>
            <select
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-xs font-medium bg-white"
            >
              <option value="">All Asiri Hospitals (Sri Lanka)</option>
              {hospitals.map((h, i) => (
                <option key={i} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {/* Specialty dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Stethoscope className="w-3.5 h-3.5 text-primary" />
              <span>Medical Specialty</span>
            </label>
            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-xs font-medium bg-white"
            >
              <option value="">All Clinical Specialties</option>
              {specialties.map((s, i) => (
                <option key={i} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Doctor name keyword */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-primary" />
              <span>Doctor Name / Keyword</span>
            </label>
            <input
              type="text"
              value={doctorQuery}
              onChange={(e) => setDoctorQuery(e.target.value)}
              placeholder="e.g. Dr. Anura Bandara"
              className="w-full px-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary text-xs"
            />
          </div>

          {/* Search Button */}
          <div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl font-bold bg-primary text-white text-xs shadow-md shadow-orange-500/25 hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span>Search Appointments</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
