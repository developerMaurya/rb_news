import React, { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { JobItem } from '../../types';
import { jobsApi } from '../../api/jobs.api';
import { JobCard } from './JobCard';
import { Briefcase, ExternalLink, X, Building2, Calendar, Award, FileText, Sparkles } from 'lucide-react';

export interface JobsWidgetProps {
  jobs?: JobItem[];
}

export const JobsWidget: React.FC<JobsWidgetProps> = ({ jobs: initialJobs }) => {
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  // Fetch jobs dynamically via API only if not passed as prop
  const { data: apiJobsData } = useQuery({
    queryKey: ['sarkariJobsList'],
    queryFn: () => jobsApi.getJobs({ limit: 10 }),
    enabled: !initialJobs || initialJobs.length === 0,
    staleTime: 1000 * 60 * 10,
  });

  const fetchedJobs = apiJobsData?.data || [];
  const displayJobs = (initialJobs && initialJobs.length > 0) ? initialJobs : fetchedJobs;

  const autoScrollItems = displayJobs.length > 0 ? [...displayJobs, ...displayJobs, ...displayJobs] : [];

  // Infinite vertical auto-scroll animation loop
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || isPaused || autoScrollItems.length === 0) return;

    const interval = setInterval(() => {
      if (container.scrollTop >= container.scrollHeight / 2) {
        container.scrollTop = 0;
      } else {
        container.scrollTop += 1;
      }
    }, 35);

    return () => clearInterval(interval);
  }, [isPaused, autoScrollItems.length]);

  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi relative">
      {/* Widget Header with Auto-Scroll Badge & sarkari.com Source Link */}
      <div className="flex flex-wrap items-center justify-between pb-2.5 border-b-2 border-[#cc0000] gap-2">
        <div className="flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-[#cc0000]" />
          <h3 className="text-base font-black text-slate-900 font-baloo tracking-tight">
            सरकारी नौकरियां (SarkariNaukri Alert)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-extrabold text-[#cc0000] bg-red-50 px-2 py-0.5 rounded-full border border-red-100 animate-pulse flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#cc0000]" />
            <span>AUTO SCROLL</span>
          </span>
          <a
            href="https://www.sarkarinaukri.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-black text-amber-900 bg-amber-100 hover:bg-amber-200 px-2.5 py-0.5 rounded-full border border-amber-300 flex items-center gap-1 transition"
            title="sarkarinaukri.com Official Live Notifications"
          >
            <span>sarkarinaukri.com</span>
            <ExternalLink className="w-3 h-3 text-amber-700" />
          </a>
        </div>
      </div>

      {/* Continuous Vertical Auto-Scroll Container */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="max-h-[580px] min-h-[460px] overflow-y-auto pr-1.5 space-y-3 custom-red-scrollbar cursor-pointer transition-all duration-300"
      >
        {autoScrollItems.map((job, idx) => (
          <div key={`${job.id || job._id || idx}-${idx}`} onClick={() => setSelectedJob(job)} className="cursor-pointer">
            <JobCard job={job} />
          </div>
        ))}
      </div>

      {/* Interactive Job Detail Modal Triggered via API / Click */}
      {selectedJob && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 border border-slate-200 shadow-2xl space-y-4 font-hindi relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedJob(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-red-100 text-slate-500 hover:text-[#cc0000] transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <span className="bg-red-100 text-[#cc0000] p-2 rounded-2xl">
                <Briefcase className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200 inline-block">
                  {selectedJob.source || 'sarkarinaukri.com'}
                </span>
                <h4 className="text-base font-black text-slate-900 leading-snug font-baloo mt-0.5">
                  {selectedJob.title}
                </h4>
              </div>
            </div>

            <div className="bg-[#FFF8F8] p-3.5 rounded-2xl border border-red-100 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-red-100 pb-2">
                <span className="font-bold text-slate-600 flex items-center gap-1">
                  <Building2 className="w-4 h-4 text-[#cc0000]" />
                  विभाग / संस्था:
                </span>
                <span className="font-black text-slate-900">{selectedJob.organization || 'सरकारी विभाग'}</span>
              </div>
              <div className="flex items-center justify-between border-b border-red-100 pb-2">
                <span className="font-bold text-slate-600 flex items-center gap-1">
                  <Award className="w-4 h-4 text-emerald-600" />
                  कुल पद count:
                </span>
                <span className="font-black text-emerald-700">
                  {selectedJob.numberOfVacancies ? Number(selectedJob.numberOfVacancies).toLocaleString('hi-IN') : 'विज्ञप्ति जारी'}
                </span>
              </div>
              {selectedJob.lastDate && (
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-600 flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-amber-600" />
                    आवेदन अंतिम तिथि:
                  </span>
                  <span className="font-black text-[#cc0000]">
                    {new Date(selectedJob.lastDate).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              )}
            </div>

            {selectedJob.description && (
              <div className="text-xs text-slate-700 space-y-1 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <span className="font-black text-slate-900 flex items-center gap-1">
                  <FileText className="w-4 h-4 text-blue-600" />
                  भर्ती संक्षिप्त विवरण:
                </span>
                <p className="leading-relaxed font-medium text-slate-600">{selectedJob.description}</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
              >
                बंद करें
              </button>
              <a
                href={selectedJob.applicationUrl || 'https://www.sarkarinaukri.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2 text-xs font-black text-white bg-[#cc0000] hover:bg-[#aa0000] rounded-xl transition flex items-center gap-1.5 shadow-sm"
              >
                <span>आधिकारिक पोर्टल पर आवेदन करें</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
