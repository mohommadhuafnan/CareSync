import React, { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Brain,
  Activity,
  Zap,
  Users,
  Baby,
  FileText,
  Search,
  Calendar,
  Clock,
  Pill,
  CreditCard,
  MessageSquare,
  Shield,
  Plane,
  ChevronRight,
  ChevronLeft,
  Ribbon,
  Sparkles,
  PhoneCall,
  UserCheck,
  Stethoscope,
  Microscope,
  Award
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  // Testimonial carousel state
  const [activeStory, setActiveStory] = useState(0);

  const stories = [
    {
      quote:
        'I really didn’t think I had it in me to battle Cancer. But it changed the moment I walked into Asiri AOI Cancer Care Centre. The doctors and nurses treated me like family, and today I am living cancer-free.',
      author: 'Cancer Survivor',
      hospital: 'Asiri AOI Cancer Care Centre',
      image:
        'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80',
    },
    {
      quote:
        'The emergency team at Asiri Central Hospital acted with incredible speed when my father suffered a cardiac arrest. Their advanced catheterization lab and prompt intervention saved his life.',
      author: 'Family of Heart Patient',
      hospital: 'Asiri Heart Centre, Colombo 10',
      image:
        'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
    },
    {
      quote:
        'From our prenatal care to the delivery suite, Asiri Mother & Baby Care gave us absolute peace of mind. Truly international standard healthcare right here in Sri Lanka.',
      author: 'New Mother',
      hospital: 'Asiri Mother & Baby Care',
      image:
        'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const centresOfExcellence = [
    { name: 'ASIRI HEART CENTRES', icon: Heart, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI BRAIN & SPINE CENTRE', icon: Brain, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI BONE MARROW TRANSPLANT CENTRE', icon: Microscope, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI STROKE CENTRE', icon: Zap, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI CENTRE FOR INTERVENTIONAL RADIOLOGY', icon: Activity, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI MOTHER & BABY CARE', icon: Baby, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI KIDNEY TRANSPLANT CENTRE', icon: Activity, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI UROLOGY SERVICES', icon: Activity, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI AOI CANCER CENTRE', icon: Ribbon, bg: 'bg-[#7E8CE0]' },
    { name: 'ASIRI IVF & FERTILITY CENTRE', icon: Users, bg: 'bg-[#7E8CE0]' },
    { name: 'VISA MEDICALS – AU, CA, NZ, US, GULF', icon: Plane, bg: 'bg-[#7E8CE0]' },
    { name: 'BREAST CANCER', icon: Ribbon, bg: 'bg-[#E11D48]', highlight: true },
  ];

  const qualityStats = [
    { value: '94.82%', label: 'Patient Satisfaction Rate on Services' },
    { value: '97.30%', label: 'Compliance to Correct Patient Identification' },
    { value: '88.33%', label: 'Hand Hygiene Compliance' },
    { value: '0.09%', label: 'Rate of Hospital Acquired Infections' },
    { value: '0.17%', label: 'Adverse Drug Reaction' },
    { value: '0.00%', label: 'Rate of Hospital Acquired Bed Sores' },
    { value: '0.00%', label: 'Rate of Patient Falls' },
  ];

  const onlineServices = [
    {
      title: 'DOWNLOAD LAB REPORTS',
      desc: 'Access your laboratory test results here with ease.',
      icon: FileText,
      link: '/patient',
    },
    {
      title: 'CONSULTATION BOOKINGS',
      desc: 'Make your consultant channeling appointment here.',
      icon: Calendar,
      link: '/patient/assistant',
    },
    {
      title: 'ONGOING NUMBER',
      desc: 'Monitor the ongoing number for your consultant to schedule your arrival at the hospital.',
      icon: Clock,
      link: '/patient',
    },
    {
      title: 'PRE-REGISTRATION',
      desc: 'Save time by completing your registration here before your visit.',
      icon: UserCheck,
      link: '/register',
    },
    {
      title: 'ONLINE PHARMACY',
      desc: 'Order your prescription medication and have them delivered to your doorstep.',
      icon: Pill,
      link: '/patient',
    },
    {
      title: 'WELLNESS PACKAGES',
      desc: 'Explore our menu of health check packages to maintain your good health & wellbeing.',
      icon: Heart,
      link: '/patient',
    },
    {
      title: 'PAYMENT PORTAL',
      desc: 'Make secure online payments for your medical bills.',
      icon: CreditCard,
      link: '/patient',
    },
    {
      title: 'PATIENT FEEDBACK',
      desc: 'Please share your experience with us to help ensure it’s a good one always.',
      icon: MessageSquare,
      link: '/patient',
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans relative selection:bg-[#F97316] selection:text-white">
      {/* 1. Left Floating Social Media Strip */}
      <div className="hidden xl:flex fixed left-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-3">
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#002B4C] hover:text-[#F97316] hover:scale-110 flex items-center justify-center font-bold text-sm transition-all"
        >
          f
        </a>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#002B4C] hover:text-[#F97316] hover:scale-110 flex items-center justify-center font-bold text-xs transition-all"
        >
          📷
        </a>
        <a
          href="https://twitter.com"
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#002B4C] hover:text-[#F97316] hover:scale-110 flex items-center justify-center font-bold text-xs transition-all"
        >
          𝕏
        </a>
        <a
          href="https://linkedin.com"
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#002B4C] hover:text-[#F97316] hover:scale-110 flex items-center justify-center font-bold text-xs transition-all"
        >
          in
        </a>
        <a
          href="https://tiktok.com"
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#002B4C] hover:text-[#F97316] hover:scale-110 flex items-center justify-center font-bold text-xs transition-all"
        >
          🎵
        </a>
      </div>

      <Navbar />

      <main className="flex-1">
        {/* ========================================================= */}
        {/* SECTION 1: HERO WITH CLINICAL BANNER (Screenshot 1)      */}
        {/* ========================================================= */}
        <section className="relative w-full h-[520px] sm:h-[620px] overflow-hidden bg-gradient-to-r from-[#00A896] via-[#14B8A6] to-[#0D9488]">
          {/* Background Clinical Image & Mask */}
          <div
            className="absolute inset-0 bg-cover bg-center mix-blend-multiply opacity-85"
            style={{
              backgroundImage:
                'url("https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1920&q=80")',
            }}
          />

          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Floating Lower-Right Clinical Programmes Card */}
          <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 relative flex items-end justify-end pb-12 sm:pb-16">
            <div className="bg-[#002B4C]/90 backdrop-blur-md text-white p-6 sm:p-8 rounded-2xl max-w-lg shadow-2xl border border-white/10 space-y-3">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-snug uppercase font-heading">
                OFFERING THE MOST ADVANCED CLINICAL PROGRAMMES
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal">
                Asiri Health is Sri Lanka’s leading group of private hospitals & diagnostic facilities
                counting 4 decades of excellence in healthcare.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 2: ASIRI HEALTH NETWORK & CENTRES (Screenshot 2) */}
        {/* ========================================================= */}
        <section id="network" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Asiri Health Network */}
            <div className="lg:col-span-4 bg-[#00A896] text-white p-6 sm:p-8 rounded-2xl flex flex-col justify-between shadow-xl relative overflow-hidden group">
              <div>
                <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight font-heading leading-tight">
                  ASIRI HEALTH NETWORK
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-emerald-50 leading-relaxed">
                  Six hospitals across three provinces, supported by the country’s largest private laboratory
                  network. Soon to launch the Asiri Port City Hospital in collaboration with a leading global
                  healthcare brand.
                </p>

                {/* 7 Hospital Links with Arrow Icons */}
                <div className="mt-6 space-y-2.5">
                  {[
                    'ASIRI MEDICAL',
                    'ASIRI SURGICAL',
                    'ASIRI CENTRAL',
                    'ASIRI MATARA',
                    'ASIRI GALLE',
                    'ASIRI KANDY',
                    'ASIRI LABORATORIES',
                  ].map((hospital, idx) => (
                    <a
                      key={idx}
                      href="#network"
                      className="flex items-center justify-between text-xs sm:text-sm font-extrabold tracking-wider uppercase py-1 border-b border-white/20 hover:text-amber-200 transition-colors"
                    >
                      <span>{hospital}</span>
                      <div className="w-5 h-5 rounded-full bg-black/20 flex items-center justify-center text-xs">
                        ➔
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Big White Geometric Asiri Logo Crest */}
              <div className="mt-8 pt-6 flex justify-center opacity-90">
                <svg viewBox="0 0 100 100" className="w-24 h-24 text-white" fill="currentColor">
                  <rect x="42" y="16" width="16" height="52" rx="4" />
                  <rect x="22" y="28" width="16" height="40" rx="4" />
                  <rect x="62" y="28" width="16" height="40" rx="4" />
                  <rect x="2" y="44" width="16" height="24" rx="4" />
                  <rect x="82" y="44" width="16" height="24" rx="4" />
                  <path d="M2 74 L42 86 L58 86 L98 74 L98 82 L58 96 L42 96 L2 82 Z" />
                </svg>
              </div>
            </div>

            {/* Right 4x3 Grid: 12 Centres of Excellence */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {centresOfExcellence.map((c, idx) => {
                const IconComponent = c.icon;
                return (
                  <div
                    key={idx}
                    className={`${c.bg} text-white p-5 rounded-2xl flex flex-col items-center justify-center text-center shadow-md hover:scale-[1.03] transition-all cursor-pointer min-h-[140px]`}
                  >
                    <IconComponent className="w-8 h-8 text-white mb-3" strokeWidth={1.75} />
                    <span className="font-extrabold text-[11px] sm:text-xs leading-tight tracking-wider uppercase">
                      {c.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 3: QUALITY DATA (Screenshot 3)                    */}
        {/* ========================================================= */}
        <section id="quality-data" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] mb-8 font-heading">
            Quality Data
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {qualityStats.map((stat, idx) => (
              <div
                key={idx}
                className="bg-[#002B4C] text-white px-6 py-5 rounded-2xl flex items-center gap-5 shadow-lg border border-slate-700 hover:border-[#F97316] transition-all"
              >
                <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight shrink-0 font-heading">
                  {stat.value}
                </div>
                <div className="w-[1px] h-10 bg-cyan-400/30" />
                <div className="text-xs sm:text-sm text-slate-200 font-medium leading-tight">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 4: WHY PATIENTS CHOOSE US (Screenshot 4)          */}
        {/* ========================================================= */}
        <section id="why-choose-us" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading tracking-tight uppercase">
                WHY PATIENTS CHOOSE US
              </h2>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Asiri Health employs, consults, and partners with the most dedicated, skilled, and
                experienced healthcare professionals to offer some of the country’s most advanced,
                evidence-based clinical programmes for treating complex diseases, through our Centres of
                Excellence. We have a sound record for offering outstanding outcomes.
              </p>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Asiri Health also offers treatment for increasingly common lifestyle-based diseases,
                preventive healthcare, and the most complete menu of diagnostic tests.
              </p>

              <p className="text-xs sm:text-sm font-bold text-[#002B4C]">
                All Asiri Health Hospitals have international accreditation.
              </p>
            </div>

            {/* Right Photo: 5 Confident Doctors */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1000&q=80"
                  alt="Asiri Health Medical Consultants"
                  className="w-full h-[320px] sm:h-[400px] object-cover"
                />
              </div>
            </div>
          </div>

          {/* Full-Width Dark Navy Stats Bar */}
          <div className="mt-12 bg-[#002B4C] text-white rounded-2xl py-8 px-6 sm:px-12 shadow-xl">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
              <div className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-4xl font-black text-white font-heading">800+</div>
                <div className="mt-1 text-xs text-slate-300 font-semibold uppercase tracking-wider">
                  Consultants
                </div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-4xl font-black text-white font-heading">3500+</div>
                <div className="mt-1 text-xs text-slate-300 font-semibold uppercase tracking-wider">
                  Consultations Per Day
                </div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-4xl font-black text-white font-heading">4250+</div>
                <div className="mt-1 text-xs text-slate-300 font-semibold uppercase tracking-wider">
                  Tests Offered
                </div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-4xl font-black text-white font-heading">14500+</div>
                <div className="mt-1 text-xs text-slate-300 font-semibold uppercase tracking-wider">
                  Tests Per Day
                </div>
              </div>
              <div className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-4xl font-black text-white font-heading">800+</div>
                <div className="mt-1 text-xs text-slate-300 font-semibold uppercase tracking-wider">
                  Beds
                </div>
              </div>
            </div>
          </div>

          {/* White Hospital Branch Badges Strip */}
          <div className="mt-4 bg-white rounded-xl py-4 px-6 border border-slate-200 shadow-sm flex flex-wrap items-center justify-around gap-6">
            <div className="flex items-center gap-2 text-xs font-bold text-[#002B4C]">
              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-primary font-black">
                A
              </div>
              <div>ASIRI HOSPITAL MATARA</div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#002B4C]">
              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-primary font-black">
                A
              </div>
              <div>ASIRI HOSPITAL GALLE</div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#002B4C]">
              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-primary font-black">
                A
              </div>
              <div>ASIRI HOSPITAL KANDY</div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#002B4C]">
              <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-primary font-black">
                A
              </div>
              <div>ASIRI INTERNATIONAL PATIENT CARE</div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 5: ONLINE SERVICES (Screenshot 5)                 */}
        {/* ========================================================= */}
        <section
          id="online-services"
          className="py-16 sm:py-20 px-4 sm:px-8 relative bg-gradient-to-r from-[#00A896] via-[#0E7490] to-[#002B4C] text-white"
        >
          <div className="max-w-7xl mx-auto space-y-10">
            {/* Header */}
            <div>
              <p className="text-xs sm:text-sm font-semibold text-emerald-200 tracking-wide">
                Caring for the health of you and your family
              </p>
              <h2 className="text-2xl sm:text-4xl font-black font-heading mt-1">
                Use The Convenience Of Our Online Services Here
              </h2>
            </div>

            {/* 8 White Cards (4x2) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {onlineServices.map((service, idx) => {
                const IconComponent = service.icon;
                return (
                  <Link
                    key={idx}
                    to={service.link}
                    className="bg-white text-slate-800 p-6 rounded-2xl shadow-xl hover:-translate-y-1.5 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-teal-50 text-[#00A896] flex items-center justify-center mb-4 group-hover:bg-[#F97316] group-hover:text-white transition-colors">
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h3 className="font-extrabold text-sm sm:text-base text-[#002B4C] uppercase tracking-wide group-hover:text-[#F97316] transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">
                        {service.desc}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-1 text-xs font-bold text-[#00A896] group-hover:text-[#F97316]">
                      <span>Proceed</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 6: INSPIRING STORIES! (Screenshot 6)              */}
        {/* ========================================================= */}
        <section id="stories" className="py-16 sm:py-20 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading">
              Inspiring Stories!
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Read heartfelt testimonials from patients who experienced exceptional care at Asiri Health.
            </p>
          </div>

          {/* Testimonial Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
            {/* Left Photo */}
            <div className="md:col-span-5 h-64 md:h-96 w-full">
              <img
                src={stories[activeStory].image}
                alt={stories[activeStory].author}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Right Quote Content */}
            <div className="md:col-span-7 p-8 sm:p-12 space-y-6">
              {/* Giant Teal Quote Symbol */}
              <div className="text-6xl font-serif text-[#00A896] leading-none select-none font-black">
                “
              </div>

              <blockquote className="text-base sm:text-lg text-slate-700 leading-relaxed font-normal italic">
                {stories[activeStory].quote}
              </blockquote>

              {/* Author & Hospital */}
              <div className="flex items-center gap-3 pt-2">
                <div className="w-10 h-10 rounded-full border-2 border-[#00A896] p-0.5">
                  <div className="w-full h-full rounded-full bg-teal-100 flex items-center justify-center text-[#00A896] font-bold text-xs">
                    AS
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#00A896]">
                    {stories[activeStory].author}
                  </div>
                  <div className="text-xs text-slate-400">
                    {stories[activeStory].hospital}
                  </div>
                </div>
              </div>

              {/* Carousel Indicator Lines */}
              <div className="flex items-center gap-2 pt-4">
                {stories.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveStory(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      activeStory === i ? 'w-8 bg-[#00A896]' : 'w-4 bg-slate-200 hover:bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
