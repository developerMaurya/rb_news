import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { sosApi } from '../../api/sos.api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { Send, X, MapPin, Phone, User, Mail, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface SOSEmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SOSEmergencyModal: React.FC<SOSEmergencyModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const [message, setMessage] = useState('');
  const [gpsCoords, setGpsCoords] = useState<{ lat?: number; lng?: number }>({});

  useEffect(() => {
    if (isOpen && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => {
          console.warn('Geolocation capture warning:', err);
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    }
  }, [isOpen]);

  const sosMutation = useMutation({
    mutationFn: sosApi.triggerSOS,
    onSuccess: (res) => {
      toast.success(res.message || '🚨 1-क्लिक आपातकालीन SOS अलर्ट अधिकारियों को प्रेषित हो गया!');
      onClose();
      setMessage('');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'SOS अलर्ट भेजने में समस्या आई।');
    },
  });

  if (!isOpen) return null;

  const handleSendSOS = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const payload: any = {
      message: message.trim() || '🚨 1-क्लिक आपातकालीन SOS अलर्ट: तत्काल सहायता आवश्यकता (Emergency SOS Triggered)',
      senderName: user?.displayName || user?.firstName || 'Senior Reporter',
      senderPhone: user?.phone || user?.phoneNumber || '+91-9876543210',
      location: gpsCoords.lat && gpsCoords.lng
        ? `📍 Lat: ${gpsCoords.lat.toFixed(4)}, Lng: ${gpsCoords.lng.toFixed(4)}`
        : '📍 लाइव GPS स्थान',
      latitude: gpsCoords.lat,
      longitude: gpsCoords.lng,
    };

    sosMutation.mutate(payload);
  };

  const senderDisplayName = user?.displayName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Senior Reporter';
  const senderRoleName = user?.roleCodes?.[0] || (user as any)?.role || 'REPORTER';

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-hindi animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border-2 border-rose-600">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-rose-600">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
            <h3 className="text-lg font-black font-baloo text-slate-900">🚨 1-क्लिक आपातकालीन SOS अलर्ट</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Detailed Reporter Profile Info Banner */}
        <div className="bg-rose-50/90 p-4 rounded-2xl border border-rose-200 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-rose-800 uppercase tracking-widest block">
              🔒 प्रेषक विवरण (Reporter Details)
            </span>
            <span className="bg-rose-600 text-white px-2 py-0.5 rounded text-[10px] font-black uppercase shadow-2xs">
              {senderRoleName}
            </span>
          </div>

          <div className="space-y-1 text-xs font-bold text-slate-900">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">नाम (Reporter):</span>
              <span className="flex items-center gap-1 font-black text-rose-950">
                <User className="w-3.5 h-3.5 text-rose-600" />
                <span>{senderDisplayName}</span>
              </span>
            </div>

            {user?.email && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">ईमेल (Email):</span>
                <span className="flex items-center gap-1 font-semibold text-slate-700">
                  <Mail className="w-3.5 h-3.5 text-rose-600" />
                  <span>{user.email}</span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Optional Custom Message Field */}
        <div className="space-y-1.5 text-xs font-bold">
          <label className="text-slate-700 block">आपातकालीन विवरण संदेश (Optional Message)</label>
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="यदि चाहें तो कोई विशेष विवरण लिखें (या डायरेक्ट 1-क्लिक बटन दबाएं)..."
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-rose-600 font-medium"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-slate-100 text-slate-700 text-xs rounded-xl font-bold hover:bg-slate-200 transition"
          >
            रद्द करें
          </button>

          <button
            type="button"
            onClick={() => handleSendSOS()}
            disabled={sosMutation.isPending}
            className="px-6 py-3 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white font-black text-xs rounded-xl shadow-lg transition flex items-center gap-2 disabled:opacity-50 font-baloo"
          >
            <ShieldAlert className="w-4 h-4 animate-bounce text-amber-300" />
            <span>{sosMutation.isPending ? 'अलर्ट भेज रहे हैं...' : '🚨 1-क्लिक आपातकालीन SOS भेजें'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
