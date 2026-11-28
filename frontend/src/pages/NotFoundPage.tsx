import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
      <Logo size="lg" />
      <div className="mt-8 space-y-3">
        <span className="text-6xl font-extrabold font-heading text-primary">404</span>
        <h2 className="text-2xl font-bold font-heading text-ink">Page Not Found</h2>
        <p className="text-sm text-muted max-w-sm mx-auto">
          The requested healthcare portal page or route does not exist.
        </p>
      </div>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold bg-primary text-white text-xs shadow-md shadow-orange-500/25 hover:bg-primary-hover transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
};
