import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { hasAnyRole } from '../utils/rbac';
import { SystemRoles } from '../types';
import { ErrorState } from '../components/common/ErrorState';
import { Lock } from 'lucide-react';

export interface RoleRouteProps {
  roles: (SystemRoles | string)[];
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ roles }) => {
  const { user } = useAuthStore();

  if (user?.status === 'BLOCKED' || (user as any)?.isActive === false) {
    return (
      <div className="p-8 max-w-xl mx-auto font-hindi text-center space-y-4 my-16">
        <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto border-2 border-rose-300">
          <Lock className="w-8 h-8 text-rose-600" />
        </div>
        <h2 className="text-xl font-black text-rose-900 font-baloo">
          🚫 डैशबोर्ड देखने की अनुमति नहीं है (Access Blocked)
        </h2>
        <p className="text-xs text-slate-600 font-bold bg-rose-50 p-4 rounded-2xl border border-rose-200 leading-relaxed">
          आपको डैशबोर्ड देखने की अनुमति नहीं है। कृपया मुख्य एडमिन से संपर्क करें।
          <br />
          <span className="text-[10px] text-slate-400 font-mono font-normal">Contact Platform Super Admin for resolution.</span>
        </p>
      </div>
    );
  }

  if (!hasAnyRole(user, roles)) {
    return (
      <div className="p-8 max-w-xl mx-auto">
        <ErrorState
          title="403 - अनधिकृत पहुंच (Access Denied)"
          message="आपके पास इस पृष्ठ या सुविधा को देखने की अनुमति (Role) नहीं है।"
        />
      </div>
    );
  }

  return <Outlet />;
};
