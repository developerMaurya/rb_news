import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Home, Search, Newspaper } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 font-hindi max-w-lg mx-auto my-8">
      <SEOHead title="404 - पृष्ठ नहीं मिला" />
      <div className="w-20 h-20 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4 border border-red-100 shadow-xs">
        <Newspaper className="w-10 h-10" />
      </div>

      <span className="text-4xl sm:text-6xl font-black text-red-600 tracking-tight">404</span>
      <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-2 mb-2">
        क्षमा करें, पृष्ठ नहीं मिला
      </h1>
      <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
        आप जिस समाचार लेख, श्रेणी या स्थान पृष्ठ को खोज रहे हैं वह उपलब्ध नहीं है अथवा उसका पता परिवर्तित हो गया है।
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
            मुख्य पृष्ठ पर लौटें
          </Button>
        </Link>
        <Link to="/news">
          <Button variant="outline" size="md" leftIcon={<Search className="w-4 h-4" />}>
            नवीनतम समाचार खोजें
          </Button>
        </Link>
      </div>
    </div>
  );
};
