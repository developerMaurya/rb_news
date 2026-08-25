import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-red-950 p-4 font-hindi">
      <div className="mb-6 text-center">
        <Link to="/" className="inline-flex items-center gap-2 group">
          <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition duration-200">
            <Newspaper className="w-7 h-7" />
          </div>
          <div className="text-left">
            <span className="text-2xl font-black text-white block leading-none">
              जन संवाद
            </span>
            <span className="text-xs text-red-400 font-bold tracking-wider block mt-1 uppercase">
              Jan Samvad News Portal
            </span>
          </div>
        </Link>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-gray-100">
        <Outlet />
      </div>

      <div className="mt-6 text-xs text-slate-400 text-center">
        © {new Date().getFullYear()} Jan Samvad News Platform. All rights reserved.
      </div>
    </div>
  );
};
