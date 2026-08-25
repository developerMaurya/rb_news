import React from 'react';
import { Loader2 } from 'lucide-react';

export interface PageLoaderProps {
  message?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ message = 'लोड हो रहा है...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center">
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-3">
        <Loader2 className="w-6 h-6 text-red-600 animate-spin" />
      </div>
      <p className="text-sm font-medium text-gray-600">{message}</p>
    </div>
  );
};
