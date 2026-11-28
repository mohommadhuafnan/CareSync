import React, { useState } from 'react';
import { MOCK_DOCTORS } from '@/api/mock';
import { Doctor } from '@/types';
import { Search, Plus, Trash2, Edit3, Stethoscope, Star, CheckCircle, X } from 'lucide-react';
import { toast } from 'sonner';

export const AdminDoctorsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formSpecialty, setFormSpecialty] = useState('Cardiology');
  const [formFee, setFormFee] = useState(4500);
  const [formQualifications, setFormQualifications] = useState('MBBS, MD');

  const filteredDoctors = doctors.filter((d) => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase());
    const matchesSpecialty = !specialtyFilter || d.specialty === specialtyFilter;
    return matchesSearch && matchesSpecialty;
  });

  const handleOpenAdd = () => {
    setEditingDoctor(null);
    setFormName('');
    setFormSpecialty('Cardiology');
    setFormFee(4500);
    setFormQualifications('MBBS, MD');
    setDrawerOpen(true);
  };

  const handleEdit = (doc: Doctor) => {
    setEditingDoctor(doc);
    setFormName(doc.name);
    setFormSpecialty(doc.specialty);
    setFormFee(doc.fee);
    setFormQualifications(doc.qualifications.join(', '));
    setDrawerOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this doctor from the hospital roster?')) {
      setDoctors((prev) => prev.filter((d) => d.id !== id));
      toast.success('Doctor removed from hospital directory.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return toast.error('Doctor name is required');

    if (editingDoctor) {
      setDoctors((prev) =>
        prev.map((d) =>
          d.id === editingDoctor.id
            ? {
                ...d,
                name: formName,
                specialty: formSpecialty,
                fee: formFee,
                qualifications: formQualifications.split(',').map((q) => q.trim()),
              }
            : d
        )
      );
      toast.success('Doctor updated successfully');
    } else {
      const newDoc: Doctor = {
        id: 'doc-' + Date.now(),
        name: formName,
        specialty: formSpecialty,
        fee: formFee,
        qualifications: formQualifications.split(',').map((q) => q.trim()),
        rating: 5.0,
        experience_years: 10,
        languages: ['English', 'Sinhala'],
        available_today: true,
        hospital: {
          id: 'hosp-1',
          name: 'Asiri Central Hospital',
          city: 'Colombo 10',
        },
      };
      setDoctors((prev) => [newDoc, ...prev]);
      toast.success('Doctor added to Asiri Central roster');
    }
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-ink">Doctor Roster & Fee Management</h1>
          <p className="text-xs text-muted">Manage consultant directory, appointment pricing, and clinic availability.</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl font-bold bg-primary text-white text-xs shadow-md shadow-orange-500/25 hover:bg-primary-hover transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Doctor</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, qualification, or specialty..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <select
          value={specialtyFilter}
          onChange={(e) => setSpecialtyFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All Specialties</option>
          <option value="Cardiology">Cardiology</option>
          <option value="Neurology">Neurology</option>
          <option value="Dermatology">Dermatology</option>
          <option value="Pediatrics">Pediatrics</option>
        </select>
      </div>

      {/* Doctor Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-6 py-4">Doctor</th>
                <th className="px-6 py-4">Specialty</th>
                <th className="px-6 py-4">Fee (LKR)</th>
                <th className="px-6 py-4">Rating</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredDoctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-primary-tint/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary-tint text-primary-deep font-bold flex items-center justify-center text-xs">
                        {doc.name.replace('Dr. ', '').charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-ink block">{doc.name}</span>
                        <span className="text-[11px] text-muted">{doc.qualifications.join(', ')}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{doc.specialty}</td>
                  <td className="px-6 py-4 font-bold text-emerald-600">Rs. {doc.fee.toLocaleString()} LKR</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      {doc.rating}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        doc.available_today ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${doc.available_today ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                      {doc.available_today ? 'Available Today' : 'Off Duty'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(doc)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-orange-50 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side Drawer for Add/Edit */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-50 w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <h3 className="text-base font-bold font-heading text-ink">
                  {editingDoctor ? 'Edit Doctor Profile' : 'Add Consultant to Roster'}
                </h3>
                <button onClick={() => setDrawerOpen(false)} className="p-1 text-slate-500 hover:text-slate-800">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form id="doctor-form" onSubmit={handleSave} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Doctor Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Dr. Anura Bandara"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Specialty
                  </label>
                  <select
                    value={formSpecialty}
                    onChange={(e) => setFormSpecialty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Oncology">Oncology</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Consultation Fee (LKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={formFee}
                    onChange={(e) => setFormFee(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Qualifications (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formQualifications}
                    onChange={(e) => setFormQualifications(e.target.value)}
                    placeholder="e.g. MBBS (Col), MD (Med), FRCP"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </form>
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="doctor-form"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-primary text-white shadow-md shadow-orange-500/25 hover:bg-primary-hover"
              >
                Save Doctor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
