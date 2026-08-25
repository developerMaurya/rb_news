import React from 'react';
import { toast } from '../../stores/toastStore';
import { Share2, Link as LinkIcon } from 'lucide-react';

export interface ShareButtonsProps {
  title: string;
  url?: string;
}

export const ShareButtons: React.FC<ShareButtonsProps> = ({ title, url }) => {
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('लिंक कॉपी हो गया!');
    } catch {
      toast.error('लिंक कॉपी नहीं हो सका');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url: shareUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyLink();
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex items-center gap-2 py-3 font-hindi">
      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">शेयर करें:</span>

      {/* WhatsApp */}
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp पर शेयर करें"
        className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center transition shadow-xs"
      >
        <span className="font-extrabold text-xs">WA</span>
      </a>

      {/* Facebook */}
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook पर शेयर करें"
        className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition shadow-xs"
      >
        <span className="font-extrabold text-xs">FB</span>
      </a>

      {/* X / Twitter */}
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="X पर शेयर करें"
        className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-950 text-white flex items-center justify-center transition shadow-xs"
      >
        <span className="font-extrabold text-xs">X</span>
      </a>

      {/* Native Share / Copy Link */}
      <button
        onClick={handleNativeShare}
        aria-label="नेटिव शेयर करें"
        className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition border border-slate-200"
      >
        <Share2 className="w-4 h-4" />
      </button>

      <button
        onClick={handleCopyLink}
        aria-label="लिंक कॉपी करें"
        className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition border border-slate-200"
        title="लिंक कॉपी करें"
      >
        <LinkIcon className="w-4 h-4" />
      </button>
    </div>
  );
};
