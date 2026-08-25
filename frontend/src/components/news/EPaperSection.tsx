import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowRight } from 'lucide-react';
import { NewsImage } from '../common/NewsImage';

export interface EPaperSectionProps {
  coverUrl?: string;
  editionDate?: string;
}

export const EPaperSection: React.FC<EPaperSectionProps> = ({
  coverUrl = 'https://picsum.photos/seed/jansamvad-epaper/600/800',
  editionDate = new Date().toLocaleDateString('hi-IN'),
}) => {
  return (
    <section className="bg-gradient-to-br from-red-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 my-8 shadow-xl border border-red-800 flex flex-col md:flex-row items-center gap-6">
      <div className="w-40 sm:w-48 shrink-0 overflow-hidden rounded-xl border-2 border-white/20 shadow-2xl">
        <NewsImage
          src={coverUrl}
          alt="जन संवाद ई-पेपर"
          aspectRatio="aspect-3/4"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 space-y-3 text-center md:text-left font-hindi">
        <div className="inline-flex items-center gap-1.5 bg-red-600/90 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider">
          <FileText className="w-3.5 h-3.5" />
          डिजिटल एडिशन
        </div>

        <h2 className="text-xl sm:text-3xl font-black text-white leading-tight">
          आज का दैनिक ई-पेपर पढ़ें
        </h2>

        <p className="text-xs sm:text-sm text-red-100 max-w-lg leading-relaxed font-medium">
          घर बैठे डिजिटल प्रारूप में अखबार का वास्तविक अनुभव प्राप्त करें। तिथि: {editionDate}।
        </p>

        <div className="pt-2">
          <Link
            to="/epaper"
            className="inline-flex items-center gap-2 bg-white text-red-900 hover:bg-red-50 text-xs sm:text-sm font-black px-5 py-2.5 rounded-xl shadow-md transition duration-200"
          >
            ई-पेपर पढ़ें <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
