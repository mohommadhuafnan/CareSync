import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Building2, Plus, Phone, MapPin, Search } from 'lucide-react';
import { toast } from 'sonner';

interface HospitalItem {
  id: string;
  name: string;
  city: string;
  address?: string;
  phone?: string;
}

export const SuperHospitalsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('Colombo');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [search, setSearch] = useState('');

  const { data: hospitals = [], isLoading } = useQuery<HospitalItem[]>({
    queryKey: ['super-hospitals'],
    queryFn: async () => {
      const res = await apiClient.get('/super/hospitals');
      return res.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (payload: { name: string; city: string; address: string; phone: string }) => {
      const res = await apiClient.post('/super/hospitals', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-hospitals'] });
      toast.success('Hospital onboarded successfully to the network.');
      setModalOpen(false);
      setName('');
      setAddress('');
      setPhone('');
    },
    onError: () => {
      toast.error('Failed to add hospital.');
    },
  });

  const filtered = hospitals.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <Building2 className="w-7 h-7 text-primary" />
            <span>Hospital Network Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Configure partner private and government hospital clusters on the CareSync platform.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs shadow-md hover:bg-primary-hover transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard Hospital</span>
        </button>
      </div>

      <div className="flex items-center gap-2 max-w-md bg-white px-3.5 py-2 rounded-xl border border-slate-200">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by hospital name or city..."
          className="w-full text-xs outline-none bg-transparent"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((h) => (
          <div
            key={h.id}
            className="p-5 rounded-2xl bg-white border border-teal-100 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-bold text-sm text-ink">{h.name}</h4>
                <span className="text-[10px] font-semibold text-primary-deep bg-primary-tint px-2 py-0.5 rounded">
                  {h.city}
                </span>
              </div>
              <span className="text-[10px] font-mono text-muted">{h.id}</span>
            </div>

            <p className="text-xs text-muted flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{h.address || 'Address on file'}</span>
            </p>

            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{h.phone || '+94 11 000 0000'}</span>
            </p>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-teal-100 space-y-4">
            <h3 className="text-lg font-bold text-ink">Onboard New Hospital</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addMutation.mutate({ name, city, address, phone });
              }}
              className="space-y-3"
            >
              <div>
                <label className="text-xs font-bold text-slate-700">Hospital Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Asiri Central Hospital"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Emergency Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs mt-1"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addMutation.isPending}
                  className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Save Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
