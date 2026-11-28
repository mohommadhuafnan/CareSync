import React from 'react';
import { Link } from 'react-router-dom';

const CENTRES_12 = [
  {
    title: 'ASIRI HEART CENTRES',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/QblIjqk5Mp5YcHys1ASDzAeAVDPvHyMGAaiwVzaW.png',
    link: '/patient/doctors?specialty=Cardiology',
  },
  {
    title: 'ASIRI BRAIN & SPINE CENTRE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/OWDzMEae8ZDrEY1RODkZyMtrMNIxYStQwKNQgdTs.png',
    link: '/patient/doctors?specialty=Neurology',
  },
  {
    title: 'ASIRI BONE MARROW TRANSPLANT CENTRE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/LuDxGIUhLrSashR1Egw9gXgs9b6hOLxva7CeQvP6.png',
    link: '/patient/doctors?specialty=Oncology',
  },
  {
    title: 'ASIRI STROKE CENTRE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/FWMzquJF5EA0bux6cu3u1m7FiApzeCp2fIPSh3mR.png',
    link: '/patient/doctors?specialty=Neurology',
  },
  {
    title: 'ASIRI CENTRE FOR INTERVENTIONAL RADIOLOGY',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/uYDliL6wo9oxzprnLEC1yhbjdOMhCJQFKh8jwo7C.png',
    link: '/patient/doctors',
  },
  {
    title: 'ASIRI MOTHER & BABY CARE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/ApZ2WK3fNUC3rAwoO5wE8w9hatmuI3IKQDwRGmAV.png',
    link: '/patient/doctors?specialty=Pediatrics',
  },
  {
    title: 'ASIRI KIDNEY TRANSPLANT CENTRE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/NXxu8IiVugSwK6PxN6VIcAdhgESoswFIsXntPL5x.png',
    link: '/patient/doctors?specialty=Nephrology',
  },
  {
    title: 'ASIRI UROLOGY SERVICES',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/hZHwB14ZICTGWhwSzSh1BuRdYCOEDZZsM8sLkzC2.png',
    link: '/patient/doctors',
  },
  {
    title: 'ASIRI AOI CANCER CENTRE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/7wNHJlSSie52jKZYNJN52T8muiZWIzHqyXaAH1jC.png',
    link: '/patient/doctors?specialty=Oncology',
  },
  {
    title: 'ASIRI IVF & FERTILITY CENTRE',
    icon: 'https://asirihealth.com/storage/app/public/center_of_excellence/LC1LEsgWLOQfKYPspnxAYFlorrLsUS3WN8vmjQ8v.png',
    link: '/patient/doctors',
  },
  {
    title: 'VISA MEDICALS – AU, CA, NZ, US, GULF',
    icon: 'https://asirihealth.com/storage/app/public/asiri_group/healthcare_service/bTLFa5i74FYZmA1nAzUGzEcoPJkIKmdMYiS3N1IA.png',
    link: '/patient/doctors',
  },
  {
    title: 'BREAST CANCER',
    icon: 'https://asirihealth.com/storage/app/public/asiri_group/icon/Ia3H9XGffi3NLcNw4nxFXNhmqdWxriFFNnKiJniH.png',
    link: '/patient/doctors?specialty=Oncology',
    isPink: true,
  },
];

const HOSPITALS = [
  { name: 'Asiri Medical', url: 'https://asirihealth.com/medical-home' },
  { name: 'Asiri Surgical', url: 'https://asirihealth.com/surgical-home' },
  { name: 'Asiri Central', url: 'https://asirihealth.com/central-home' },
  { name: 'Asiri Matara', url: 'https://asirihealth.com/matara-home' },
  { name: 'Asiri Galle', url: 'https://asirihealth.com/galle-home' },
  { name: 'Asiri Kandy', url: 'https://asirihealth.com/kandy-home' },
  { name: 'Asiri Laboratories', url: 'https://asirihealth.com/asiri-laboratories' },
];

export const AsiriQuilSection: React.FC = () => {
  return (
    <section className="relative z-30 max-w-[1440px] mx-auto px-4 sm:px-12 -mt-16 sm:-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Teal Card: ASIRI HEALTH NETWORK (Exact 1:1 match of user screenshot Image 3) */}
        <div className="lg:col-span-4 bg-[#3fbcb9] text-white p-7 rounded-2xl shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-black font-niramit uppercase leading-none tracking-tight text-white">
              ASIRI HEALTH <br />
              NETWORK
            </h2>
            <p className="text-xs sm:text-[13px] font-niramit leading-relaxed text-white/95">
              Six hospitals across three provinces, supported by the country's largest private laboratory network. Soon to launch the Asiri Port City Hospital in collaboration with a leading global healthcare brand.
            </p>
          </div>

          <div className="grid grid-cols-12 gap-3 items-center pt-6">
            {/* Shield/Hand badge icon */}
            <div className="col-span-4 hidden sm:block">
              <img
                src="https://asirihealth.com/public/frontend/asiri_health/images/badge.png"
                alt="Asiri Badge"
                className="w-24 h-auto mx-auto object-contain"
              />
            </div>

            {/* Hospital Branch list with dotted borders and arrow icons */}
            <div className="col-span-12 sm:col-span-8 space-y-1.5 font-niramit">
              {HOSPITALS.map((h, i) => (
                <a
                  key={i}
                  href={h.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between text-xs sm:text-[13px] font-semibold text-white border-b border-dotted border-white/60 pb-1 hover:text-black hover:border-black transition-colors"
                >
                  <span className="uppercase tracking-tight">{h.name}</span>
                  <span className="text-sm">➔</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3x4 Grid: 12 Purple Cards (Exact 1:1 match of user screenshot Image 3) */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {CENTRES_12.map((card, i) => (
            <Link
              key={i}
              to={card.link}
              className={`p-4 rounded-2xl shadow-md flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[155px] group ${
                card.isPink
                  ? 'bg-[#ea4b66] hover:bg-[#d63a54] text-white'
                  : 'bg-[#8393ca] hover:bg-[#47ccc8] text-white hover:text-black hover:shadow-lg'
              }`}
            >
              <img
                src={card.icon}
                alt={card.title}
                className="w-14 h-14 object-contain mb-3 group-hover:scale-110 transition-transform duration-300"
              />
              <p className="font-niramit text-[11px] font-extrabold uppercase tracking-tight leading-tight">
                {card.title}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
