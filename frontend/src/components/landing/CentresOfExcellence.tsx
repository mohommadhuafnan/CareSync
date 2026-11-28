import React from 'react';
import { Heart, Activity, Brain, Shield, Baby, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const CENTRES = [
  {
    title: 'Asiri Heart Centres',
    location: 'Asiri Central & Asiri Surgical',
    description: 'Premier cardiovascular care offering 24/7 primary angioplasty, advanced cardiac bypass surgery, and electrophysiology.',
    stats: '5,000+ Successful Procedures',
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80',
    icon: Heart,
    specialty: 'Cardiology',
  },
  {
    title: 'Brain and Spine Centre',
    location: 'Asiri Central Hospital',
    description: 'Comprehensive neurosurgical interventions, robotic-assisted spinal procedures, and cutting-edge brain aneurysm coiling.',
    stats: 'Neuro-Intensive Care Suite',
    image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=600&q=80',
    icon: Brain,
    specialty: 'Neurology',
  },
  {
    title: 'Comprehensive Stroke Centre',
    location: 'Asiri Central Hospital',
    description: 'Gold-standard hyper-acute stroke response team with rapid thrombolysis and endovascular mechanical thrombectomy.',
    stats: '<45 min Door-to-Needle Time',
    image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
    icon: Activity,
    specialty: 'Neurology',
  },
  {
    title: 'Kidney Transplant & Urology',
    location: 'Asiri Surgical Hospital',
    description: 'State-of-the-art renal transplantation, minimally invasive laparoscopic urology, and high-flux hemodialysis unit.',
    stats: '98.5% Graft Success Rate',
    image: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    icon: Shield,
    specialty: 'Nephrology',
  },
  {
    title: 'Mother & Baby Care Centre',
    location: 'Asiri Medical Hospital',
    description: 'Dedicated maternity hospital with level-III Neonatal ICU, fetal medicine unit, and compassionate painless delivery options.',
    stats: 'Level-3 Advanced NICU',
    image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=600&q=80',
    icon: Baby,
    specialty: 'Pediatrics',
  },
  {
    title: 'AOI Cancer Centre',
    location: 'Asiri Surgical Hospital',
    description: 'South Asia’s leading oncology center with precision Varian TrueBeam radiotherapy, PET-CT imaging, and immunotherapy.',
    stats: 'Multi-Disciplinary Tumor Board',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
    icon: Sparkles,
    specialty: 'Oncology',
  },
];

export const CentresOfExcellence: React.FC = () => {
  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-primary tracking-widest uppercase bg-primary-tint px-3 py-1 rounded-full border border-border-orange">
            Asiri Centres of Excellence
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-ink">
            Advanced Clinical Programmes & Specialist Centers
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Partnered with CareSync AI to deliver immediate consultation booking, digital tokens, and streamlined outpatient journeys.
          </p>
        </div>

        {/* 6-Grid of Centers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {CENTRES.map((coe, i) => {
            const Icon = coe.icon;
            return (
              <div
                key={i}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-primary/40 transition-all duration-300 flex flex-col"
              >
                {/* Image Banner */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={coe.image}
                    alt={coe.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
                  
                  <div className="absolute top-4 left-4 p-2.5 rounded-xl bg-white/90 backdrop-blur-md text-primary shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                    <span className="font-semibold text-orange-200">{coe.location}</span>
                    <span className="bg-emerald-500/90 text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                      {coe.stats}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold font-heading text-ink group-hover:text-primary transition-colors">
                      {coe.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      {coe.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/patient/doctors?specialty=${coe.specialty}`}
                      className="text-xs font-bold text-primary flex items-center gap-1.5 hover:gap-2.5 transition-all"
                    >
                      <span>Find Specialists</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      to="/patient/assistant"
                      className="text-[11px] font-semibold text-slate-500 hover:text-primary transition-colors"
                    >
                      AI Coordinate
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
