import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SLIDES = [
  {
    image: 'https://asirihealth.com/storage/app/public/asiri_group/main_slider/GTijqOyHZ5IaLS4x41xG9yyXqyls2FP1XBG0gJnS.jpg',
    heading: 'OFFERING THE MOST ADVANCED CLINICAL PROGRAMMES',
    description: 'Asiri Health is Sri Lanka’s leading group of private hospitals & diagnostic facilities counting 4 decades of excellence in healthcare.',
  },
  {
    image: 'https://asirihealth.com/storage/app/public/asiri_group/main_slider/LRz40ffxMUI7dFDnWw4fyaHOg1h64ESQg5E4vScj.jpg',
    heading: 'OFFERING THE MOST ADVANCED CLINICAL PROGRAMMES',
    description: 'Asiri Health is Sri Lanka’s leading group of private hospitals & diagnostic facilities counting 4 decades of excellence in healthcare.',
  },
  {
    image: 'https://asirihealth.com/storage/app/public/asiri_group/main_slider/hnyrZqkcUlKnNptiYFYOSkW5WuwkmCGcj3JNm1nh.jpg',
    heading: 'OFFERING THE MOST ADVANCED CLINICAL PROGRAMMES',
    description: 'Asiri Health is Sri Lanka’s leading group of private hospitals & diagnostic facilities counting 4 decades of excellence in healthcare.',
  },
  {
    image: 'https://asirihealth.com/storage/app/public/asiri_group/main_slider/HpRypdYzUOSRKjTyyua21bVKJswznAS0RFfMSE8a.jpg',
    heading: 'OFFERING THE MOST ADVANCED CLINICAL PROGRAMMES',
    description: 'Asiri Health is Sri Lanka’s leading group of private hospitals & diagnostic facilities counting 4 decades of excellence in healthcare.',
  },
];

export const AsiriHero: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-[580px] sm:h-[660px] lg:h-[720px] overflow-hidden -mt-24 sm:-mt-28">
      {/* Background Image Carousel with Fade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.0, ease: 'easeInOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${SLIDES[current].image})` }}
        />
      </AnimatePresence>

      {/* Floating Vertical Social Icons (Exact Asiri Style from Screenshot) */}
      <div className="absolute left-6 lg:left-12 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3">
        <a
          href="https://www.facebook.com/asirihealth"
          target="_blank"
          rel="noreferrer"
          className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-md flex items-center justify-center hover:bg-[#3fbcb9] hover:text-white transition-all text-xs"
        >
          <i className="fa fa-facebook" />
        </a>
        <a
          href="https://www.instagram.com/asirihealth"
          target="_blank"
          rel="noreferrer"
          className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-md flex items-center justify-center hover:bg-[#3fbcb9] hover:text-white transition-all text-xs"
        >
          <i className="fa fa-instagram" />
        </a>
        <a
          href="https://twitter.com/asirihealth"
          target="_blank"
          rel="noreferrer"
          className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-md flex items-center justify-center hover:bg-[#3fbcb9] hover:text-white transition-all text-xs"
        >
          <i className="fa fa-twitter" />
        </a>
        <a
          href="https://www.linkedin.com/company/asirihealth"
          target="_blank"
          rel="noreferrer"
          className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-md flex items-center justify-center hover:bg-[#3fbcb9] hover:text-white transition-all text-xs"
        >
          <i className="fa fa-linkedin" />
        </a>
        <a
          href="https://www.tiktok.com/@asirihealth"
          target="_blank"
          rel="noreferrer"
          className="w-8 h-8 rounded-full bg-white text-slate-800 shadow-md flex items-center justify-center hover:bg-[#3fbcb9] hover:text-white transition-all text-xs"
        >
          <i className="fa fa-music" />
        </a>
      </div>

      {/* Bottom Right Translucent Dark Caption Card (Exact Asiri Screenshot Style) */}
      <div className="absolute bottom-16 sm:bottom-20 right-4 sm:right-12 z-30 max-w-xl">
        <motion.div
          key={`caption-${current}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="bg-slate-900/60 backdrop-blur-md text-white p-6 sm:p-8 rounded-xl border border-white/10 shadow-2xl space-y-2"
        >
          <h2 className="text-xl sm:text-2xl font-black font-niramit uppercase tracking-tight text-white leading-tight">
            {SLIDES[current].heading}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 font-niramit leading-relaxed">
            {SLIDES[current].description}
          </p>
        </motion.div>
      </div>

      {/* Slide Navigation Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-2 rounded-full transition-all ${
              current === idx ? 'w-6 bg-[#3fbcb9]' : 'w-2 bg-white/60 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
