import React, { useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Gift, ExternalLink } from 'lucide-react';

export const CalendarWidget: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 1)); // Default to August 2026

  const monthNamesHindi = [
    'जनवरी (January)', 'फ़रवरी (February)', 'मार्च (March)', 'अप्रैल (April)',
    'मई (May)', 'जून (June)', 'जुलाई (July)', 'अगस्त (August)',
    'सितंबर (September)', 'अक्टूबर (October)', 'नवंबर (November)', 'दिसंबर (December)'
  ];

  const daysOfWeekHindi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];

  // Complete Official 2026 Indian National Holidays & Festivals Data
  const holidaysData: Record<number, Array<{ day: number; title: string; type: string }>> = {
    0: [ // Jan 2026
      { day: 14, title: 'मकर संक्रांति / पोंगल (Makar Sankranti)', type: 'Festival' },
      { day: 26, title: '77वां गणतंत्र दिवस (Republic Day 2026)', type: 'National' },
    ],
    1: [ // Feb 2026
      { day: 15, title: 'महाशिवरात्रि (Maha Shivratri)', type: 'Festival' },
    ],
    2: [ // Mar 2026
      { day: 3, title: 'होलिका दहन (Holika Dahan)', type: 'Festival' },
      { day: 4, title: 'रंगों की होली (Holi Festival 2026)', type: 'Festival' },
      { day: 20, title: 'ईद-उल-फितर (Eid-ul-Fitr 2026)', type: 'Festival' },
    ],
    3: [ // Apr 2026
      { day: 3, title: 'गुड फ्राइडे (Good Friday 2026)', type: 'Festival' },
      { day: 14, title: 'डॉ. बी. आर. अम्बेडकर जयंती', type: 'Observance' },
    ],
    4: [ // May 2026
      { day: 1, title: 'मई दिवस / मजदूर दिवस (May Day)', type: 'Observance' },
      { day: 27, title: 'बकराईद / ईद-उल-जुहा (Bakrid 2026)', type: 'Festival' },
    ],
    5: [ // Jun 2026
      { day: 26, title: 'संत कबीर जयंती (Kabir Jayanti)', type: 'Observance' },
    ],
    6: [ // Jul 2026
      { day: 26, title: 'ताजिया / मुहर्रम (Muharram 2026)', type: 'Festival' },
    ],
    7: [ // Aug 2026
      { day: 15, title: '80वां स्वतंत्रता दिवस (Independence Day)', type: 'National' },
      { day: 28, title: 'रक्षाबंधन उत्सव (Raksha Bandhan 2026)', type: 'Festival' },
    ],
    8: [ // Sep 2026
      { day: 4, title: 'श्रीकृष्ण जन्माष्टमी (Janmashtami 2026)', type: 'Festival' },
      { day: 14, title: 'गणेश चतुर्थी उत्सव (Ganesh Chaturthi)', type: 'Festival' },
    ],
    9: [ // Oct 2026
      { day: 2, title: 'गांधी जयंती (Gandhi Jayanti)', type: 'National' },
      { day: 20, title: 'दशहरा / विजयदशमी (Dussehra 2026)', type: 'Festival' },
    ],
    10: [ // Nov 2026
      { day: 8, title: 'दीपावली महापर्व (Diwali 2026)', type: 'Festival' },
      { day: 10, title: 'भैया दूज / गोवर्धन पूजा', type: 'Festival' },
      { day: 24, title: 'गुरु नानक देव जयंती', type: 'Festival' },
    ],
    11: [ // Dec 2026
      { day: 25, title: 'क्रिसमस डे (Christmas Day 2026)', type: 'National' },
    ],
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const googleCalendarUrl = `https://calendar.google.com/calendar/u/0/r/month/${year}/${month + 1}/1`;

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDate = new Date().getDate();
  const isCurrentMonth = new Date().getMonth() === month && new Date().getFullYear() === year;

  const currentHolidays = holidaysData[month] || [
    { day: 15, title: '80वां स्वतंत्रता दिवस (Independence Day)', type: 'National' },
    { day: 28, title: 'रक्षाबंधन उत्सव (Raksha Bandhan 2026)', type: 'Festival' },
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header with Google Calendar External Link */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-[#cc0000]" />
          <h3 className="text-base sm:text-lg font-black text-slate-900 font-baloo tracking-tight">
            कैलेंडर एवं 2026 अवकाश (Calendar 2026)
          </h3>
        </div>
        <a
          href={googleCalendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-900 text-[11px] font-black px-2.5 py-1 rounded-full border border-amber-200 transition"
          title="Google Calendar में देखें"
        >
          <span>गूगल कैलेंडर</span>
          <ExternalLink className="w-3 h-3 text-amber-700" />
        </a>
      </div>

      {/* Month Navigator */}
      <div className="flex items-center justify-between bg-slate-900 text-white p-2.5 rounded-2xl">
        <button
          onClick={handlePrevMonth}
          className="p-1 rounded-full hover:bg-slate-800 transition"
          title="पिछला महीना"
        >
          <ChevronLeft className="w-4 h-4 text-amber-300" />
        </button>
        <span className="text-xs sm:text-sm font-black text-amber-300 tracking-wide">
          {monthNamesHindi[month]} {year}
        </span>
        <button
          onClick={handleNextMonth}
          className="p-1 rounded-full hover:bg-slate-800 transition"
          title="अगला महीना"
        >
          <ChevronRight className="w-4 h-4 text-amber-300" />
        </button>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-extrabold text-slate-500">
        {daysOfWeekHindi.map((d, idx) => (
          <div key={idx} className={idx === 0 ? 'text-[#cc0000]' : ''}>
            {d}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {/* Empty slots for month start */}
        {Array.from({ length: firstDayIndex }).map((_, i) => (
          <div key={`empty-${i}`} className="p-2" />
        ))}

        {/* Day numbers */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNum = i + 1;
          const isToday = isCurrentMonth && dayNum === todayDate;
          const isHoliday = currentHolidays.some((h) => h.day === dayNum);

          return (
            <div
              key={dayNum}
              className={`p-1.5 rounded-xl font-bold transition flex items-center justify-center relative ${
                isToday
                  ? 'bg-[#cc0000] text-white font-black shadow-md scale-105 z-10'
                  : isHoliday
                  ? 'bg-amber-100 text-amber-900 border border-amber-300 font-black'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <span>{dayNum}</span>
              {isHoliday && !isToday && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#cc0000]" />
              )}
            </div>
          );
        })}
      </div>

      {/* Upcoming Monthly Holidays List */}
      <div className="pt-2 border-t border-slate-100 space-y-2">
        <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <Gift className="w-3.5 h-3.5 text-[#cc0000]" />
          इस महीने के प्रमुख अवकाश एवं त्योहार (Holidays List):
        </span>
        <div className="space-y-1.5 text-xs">
          {currentHolidays.map((h, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between bg-red-50/60 p-2 rounded-xl border border-red-100"
            >
              <div className="flex items-center gap-2">
                <span className="bg-[#cc0000] text-white font-black px-2 py-0.5 rounded text-[10px]">
                  {h.day} तारीख
                </span>
                <span className="font-extrabold text-slate-900">{h.title}</span>
              </div>
              <span className="text-[10px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                {h.type}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
