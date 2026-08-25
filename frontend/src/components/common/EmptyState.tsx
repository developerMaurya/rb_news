import React from 'react';
import { Newspaper } from 'lucide-react';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'कोई समाचार नहीं मिला',
  description = 'फिलहाल इस श्रेणी में कोई जानकारी उपलब्ध नहीं है। कृपया बाद में प्रयास करें।',
  icon = <Newspaper className="w-10 h-10 text-gray-400" />,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white rounded-xl border border-gray-100 shadow-xs my-4">
      <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-base font-bold text-gray-800 mb-1">{title}</h3>
      <p className="text-xs text-gray-500 max-w-sm mb-4 leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
