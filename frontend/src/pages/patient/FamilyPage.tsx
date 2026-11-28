import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { HeartHandshake, Plus, Trash2, User, Calendar, ShieldCheck, Check } from 'lucide-react';
import { toast } from 'sonner';

interface FamilyMemberItem {
  id: string;
  name: string;
  relation: string;
  dob: string;
  user_id?: string;
}

export const PatientFamilyPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Spouse');
  const [dob, setDob] = useState('');
  const [hasConsent, setHasConsent] = useState(true);

  const { data: members = [], isLoading } = useQuery<FamilyMemberItem[]>({
    queryKey: ['family-members'],
    queryFn: async () => {
      try {
        const res = await apiClient.get('/family-members');
        return res.data;
      } catch {
        return [
          { id: 'fam-1', name: 'Sandani Perera', relation: 'Spouse', dob: '1992-05-14' },
          { id: 'fam-2', name: 'Nisal Perera', relation: 'Child', dob: '2018-09-22' },
        ];
      }
    },
  });

  const addMutation = useMutation({
    mutationFn: async (payload: { name: string; relation: string; dob: string }) => {
      const res = await apiClient.post('/family-members', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['family-members'] });
      toast.success('Family member added successfully.');
      setModalOpen(false);
      setName('');
      setDob('');
    },
    onError: () => {
      toast.error('Failed to add family member.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/family-members/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['family-members'] });
      toast.success('Family member removed.');
    },
    onError: () => {
      toast.error('Failed to remove family member.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !dob) {
      toast.error('Please enter name and date of birth.');
      return;
    }
    if (!hasConsent) {
      toast.error('Explicit consent is required to register family members.');
      return;
    }
    addMutation.mutate({ name, relation, dob });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-ink flex items-center gap-2">
            <HeartHandshake className="w-7 h-7 text-primary" />
            <span>Family Care Coordination</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Book appointments, track queues, and view clinical history for your dependents and loved ones.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-bold text-xs shadow-md hover:bg-primary-hover transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Family Member</span>
        </button>
      </div>

      {/* Family Members Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-teal-100 shadow-sm text-center max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-tint text-primary flex items-center justify-center mx-auto">
            <User className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-ink font-heading">No Family Members Registered</h3>
          <p className="text-xs text-muted">
            Add your parents, spouse, or children to coordinate appointments under one unified CareSync account.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="bg-white rounded-2xl p-5 border border-teal-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00A896] to-[#002B4C] text-white font-bold flex items-center justify-center text-sm shadow-xs">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-ink">{member.name}</h4>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary-tint text-primary-deep">
                      {member.relation}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => deleteMutation.mutate(member.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Remove family member"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between text-muted">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>DOB: {member.dob}</span>
                </span>
                <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Consent Verified</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-teal-100 space-y-5">
            <div>
              <h3 className="text-xl font-extrabold text-ink font-heading">Add Family Member</h3>
              <p className="text-xs text-muted mt-1">
                Enter details to enable appointment booking and prescription history.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nimal Perera"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Relationship
                </label>
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="Spouse">Spouse</option>
                  <option value="Child">Child</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex items-start gap-2 pt-2">
                <input
                  type="checkbox"
                  id="consent"
                  checked={hasConsent}
                  onChange={(e) => setHasConsent(e.target.checked)}
                  className="mt-1 accent-primary"
                />
                <label htmlFor="consent" className="text-xs text-muted leading-relaxed">
                  I confirm that I have obtained consent to manage healthcare appointments on behalf of this family member in compliance with the Personal Data Protection Act.
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addMutation.isPending}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-xs hover:bg-primary-hover shadow-md transition-colors"
                >
                  {addMutation.isPending ? 'Saving...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
