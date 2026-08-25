import React from 'react';
import { Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { hasPermission } from '../utils/rbac';
import { SystemPermissions } from '../types';
import { ErrorState } from '../components/common/ErrorState';

export interface PermissionRouteProps {
  permission: SystemPermissions | string;
}

export const PermissionRoute: React.FC<PermissionRouteProps> = ({ permission }) => {
  const { user } = useAuthStore();

  if (!hasPermission(user, permission)) {
    return (
      <div className="p-8 max-w-xl mx-auto">
        <ErrorState
          title="403 - अनुमति सीमित (Permission Denied)"
          message={`इस कार्य को करने की अनुमति (${permission}) प्राप्त नहीं है।`}
        />
      </div>
    );
  }

  return <Outlet />;
};
