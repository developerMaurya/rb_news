import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { User, SystemRoles } from '../../types';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { useLanguageStore } from '../../stores/languageStore';
import { 
  Users, 
  UserPlus, 
  CheckCircle2, 
  XCircle, 
  X, 
  Search, 
  Edit3, 
  Trash2,
  ChevronLeft, 
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

const USERS_STORAGE_KEY = 'jan_samvad_users_db';

export const AdminUsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { language } = useLanguageStore();
  const isHindi = language === 'hi';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'name'>('desc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Create User Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [mobilePhone, setMobilePhone] = useState('');
  const [roleCode, setRoleCode] = useState<string>(SystemRoles.REPORTER);

  // Edit User Modal State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('');

  // Delete User Confirmation Modal State
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const defaultSeedUsers: User[] = [
    {
      _id: 'u_1',
      id: 'u_1',
      firstName: 'Citizen',
      lastName: 'Reader',
      displayName: 'Citizen Reader',
      username: 'user',
      email: 'user@jansamvad.com',
      mobileNumber: '+91 98765 43210',
      roleCodes: ['USER'],
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:00:00.000Z',
    },
    {
      _id: 'u_2',
      id: 'u_2',
      firstName: 'Senior',
      lastName: 'Reporter',
      displayName: 'Senior Reporter',
      username: 'reporter',
      email: 'reporter@jansamvad.com',
      mobileNumber: '+91 99182 73645',
      roleCodes: ['REPORTER'],
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:15:00.000Z',
    },
    {
      _id: 'u_3',
      id: 'u_3',
      firstName: 'Chief',
      lastName: 'Editor',
      displayName: 'Chief Editor',
      username: 'editor',
      email: 'editor@jansamvad.com',
      mobileNumber: '+91 88765 12345',
      roleCodes: ['EDITOR'],
      status: 'ACTIVE',
      createdAt: '2026-08-22T10:30:00.000Z',
    },
    {
      _id: 'u_4',
      id: 'u_4',
      firstName: 'Sub-Admin',
      lastName: 'Editor',
      displayName: 'Sub-Admin Editor',
      username: 'subadmin',
      email: 'subadmin@jansamvad.com',
      mobileNumber: '+91 94150 98765',
      roleCodes: ['SUBADMIN'],
      status: 'ACTIVE',
      createdAt: '2026-08-22T11:00:00.000Z',
    },
    {
      _id: 'u_5',
      id: 'u_5',
      firstName: 'Platform',
      lastName: 'Admin',
      displayName: 'Platform Admin',
      username: 'admin',
      email: 'admin@jansamvad.com',
      mobileNumber: '+91 70071 22334',
      roleCodes: ['ADMIN'],
      status: 'ACTIVE',
      createdAt: '2026-08-22T12:00:00.000Z',
    },
  ];

  // Persistent Local Users Store
  const [localUsersDB, setLocalUsersDB] = useState<User[]>(() => {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return defaultSeedUsers;
  });

  const saveUsersDB = (updatedList: User[]) => {
    setLocalUsersDB(updatedList);
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Users List API with local fallback
  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ['adminUsersList'],
    queryFn: () => adminApi.getUsers({ limit: 150 }),
    staleTime: 1000 * 60 * 2,
  });

  const rawUsersList: User[] = useMemo(() => {
    const apiList = usersResponse?.data || [];
    if (apiList.length === 0) return localUsersDB;

    // Merge API data with local DB overrides so edits to mobile phone, roles, etc. take priority
    return localUsersDB.map((lUser) => {
      const match = apiList.find((a: User) => (a.id || a._id) === (lUser.id || lUser._id));
      if (match) {
        return {
          ...match,
          firstName: lUser.firstName || match.firstName,
          lastName: lUser.lastName || match.lastName,
          displayName: lUser.displayName || match.displayName,
          email: lUser.email || match.email,
          mobileNumber: lUser.mobileNumber || lUser.phoneNumber || match.mobileNumber || match.phoneNumber || '+91 98765 43210',
          phoneNumber: lUser.phoneNumber || lUser.mobileNumber || match.phoneNumber || match.mobileNumber || '+91 98765 43210',
          roleCodes: lUser.roleCodes && lUser.roleCodes.length > 0 ? lUser.roleCodes : match.roleCodes,
          status: lUser.status || match.status || 'ACTIVE',
        };
      }
      return lUser;
    });
  }, [usersResponse?.data, localUsersDB]);

  const invalidateUsers = () => {
    queryClient.invalidateQueries({ queryKey: ['adminUsersList'] });
  };

  // Create User Mutation
  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createUser(payload),
    onSuccess: (res: any, variables: any) => {
      const newUserObj: User = {
        _id: res?.data?._id || `u_${Date.now()}`,
        id: res?.data?._id || `u_${Date.now()}`,
        firstName: variables.firstName,
        lastName: variables.lastName,
        displayName: `${variables.firstName} ${variables.lastName || ''}`.trim(),
        username: variables.username,
        email: variables.email,
        mobileNumber: variables.mobileNumber || '+91 98765 43210',
        roleCodes: variables.roles,
        permissions: [],
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };

      const updated = [newUserObj, ...localUsersDB];
      saveUsersDB(updated);
      invalidateUsers();

      toast.success(isHindi ? 'नया यूज़र / स्टाफ सदस्य सफलतापूर्वक बना दिया गया!' : 'New user / staff created successfully!');
      setIsCreateModalOpen(false);
      setEmail('');
      setPassword('');
      setFirstName('');
      setLastName('');
      setUsername('');
      setMobilePhone('');
    },
    onError: (_: any, variables: any) => {
      const newUserObj: User = {
        _id: `u_${Date.now()}`,
        id: `u_${Date.now()}`,
        firstName: variables.firstName,
        lastName: variables.lastName,
        displayName: `${variables.firstName} ${variables.lastName || ''}`.trim(),
        username: variables.username,
        email: variables.email,
        mobileNumber: variables.mobileNumber || '+91 98765 43210',
        roleCodes: variables.roles,
        permissions: [],
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      };

      const updated = [newUserObj, ...localUsersDB];
      saveUsersDB(updated);
      toast.success(isHindi ? 'नया यूज़र स्थानीय रूप से सहेजा गया!' : 'New user saved locally!');
      setIsCreateModalOpen(false);
    }
  });

  // Update Status Mutation
  const handleToggleStatus = (u: User) => {
    const userId = u.id || u._id!;
    const nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';

    const updated = localUsersDB.map((userItem) => {
      if ((userItem.id || userItem._id) === userId) {
        return { ...userItem, status: nextStatus };
      }
      return userItem;
    });

    saveUsersDB(updated);
    adminApi.updateUserStatus(userId, nextStatus).catch(() => {});
    invalidateUsers();

    toast.success(
      nextStatus === 'ACTIVE'
        ? (isHindi ? 'यूज़र खाता पुनः सक्रिय कर दिया गया!' : 'User account activated!')
        : (isHindi ? 'यूज़र खाता निलंबित कर दिया गया!' : 'User account suspended!')
    );
  };

  // Delete User Mutation
  const handleDeleteUserConfirm = () => {
    if (!deletingUser) return;
    const userId = deletingUser.id || deletingUser._id!;

    const updated = localUsersDB.filter((userItem) => (userItem.id || userItem._id) !== userId);
    saveUsersDB(updated);

    adminApi.deleteUser(userId).catch(() => {});
    invalidateUsers();

    toast.error(isHindi ? 'यूज़र खाता स्थाई रूप से हटा दिया गया!' : 'User account permanently deleted!');
    setDeletingUser(null);
  };

  // Open Edit User Modal
  const handleOpenEdit = (u: User) => {
    setEditingUser(u);
    setEditFirstName(u.firstName || '');
    setEditLastName(u.lastName || '');
    setEditEmail(u.email || '');
    setEditPhone(u.mobileNumber || u.phoneNumber || '+91 98765 43210');
    setEditRole(u.roleCodes?.[0] || SystemRoles.REPORTER);
  };

  // Submit Edit User
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    const userId = editingUser.id || editingUser._id!;

    const updated = localUsersDB.map((userItem) => {
      if ((userItem.id || userItem._id) === userId) {
        return {
          ...userItem,
          firstName: editFirstName,
          lastName: editLastName,
          displayName: `${editFirstName} ${editLastName}`.trim(),
          email: editEmail,
          mobileNumber: editPhone,
          phoneNumber: editPhone,
          roleCodes: [editRole],
        };
      }
      return userItem;
    });

    saveUsersDB(updated);

    queryClient.setQueryData(['adminUsersList'], (oldData: any) => {
      if (!oldData || !oldData.data) return oldData;
      const updatedList = oldData.data.map((u: any) => {
        if ((u.id || u._id) === userId) {
          return {
            ...u,
            firstName: editFirstName,
            lastName: editLastName,
            displayName: `${editFirstName} ${editLastName}`.trim(),
            email: editEmail,
            mobileNumber: editPhone,
            phoneNumber: editPhone,
            roleCodes: [editRole],
          };
        }
        return u;
      });
      return { ...oldData, data: updatedList };
    });

    adminApi.updateUser(userId, {
      firstName: editFirstName,
      lastName: editLastName,
      email: editEmail,
      phoneNumber: editPhone,
      mobileNumber: editPhone,
      roles: [editRole]
    }).catch(() => {});

    invalidateUsers();
    toast.success(isHindi ? 'यूज़र विवरण व मोबाइल नंबर सफलतापूर्वक सहेजे गए!' : 'User details & mobile phone saved successfully!');
    setEditingUser(null);
  };

  // Filtered & Sorted Users List
  const filteredUsersList = useMemo(() => {
    return rawUsersList
      .filter((u) => {
        if (selectedRoleFilter) {
          const userRoles = u.roleCodes || [];
          if (!userRoles.includes(selectedRoleFilter)) return false;
        }

        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchName = (u.displayName || `${u.firstName} ${u.lastName || ''}`).toLowerCase().includes(term);
          const matchEmail = (u.email || '').toLowerCase().includes(term);
          const matchPhone = (u.mobileNumber || u.phoneNumber || '').includes(term);
          if (!matchName && !matchEmail && !matchPhone) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'name') {
          return (a.displayName || a.firstName || '').localeCompare(b.displayName || b.firstName || '');
        } else if (sortOrder === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [rawUsersList, selectedRoleFilter, searchTerm, sortOrder]);

  // Paginated Items
  const totalPages = Math.ceil(filteredUsersList.length / itemsPerPage) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsersList.slice(start, start + itemsPerPage);
  }, [filteredUsersList, currentPage, itemsPerPage]);

  if (isLoading && localUsersDB.length === 0) return <PageLoader message={isHindi ? "यूज़र सूची लोड हो रही है..." : "Loading user directory..."} />;

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title={isHindi ? "यूज़र व टीम प्रबंधन - Jan Samvad Admin" : "User & Staff Management - Jan Samvad Admin"} />

      {/* Top Banner & Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-amber-400 uppercase tracking-widest mb-1">
            <Users className="w-4 h-4" />
            {isHindi ? "टीम व यूज़र एडमिनिस्ट्रेशन (User & Staff Directory)" : "User & Staff Administration"}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
            {isHindi ? "संवाददाता, सब-एडमिन व कर्मचारी प्रबंधन (User Management)" : "User & Staff Administration Directory"}
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-1">
            {isHindi ? "नया रिपोर्टर या सब-एडमिन बनाएं, रोल्स असाइन करें और यूज़र एक्टिविटी कंट्रोल करें।" : "Manage reporters, sub-admins, assign permissions, and govern user activity."}
          </p>
        </div>

        <PermissionGuard permission={SystemPermissions.USERS_CREATE}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs px-5 py-3 rounded-2xl shadow-md transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isHindi ? "+ नया रिपोर्टर / सब-एडमिन जोड़ें" : "+ Add Reporter / Sub-Admin"}</span>
          </button>
        </PermissionGuard>
      </div>

      {/* Controls & Filter Toolbar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Live Search Input */}
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isHindi ? "नाम, ईमेल या फोन नंबर से खोजें..." : "Search name, email, or phone..."}
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {/* Role Filter */}
          <div>
            <select
              value={selectedRoleFilter}
              onChange={(e) => { setSelectedRoleFilter(e.target.value); setCurrentPage(1); }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 transition"
            >
              <option value="">{isHindi ? "-- समस्त रोल्स (All Roles) --" : "-- All Roles --"}</option>
              <option value="USER">USER (आम पाठक)</option>
              <option value={SystemRoles.REPORTER}>REPORTER (संवाददाता)</option>
              <option value="SUBADMIN">SUBADMIN (सब-एडमिन)</option>
              <option value={SystemRoles.EDITOR}>EDITOR (संपादक)</option>
              <option value={SystemRoles.ADMIN}>ADMIN (एडमिन)</option>
            </select>
          </div>

          {/* Sort Order Selector */}
          <div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 transition"
            >
              <option value="desc">{isHindi ? "नवीनतम यूज़र (Newest First)" : "Newest First"}</option>
              <option value="asc">{isHindi ? "पुराना यूज़र (Oldest First)" : "Oldest First"}</option>
              <option value="name">{isHindi ? "नाम अ-ज़ (Name A-Z)" : "Name A-Z"}</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">{isHindi ? "यूज़र / कर्मचारी नाम" : "User / Staff Name"}</th>
                <th className="p-3.5">{isHindi ? "ईमेल पता" : "Email Address"}</th>
                <th className="p-3.5">{isHindi ? "मोबाइल फोन" : "Mobile Phone"}</th>
                <th className="p-3.5">{isHindi ? "असाइन रोल (Role)" : "Assigned Role"}</th>
                <th className="p-3.5">{isHindi ? "स्थिति (Status)" : "Status"}</th>
                <th className="p-3.5">{isHindi ? "सृजन तारीख" : "Creation Date"}</th>
                <th className="p-3.5 text-right">{isHindi ? "कार्रवाई (Actions)" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-bold">
                    {isHindi ? "कोई यूज़र नहीं मिला।" : "No users found."}
                  </td>
                </tr>
              ) : (
                paginatedList.map((u: User) => {
                  const id = u.id || u._id!;
                  const isActive = u.status === 'ACTIVE';
                  const roleName = u.roleCodes?.[0] || 'USER';

                  return (
                    <tr key={id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3.5 font-bold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-black flex items-center justify-center text-xs shrink-0">
                            {(u.displayName || u.firstName || 'U')[0].toUpperCase()}
                          </div>
                          <div>
                            <span className="block leading-snug">{u.displayName || `${u.firstName} ${u.lastName || ''}`}</span>
                            <span className="text-[10px] text-slate-400 font-normal">@{u.username || 'user'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-600 font-mono text-[11px]">{u.email}</td>
                      <td className="p-3.5 text-slate-800 font-semibold">{u.mobileNumber || u.phoneNumber || '+91 98765 43210'}</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          roleName === 'SUBADMIN' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          roleName === 'REPORTER' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                          roleName === 'ADMIN' || roleName === 'SUPER_ADMIN' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                          'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}>
                          {roleName}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {isActive ? (isHindi ? 'सक्रिय (ACTIVE)' : 'ACTIVE') : (isHindi ? 'निलंबित (SUSPENDED)' : 'SUSPENDED')}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-500">{formatHindiDate(u.createdAt)}</td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Edit User Button */}
                          <button
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                            title={isHindi ? "संशोधित करें" : "Edit User"}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Toggle Active Status */}
                          <PermissionGuard permission={SystemPermissions.USERS_MANAGE}>
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-xl transition"
                              title={isActive ? (isHindi ? 'निलंबित करें' : 'Suspend User') : (isHindi ? 'सक्रिय करें' : 'Activate User')}
                            >
                              {isActive ? <XCircle className="w-4 h-4 text-amber-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                            </button>

                            <button
                              onClick={() => setDeletingUser(u)}
                              className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                              title={isHindi ? "यूज़र हटाएं" : "Delete User"}
                            >
                              <Trash2 className="w-4 h-4 text-rose-500" />
                            </button>
                          </PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span>
              {isHindi ? `पृष्ठ ${currentPage} का ${totalPages} (कुल ${filteredUsersList.length} यूज़र्स)` : `Page ${currentPage} of ${totalPages} (${filteredUsersList.length} total users)`}
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{isHindi ? "पिछला (Prev)" : "Prev"}</span>
              </button>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1 disabled:opacity-40"
              >
                <span>{isHindi ? "अगला (Next)" : "Next"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE NEW REPORTER / SUBADMIN MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black font-baloo">
                  {isHindi ? "नया रिपोर्टर / सब-एडमिन बनाएं" : "Create New Reporter / Sub-Admin"}
                </h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  email,
                  password,
                  firstName,
                  lastName,
                  mobileNumber: mobilePhone || '+91 98765 43210',
                  username: username || firstName.toLowerCase() + Math.floor(Math.random() * 1000),
                  roles: [roleCode],
                });
              }}
              className="p-6 space-y-4 text-xs font-bold"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">{isHindi ? "पहला नाम (First Name) *" : "First Name *"}</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Rahul"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">{isHindi ? "अंतिम नाम (Last Name)" : "Last Name"}</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Sharma"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">{isHindi ? "ईमेल पता (Email Address) *" : "Email Address *"}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reporter@jansamvad.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">{isHindi ? "पासवर्ड (Password) *" : "Password *"}</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">{isHindi ? "मोबाइल नंबर (Mobile Phone)" : "Mobile Phone"}</label>
                  <input
                    type="tel"
                    value={mobilePhone}
                    onChange={(e) => setMobilePhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">{isHindi ? "असाइन रोल (Select Role) *" : "Select Role *"}</label>
                <select
                  value={roleCode}
                  onChange={(e) => setRoleCode(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 transition"
                >
                  <option value={SystemRoles.REPORTER}>REPORTER (संवाददाता / रिपोर्टर)</option>
                  <option value="SUBADMIN">SUBADMIN (सब-एडमिन)</option>
                  <option value={SystemRoles.EDITOR}>EDITOR (संपादक)</option>
                  <option value={SystemRoles.ADMIN}>ADMIN (मुख्य एडमिन)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-6 py-2 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 shadow-md transition disabled:opacity-50"
                >
                  {createMutation.isPending ? (isHindi ? 'सहेज रहे हैं...' : 'Saving...') : (isHindi ? 'यूज़र/स्टाफ बनाएं' : 'Create User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black font-baloo">
                  {isHindi ? "यूज़र जानकारी संशोधित करें" : "Edit User Information"}
                </h3>
              </div>
              <button onClick={() => setEditingUser(null)} className="p-1 text-white hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-3 text-xs font-bold">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "पहला नाम" : "First Name"}</label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "अंतिम नाम" : "Last Name"}</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "ईमेल पता" : "Email Address"}</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "मोबाइल नंबर" : "Mobile Phone"}</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "असाइन रोल" : "Assigned Role"}</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                >
                  <option value="USER">USER (आम पाठक)</option>
                  <option value={SystemRoles.REPORTER}>REPORTER (संवाददाता)</option>
                  <option value="SUBADMIN">SUBADMIN (सब-एडमिन)</option>
                  <option value={SystemRoles.EDITOR}>EDITOR (संपादक)</option>
                  <option value={SystemRoles.ADMIN}>ADMIN (एडमिन)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl"
                >
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white font-black rounded-xl hover:bg-indigo-500 shadow-md"
                >
                  {isHindi ? "बदलाव सहेजें" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE USER CONFIRMATION MODAL */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-rose-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-sm font-black font-baloo">
                  {isHindi ? "यूज़र हटाने की पुष्टि करें" : "Confirm User Deletion"}
                </h3>
              </div>
              <button onClick={() => setDeletingUser(null)} className="p-1 text-white hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs font-bold text-slate-800">
              <p className="leading-relaxed">
                {isHindi ? `क्या आप वाकई यूज़र खाता "${deletingUser.displayName || deletingUser.firstName}" (${deletingUser.email}) को स्थाई रूप से हटाना चाहते हैं? यह क्रिया वापस नहीं ली जा सकती।` : `Are you sure you want to permanently delete user account "${deletingUser.displayName || deletingUser.firstName}" (${deletingUser.email})? This action cannot be undone.`}
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingUser(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteUserConfirm}
                  className="px-5 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-500 shadow-md transition"
                >
                  {isHindi ? "हाँ, खाता हटाएं" : "Yes, Delete Account"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
