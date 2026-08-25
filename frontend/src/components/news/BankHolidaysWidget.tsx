import React from 'react';
import { Landmark, Building2, CheckCircle2, XCircle } from 'lucide-react';

export const BankHolidaysWidget: React.FC = () => {
  const bankHolidaysList = [
    { day: '15 अगस्त 2026', title: '80वां स्वतंत्रता दिवस (Independence Day)', status: 'सभी बैंक बंद (Closed)', isClosed: true },
    { day: '28 अगस्त 2026', title: 'रक्षाबंधन (Raksha Bandhan 2026)', status: 'उत्तर प्रदेश / दिल्ली बंद', isClosed: true },
    { day: '4 सितंबर 2026', title: 'श्रीकृष्ण जन्माष्टमी (Janmashtami)', status: 'प्रमुख राज्यों में अवकाश', isClosed: true },
    { day: '2 अक्टूबर 2026', title: 'गांधी जयंती (Gandhi Jayanti)', status: 'सभी बैंक बंद (National)', isClosed: true },
    { day: '8 नवंबर 2026', title: 'दीपावली उत्सव (Diwali 2026)', status: 'सभी बैंक बंद (Closed)', isClosed: true },
  ];

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-blue-700" />
          <h3 className="text-base sm:text-lg font-black text-slate-900 font-baloo tracking-tight">
            बैंक अवकाश एवं स्थिति (Bank Holidays List)
          </h3>
        </div>
        <span className="text-[10px] font-black text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
          RBI STATUS
        </span>
      </div>

      {/* Holidays Status List */}
      <div className="space-y-2 text-xs">
        {bankHolidaysList.map((b, idx) => (
          <div key={idx} className="flex items-center justify-between bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2">
              <span className="bg-blue-700 text-white font-black px-2 py-0.5 rounded text-[10px]">
                {b.day}
              </span>
              <span className="font-extrabold text-slate-900">{b.title}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-black text-[#cc0000] bg-red-50 px-2 py-0.5 rounded-full border border-red-100 shrink-0">
              <XCircle className="w-3 h-3 text-[#cc0000]" />
              <span>{b.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
