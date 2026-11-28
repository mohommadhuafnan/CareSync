import React from 'react';
import { MapPin, Phone, Bed, Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const HOSPITALS = [
  {
    name: 'Asiri Central Hospital',
    city: 'Colombo 10',
    address: 'No 114, Norris Canal Road, Colombo 10',
    beds: '260 Beds',
    phone: '+94 11 466 5500',
    tag: 'Flagship Multi-Specialty',
    image: 'https://asirihealth.com/storage/app/public/asiri_group/health_network/SuhLq6KyZBONLCROneDgCcm0kufw52JaTIrsuPdg.jpg',
    features: ['Heart Centre', 'Brain & Spine', 'Stroke Centre', '24/7 Emergency'],
  },
  {
    name: 'Asiri Surgical Hospital',
    city: 'Colombo 05',
    address: 'No 21, Kirimandala Mawatha, Narahenpita',
    beds: '170 Beds',
    phone: '+94 11 452 4400',
    tag: 'Advanced Surgical Hub',
    image: 'https://asirihealth.com/storage/app/public/asiri_group/health_network/erKXSvwCpEeH4aUnsff2dbEFhDppISUdHvgmv9qX.jpg',
    features: ['AOI Cancer Centre', 'Renal Transplant', 'Urology Unit', 'ICU Care'],
  },
  {
    name: 'Asiri Medical Hospital',
    city: 'Colombo 05',
    address: 'No 181, Kirula Road, Narahenpita',
    beds: '145 Beds',
    phone: '+94 11 452 3300',
    tag: 'Mother & Child Centre',
    image: 'https://asirihealth.com/storage/app/public/asiri_group/health_network/umMESHzWn31m0NQ2qeA3MmFTxixajoI9AYqBuuiM.jpg',
    features: ['Level-3 NICU', 'Pediatrics', 'Obstetrics & Gynecology', 'Day Surgery'],
  },
  {
    name: 'Asiri Hospital Kandy',
    city: 'Kandy',
    address: 'No 907, Peradeniya Road, Kandy',
    beds: '120 Beds',
    phone: '+94 81 452 8800',
    tag: 'Central Province Leader',
    image: 'https://asirihealth.com/storage/app/public/asiri_group/health_network/8X6sulfSVJtiTfsH9U3ih2mlyuIh4d12rAR2vvCu.jpg',
    features: ['Cath Lab', 'Trauma Centre', 'Laparoscopy', 'Radiology'],
  },
  {
    name: 'Asiri Hospital Galle',
    city: 'Galle',
    address: 'No 10, Wakwella Road, Galle',
    beds: '90 Beds',
    phone: '+94 91 464 0640',
    tag: 'Southern Coast Hub',
    image: 'https://asirihealth.com/storage/app/public/asiri_group/health_network/YWNz3UBYaAs5LQHRhwe8DHF8Y74MJjbee5QTe95j.jpg',
    features: ['Southern Heart Care', 'Advanced Dialysis', 'Emergency 1313'],
  },
  {
    name: 'Asiri Hospital Matara',
    city: 'Matara',
    address: 'No 26, Anagarika Dharmapala Mawatha, Matara',
    beds: '75 Beds',
    phone: '+94 41 464 4600',
    tag: 'Regional Tertiary Centre',
    image: 'https://asirihealth.com/storage/app/public/asiri_group/health_network/nxnDPWQdb2u83bpoXFP1DgJ2t4IbEwk5FZfGbSve.jpg',
    features: ['Outpatient Clinics', 'Digital Imaging', 'Diagnostics Lab'],
  },
];

export const AsiriNetworkSection: React.FC = () => {
  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
              Nationwide Presence
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink mt-2">
              Asiri Health Hospital Network
            </h2>
            <p className="text-sm text-muted max-w-xl mt-1">
              Fully unified under CareSync AI. Check real-time clinic queues, book specialist slots, and access clinical excellence across Sri Lanka.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-primary-deep bg-white border border-orange-200 px-4 py-2 rounded-xl shadow-sm">
            <Activity className="w-4 h-4 text-primary animate-pulse" />
            <span>All 6 Hospital Queues Synchronized</span>
          </div>
        </div>

        {/* 6 Hospital Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {HOSPITALS.map((h, i) => (
            <div
              key={i}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl hover:border-primary/40 transition-all flex flex-col"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={h.image}
                  alt={h.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                
                <span className="absolute top-4 left-4 text-[10px] font-bold px-2.5 py-1 rounded-full bg-primary text-white shadow-sm">
                  {h.tag}
                </span>

                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                  <span className="flex items-center gap-1 text-slate-200 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-orange-400" />
                    {h.city}
                  </span>
                  <span className="flex items-center gap-1 font-bold">
                    <Bed className="w-3.5 h-3.5 text-amber-300" />
                    {h.beds}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold font-heading text-ink group-hover:text-primary transition-colors">
                    {h.name}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">{h.address}</p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {h.features.map((f, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={`tel:${h.phone}`}
                    className="text-xs font-semibold text-slate-600 hover:text-primary flex items-center gap-1 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-primary" />
                    <span>{h.phone}</span>
                  </a>

                  <Link
                    to="/patient/doctors"
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary-hover transition-colors flex items-center gap-1"
                  >
                    <span>View Doctors</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
