import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { PublicLayout } from '../layouts/PublicLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { PlatformSettingsLayout } from '../layouts/PlatformSettingsLayout';
import { UserAccountLayout } from '../layouts/UserAccountLayout';
import { ReporterLayout } from '../layouts/ReporterLayout';
import { SubAdminLayout } from '../layouts/SubAdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

// Public Pages
import { HomePage } from '../pages/public/HomePage';
import { NewsListingPage } from '../pages/public/NewsListingPage';
import { NewsDetailPage } from '../pages/public/NewsDetailPage';
import { CategoryNewsPage } from '../pages/public/CategoryNewsPage';
import { StateNewsPage } from '../pages/public/StateNewsPage';
import { DistrictNewsPage } from '../pages/public/DistrictNewsPage';
import { TehsilNewsPage } from '../pages/public/TehsilNewsPage';
import { SearchPage } from '../pages/public/SearchPage';
import { LiveBlogListingPage } from '../pages/public/LiveBlogListingPage';
import { LiveBlogDetailPage } from '../pages/public/LiveBlogDetailPage';

// 4-Role Dashboard Pages
import { ReporterDashboardPage } from '../pages/dashboard/ReporterDashboardPage';
import { CreateNewsPage } from '../pages/dashboard/CreateNewsPage';
import { SubAdminDashboardPage } from '../pages/dashboard/SubAdminDashboardPage';
import { UserDashboardPage } from '../pages/dashboard/UserDashboardPage';

// Content Subsystems
import { VideoPage } from '../pages/public/VideoPage';
import { VideoDetailPage } from '../pages/public/VideoDetailPage';
import { GalleryPage } from '../pages/public/GalleryPage';
import { GalleryDetailPage } from '../pages/public/GalleryDetailPage';
import { EpaperPage } from '../pages/public/EpaperPage';
import { JobsPage } from '../pages/public/JobsPage';
import { JobDetailPage } from '../pages/public/JobDetailPage';
import { SchemesPage } from '../pages/public/SchemesPage';
import { SchemeDetailPage } from '../pages/public/SchemeDetailPage';
import { WeatherPage } from '../pages/public/WeatherPage';
import { HoroscopePage } from '../pages/public/HoroscopePage';
import { NotFoundPage } from '../pages/public/NotFoundPage';

// Auth Pages
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';

// User Account Pages
import { UserProfilePage } from '../pages/account/UserProfilePage';
import { UserSecurityPage } from '../pages/account/UserSecurityPage';
import { UserNotificationsPage } from '../pages/account/UserNotificationsPage';
import { NotificationPreferencesPage } from '../pages/account/NotificationPreferencesPage';

// Admin Panel Pages
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminNewsPage } from '../pages/admin/AdminNewsPage';
import { AdminBreakingNewsPage } from '../pages/admin/AdminBreakingNewsPage';
import { AdminLiveBlogsPage } from '../pages/admin/AdminLiveBlogsPage';
import { AdminVideosPage } from '../pages/admin/AdminVideosPage';
import { AdminGalleriesPage } from '../pages/admin/AdminGalleriesPage';
import { AdminEpaperPage } from '../pages/admin/AdminEpaperPage';
import { AdminJobsPage } from '../pages/admin/AdminJobsPage';
import { AdminSchemesPage } from '../pages/admin/AdminSchemesPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminSubCategoriesPage } from '../pages/admin/AdminSubCategoriesPage';
import { AdminMediaLibraryPage } from '../pages/admin/AdminMediaLibraryPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminRolesPage } from '../pages/admin/AdminRolesPage';
import { AdminNotificationsPage } from '../pages/admin/AdminNotificationsPage';
import { AdminReportersPage } from '../pages/admin/AdminReportersPage';
import { AdminSubAdminsPage } from '../pages/admin/AdminSubAdminsPage';
import { AdminWorkflowPage } from '../pages/admin/AdminWorkflowPage';
import { AdminLocationsPage } from '../pages/admin/AdminLocationsPage';
import { AdminTagsPage } from '../pages/admin/AdminTagsPage';
import { AdminCommentsPage } from '../pages/admin/AdminCommentsPage';
import { AdminReportsPage } from '../pages/admin/AdminReportsPage';
import { AdminActivityLogsPage } from '../pages/admin/AdminActivityLogsPage';
import { AdminAnalyticsPage } from '../pages/admin/AdminAnalyticsPage';
import { AdminProfilePage } from '../pages/admin/AdminProfilePage';
import { AdminNewsletterTab } from '../components/admin/AdminNewsletterTab';
import { AdminSupportPage } from '../pages/admin/AdminSupportPage';
import { SuperAdminSettingsConsole } from '../components/admin/SuperAdminSettingsConsole';

// Platform Settings Pages
import { GeneralSettingsPage } from '../pages/admin/settings/GeneralSettingsPage';
import { BrandingSettingsPage } from '../pages/admin/settings/BrandingSettingsPage';
import { IntegrationsSettingsPage } from '../pages/admin/settings/IntegrationsSettingsPage';
import { AdSettingsPage } from '../pages/admin/settings/AdSettingsPage';
import { SEOSettingsPage } from '../pages/admin/settings/SEOSettingsPage';
import { HomepageSettingsPage } from '../pages/admin/settings/HomepageSettingsPage';
import { FeatureFlagsPage } from '../pages/admin/settings/FeatureFlagsPage';
import { SystemSettingsPage } from '../pages/admin/settings/SystemSettingsPage';

import { ToastContainer } from '../components/ui/ToastContainer';
import { SystemRoles } from '../types';

