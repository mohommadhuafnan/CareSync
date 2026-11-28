import React from 'react';
import { Logo } from '@/components/common/Logo';
import { Phone, Mail, MapPin, ChevronRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#00223D] text-slate-300 pt-16 pb-12 border-t border-[#00182C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Asiri Hospital Intro & Socials */}
          <div className="lg:col-span-4 space-y-5">
            <Logo white size="lg" showTagline />

            <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed font-normal">
              With International accreditation for Patient Safety and Care, Asiri Hospital Group is the
              leading private healthcare provider in Sri Lanka. Our unwavering commitment to compassionate
              patient care, innovation & outstanding patient outcomes has earned us the high position of
              trust we enjoy.
            </p>

            <div>
              <a
                href="#network"
                className="inline-flex items-center gap-1.5 font-bold text-xs text-white hover:text-teal-300 transition-colors"
              >
                <span>Contact us</span>
                <span className="text-sm">➔</span>
              </a>
            </div>

            <div className="pt-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                FOLLOW US ON
              </div>
              <div className="flex items-center gap-2.5">
                {['f', '📷', '𝕏', 'in', '🎵'].map((icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-7 h-7 rounded-full bg-white text-[#002B4C] flex items-center justify-center font-bold text-xs hover:bg-[#00A896] hover:text-white transition-all shadow-sm"
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <a href="#" className="text-xs text-slate-400 hover:text-white transition-colors">
                Privacy Policy
              </a>
            </div>
          </div>

          {/* Column 2: Asiri Health Network & Contacts */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h4 className="text-white font-heading font-extrabold text-xs uppercase tracking-wider mb-3">
                ASIRI HEALTH NETWORK
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-300 font-medium">
                <div>Asiri Medical</div>
                <div>Asiri Galle</div>
                <div>Asiri Surgical</div>
                <div>Asiri Kandy</div>
                <div>Asiri Central</div>
                <div>Asiri Laboratories</div>
                <div>Asiri Matara</div>
              </div>
            </div>

            <div className="pt-2">
              <h4 className="text-white font-heading font-extrabold text-xs uppercase tracking-wider mb-3">
                NETWORK CONTACTS
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[11px] text-slate-300">
                <div>
                  <span className="text-slate-400">Asiri Central : </span>
                  <a href="tel:+94114665500" className="hover:text-teal-300">+94 11 466 5500</a>
                </div>
                <div>
                  <span className="text-slate-400">Asiri Kandy : </span>
                  <a href="tel:+94814528800" className="hover:text-teal-300">+94 81 452 8800</a>
                </div>
                <div>
                  <span className="text-slate-400">Asiri Surgical : </span>
                  <a href="tel:+94114524400" className="hover:text-teal-300">+94 11 452 4400</a>
                </div>
                <div>
                  <span className="text-slate-400">Asiri Matara : </span>
                  <a href="tel:+94417501501" className="hover:text-teal-300">+94 41 750 1501</a>
                </div>
                <div>
                  <span className="text-slate-400">Asiri Medical : </span>
                  <a href="tel:+94114523300" className="hover:text-teal-300">+94 11 452 3300</a>
                </div>
                <div>
                  <span className="text-slate-400">Asiri Galle : </span>
                  <a href="tel:+94914640640" className="hover:text-teal-300">+94 91 464 0640</a>
                </div>
                <div>
                  <span className="text-slate-400">Asiri IVF : </span>
                  <a href="tel:+94114523377" className="hover:text-teal-300">+94 11 452 3377</a>
                </div>
                <div>
                  <span className="text-slate-400">AOI Cancer : </span>
                  <a href="tel:+94114524466" className="hover:text-teal-300">+94 11 452 4466</a>
                </div>
                <div>
                  <span className="text-slate-400">Laboratories : </span>
                  <a href="tel:+94114523355" className="hover:text-teal-300">+94 11 452 3355</a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Centres of Excellence & Quick Contacts */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h4 className="text-white font-heading font-extrabold text-xs uppercase tracking-wider mb-3">
                CENTRES OF EXCELLENCE
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div className="text-red-400 font-bold">Accident and Emergency</div>
                <div className="text-slate-300">Interventional Radiology</div>
                <div className="text-slate-300">Asiri Heart Centres</div>
                <div className="text-slate-300">Kidney Transplant Centres</div>
                <div className="text-slate-300 pl-2 text-[11px]">- Surgical Heart Centre</div>
                <div className="text-slate-300">Urology Services</div>
                <div className="text-slate-300 pl-2 text-[11px]">- Central Heart Centre</div>
                <div className="text-slate-300">Mother and Baby Care</div>
                <div className="text-slate-300 pl-2 text-[11px]">- Kandy Heart Centre</div>
                <div className="text-slate-300">Asiri Cancer Centres</div>
                <div className="text-slate-300">Brain and Spine Centre</div>
                <div className="text-slate-300">Asiri IVF & Fertility Centre</div>
                <div className="text-slate-300">Blood Cancer & Bone Marrow</div>
                <div className="text-slate-300">Stroke Centre</div>
              </div>
            </div>

            {/* Quick Contacts Box */}
            <div className="pt-4 border-t border-slate-700/60">
              <h4 className="text-white font-heading font-extrabold text-xs uppercase tracking-wider mb-1">
                Quick Contacts
              </h4>
              <p className="text-[11px] text-slate-300 mb-2">
                If you have any questions or need help, feel free to contact us for medical assistance.
              </p>
              <div className="text-xs font-bold text-red-400">
                24/7 Emergency
              </div>
              <div className="text-xl font-black text-white tracking-wide">
                Hotline: <span className="text-[#62D2C3]">1313</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© CareSync AI • Team ZENO (PS-05 Reducing Hospital Waiting Times). All Rights Reserved.</p>
          <p className="text-[11px] text-slate-400 font-medium">One Conversation. Complete Healthcare Coordination.</p>
        </div>
      </div>
    </footer>
  );
};


