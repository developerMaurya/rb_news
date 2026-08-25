import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { newsApi } from '../../api/news.api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { NewsItem } from '../../types';

import { ReporterOverviewTab } from '../../components/reporter/ReporterOverviewTab';
import { ReporterSubmissionsTable } from '../../components/reporter/ReporterSubmissionsTable';
import { ReporterProfileTab } from '../../components/reporter/ReporterProfileTab';
import { ReporterNotificationsTab } from '../../components/reporter/ReporterNotificationsTab';
import { DynamicNewsForm } from '../../components/reporter/DynamicNewsForm';
import { ReporterSeasonalNewsTab } from '../../components/reporter/ReporterSeasonalNewsTab';
import { ReporterAnalyticsTab } from '../../components/reporter/ReporterAnalyticsTab';
import { AdminBreakingNewsPage } from '../admin/AdminBreakingNewsPage';
import { SupportChatConsole } from '../../components/common/SupportChatConsole';

export const ReporterDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Tab State (overview | reports | breaking-news | submissions | create | seasonal | notifications | profile | settings)
  const [activeTab, setActiveTab] = useState<string>(searchParams.get('tab') || 'overview');

  // Edit News State
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);

  // Sync active tab with URL query param
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSearchParams({ tab });
    if (tab !== 'create') {
      setEditingItem(null);
    }
  };

  // Fetch Reporter's News List
  const { data: myNewsData, isLoading: isNewsLoading } = useQuery({
    queryKey: ['reporterMyNews', user?.id],
    queryFn: () => newsApi.getNews({ author: user?.id, limit: 100 }),
    enabled: !!user?.id,
  });

  const newsList: NewsItem[] = myNewsData?.data || [];

  // Handle Edit Action from Submissions Table
  const handleEdit = (item: NewsItem) => {
    setEditingItem(item);
    setActiveTab('create');
    setSearchParams({ tab: 'create' });
  };

  // Delete Draft Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => newsApi.deleteNews(id),
    onSuccess: () => {
      toast.success('ड्राफ्ट सफलता पूर्वक डेटाबेस से हटा दिया गया।');
      queryClient.invalidateQueries({ queryKey: ['reporterMyNews', user?.id] });
    },
    onError: (err: any) => {
      toast.error(err.message || 'ड्राफ्ट हटाने में समस्या आई।');
    },
  });

  const handleDeleteDraft = (id: string) => {
    if (window.confirm('क्या आप निश्चित रूप से इस ड्राफ्ट को हटाना चाहते हैं?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleFormSuccess = () => {
    setEditingItem(null);
    queryClient.invalidateQueries({ queryKey: ['reporterMyNews', user?.id] });
    handleTabChange('submissions');
  };

  return (
    <div className="space-y-6 font-hindi">
      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <ReporterOverviewTab newsList={newsList} onNavigateTab={handleTabChange} />
      )}

      {/* TAB 2: REPORTS & ANALYTICS */}
      {activeTab === 'reports' && (
        <ReporterAnalyticsTab newsList={newsList} />
      )}

      {/* TAB 3: BREAKING NEWS ALERTS */}
      {activeTab === 'breaking-news' && (
        <AdminBreakingNewsPage />
      )}

      {/* TAB 4: MY SUBMISSIONS */}
      {activeTab === 'submissions' && (
        <ReporterSubmissionsTable
          newsList={newsList}
          isLoading={isNewsLoading}
          onEdit={handleEdit}
          onDeleteDraft={handleDeleteDraft}
          onNavigateCreate={() => {
            setEditingItem(null);
            handleTabChange('create');
          }}
        />
      )}

      {/* TAB 5: DYNAMIC DB NEWS FORM (Create & Edit) */}
      {activeTab === 'create' && (
        <DynamicNewsForm
          editingItem={editingItem}
          onSuccess={handleFormSuccess}
          onCancel={() => handleTabChange('submissions')}
        />
      )}

      {/* TAB 6: SEASONAL & FESTIVAL NEWS */}
      {activeTab === 'seasonal' && (
        <ReporterSeasonalNewsTab onSuccess={handleFormSuccess} />
      )}

      {/* TAB 7: NOTIFICATIONS CENTER */}
      {activeTab === 'notifications' && <ReporterNotificationsTab />}

      {/* TAB 8: SUPPORT & TICKET */}
      {activeTab === 'support' && <SupportChatConsole currentRole="REPORTER" />}

      {/* TAB 9: PROFILE */}
      {activeTab === 'profile' && <ReporterProfileTab />}

      {/* TAB 9: ACCOUNT SETTINGS */}
      {activeTab === 'settings' && <ReporterProfileTab />}
    </div>
  );
};
