import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { ShieldCheck, Lock } from 'lucide-react';
import { SystemRoles } from '../../types';

export const AdminRolesPage: React.FC = () => {
  const { data: rolesResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminRolesList'],
    queryFn: () => adminApi.getRoles(),
    staleTime: 1000 * 60 * 10,
  });

  if (isLoading) return <PageLoader message="रोल्स लोड हो रहे हैं..." />;
  if (isError) return <ErrorState title="रोल्स लोड नहीं हो सके" onRetry={refetch} />;

  const roles = rolesResponse?.data || [
    { code: SystemRoles.SUPER_ADMIN, name: 'Super Admin (मुख्य प्रशासक)', description: 'पूर्ण प्लेटफ़ॉर्म नियंत्रण और सभी परमीशन्स' },
    { code: SystemRoles.ADMIN, name: 'Admin (मुख्य एडमिन)', description: 'साइट और सामग्री का पूर्ण प्रबंधन, पब्लिशिंग नियंत्रण' },
    { code: 'SUBADMIN', name: 'Sub-Admin (सब-एडमिन / Copy Editor)', description: 'रिपोर्टर समाचार समीक्षा, संपादन, सीज़नल अलर्ट एवं एडमिन प्रेषण' },
    { code: SystemRoles.EDITOR, name: 'Editor (संपादक)', description: 'समाचार संपादन, समीक्षा एवं प्रकाशन नियंत्रण' },
    { code: SystemRoles.REPORTER, name: 'Reporter (संवाददाता)', description: 'क्षेत्रीय समाचार, स्थान-आधारित खबरें व लाइव ब्लॉग सामग्री निर्माण' },
    { code: SystemRoles.CONTENT_MANAGER, name: 'Content Manager', description: 'नौकरियां, योजनाएं एवं श्रेणियां प्रबंधन' },
    { code: SystemRoles.USER, name: 'User (पाठक)', description: 'सार्वजनिक पाठक व टिपड़ीकर्ता' },
  ];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="रोल्स एवं परमीशन्स - Jan Samvad Admin" />

      <div className="flex items-center gap-3 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <ShieldCheck className="w-8 h-8 text-indigo-600" />
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 font-baloo">
            रोल्स & परमीशन्स (RBAC Role Architecture)
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            जन संवाद प्लेटफ़ॉर्म के 4-स्तरीय रोल्स (Reporter, SubAdmin, Admin, SuperAdmin) और उनकी अनुमतियां
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((r: any, idx: number) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition space-y-3">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase border ${
                r.code === 'SUBADMIN' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                r.code === 'REPORTER' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                r.code === 'ADMIN' || r.code === 'SUPER_ADMIN' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                'bg-slate-100 text-slate-700 border-slate-200'
              }`}>
                {r.code || r.name}
              </span>
              <Lock className="w-4 h-4 text-slate-400" />
            </div>

            <h3 className="text-base font-black text-slate-900 font-baloo">{r.name}</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">{r.description || 'सिस्टम सुरक्षा रोल'}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
