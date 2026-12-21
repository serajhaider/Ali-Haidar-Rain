import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: number;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  size = 32,
}) => {
  return (
    <div className="loading-spinner" role="status" aria-live="polite">
      <Loader2 size={size} />
      <span>{message}</span>
    </div>
  );
};
