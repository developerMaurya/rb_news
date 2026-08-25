import React from 'react';
import { Link } from 'react-router-dom';
import { JobItem } from '../../types';
import { Briefcase, Calendar, Building2, ExternalLink, CheckCircle2 } from 'lucide-react';

export interface JobCardProps {
  job: JobItem;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const vacancyCount = job.numberOfVacancies || job.vacancies || job.vacancyCount;
  const lastDateFormatted = job.lastDate
    ? new Date(job.lastDate).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : job.importantDates?.lastDate
    ? new Date(job.importantDates.lastDate).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  const targetApplyUrl = job.applicationUrl || job.applyUrl || job.officialWebsite;
  const sourceName = job.source || 'sarkarinaukri.com';

  return (
    <article className="p-3.5 bg-[#FFF8F8] hover:bg-[#FFF2F2] rounded-2xl border border-red-100 shadow-2xs hover:border-red-300 transition duration-300 flex flex-col justify-between group space-y-2.5">
      <div className="space-y-2">
        {/* Top Badges: Department + SarkariNaukri Source */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-700 bg-red-100/70 px-2.5 py-0.5 rounded-full border border-red-200">
            <Building2 className="w-3 h-3 text-[#cc0000]" />
            {job.organization || 'सरकारी नौकरी'}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-full border border-amber-200">
            <CheckCircle2 className="w-3 h-3 text-amber-700" />
            {sourceName}
          </span>
        </div>

        {/* Title / Post Name */}
        <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-[#cc0000] transition line-clamp-2 leading-snug font-baloo">
          <Link to={`/jobs`}>{job.title}</Link>
        </h4>
      </div>

      {/* Footer Info: Vacancies + Last Date + Apply Action */}
      <div className="flex items-center justify-between pt-2 border-t border-red-100 text-[11px] font-hindi">
        <div className="flex flex-col text-[10px]">
          {vacancyCount ? (
            <span className="font-black text-emerald-700">
              कुल पद: {Number(vacancyCount).toLocaleString('hi-IN')}
            </span>
          ) : (
            <span className="font-bold text-slate-500">विज्ञप्ति जारी</span>
          )}
          {lastDateFormatted && (
            <span className="text-slate-500 flex items-center gap-1 font-medium">
              <Calendar className="w-3 h-3 text-slate-400" />
              अंतिम तिथि: {lastDateFormatted}
            </span>
          )}
        </div>

        {targetApplyUrl ? (
          <a
            href={targetApplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-black text-white bg-[#cc0000] hover:bg-[#aa0000] px-3 py-1 rounded-xl transition shadow-2xs shrink-0"
          >
            <span>आवेदन करें</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <Link
            to={`/jobs`}
            className="inline-flex items-center gap-1 text-[11px] font-black text-white bg-[#cc0000] hover:bg-[#aa0000] px-3 py-1 rounded-xl transition shadow-2xs shrink-0"
          >
            <span>विवरण देखें</span>
            <Briefcase className="w-3 h-3" />
          </Link>
        )}
      </div>
    </article>
  );
};
