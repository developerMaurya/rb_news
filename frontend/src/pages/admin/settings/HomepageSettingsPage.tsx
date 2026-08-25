import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { HomepageSettings, HomepageSectionConfig } from '../../../types';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { LayoutGrid, Save, ArrowUp, ArrowDown } from 'lucide-react';

export const HomepageSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [sections, setSections] = useState<HomepageSectionConfig[]>([]);
  const [breakingLimit, setBreakingLimit] = useState(5);
  const [heroLimit, setHeroLimit] = useState(5);
  const [latestLimit, setLatestLimit] = useState(10);

  const { data: homepageResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['homepageSettings'],
    queryFn: () => settingsApi.getHomepageSettings(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (homepageResponse?.data) {
      const h = homepageResponse.data;
      setSections(h.sections || []);
      setBreakingLimit(h.breakingLimit || 5);
      setHeroLimit(h.heroLimit || 5);
      setLatestLimit(h.latestLimit || 10);
    }
  }, [homepageResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload: HomepageSettings) => settingsApi.updateHomepageSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homepageSettings'] });
      queryClient.invalidateQueries({ queryKey: ['homepageData'] });
      toast.success('होमपेज लेआउट सेटिंग्स सहेज ली गईं!');
    },
  });

  if (isLoading) return <PageLoader message="होमपेज सेटिंग्स लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="सेटिंग्स लोड नहीं हो सकीं" onRetry={refetch} />;

  const toggleSection = (key: string) => {
    setSections((prev) =>
      prev.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newSections = [...sections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;

    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    // re-assign displayOrder
    const reordered = newSections.map((sec, idx) => ({ ...sec, displayOrder: idx + 1 }));
    setSections(reordered);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      sections,
      breakingLimit,
      heroLimit,
      latestLimit,
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6 font-hindi">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <LayoutGrid className="w-6 h-6 text-red-600" />
        <div>
          <h2 className="text-lg font-black text-slate-900">होमपेज लेआउट & क्रम (Homepage Section Configuration)</h2>
          <p className="text-xs text-slate-500 font-medium">होमपेज पर मुख्य सेक्शन चालू/बंद करें एवं उनका क्रम बदलें</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="ब्रेकिंग न्यूज़ संख्या (Limit)"
            type="number"
            value={breakingLimit}
            onChange={(e) => setBreakingLimit(parseInt(e.target.value, 10))}
            min={1}
            max={20}
          />

          <Input
            label="हीरो न्यूज़ संख्या (Limit)"
            type="number"
            value={heroLimit}
            onChange={(e) => setHeroLimit(parseInt(e.target.value, 10))}
            min={1}
            max={10}
          />

          <Input
            label="ताज़ा खबरों की संख्या (Limit)"
            type="number"
            value={latestLimit}
            onChange={(e) => setLatestLimit(parseInt(e.target.value, 10))}
            min={5}
            max={50}
          />
        </div>

        {/* Section List with ordering & toggle switches */}
        <div className="space-y-2">
          <h3 className="text-xs font-black uppercase text-slate-500">सेक्शन विजिबिलिटी & क्रम (Sections Reorder)</h3>

          <div className="space-y-2">
            {sections.map((sec, idx) => (
              <div
                key={sec.key}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition ${
                  sec.enabled ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-200 font-bold text-slate-700 text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{sec.title}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">{sec.key}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, 'up')}
                      className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => moveSection(idx, 'down')}
                      className="p-1 rounded-lg text-slate-500 hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={sec.enabled}
                      onChange={() => toggleSection(sec.key)}
                      className="w-4 h-4 text-red-600 rounded-md"
                    />
                    {sec.enabled ? 'सक्रिय' : 'बंद'}
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button variant="primary" size="md" isLoading={updateMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
            लेआउट सहेजें (Save Layout)
          </Button>
        </div>
      </form>
    </div>
  );
};
