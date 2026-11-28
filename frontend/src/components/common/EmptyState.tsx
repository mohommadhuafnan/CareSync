import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon = Inbox,
  actionText,
  onAction,
}) => {
  return (
    <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-orange-200 bg-primary-tint/30">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-white shadow-sm border border-orange-100 flex items-center justify-center text-primary mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-ink font-heading">{title}</h3>
      <p className="mt-1.5 text-sm text-muted max-w-sm mx-auto">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-5 inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold bg-primary text-white shadow-sm shadow-orange-500/20 hover:bg-primary-hover transition-colors"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