export const AppRoutes: React.FC = () => {
  const { restoreSession } = useAuthStore();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return (
    <>
      <ToastContainer />
      <Routes>
        {/* Public News Website Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/news" element={<NewsListingPage />} />
          <Route path="/news/:slug" element={<NewsDetailPage />} />
          <Route path="/category/:slug" element={<CategoryNewsPage />} />
          <Route path="/state/:slug" element={<StateNewsPage />} />
          <Route path="/district/:slug" element={<DistrictNewsPage />} />
          <Route path="/tehsil/:slug" element={<TehsilNewsPage />} />

          {/* 4-Role Dedicated Dashboards */}
          <Route path="/dashboard/user" element={<UserDashboardPage />} />

          {/* Search, Live Blog, and Special Content Routes */}
          <Route path="/search" element={<SearchPage />} />
          <Route path="/live-blog" element={<LiveBlogListingPage />} />
          <Route path="/live-blog/:slug" element={<LiveBlogDetailPage />} />

          {/* Subsystem Routes */}
          <Route path="/videos" element={<VideoPage />} />
          <Route path="/videos/:slug" element={<VideoDetailPage />} />
          <Route path="/galleries" element={<GalleryPage />} />
          <Route path="/galleries/:slug" element={<GalleryDetailPage />} />
          <Route path="/epaper" element={<EpaperPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:slug" element={<JobDetailPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/schemes/:slug" element={<SchemeDetailPage />} />
          <Route path="/weather" element={<WeatherPage />} />
          <Route path="/horoscope" element={<HoroscopePage />} />
          <Route path="/horoscope/:sign" element={<HoroscopePage />} />

          <Route path="/latest" element={<NewsListingPage />} />

          {/* Protected User Account Experience */}
          <Route element={<ProtectedRoute />}>
            <Route element={<UserAccountLayout />}>
              <Route path="/account" element={<Navigate to="/account/profile" replace />} />
              <Route path="/account/profile" element={<UserProfilePage />} />
              <Route path="/account/security" element={<UserSecurityPage />} />
              <Route path="/account/notifications" element={<UserNotificationsPage />} />
              <Route path="/account/notifications/settings" element={<NotificationPreferencesPage />} />
            </Route>
          </Route>
        </Route>

        {/* Dedicated Reporter Portal Routes (Isolated Header & Navigation) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<ReporterLayout />}>
            <Route path="/dashboard/reporter" element={<ReporterDashboardPage />} />
            <Route path="/dashboard/reporter/create" element={<CreateNewsPage />} />
          </Route>
        </Route>

        {/* Dedicated SubAdmin Copy-Editor Portal Routes (Isolated Header & Navigation) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<SubAdminLayout />}>
            <Route path="/dashboard/subadmin" element={<SubAdminDashboardPage />} />
          </Route>
        </Route>

        {/* Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Protected Role-Based Admin Panel Routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            element={
              <RoleRoute
                roles={[
                  SystemRoles.SUPER_ADMIN,
                  SystemRoles.ADMIN,
                  SystemRoles.EDITOR,
                  SystemRoles.REPORTER,
                  SystemRoles.CONTENT_MANAGER,
                  SystemRoles.AD_MANAGER,
                ]}
              />
            }
          >
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/dashboard/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/news" element={<AdminNewsPage />} />
              <Route path="/admin/breaking-news" element={<AdminBreakingNewsPage />} />
              <Route path="/admin/notifications" element={<AdminNotificationsPage />} />
              <Route path="/admin/live-blog" element={<AdminLiveBlogsPage />} />
              <Route path="/admin/videos" element={<AdminVideosPage />} />
              <Route path="/admin/epaper" element={<AdminEpaperPage />} />
              <Route path="/admin/jobs" element={<AdminJobsPage />} />
              <Route path="/admin/schemes" element={<AdminSchemesPage />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/admin/subcategories" element={<AdminSubCategoriesPage />} />
              <Route path="/admin/media" element={<AdminMediaLibraryPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/roles" element={<AdminRolesPage />} />
              <Route path="/admin/reporters" element={<AdminReportersPage />} />
              <Route path="/admin/subadmins" element={<AdminSubAdminsPage />} />
              <Route path="/admin/locations" element={<AdminLocationsPage />} />
              <Route path="/admin/tags" element={<AdminTagsPage />} />
              <Route path="/admin/comments" element={<AdminCommentsPage />} />
              <Route path="/admin/logs" element={<AdminActivityLogsPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/profile" element={<AdminProfilePage />} />
              <Route path="/admin/newsletter" element={<AdminNewsletterTab />} />
              <Route path="/admin/support" element={<AdminSupportPage />} />
              <Route path="/admin/ads" element={<AdSettingsPage />} />

              {/* Super Admin Protected Platform Settings */}
              <Route element={<RoleRoute roles={[SystemRoles.SUPER_ADMIN, SystemRoles.ADMIN]} />}>
                <Route element={<PlatformSettingsLayout />}>
                  <Route path="/admin/settings" element={<SuperAdminSettingsConsole />} />
                  <Route path="/admin/settings/master" element={<SuperAdminSettingsConsole />} />
                  <Route path="/admin/settings/general" element={<GeneralSettingsPage />} />
                  <Route path="/admin/settings/branding" element={<BrandingSettingsPage />} />
                  <Route path="/admin/settings/integrations" element={<IntegrationsSettingsPage />} />
                  <Route path="/admin/settings/ads" element={<AdSettingsPage />} />
                  <Route path="/admin/settings/seo" element={<SEOSettingsPage />} />
                  <Route path="/admin/settings/homepage" element={<HomepageSettingsPage />} />
                  <Route path="/admin/settings/features" element={<FeatureFlagsPage />} />
                  <Route path="/admin/settings/system" element={<SystemSettingsPage />} />
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>

        {/* 404 Fallback */}
        <Route path="*" element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
};
