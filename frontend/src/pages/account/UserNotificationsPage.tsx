import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '../../api/notification.api';
import { NotificationItem } from '../../types';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Button } from '../../components/ui/Button';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Bell, CheckCheck, Circle, ExternalLink } from 'lucide-react';

export const UserNotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: notificationsResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['userNotificationsList'],
    queryFn: () => notificationApi.getNotifications({ limit: 20 }),
    staleTime: 1000 * 60 * 2,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userNotificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['userUnreadNotificationCount'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userNotificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['userUnreadNotificationCount'] });
      toast.success('सभी नोटिफिकेशन्स पढ़े हुए चिन्हित किए गए');
    },
  });

  if (isLoading) return <PageLoader message="नोटिफिकेशन्स लोड हो रहे हैं..." />;
  if (isError) return <ErrorState title="नोटिफिकेशन लोड नहीं हो सके" onRetry={refetch} />;

  const notifications = notificationsResponse?.data || [];

  const handleNotificationClick = (n: NotificationItem) => {
    if (!n.isRead && (n.id || n._id)) {
      markReadMutation.mutate(n.id || n._id!);
    }

    const route = n.deepLink?.route || n.linkUrl;
    if (route) {
      if (route.startsWith('http')) {
        window.open(route, '_blank');
      } else {
        navigate(route);
      }
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 font-hindi">
      <SEOHead title="नोटिफिकेशन्स - जन संवाद" />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-red-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">नोटिफिकेशन्स (Notifications)</h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">आपके लिए महत्वपूर्ण अपडेट एवं समाचार अलर्ट</p>
          </div>
        </div>

        {notifications.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            isLoading={markAllReadMutation.isPending}
            leftIcon={<CheckCheck className="w-4 h-4 text-emerald-600" />}
          >
            सभी पढ़े हुए करें
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="p-8 text-center text-slate-400 text-xs">
          कोई नया नोटिफिकेशन उपलब्ध नहीं है।
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const isUnread = !n.isRead;
            return (
              <div
                key={n.id || n._id}
                onClick={() => handleNotificationClick(n)}
                className={`p-4 rounded-xl border transition cursor-pointer flex items-start gap-3 ${
                  isUnread
                    ? 'bg-red-50/40 border-red-200 hover:border-red-400'
                    : 'bg-white border-slate-100 hover:bg-slate-50'
                }`}
              >
                {isUnread ? (
                  <Circle className="w-3 h-3 text-red-600 fill-red-600 shrink-0 mt-1" />
                ) : (
                  <Circle className="w-3 h-3 text-slate-300 shrink-0 mt-1" />
                )}

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className={`text-sm font-black ${isUnread ? 'text-red-950' : 'text-slate-900'}`}>
                      {n.title}
                    </h3>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {formatHindiDate(n.createdAt, true)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    {n.body}
                  </p>

                  {(n.deepLink?.route || n.linkUrl) && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 pt-1">
                      देखें <ExternalLink className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
