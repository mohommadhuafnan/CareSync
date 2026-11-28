import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSlider } from '@/components/landing/HeroSlider';
import { DoctorSearchBar } from '@/components/landing/DoctorSearchBar';
import { FeaturesGrid } from '@/components/landing/FeaturesGrid';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MultiAgentSection } from '@/components/landing/MultiAgentSection';
import { RoleCardsSection } from '@/components/landing/RoleCardsSection';
import { BeforeAfterSection } from '@/components/landing/BeforeAfterSection';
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
  Award,
  Building2
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  // Testimonial carousel state
  const [activeStory, setActiveStory] = useState(0);

  const stories = [
    {
      quoteSinhala:
        'මම අසිරි හාට් සෙන්ටර් එකට එනකොට මගේ ජීවිතය 90% ක් වගේ අවදානමේ තිබුණා. අසිරි හාට් සෙන්ටර් එකේ වෛද්‍යවරුන්ගේ ඉක්මන් ප්‍රතිචාර සහ නිවැරදි ක්‍රියාමාර්ග නිසා මගේ ජීවිතය බේරුණා.',
      quoteEnglish:
        'When I arrived at Asiri Heart Centre, my life was at 90% risk. The rapid response and expert clinical procedures of the specialists at Asiri Heart Centre saved my life.',
      author: 'Heart Surgery Patient',
      hospital: 'Asiri Heart Centre, Colombo',
      image:
        'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80',
    },
    {
      quoteSinhala:
        'මම පිළිකාවක් සමඟ සටන් කිරීමට මා තුළ ශක්තියක් ඇති බව මම සැබවින්ම සිතුවේ නැත. නමුත් මම Asiri AOI පිළිකා මධ්‍යස්ථානයට ඇතුළු වූ මොහොතේ එය වෙනස් විය.',
      quoteEnglish:
        'I really didn’t think I had it in me to battle Cancer. But it changed the moment I walked into Asiri AOI Cancer Care Centre. Today I am living cancer-free.',
      author: 'Cancer Survivor',
      hospital: 'Asiri AOI Cancer Care Centre',
      image:
        'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80',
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

  const latestUpdates = [
    {
      date: 'September 3, 2026',
      title: 'Asiri Central Hospital Marks 100 Successful Pediatric Heart Surgeries Under Suraksha Insurance Scheme',
      desc: 'Asiri Central Hospital has achieved a significant milestone in pediatric cardiac surgery, saving lives of 100 children...',
      image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80',
    },
    {
      date: 'August 10, 2026',
      title: 'Asiri Medical Hospital Enhances Patient Care With Newly Refurbished Ward 3B',
      desc: 'Asiri Medical Hospital unveiled its newly refurbished Ward 3B, equipped with state-of-the-art telemetry and private suites...',
      image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
    },
    {
      date: 'July 20, 2026',
      title: 'Asiri Surgical Hospital Successfully Performs Sri Lanka’s First Robot Assisted Surgery',
      desc: 'Asiri Surgical Hospital successfully performed the island’s inaugural robotic surgical intervention with precision robotics...',
    },
    {
      date: 'June 23, 2026',
      title: 'Asiri Central Hospital Successfully Performs Its First Liver Transplant, Marking A New Milestone In Advanced Healthcare',
      desc: 'A multidisciplinary surgical team led by top transplant surgeons conducted a groundbreaking liver transplant procedure...',
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans relative selection:bg-[#00A896] selection:text-white">
      {/* 1. Left Floating Social Media Strip */}
      <div className="hidden xl:flex fixed left-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-3">
        {['f', '📷', '𝕏', 'in', '🎵'].map((icon, idx) => (
          <a
            key={idx}
            href="#"
            className="w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#002B4C] hover:text-[#00A896] hover:scale-110 flex items-center justify-center font-bold text-xs transition-all"
          >
            {icon}
          </a>
        ))}
      </div>

      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SLIDER WITH MOCK AI CHAT & ANIMATED STATS */}
        <HeroSlider />

        {/* 2. FLOATING DOCTOR SEARCH & QUEUE RESERVATION BAR */}
        <DoctorSearchBar />

        {/* 3. KEY PLATFORM STATS STRIP */}
        <section className="max-w-7xl mx-auto px-4 sm:px-8 mt-12 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Shorter Hospital Waits', value: '60%', sub: 'Targeted PS-05 Reduction' },
              { label: 'AI Health Assistant', value: '24/7', sub: 'Instant Triage & Coordination' },
              { label: 'Autonomous Agents', value: '7 Agents', sub: 'Sub-100ms Orchestration' },
              { label: 'Synchronized Portals', value: '4 Portals', sub: 'Patients, Doctors & Staff' },
            ].map((stat, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-3xl shadow-card border border-teal-100/80 flex flex-col items-center justify-center text-center hover:scale-[1.02] transition-transform"
              >
                <span className="text-3xl sm:text-4xl font-black font-heading text-primary-deep">
                  {stat.value}
                </span>
                <span className="text-xs font-bold text-ink mt-1.5">{stat.label}</span>
                <span className="text-[11px] text-muted">{stat.sub}</span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: 8 FEATURES GRID */}
        <FeaturesGrid />

        {/* SECTION 3: 4-STEP HOW IT WORKS */}
        <HowItWorks />

        {/* SECTION 4: MULTI-AGENT ORCHESTRATION DIAGRAM */}
        <MultiAgentSection />

        {/* SECTION 5: 4 ROLE PORTAL CARDS */}
        <RoleCardsSection />

        {/* SECTION 6: BEFORE & AFTER WAITING ROOM TRANSFORMATION */}
        <BeforeAfterSection />

        {/* ========================================================= */}
        {/* SECTION 2: ASIRI HOSPITAL NETWORK & CENTRES (Screenshot 2) */}
        {/* ========================================================= */}
        <section id="network" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Card: Asiri Hospital Network (Teal #00A896) */}
            <div className="lg:col-span-4 bg-[#00A896] text-white p-6 sm:p-8 rounded-2xl flex flex-col justify-between shadow-xl relative overflow-hidden group">
              <div>
                <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight font-heading leading-tight">
                  ASIRI HOSPITAL NETWORK
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-emerald-50 leading-relaxed font-normal">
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
                      className="flex items-center justify-between text-xs sm:text-sm font-extrabold tracking-wider uppercase py-1 border-b border-white/20 hover:text-cyan-200 transition-colors"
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
                className="bg-[#002B4C] text-white px-6 py-5 rounded-2xl flex items-center gap-5 shadow-lg border border-slate-700 hover:border-[#00A896] transition-all"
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
        {/* SECTION 4: WHY PATIENTS CHOOSE US (Screenshot 1 & 4)      */}
        {/* ========================================================= */}
        <section id="why-choose-us" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading tracking-tight uppercase">
                WHY PATIENTS CHOOSE US
              </h2>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Asiri Hospital employs, consults, and partners with the most dedicated, skilled, and
                experienced healthcare professionals to offer some of the country’s most advanced,
                evidence-based clinical programmes for treating complex diseases, through our Centres of
                Excellence. We have a sound record for offering outstanding outcomes.
              </p>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Asiri Hospital also offers treatment for increasingly common lifestyle-based diseases,
                preventive healthcare, and the most complete menu of diagnostic tests.
              </p>

              <p className="text-xs sm:text-sm font-bold text-[#002B4C]">
                All Asiri Hospitals have international accreditation.
              </p>
            </div>

            {/* Right Photo: 5 Confident Doctors */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1000&q=80"
                  alt="Asiri Hospital Medical Consultants"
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

          {/* 4 White Hospital Brand Badges (As shown in Screenshot 1) */}
          <div className="mt-4 bg-white rounded-xl py-4 px-6 border border-slate-200 shadow-sm grid grid-cols-2 lg:grid-cols-4 gap-6 items-center">
            {/* Asiri Hospital Kandy */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#002B4C]" />
              </div>
              <div>
                <div className="font-black text-xs text-[#002B4C] leading-none">ASIRI</div>
                <div className="text-[10px] text-slate-500 font-bold">HOSPITAL KANDY</div>
              </div>
            </div>

            {/* Asiri International Patient Care */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                <Plane className="w-5 h-5 text-[#00A896]" />
              </div>
              <div>
                <div className="font-black text-xs text-[#00A896] leading-none">ASIRI</div>
                <div className="text-[10px] text-slate-500 font-bold">INTERNATIONAL PATIENT CARE</div>
              </div>
            </div>

            {/* Asiri Laboratories */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                <Microscope className="w-5 h-5 text-[#00A896]" />
              </div>
              <div>
                <div className="font-black text-xs text-[#00A896] leading-none">ASIRI</div>
                <div className="text-[10px] text-slate-500 font-bold">LABORATORIES</div>
              </div>
            </div>

            {/* Asiri Medical Hospital */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-[#002B4C]" />
              </div>
              <div>
                <div className="font-black text-xs text-[#002B4C] leading-none">ASIRI</div>
                <div className="text-[10px] text-slate-500 font-bold">MEDICAL HOSPITAL</div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 5: ONLINE SERVICES (Screenshot 2)                 */}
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
                      <div className="w-12 h-12 rounded-xl bg-teal-50 text-[#00A896] flex items-center justify-center mb-4 group-hover:bg-[#00A896] group-hover:text-white transition-colors">
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h3 className="font-extrabold text-sm sm:text-base text-[#002B4C] uppercase tracking-wide group-hover:text-[#00A896] transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed font-normal">
                        {service.desc}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-1 text-xs font-bold text-[#00A896]">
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
        {/* SECTION 6: ASIRI AGRAHARA (Screenshot 3)                  */}
        {/* ========================================================= */}
        <section id="agrahara" className="py-16 sm:py-20 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Photo on left: Nurse, Doctor, Woman in sari, Engineer in helmet */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200">
                <img
                  src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80"
                  alt="Asiri Agrahara Insurance Beneficiaries"
                  className="w-full h-[320px] sm:h-[380px] object-cover"
                />
              </div>
            </div>

            {/* Content on right */}
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading">
                Asiri Agrahara
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                Agrahara is an insurance scheme which provides state sector employees and their dependents
                access to the best in private healthcare. The Asiri Group offers these beneficiaries a
                host of special discounts and privileges. Please click for details.
              </p>
              <div className="pt-2 flex items-center justify-between">
                <button className="px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#7E8CE0] hover:bg-[#6C7CD6] shadow-md shadow-indigo-300/40 transition-all hover:scale-105 active:scale-95">
                  LEARN MORE
                </button>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-500 hover:bg-slate-100">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-500 hover:bg-slate-100">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 7: INSPIRING STORIES! (Screenshot 3)              */}
        {/* ========================================================= */}
        <section id="stories" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading">
              Inspiring Stories!
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Read heartfelt testimonials from patients who experienced exceptional care at Asiri Hospital.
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

              {/* Sinhala Quote as shown in Screenshot 3 */}
              <blockquote className="text-sm sm:text-base text-slate-800 leading-relaxed font-semibold">
                {stories[activeStory].quoteSinhala}
              </blockquote>

              {/* English Translation */}
              <p className="text-xs sm:text-sm text-slate-500 italic font-normal">
                "{stories[activeStory].quoteEnglish}"
              </p>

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

        {/* ========================================================= */}
        {/* SECTION 8: LATEST UPDATES (Screenshot 4)                  */}
        {/* ========================================================= */}
        <section id="updates" className="py-16 sm:py-20 px-4 sm:px-8 max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading mb-8">
            Latest Updates
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <img
                src={latestUpdates[0].image}
                alt={latestUpdates[0].title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6 space-y-2">
                <span className="text-[11px] font-bold text-slate-400">{latestUpdates[0].date}</span>
                <h3 className="font-extrabold text-sm text-[#002B4C] leading-snug">
                  {latestUpdates[0].title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-3">{latestUpdates[0].desc}</p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <img
                src={latestUpdates[1].image}
                alt={latestUpdates[1].title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6 space-y-2">
                <span className="text-[11px] font-bold text-slate-400">{latestUpdates[1].date}</span>
                <h3 className="font-extrabold text-sm text-[#002B4C] leading-snug">
                  {latestUpdates[1].title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-3">{latestUpdates[1].desc}</p>
              </div>
            </div>

            {/* Right side updates 3 & 4 stacked */}
            <div className="flex flex-col gap-4">
              <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-[11px] font-bold text-slate-400">{latestUpdates[2].date}</span>
                <h3 className="font-extrabold text-xs sm:text-sm text-[#002B4C] leading-snug">
                  {latestUpdates[2].title}
                </h3>
                <p className="text-xs text-slate-600">{latestUpdates[2].desc}</p>
              </div>

              <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-[11px] font-bold text-slate-400">{latestUpdates[3].date}</span>
                <h3 className="font-extrabold text-xs sm:text-sm text-[#002B4C] leading-snug">
                  {latestUpdates[3].title}
                </h3>
                <p className="text-xs text-slate-600">{latestUpdates[3].desc}</p>
              </div>

              <button className="w-fit px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#7E8CE0] hover:bg-[#6C7CD6] shadow-sm transition-all">
                ALL NEWS AND EVENTS
              </button>
            </div>
          </div>

          {/* Banner: Find A Doctor. Book An Appointment. Pay Easy. (Screenshot 4) */}
          <div className="mt-12 rounded-3xl overflow-hidden shadow-lg relative bg-gradient-to-r from-[#00A896] via-[#14B8A6] to-[#002B4C] p-8 sm:p-12 text-white">
            <div className="max-w-xl space-y-4">
              <h3 className="text-2xl sm:text-3xl font-black font-heading leading-tight">
                Find A Doctor. Book An Appointment. Pay Easy.
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100">
                Connect directly with over 800+ leading clinical specialists across Sri Lanka.
              </p>
              <Link
                to="/patient/assistant"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider bg-white text-[#002B4C] hover:bg-teal-50 transition-all shadow-md"
              >
                <span>CHANNLE NOW</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* SECTION 9: ACCREDITATIONS (Screenshot 5)                  */}
        {/* ========================================================= */}
        <section id="accreditations" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-black text-[#002B4C] font-heading">
              Accreditations
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Our accreditations and awards reflect our commitment to patient safety, care and experience.
            </p>
            <button className="px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider text-white bg-[#7E8CE0] hover:bg-[#6C7CD6] shadow-sm transition-all">
              READ MORE
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};


