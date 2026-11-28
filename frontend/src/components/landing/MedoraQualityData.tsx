import React from 'react';

const STATS = [
  { value: '94.82%', label: 'Patient Satisfaction Rate on Services' },
  { value: '97.30%', label: 'Compliance to Correct Patient Identification' },
  { value: '88.33%', label: 'Hand Hygiene Compliance' },
  { value: '0.09%', label: 'Rate of Hospital Acquired Infections' },
  { value: '4.67%', label: 'Medication Errors' },
  { value: '0.17%', label: 'Patient Fall Rate' },
];

export const AsiriQualityData: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-12 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black font-niramit uppercase text-[#002b4c]">
            Quality Data
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-niramit max-w-xl mx-auto">
            Transparent, audited clinical outcomes in accordance with international safety standards.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {STATS.map((s, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-center flex flex-col justify-center items-center hover:shadow-md transition-shadow"
            >
              <span className="text-2xl sm:text-3xl font-black font-niramit text-[#002b4c]">
                {s.value}
              </span>
              <p className="text-[11px] font-semibold text-slate-600 mt-2 leading-snug">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};


